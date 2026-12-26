import { View } from 'react-native';
import { AppText, Icon } from '@/components/common';
import { radius, useTheme } from '@/theme';

/** The headline specifications as a ticked list on the store's deep teal. */
export function KeyPoints({ points }: { points: string[] }) {
  const { c } = useTheme();
  return (
    <View
      style={{
        marginHorizontal: 16,
        backgroundColor: c.field,
        borderRadius: radius.l,
        padding: 18,
        gap: 11,
      }}
    >
      {points.map((x) => (
        <View key={x} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Icon name="ti-check" size={19} color="#5eead4" />
          <AppText v="strong" color="#fff" style={{ flex: 1 }}>
            {x}
          </AppText>
        </View>
      ))}
    </View>
  );
}
