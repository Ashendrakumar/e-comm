import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ProductPicture } from './ProductPicture';
import { ProductCard } from '@/api/types';
import { AppText, Icon, IconButton } from '@/components/common';
import { useAppNavigation } from '@/navigation/routes';
import { useFrameWidth } from '@/preview/frame';
import { useApp } from '@/state/AppProvider';
import { radius, useTheme } from '@/theme';
import { rupees } from '@/utils/format';

/** Compact card: picture, name, price, and one tap to save or enquire. */
export const ProductTile = memo(function Tile({ p, width }: { p: ProductCard; width?: number }) {
  const { c, dark } = useTheme();
  const nav = useAppNavigation();
  const { wish, toggleWish } = useApp();
  const half = (useFrameWidth() - 42) / 2; // two columns, 16 at the edges and 10 between
  const saved = wish.includes(p.id);
  const tag = !p.is_in_stock
    ? 'Out of stock'
    : p.condition === 'refurbished'
      ? 'Refurbished'
      : p.condition === 'open_box'
        ? 'Open box'
        : p.is_new_arrival
          ? 'New'
          : '';
  const glass = dark ? 'rgba(16,32,30,.82)' : 'rgba(255,255,255,.86)';
  return (
    <View style={[styles.card, { backgroundColor: c.card, width: width ?? half }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${p.name}, ${rupees(p.effective_price)}`}
        onPress={() => nav.push('Product', { slug: p.slug })}
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1, flex: 1 })}
      >
        <View>
          <ProductPicture p={p} pad={0} style={[styles.picture, { opacity: p.is_in_stock ? 1 : 0.5 }]} />
          {!!tag && (
            <View style={[styles.pill, { top: 7, backgroundColor: glass }]}>
              <AppText style={styles.tiny} color={p.is_in_stock ? c.brandText : c.bad}>
                {tag}
              </AppText>
            </View>
          )}
          {p.review_count > 0 && (
            <View
              accessibilityLabel={`${p.average_rating} out of 5, ${p.review_count} reviews`}
              style={[styles.pill, { bottom: 7, backgroundColor: glass }]}
            >
              <Icon name="ti-star" size={12} color={c.star} fill={c.star} />
              <AppText style={styles.tiny}>{p.average_rating.toFixed(1)}</AppText>
            </View>
          )}
        </View>
        <View style={styles.words}>
          <AppText numberOfLines={2} style={styles.name}>
            {p.name}
          </AppText>
          <View style={styles.money}>
            <AppText v="price">{rupees(p.effective_price)}</AppText>
            {p.sale_price && (
              <View style={{ flexDirection: 'row', gap: 5 }}>
                <AppText style={styles.was} color={c.faint}>
                  {rupees(p.price)}
                </AppText>
                {p.discount_percent > 0 && (
                  <AppText
                    style={styles.tiny}
                    color={c.accent}
                    accessibilityLabel={`${p.discount_percent}% off`}
                  >
                    -{p.discount_percent}%
                  </AppText>
                )}
              </View>
            )}
          </View>
        </View>
      </Pressable>
      <View style={styles.heart}>
        <IconButton
          size={34}
          icon="ti-heart"
          label={saved ? `Remove ${p.name} from saved` : `Save ${p.name}`}
          bg={glass}
          color={saved ? c.accent : c.soft}
          fill={saved ? c.accent : undefined}
          onPress={() => toggleWish(p.id, p.name)}
        />
      </View>
      <View style={styles.ask}>
        <IconButton
          size={38}
          icon="ti-message-circle"
          label={`Enquire about ${p.name}`}
          bg={c.brand}
          color={c.onBrand}
          onPress={() => nav.push('Enquiry', { kind: 'product', slug: p.slug, name: p.name })}
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { borderRadius: 20, padding: 6 },
  picture: { width: '100%', aspectRatio: 1.24, borderRadius: 15 },
  pill: {
    position: 'absolute',
    left: 7,
    borderRadius: radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  tiny: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  words: {
    paddingHorizontal: 6,
    paddingTop: 8,
    paddingBottom: 5,
    gap: 5,
    flex: 1,
    justifyContent: 'space-between',
  },
  name: { fontSize: 14, lineHeight: 18, fontWeight: '500' },
  money: { minHeight: 38, justifyContent: 'flex-end', paddingRight: 40 },
  was: { fontSize: 12, lineHeight: 16, textDecorationLine: 'line-through' },
  heart: { position: 'absolute', right: 11, top: 11 },
  ask: { position: 'absolute', right: 9, bottom: 9 },
});
