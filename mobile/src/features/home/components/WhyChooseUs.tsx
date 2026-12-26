import { View } from 'react-native';
import { Feature } from '@/api/types';
import { AppText, Icon } from '@/components/common';
import { useTheme } from '@/theme';

export function WhyChooseUs({ reasons }: { reasons: Feature[] }) {
  const { c } = useTheme();
  return (
    <View style={{ backgroundColor: c.field, paddingVertical: 24, gap: 18 }}>
      <AppText v="title" color="#fff" style={{ paddingHorizontal: 20 }}>
        Why shop here
      </AppText>
      {reasons.map((w) => (
        <View key={w.title} style={{ flexDirection: 'row', gap: 14, paddingHorizontal: 20 }}>
          <Icon name={w.icon} size={26} color="#5eead4" />
          <View style={{ flex: 1 }}>
            <AppText v="strong" color="#fff">
              {w.title}
            </AppText>
            <AppText v="small" color="#d3ebe7">
              {w.description}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}
