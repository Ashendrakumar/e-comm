import { useSyncExternalStore } from 'react';

const root = document.documentElement;
/** A page host can force light or dark with data-theme on the root element. */
function subscribe(fn: () => void) {
  const watcher = new MutationObserver(fn);
  watcher.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  return () => watcher.disconnect();
}
export function useWebScheme(systemDark: boolean) {
  const forced = useSyncExternalStore(subscribe, () => root.getAttribute('data-theme'));
  return forced === 'dark' ? true : forced === 'light' ? false : systemDark;
}
