import { StyleSheet, View } from 'react-native';
import { AppText, Card } from '@/components/common';
import { useTheme } from '@/theme';

/** Name and value rows, for a product's facts and specifications. */
export function SpecTable({ rows }: { rows: string[][] }) {
  const { c } = useTheme();
  return (
    <Card style={{ marginHorizontal: 16, paddingVertical: 4 }}>
      {rows.map(([k, v], i, all) => (
        <View
          key={k}
          style={{
            flexDirection: 'row',
            gap: 12,
            paddingVertical: 12,
            borderBottomWidth: i === all.length - 1 ? 0 : StyleSheet.hairlineWidth,
            borderColor: c.border,
          }}
        >
          <AppText v="small" color={c.faint} style={{ width: 112 }}>
            {k}
          </AppText>
          <AppText v="smallStrong" style={{ flex: 1 }}>
            {v}
          </AppText>
        </View>
      ))}
    </Card>
  );
}
