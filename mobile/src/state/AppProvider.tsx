import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { load, save, vault } from './storage';
import { ApiError, isSample, setSignedOutHandler, setToken } from '@/api/client';
import { api } from '@/api/endpoints';
import { Config, Session, User } from '@/api/types';

export const MAX_COMPARE = 3;
interface AppState {
  ready: boolean;
  config: Config | null;
  user: User | null;
  setUser: (u: User) => void;
  signIn: (s: Session) => Promise<void>;
  signOut: () => Promise<void>;
  forget: () => void;
  wish: string[];
  toggleWish: (id: string, name: string) => void;
  compare: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  recent: string[];
  seen: (id: string) => void;
  toast: { id: number; text: string } | null;
  say: (text: string) => void;
}
const Ctx = createContext<AppState | null>(null);
export const useApp = () => useContext(Ctx)!;

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [config, setConfig] = useState<Config | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [wish, setWish] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [toast, setToast] = useState<AppState['toast']>(null);
  const userRef = useRef<User | null>(null);
  const wishRef = useRef<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const putWish = useCallback((ids: string[]) => {
    wishRef.current = ids;
    setWish(ids);
    if (!userRef.current) void save('wish', ids);
  }, []);
  const say = useCallback((text: string) => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), text });
    timer.current = setTimeout(() => setToast(null), 2400);
  }, []);
  /** Drops the session on this phone and goes back to the guest's saved items. */
  const forget = useCallback(() => {
    setToken(null);
    void vault.set(null);
    userRef.current = null;
    setUser(null);
    void load<string[]>('wish', []).then((ids) => {
      wishRef.current = ids;
      setWish(ids);
    });
  }, []);

  const signIn = useCallback(async (s: Session) => {
    setToken(s.token);
    await vault.set(s.token);
    const guest = userRef.current ? [] : wishRef.current;
    userRef.current = s.user;
    setUser(s.user);
    try {
      const ids = guest.length ? await api.syncWishlist(guest) : await api.wishlistIds();
      if (guest.length) await save('wish', []); // merged into the account
      wishRef.current = ids;
      setWish(ids);
    } catch {
      /* hearts refresh next time the wishlist opens */
    }
  }, []);
  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      /* sign out here anyway */
    }
    forget();
  }, [forget]);

  useEffect(() => {
    setSignedOutHandler(() => {
      forget();
      say('Your session ended. Sign in again.');
    });
    let live = true;
    const settings = async () => {
      try {
        const c = await api.config();
        if (live) {
          setConfig(c);
          if (!isSample) void save('config', c);
        }
      } catch {
        if (!isSample) {
          const c = await load<Config | null>('config', null);
          if (live) setConfig(c);
        }
      }
    };
    void (async () => {
      const [w, cmp, rec, token] = await Promise.all([
        load<string[]>('wish', []),
        load<string[]>('compare', []),
        load<string[]>('recent', []),
        vault.get(),
      ]);
      if (!live) return;
      wishRef.current = w;
      setWish(w);
      setCompare(cmp);
      setRecent(rec);
      if (token) {
        setToken(token);
        try {
          const me = await api.me();
          userRef.current = me;
          setUser(me);
          const ids = await api.wishlistIds();
          wishRef.current = ids;
          setWish(ids);
        } catch (e) {
          if (e instanceof ApiError && e.status === 401) forget();
        }
      }
      if (live) setReady(true);
    })();
    void settings();
    return () => {
      live = false;
      clearTimeout(timer.current);
    };
  }, [forget, say]);

  const toggleWish = useCallback(
    (id: string, name: string) => {
      const had = wishRef.current.includes(id);
      putWish(had ? wishRef.current.filter((x) => x !== id) : [id, ...wishRef.current]);
      say(had ? `Removed ${name}` : `Saved ${name}`);
      if (!userRef.current) return;
      (had ? api.removeWish(id) : api.addWish(id)).catch((e: Error) => {
        // Undo only this change; others may have happened since.
        putWish(
          had ? [id, ...wishRef.current.filter((x) => x !== id)] : wishRef.current.filter((x) => x !== id),
        );
        say(e.message);
      });
    },
    [putWish, say],
  );
  const toggleCompare = useCallback(
    (id: string) => {
      const had = compare.includes(id);
      if (!had && compare.length >= MAX_COMPARE) {
        say(`You can compare ${MAX_COMPARE} products. Remove one first.`);
        return;
      }
      const next = had ? compare.filter((x) => x !== id) : [...compare, id];
      setCompare(next);
      void save('compare', next);
      say(had ? 'Removed from compare' : `Added to compare (${next.length} of ${MAX_COMPARE})`);
    },
    [compare, say],
  );
  const clearCompare = useCallback(() => {
    setCompare([]);
    void save('compare', []);
  }, []);
  const seen = useCallback(
    (id: string) =>
      setRecent((r) => {
        const next = [id, ...r.filter((x) => x !== id)].slice(0, 12);
        void save('recent', next);
        return next;
      }),
    [],
  );

  const value = useMemo(
    () => ({
      ready,
      config,
      user,
      setUser,
      signIn,
      signOut,
      forget,
      wish,
      toggleWish,
      compare,
      toggleCompare,
      clearCompare,
      recent,
      seen,
      toast,
      say,
    }),
    [
      ready,
      config,
      user,
      signIn,
      signOut,
      forget,
      wish,
      toggleWish,
      compare,
      toggleCompare,
      clearCompare,
      recent,
      seen,
      toast,
      say,
    ],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
