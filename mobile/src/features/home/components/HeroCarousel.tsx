import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Banner } from '@/api/types';
import { AppText } from '@/components/common';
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
    <View>
      <FlatList
        horizontal
        pagingEnabled
        data={items}
        keyExtractor={(b) => String(b.id)}
        showsHorizontalScrollIndicator={false}
        onScroll={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / width))}
        scrollEventThrottle={32}
        renderItem={({ item: b }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${b.title}. ${b.subtitle}`}
            onPress={() => nav.push('Offer', { id: b.id })}
            style={{
              width,
              height: 226,
              paddingTop: 8,
              paddingLeft: 20,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <View style={{ flex: 1, gap: 8, zIndex: 1 }}>
              <AppText v="display" color="#fff">
                {b.title}
              </AppText>
              <AppText color="#d3ebe7">{b.subtitle}</AppText>
              <View style={styles.cta}>
                <AppText v="label" color="#0b5a54">
                  {b.button_text || 'See details'}
                </AppText>
              </View>
            </View>
            <View style={{ marginRight: -14, marginLeft: -8 }}>
              <BannerArt b={b} size={196} />
            </View>
          </Pressable>
        )}
      />
      <View style={styles.dots}>
        {items.map((b, i) => (
          <View
            key={b.id}
            style={{
              width: i === at ? 18 : 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: '#fff',
              opacity: i === at ? 1 : 0.4,
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cta: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: radius.full,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 4,
  },
  dots: { flexDirection: 'row', gap: 5, paddingLeft: 20 },
});
