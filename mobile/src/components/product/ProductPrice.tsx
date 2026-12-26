import { View } from 'react-native';
import { ProductCard } from '@/api/types';
import { AppText } from '@/components/common';
import { useTheme } from '@/theme';
import { rupees } from '@/utils/format';

export function ProductPrice({
  p,
  big,
}: {
  p: Pick<ProductCard, 'price' | 'sale_price' | 'effective_price' | 'discount_percent'>;
  big?: boolean;
}) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 }}>
      <AppText v={big ? 'display' : 'price'}>{rupees(p.effective_price)}</AppText>
      {p.sale_price && (
        <AppText v={big ? 'body' : 'small'} color={c.faint} style={{ textDecorationLine: 'line-through' }}>
          {rupees(p.price)}
        </AppText>
      )}
      {big && p.discount_percent > 0 && (
        <AppText v="strong" color={c.accent}>
          {p.discount_percent}% off
        </AppText>
      )}
    </View>
  );
}
