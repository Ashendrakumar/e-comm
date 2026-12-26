import { Linking } from 'react-native';
import { isSample } from '@/api/client';
import { useApp } from '@/state/AppProvider';

/** Opens the dialler, mail, WhatsApp or a site. The sample store's numbers are made up, so they are only shown. */
export function useOpenLink() {
  const { say } = useApp();
  return (url: string, shown: string) => {
    if (isSample) {
      say(`Sample store: ${shown}`);
      return;
    }
    if (/^(https?|tel|mailto):/i.test(url)) Linking.openURL(url).catch(() => say(shown));
  };
}
