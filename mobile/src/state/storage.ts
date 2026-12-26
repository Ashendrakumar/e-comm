import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

/** Small lists the phone remembers for guests: saved items, compare, recent. */
export async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const s = await AsyncStorage.getItem(`tz.${key}`);
    return s ? (JSON.parse(s) as T) : fallback;
  } catch {
    return fallback;
  }
}
export async function save(key: string, value: unknown) {
  try {
    await AsyncStorage.setItem(`tz.${key}`, JSON.stringify(value));
  } catch {
    /* the app still works without storage */
  }
}
/** The sign-in token lives in the phone's keychain, never in plain storage. */
export const vault = {
  async get() {
    try {
      return await SecureStore.getItemAsync('tz.token');
    } catch {
      return null;
    }
  },
  async set(token: string | null) {
    try {
      if (token) await SecureStore.setItemAsync('tz.token', token);
      else await SecureStore.deleteItemAsync('tz.token');
    } catch {
      /* signed in until the app closes */
    }
  },
};
