import { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Icon } from '@/components/common';
import { BannerArt } from '@/components/product';
import { radius, useTheme } from '@/theme';

export function PromoCard({
  b,
  onPress,
  wide = false,
}: {
  b: ComponentProps<typeof BannerArt>['b'];
  onPress: () => void;
  wide?: boolean;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.promo,
        wide ? styles.wide : styles.compact,
        { backgroundColor: c.fieldDeep, opacity: pressed ? 0.92 : 1 },
      ]}
    >
      <View style={{ flex: 1, gap: 8, zIndex: 1 }}>
        {!!b.badge_text && (
          <View style={styles.badge}>
            <AppText style={styles.badgeText} color="#fff">
              {b.badge_text}
            </AppText>
          </View>
        )}
        <AppText v="title" color="#fff" style={wide ? { fontSize: 24, lineHeight: 30 } : undefined}>
          {b.title}
        </AppText>
        {!!b.subtitle && <AppText color="#d3ebe7" numberOfLines={wide ? 3 : 2}>{b.subtitle}</AppText>}
        <View style={styles.ctaRow}>
          <AppText v="label" color="#fff">
            {b.button_text || 'See details'}
          </AppText>
          <Icon name="ti-arrow-right" size={16} color="#fff" />
        </View>
      </View>
      <View style={wide ? { marginRight: -6 } : { marginRight: -8, marginLeft: -4 }}>
        <BannerArt b={b} size={wide ? 150 : 112} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  promo: {
    borderRadius: radius.xl,
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  wide: { marginHorizontal: 16, minHeight: 170 },
  compact: { width: 280, minHeight: 150 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
});
