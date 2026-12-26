/** Browser version, used by the preview. The token is kept in memory only. */
export async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const s = localStorage.getItem(`tz.${key}`);
    return s ? (JSON.parse(s) as T) : fallback;
  } catch {
    return fallback;
  }
}
export async function save(key: string, value: unknown) {
  try {
    localStorage.setItem(`tz.${key}`, JSON.stringify(value));
  } catch {
    /* works without storage */
  }
}
let token: string | null = null;
export const vault = {
  async get() {
    return token;
  },
  async set(t: string | null) {
    token = t;
  },
};
