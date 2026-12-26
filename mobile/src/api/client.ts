import { EndpointKey } from './endpoints';
import { handle } from '@/sample/server';

/** Accepts the store's address with or without "/api/v1" and a closing slash. */
export function apiBase(address = ''): string {
  const url = address.trim().replace(/\/+$/, '');
  return !url || /\/api\/v\d+$/.test(url) ? url : `${url}/api/v1`;
}

/**
 * Set EXPO_PUBLIC_API_URL (for example https://shop.example.com/api/v1) to talk to the real store.
 * Without it the app runs on the built-in sample store, which answers the same routes on the device.
 */
const BASE = apiBase(process.env.EXPO_PUBLIC_API_URL);
export const isSample = !BASE;
/** A sleeping server can take half a minute to wake, so wait longer until it has answered once. */
const FIRST_TIMEOUT_MS = 60000;
const TIMEOUT_MS = 20000;
let answered = false;

export type Fields = Record<string, string[]>;
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: Fields = {},
  ) {
    super(message);
  }
}

let token: string | null = null;
let onSignedOut: () => void = () => {};
export const setToken = (t: string | null) => {
  token = t;
};
export const setSignedOutHandler = (fn: () => void) => {
  onSignedOut = fn;
};

export interface LogEntry {
  id: number;
  key: EndpointKey;
  method: string;
  url: string;
  status: number;
  ms: number;
}
let log: LogEntry[] = [];
const hit = new Set<string>();
const watchers = new Set<() => void>();
let snapshot: { log: LogEntry[]; hit: string[] } = { log, hit: [] };
export const activity = {
  subscribe(fn: () => void) {
    watchers.add(fn);
    return () => {
      watchers.delete(fn);
    };
  },
  get: () => snapshot,
};
function record(key: EndpointKey, method: string, url: string, status: number, ms: number) {
  hit.add(key);
  log = [{ id: (log[0]?.id ?? 0) + 1, key, method, url, status, ms }, ...log].slice(0, 60);
  snapshot = { log, hit: [...hit] };
  watchers.forEach((fn) => fn());
}

type Query = Record<string, string | number | boolean | undefined | null>;
interface Options {
  params?: Record<string, string | number>;
  query?: Query;
  body?: object;
}

function fail(status: number, data: unknown): ApiError {
  const fields: Fields = {};
  let message = '';
  if (data && typeof data === 'object') {
    for (const [k, v] of Object.entries(data as Record<string, unknown>)) {
      if (k === 'detail') message = String(v);
      else if (Array.isArray(v)) fields[k] = v.map(String);
    }
  }
  if (!message) message = Object.values(fields)[0]?.[0] ?? '';
  if (!message)
    message =
      status >= 500 ? 'The store is having trouble. Try again in a moment.' : 'That did not work. Try again.';
  return new ApiError(status, message, fields);
}

/** `key` is "METHOD path/{param}/", one of the documented endpoints in endpoints.ts. */
export async function call<T>(key: EndpointKey, { params = {}, query = {}, body }: Options = {}): Promise<T> {
  const [method, template] = key.split(' ') as [string, string];
  const path = template.replace(/\{(\w+)\}/g, (_, name) => encodeURIComponent(String(params[name])));
  const search = Object.entries(query)
    .filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== false)
    .map(([k, v]) => `${k}=${encodeURIComponent(v === true ? '1' : String(v))}`)
    .join('&');
  const url = path + (search ? `?${search}` : '');
  const started = Date.now();
  const sentToken = token;
  let status = 0;
  let data: unknown;

  if (isSample) {
    await new Promise((r) => setTimeout(r, 160));
    ({ status, data } = handle(method, url, body as Record<string, unknown> | undefined, sentToken));
  } else {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), answered ? TIMEOUT_MS : FIRST_TIMEOUT_MS);
    try {
      const res = await fetch(`${BASE}/${url}`, {
        method,
        signal: abort.signal,
        headers: {
          Accept: 'application/json',
          ...(body ? { 'Content-Type': 'application/json' } : null),
          ...(sentToken ? { Authorization: `Token ${sentToken}` } : null),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      status = res.status;
      answered = true;
      const text = await res.text();
      try {
        data = text ? JSON.parse(text) : undefined;
      } catch {
        data = undefined;
      }
      if (res.ok && text && data === undefined)
        throw new ApiError(status, 'The store sent an answer the app could not read.');
    } catch (e) {
      record(key, method, url, status, Date.now() - started);
      if (e instanceof ApiError) throw e;
      throw new ApiError(
        0,
        abort.signal.aborted
          ? 'The store took too long to answer. Try again.'
          : 'No connection to the store. Check your internet and try again.',
      );
    } finally {
      clearTimeout(timer);
    }
  }

  record(key, method, url, status, Date.now() - started);
  if (status >= 200 && status < 300) return data as T;
  // Only a token that is still current should sign the customer out.
  if (status === 401 && sentToken && sentToken === token) onSignedOut();
  throw fail(status, data);
}
