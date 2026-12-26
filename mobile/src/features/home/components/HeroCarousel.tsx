import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Banner } from '@/api/types';
import { AppText, Icon, RemoteImage } from '@/components/common';
import { BannerArt } from '@/components/product';
import { useAppNavigation } from '@/navigation/routes';
import { useFrameWidth } from '@/preview/frame';
import { radius } from '@/theme';

export function HeroCarousel({ items }: { items: Banner[] }) {
  const nav = useAppNavigation();
  const width = useFrameWidth();
  const [at, setAt] = useState(0);
  if (!items.length) return null;

  return (
    <View style={styles.wrap}>
      <FlatList
        horizontal
        pagingEnabled
        decelerationRate="fast"
        data={items}
        keyExtractor={(b) => String(b.id)}
        showsHorizontalScrollIndicator={false}
        onScroll={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / width))}
        scrollEventThrottle={32}
        renderItem={({ item: b }) => {
          const img = b.mobile_image ?? b.image;
          return (
            <View style={{ width, paddingHorizontal: 16 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${b.title}${b.subtitle ? `. ${b.subtitle}` : ''}`}
                onPress={() => nav.push('Offer', { id: b.id })}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              >
                {img ? (
                  <>
                    <RemoteImage uri={img} fit="cover" alt={b.title} style={StyleSheet.absoluteFill} />
                    <LinearGradient
                      colors={['rgba(6,20,18,0.10)', 'rgba(6,20,18,0.18)', 'rgba(6,20,18,0.72)']}
                      locations={[0, 0.35, 1]}
                      style={StyleSheet.absoluteFill}
                    />
                    <LinearGradient
                      colors={['rgba(6,20,18,0.58)', 'rgba(6,20,18,0.05)', 'rgba(6,20,18,0.0)']}
                      start={{ x: 0, y: 0.5 }}
                      end={{ x: 0.75, y: 0.5 }}
                      style={StyleSheet.absoluteFill}
                    />
                  </>
                ) : (
                  <>
                    <LinearGradient
                      colors={['#179b8f', '#0f766e', '#0a5550']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.glowTop} />
                    <View style={styles.glowBottom} />
                  </>
                )}

                <View style={styles.content}>
                  <View style={styles.topRow}>
                    {b.badge_text ? (
                      <View style={styles.badge}>
                        <View style={styles.badgeDot} />
                        <AppText style={styles.badgeText} color="#f3fffd">
                          {b.badge_text}
                        </AppText>
                      </View>
                    ) : (
                      <View />
                    )}
                  </View>

                  <View style={styles.mainRow}>
                    <View style={[styles.copy, !img && styles.copyWithArt]}>
                      <AppText v="display" color="#fff" numberOfLines={2} style={styles.title}>
                        {b.title}
                      </AppText>
                      {!!b.subtitle && (
                        <AppText color="rgba(236,252,249,0.88)" numberOfLines={2} style={styles.subtitle}>
                          {b.subtitle}
                        </AppText>
                      )}
                      <View style={styles.cta}>
                        <AppText v="label" color="#0b5a54" style={styles.ctaText}>
                          {b.button_text || 'Shop now'}
                        </AppText>
                        <View style={styles.ctaIcon}>
                          <Icon name="ti-arrow-right" size={14} color="#0b5a54" />
                        </View>
                      </View>
                    </View>

                    {!img && (
                      <View style={styles.artWrap} pointerEvents="none">
                        <View style={styles.artGlow} />
                        <BannerArt b={b} size={142} />
                      </View>
                    )}
                  </View>
                </View>
              </Pressable>
            </View>
          );
        }}
      />

      {items.length > 1 && (
        <View style={styles.dots}>
          {items.map((b, i) => (
            <View key={b.id} style={[styles.dot, i === at && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10, marginTop: 8, marginBottom: 2 },
  card: {
    minHeight: 210,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#0f766e',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  pressed: { opacity: 0.98 },
  content: {
    flex: 1,
    minHeight: 210,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 18,
    justifyContent: 'space-between',
  },
  topRow: { minHeight: 28, zIndex: 2 },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  copy: {
    flex: 1,
    gap: 8,
    zIndex: 2,
    paddingBottom: 2,
  },
  copyWithArt: {
    maxWidth: '62%',
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(7, 32, 30, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#7ee9d8',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.7,
    maxWidth: 320,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    maxWidth: 290,
  },
  cta: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: '#ffffff',
    borderRadius: radius.full,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ctaText: { fontSize: 14 },
  ctaIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#d9f3ef',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artWrap: {
    width: 148,
    height: 148,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -6,
    marginBottom: -4,
  },
  artGlow: {
    position: 'absolute',
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  glowTop: {
    position: 'absolute',
    right: 90,
    top: -24,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  glowBottom: {
    position: 'absolute',
    right: -8,
    bottom: -26,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(209, 250, 244, 0.10)',
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  dotActive: {
    width: 18,
    backgroundColor: '#ffffff',
  },
});
