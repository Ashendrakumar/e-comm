import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { useTheme } from '@/theme';

export function Accordion({ q, a, last }: { q: string; a: string; last?: boolean }) {
  const { c } = useTheme();
  const [open, set] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={() => set(!open)}
      style={{
        paddingVertical: 13,
        gap: 6,
        borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        borderColor: c.border,
      }}
    >
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <AppText v="strong" style={{ flex: 1 }}>
          {q}
        </AppText>
        <Icon name={open ? 'ti-chevron-up' : 'ti-chevron-down'} size={19} color={c.faint} />
      </View>
      {open && <AppText color={c.soft}>{a}</AppText>}
    </Pressable>
  );
}
