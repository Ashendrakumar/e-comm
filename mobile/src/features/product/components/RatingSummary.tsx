import { View } from 'react-native';
import { ProductDetail } from '@/api/types';
import { AppText, Card, StarRating } from '@/components/common';
import { useTheme } from '@/theme';

/** Average rating with a bar for each number of stars. */
export function RatingSummary({
  average,
  distribution,
}: {
  average: number;
  distribution: ProductDetail['rating_distribution'];
}) {
  const { c } = useTheme();
  return (
    <Card style={{ flexDirection: 'row', gap: 18, alignItems: 'center' }}>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <AppText style={{ fontSize: 40, lineHeight: 46, fontWeight: '700' }}>{average.toFixed(1)}</AppText>
        <StarRating value={average} />
      </View>
      <View style={{ flex: 1, gap: 5 }}>
        {distribution.map((r) => (
          <View key={r.stars} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <AppText v="small" color={c.faint} style={{ width: 10 }}>
              {r.stars}
            </AppText>
            <View
              style={{
                flex: 1,
                height: 7,
                borderRadius: 4,
                backgroundColor: c.muted,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  width: `${r.percent}%`,
                  height: 7,
                  borderRadius: 4,
                  backgroundColor: c.star,
                }}
              />
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}
