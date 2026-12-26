import { StyleSheet, View } from 'react-native';
import { CompareRow } from '@/api/types';
import { AppText } from '@/components/common';
import { radius, useTheme } from '@/theme';

export function CompareLine({ r, col, on }: { r: CompareRow; col: number; on: boolean }) {
  const { c } = useTheme();
  return (
    <View
      style={{
        borderTopWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
        paddingVertical: 10,
        gap: 3,
        backgroundColor: on ? c.card : 'transparent',
        borderRadius: on ? radius.s : 0,
      }}
    >
      <AppText v="small" color={c.faint} style={{ paddingHorizontal: 6 }}>
        {r.label}
      </AppText>
      <View style={{ flexDirection: 'row' }}>
        {r.values.map((v, i) => (
          <AppText
            key={i}
            v={on ? 'smallStrong' : 'small'}
            color={v ? c.text : c.faint}
            style={{ width: col, paddingHorizontal: 6 }}
          >
            {v ?? 'Not listed'}
          </AppText>
        ))}
      </View>
    </View>
  );
}
