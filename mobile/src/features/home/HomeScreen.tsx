import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CategoryTile } from './components/CategoryTile';
import { HeroCarousel } from './components/HeroCarousel';
import { NewsletterForm } from './components/NewsletterForm';
import { PromoCard } from './components/PromoCard';
import { WhyChooseUs } from './components/WhyChooseUs';
import { isSample } from '@/api/client';
import { api } from '@/api/endpoints';
import {
  AppText,
  AsyncView,
  Card,
  HorizontalRail,
  Icon,
  IconButton,
  RemoteImage,
  Section,
  Skeleton,
  StarRating,
} from '@/components/common';
import { ProductShelf } from '@/components/product';
import { useLoad } from '@/hooks/useData';
import { useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';
import { radius, useTheme } from '@/theme';

export function HomeScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const inset = useSafeAreaInsets();
  const { config, compare } = useApp();
  const home = useLoad('home', api.home);
  const focused = useIsFocused();
  const all = (title: string, filters: object) => () => nav.push('Products', { title, filters });
  return (
    <ScrollView
      style={{ backgroundColor: c.page }}
      contentContainerStyle={{ paddingBottom: 28 }}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={false} onRefresh={home.reload} />}
    >
      {focused && <StatusBar style="light" />}
      <View
        style={{
          backgroundColor: c.field,
          borderBottomLeftRadius: 28,
          borderBottomRightRadius: 28,
          paddingTop: inset.top + 6,
          paddingBottom: 14,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 8 }}>
          <AppText v="title" color="#fff" style={{ flex: 1 }}>
            {config?.store.name ?? 'TechZone'}
          </AppText>
          <IconButton
            icon="ti-map-pin"
            label="Areas we serve"
            color="#fff"
            onPress={() => nav.navigate('Areas')}
          />
          <IconButton
            icon="ti-scale"
            label="Compare products"
            color="#fff"
            badge={compare.length}
            onPress={() => nav.navigate('Compare')}
          />
        </View>
        <Pressable
          accessibilityRole="search"
          accessibilityLabel="Search products"
          onPress={() => nav.navigate('Search')}
          style={[styles.search, { backgroundColor: c.card }]}
        >
          <Icon name="ti-search" size={20} color={c.faint} />
          <AppText color={c.faint}>Search phones, TVs, brands</AppText>
        </Pressable>
        {home.data ? <HeroCarousel items={home.data.hero_banners} /> : <View style={{ height: 232 }} />}
      </View>
      <AsyncView
        from={home}
        skeleton={
          <View style={{ padding: 16, gap: 14 }}>
            <Skeleton style={{ height: 96 }} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Skeleton style={{ height: 210, flex: 1 }} />
              <Skeleton style={{ height: 210, flex: 1 }} />
            </View>
          </View>
        }
      >
        {(h) => (
          <View style={{ gap: 28, paddingTop: 20 }}>
            <HorizontalRail gap={6}>
              {h.featured_categories.map((k) => (
                <CategoryTile key={k.id} cat={k} />
              ))}
            </HorizontalRail>
            <ProductShelf title="Biggest savings" items={h.deals} onAll={all('On sale', { on_sale: true })} />
            <ProductShelf
              title="Trending now"
              items={h.trending_products}
              onAll={all('Trending now', { trending: true })}
            />
            {h.promo_banners.map((b) => (
              <PromoCard key={b.id} b={b} onPress={() => nav.push('Offer', { id: b.id })} />
            ))}
            <Section title="Shop by brand" action="All brands" onAction={() => nav.navigate('Brands')}>
              <HorizontalRail>
                {h.featured_brands.map((b) => (
                  <Pressable
                    key={b.id}
                    accessibilityRole="button"
                    onPress={all(b.name, { brand: b.slug })}
                    style={({ pressed }) => [
                      styles.brand,
                      { backgroundColor: c.card, opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    {b.logo ? (
                      <RemoteImage
                        uri={b.logo}
                        fit="contain"
                        alt={b.name}
                        style={{ width: 72, height: 32 }}
                      />
                    ) : (
                      <AppText v="heading">{b.name}</AppText>
                    )}
                  </Pressable>
                ))}
              </HorizontalRail>
            </Section>
            <ProductShelf
              title="New arrivals"
              items={h.new_arrivals}
              onAll={all('New arrivals', { new_arrival: true })}
            />
            <Section
              title="We also help with"
              action="All services"
              onAction={() => nav.popTo('Tabs', { screen: 'Services' })}
            >
              <HorizontalRail gap={10}>
                {h.services.map((x) => (
                  <Card
                    key={x.id}
                    label={x.title}
                    onPress={() => nav.push('Service', { slug: x.slug })}
                    style={{ width: 190, gap: 8 }}
                  >
                    <Icon name={x.icon} size={28} color={c.brandText} />
                    <AppText v="strong">{x.title}</AppText>
                    <AppText v="small" color={c.faint}>
                      {x.price_info}
                    </AppText>
                  </Card>
                ))}
              </HorizontalRail>
            </Section>
            <ProductShelf
              title="Featured"
              items={h.featured_products}
              onAll={all('Featured', { featured: true })}
            />
            <WhyChooseUs reasons={h.why_choose_us.slice(0, 5)} />
            {!!h.testimonials.length && (
              <Section
                title="What customers say"
                action="Read all"
                onAction={() => nav.navigate('Testimonials')}
              >
                <HorizontalRail gap={10}>
                  {h.testimonials.map((t) => (
                    <Card key={t.id} style={{ width: 268, gap: 8 }}>
                      <StarRating value={t.rating} />
                      <AppText numberOfLines={4} color={c.soft}>
                        {t.content}
                      </AppText>
                      <AppText v="smallStrong">
                        {t.name},{' '}
                        <AppText v="small" color={c.faint}>
                          {t.designation}
                        </AppText>
                      </AppText>
                    </Card>
                  ))}
                </HorizontalRail>
              </Section>
            )}
            <Section title="Where we serve" action="Check pincode" onAction={() => nav.navigate('Areas')}>
              <HorizontalRail>
                {h.serving_areas.map((a) => (
                  <Pressable
                    key={a.id}
                    accessibilityRole="button"
                    onPress={() => nav.push('Area', { slug: a.slug })}
                    style={[styles.area, { backgroundColor: c.card }]}
                  >
                    <Icon name="ti-map-pin" size={17} color={c.brandText} />
                    <AppText v="label">{a.city}</AppText>
                  </Pressable>
                ))}
              </HorizontalRail>
            </Section>
            <NewsletterForm />
            {isSample && (
              <AppText v="small" color={c.faint} style={{ textAlign: 'center', paddingHorizontal: 24 }}>
                Sample store: products, reviews and offers are examples, and nothing you send reaches a real
                shop.
              </AppText>
            )}
          </View>
        )}
      </AsyncView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  search: {
    marginHorizontal: 16,
    marginTop: 6,
    height: 48,
    borderRadius: radius.full,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brand: {
    height: 60,
    minWidth: 104,
    borderRadius: radius.l,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  area: {
    height: 44,
    borderRadius: radius.full,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
});
