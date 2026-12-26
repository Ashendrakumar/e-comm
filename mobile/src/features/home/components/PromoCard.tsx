import { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common';
import { BannerArt } from '@/components/product';
import { radius, useTheme } from '@/theme';

export function PromoCard({ b, onPress }: { b: ComponentProps<typeof BannerArt>['b']; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.promo, { backgroundColor: c.accentSoft }]}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <AppText v="title">{b.title}</AppText>
        <AppText color={c.soft}>{b.subtitle}</AppText>
      </View>
      <BannerArt b={b} size={128} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  promo: {
    marginHorizontal: 16,
    borderRadius: radius.xl,
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
