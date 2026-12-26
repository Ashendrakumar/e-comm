import { useState } from 'react';
import { ApiError, Fields } from '@/api/client';

/** Runs a form post: keeps the field messages from the store beside their inputs. */
export function useForm() {
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState<Fields>({});
  const [message, setMessage] = useState('');
  const run = async (
    work: () => Promise<void>,
    problems: Record<string, string | false | undefined> = {},
  ) => {
    const found = Object.entries(problems).filter((e): e is [string, string] => !!e[1]);
    setMessage('');
    setFields(Object.fromEntries(found.map(([k, m]) => [k, [m]])));
    if (found.length || busy) return;
    setBusy(true);
    try {
      await work();
    } catch (e) {
      const err = e as ApiError;
      setFields(err.fields ?? {});
      if (!Object.keys(err.fields ?? {}).length) setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, run, message, err: (k: string) => fields[k]?.join(' ') };
}
