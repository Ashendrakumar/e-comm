import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View } from 'react-native';
import { AppText } from './AppText';
import { useApp } from '@/state/AppProvider';
import { radius, useTheme } from '@/theme';

export function Toast() {
  const { toast } = useApp();
  const { c } = useTheme();
  const inset = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={{ position: 'absolute', left: 16, right: 16, bottom: inset.bottom + 82, alignItems: 'center' }}
    >
      <View
        style={{
          backgroundColor: c.text,
          borderRadius: radius.m,
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <AppText v="label" color={c.page}>
          {toast.text}
        </AppText>
      </View>
    </View>
  );
}
