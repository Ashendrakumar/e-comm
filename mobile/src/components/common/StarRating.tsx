import { View } from 'react-native';
import { Icon } from './Icon';
import { useTheme } from '@/theme';

export function StarRating({ value, size = 14 }: { value: number; size?: number }) {
  const { c } = useTheme();
  return (
    <View accessibilityLabel={`${value} out of 5 stars`} style={{ flexDirection: 'row', gap: 1 }}>
      {[1, 2, 3, 4, 5].map((i) => {
        const col = value >= i - 0.5 ? c.star : c.starEmpty;
        return <Icon key={i} name="ti-star" size={size} color={col} fill={col} />;
      })}
    </View>
  );
}
