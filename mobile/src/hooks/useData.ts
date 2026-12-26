import { useCallback, useEffect, useRef, useState } from 'react';
import { Paged } from '@/api/types';

/** Loads once per `key`, ignores answers that arrive after the key changed, and can be retried. */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [state, set] = useState<{ key: string; data?: T; error?: string }>({ key });
  const [round, again] = useState(0);
  const fn = useRef(load);
  useEffect(() => {
    fn.current = load; // always call the newest version without loading again
  });
  useEffect(() => {
    let live = true;
    fn.current().then(
      (data) => live && set({ key, data }),
      (e: Error) => live && set((s) => ({ key, data: s.key === key ? s.data : undefined, error: e.message })),
    );
    return () => {
      live = false;
    };
  }, [key, round]);
  const current = state.key === key ? state : { key };
  const reload = useCallback(() => {
    set((s) => ({ ...s, error: undefined }));
    again((n) => n + 1);
  }, []);
  return {
    data: current.data as T | undefined,
    error: current.error as string | undefined,
    reload,
    set: (data: T) => set({ key, data }),
  };
}

/** A "paged" list: loads page 1 per `key`, then follows `next` as the list scrolls. */
export function usePages<T>(key: string, load: (page: number) => Promise<Paged<T>>) {
  const empty = { items: [] as T[], count: 0, page: 0, more: true, error: undefined as string | undefined };
  const [state, set] = useState({ key, ...empty });
  const busy = useRef('');
  const fn = useRef(load);
  const want = useRef(key);
  useEffect(() => {
    fn.current = load;
    want.current = key;
  });
  const fetchPage = useCallback((k: string, page: number) => {
    if (busy.current === `${k}#${page}`) return;
    busy.current = `${k}#${page}`;
    fn.current(page)
      .then(
        (r) => {
          if (want.current !== k) return;
          set((s) => ({
            key: k,
            items: page === 1 ? r.results : [...s.items, ...r.results],
            count: r.count,
            page,
            more: !!r.next,
            error: undefined,
          }));
        },
        (e: Error) => {
          if (want.current === k)
            set((s) => ({ ...(s.key === k ? s : { key: k, ...empty }), error: e.message }));
        },
      )
      .finally(() => {
        if (busy.current === `${k}#${page}`) busy.current = '';
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    fetchPage(key, 1);
  }, [key, fetchPage]);
  const s = state.key === key ? state : { key, ...empty };
  return {
    ...s,
    loading: s.page === 0 && !s.error,
    next: () => {
      if (s.more && s.page > 0 && !s.error) fetchPage(key, s.page + 1);
    },
    retry: () => {
      set((x) => ({ ...x, error: undefined }));
      fetchPage(key, s.page + 1);
    },
    refresh: () => fetchPage(key, 1),
    update: (map: (x: T) => T) => set((x) => ({ ...x, items: x.items.map(map) })),
  };
}
