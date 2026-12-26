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
  const trustItems = [
    { icon: 'ti-truck', title: 'Free Delivery', detail: 'On orders above ₹999', tint: '#0f766e' },
    { icon: 'ti-shield-check', title: 'Genuine Products', detail: '100% authentic brands', tint: '#15803d' },
    { icon: 'ti-refresh', title: 'Easy Returns', detail: '7-day hassle-free', tint: '#c2410c' },
    {
      icon: 'ti-headset',
      title: 'Expert Support',
      detail: config?.store.working_hours?.trim() || 'Here to help',
      tint: '#7c3aed',
    },
  ];
  return (
    <ScrollView
      style={{ backgroundColor: c.page }}
      contentContainerStyle={{ paddingBottom: 28 }}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={false} onRefresh={home.reload} />}
    >
      {focused && <StatusBar style="light" />}
      <View style={[styles.heroWrap, { backgroundColor: c.field, paddingTop: inset.top + 6 }]}>
        <View style={styles.heroGlow} />
        <View style={styles.heroGlowTwo} />
        <View style={styles.topBar}>
          <View style={{ flex: 1 }}>
            <AppText style={styles.kicker} color="#bfe7e1" numberOfLines={1}>
              {config?.store.tagline?.trim() || 'WELCOME'}
            </AppText>
            <AppText v="title" color="#fff" style={{ fontSize: 26, lineHeight: 30 }}>
              {config?.store.name ?? 'Store'}
            </AppText>
          </View>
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
          <AppText color={c.faint} style={{ flex: 1 }}>
            Search phones, TVs, brands
          </AppText>
          <View style={[styles.searchPill, { backgroundColor: c.brandSoft }]}>
            <Icon name="ti-arrow-right" size={16} color={c.brandText} />
          </View>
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
          <View style={{ gap: 28, paddingTop: 16 }}>
            <View style={[styles.trustStrip, { backgroundColor: c.card, borderColor: c.border }]}>
              {trustItems.map((item, i) => (
                <View
                  key={item.title}
                  style={[
                    styles.trustItem,
                    i % 2 === 0 && { borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: c.border },
                    i < 2 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.border },
                  ]}
                >
                  <View style={[styles.trustIcon, { backgroundColor: `${item.tint}18` }]}>
                    <Icon name={item.icon} size={18} color={item.tint} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText v="smallStrong" numberOfLines={1}>
                      {item.title}
                    </AppText>
                    <AppText style={styles.trustDetail} color={c.faint} numberOfLines={1}>
                      {item.detail}
                    </AppText>
                  </View>
                </View>
              ))}
            </View>

            <Section
              title="Shop by category"
              eyebrow="Browse"
              subtitle="Find what you need, fast"
              action="View all"
              onAction={() => nav.popTo('Tabs', { screen: 'Shop' })}
            >
              <HorizontalRail gap={6}>
                {h.featured_categories.map((k) => (
                  <CategoryTile key={k.id} cat={k} />
                ))}
              </HorizontalRail>
            </Section>

            <ProductShelf
              title="Biggest savings"
              items={h.deals}
              onAll={all('On sale', { on_sale: true })}
            />

            <ProductShelf
              title="Trending now"
              items={h.trending_products}
              onAll={all('Trending now', { trending: true })}
            />

            {!!h.promo_banners.length && (
              <Section title="Offers for you" eyebrow="Special deals" subtitle="Handpicked deals worth a look">
                <View style={{ gap: 12 }}>
                  {h.promo_banners[0] && (
                    <PromoCard
                      b={h.promo_banners[0]}
                      wide
                      onPress={() => nav.push('Offer', { id: h.promo_banners[0].id })}
                    />
                  )}
                  {h.promo_banners.length > 1 && (
                    <HorizontalRail gap={12}>
                      {h.promo_banners.slice(1).map((b) => (
                        <PromoCard key={b.id} b={b} onPress={() => nav.push('Offer', { id: b.id })} />
                      ))}
                    </HorizontalRail>
                  )}
                </View>
              </Section>
            )}

            <Section
              title="Shop by brand"
              eyebrow="Top brands"
              action="All brands"
              onAction={() => nav.navigate('Brands')}
            >
              <HorizontalRail>
                {h.featured_brands.map((b) => (
                  <Pressable
                    key={b.id}
                    accessibilityRole="button"
                    onPress={all(b.name, { brand: b.slug })}
                    style={({ pressed }) => [
                      styles.brand,
                      { backgroundColor: c.card, borderColor: c.border, opacity: pressed ? 0.75 : 1 },
                    ]}
                  >
                    {b.logo ? (
                      <RemoteImage uri={b.logo} fit="contain" alt={b.name} style={{ width: 72, height: 32 }} />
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

            <View style={[styles.servicesPanel, { backgroundColor: c.fieldDeep }]}>
              <View style={{ paddingHorizontal: 20, gap: 6 }}>
                <AppText style={styles.kicker} color="#9dd9d2">
                  WHAT WE DO
                </AppText>
                <AppText v="title" color="#fff" style={{ fontSize: 24, lineHeight: 30 }}>
                  We also help with
                </AppText>
                <AppText color="#cfe8e5">
                  From choosing the right product to setup and support.
                </AppText>
              </View>
              <HorizontalRail gap={10}>
                {h.services.map((x) => (
                  <Pressable
                    key={x.id}
                    accessibilityRole="button"
                    accessibilityLabel={x.title}
                    onPress={() => nav.push('Service', { slug: x.slug })}
                    style={({ pressed }) => [styles.serviceCard, { opacity: pressed ? 0.82 : 1 }]}
                  >
                    <View style={styles.serviceIcon}>
                      <Icon name={x.icon} size={24} color="#fff" />
                    </View>
                    <AppText v="strong" color="#fff" numberOfLines={2}>
                      {x.title}
                    </AppText>
                    <AppText v="small" color="#cfe8e5" numberOfLines={1}>
                      {x.price_info}
                    </AppText>
                    <View style={styles.serviceArrow}>
                      <Icon name="ti-arrow-right" size={15} color="#fff" />
                    </View>
                  </Pressable>
                ))}
              </HorizontalRail>
              <Pressable
                accessibilityRole="button"
                onPress={() => nav.popTo('Tabs', { screen: 'Services' })}
                style={styles.servicesCta}
              >
                <AppText v="label" color="#0b5a54">
                  Explore all services
                </AppText>
                <Icon name="ti-arrow-right" size={16} color="#0b5a54" />
              </Pressable>
            </View>

            <ProductShelf
              title="Featured picks"
              items={h.featured_products}
              onAll={all('Featured', { featured: true })}
            />

            <WhyChooseUs reasons={h.why_choose_us.slice(0, 5)} />

            {!!h.testimonials.length && (
              <Section
                title="What customers say"
                eyebrow="Customer stories"
                subtitle="Real feedback from real buyers"
                action="Read all"
                onAction={() => nav.navigate('Testimonials')}
              >
                <HorizontalRail gap={12}>
                  {h.testimonials.map((t) => (
                    <Card key={t.id} style={[styles.testimonial, { borderColor: c.border }]}>
                      <View style={styles.quoteMark}>
                        <AppText style={{ fontSize: 34, lineHeight: 34, fontWeight: '700' }} color={c.brandSoft}>
                          “
                        </AppText>
                      </View>
                      <StarRating value={t.rating} />
                      <AppText numberOfLines={4} color={c.soft} style={{ lineHeight: 21 }}>
                        {t.content}
                      </AppText>
                      <View style={styles.testimonialFooter}>
                        <View style={[styles.avatar, { backgroundColor: c.brandSoft }]}>
                          <AppText v="smallStrong" color={c.brandText}>
                            {t.name.slice(0, 1).toUpperCase()}
                          </AppText>
                        </View>
                        <View style={{ flex: 1 }}>
                          <AppText v="smallStrong" numberOfLines={1}>
                            {t.name}
                          </AppText>
                          {!!t.designation && (
                            <AppText v="small" color={c.faint} numberOfLines={1}>
                              {t.designation}
                            </AppText>
                          )}
                        </View>
                      </View>
                    </Card>
                  ))}
                </HorizontalRail>
              </Section>
            )}

            <Section
              title="Where we serve"
              eyebrow="Coverage"
              subtitle="Delivery, installation & support across Gujarat"
              action="Check pincode"
              onAction={() => nav.navigate('Areas')}
            >
              <HorizontalRail>
                {h.serving_areas.map((a) => (
                  <Pressable
                    key={a.id}
                    accessibilityRole="button"
                    onPress={() => nav.push('Area', { slug: a.slug })}
                    style={({ pressed }) => [
                      styles.area,
                      { backgroundColor: c.card, borderColor: c.border, opacity: pressed ? 0.75 : 1 },
                    ]}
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
  heroWrap: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingBottom: 16,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -40,
    right: -20,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(94,234,212,0.12)',
  },
  heroGlowTwo: {
    position: 'absolute',
    top: 120,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(251,146,60,0.10)',
  },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 8, gap: 2 },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginBottom: 4 },
  search: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
    height: 50,
    borderRadius: radius.full,
    paddingLeft: 18,
    paddingRight: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchPill: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustStrip: {
    marginHorizontal: 16,
    marginTop: -6,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
  },
  trustItem: {
    width: '50%',
    paddingHorizontal: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  trustIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustDetail: { fontSize: 11, lineHeight: 15, marginTop: 1 },
  brand: {
    height: 64,
    minWidth: 110,
    borderRadius: radius.l,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  servicesPanel: {
    marginHorizontal: 16,
    borderRadius: 28,
    paddingVertical: 22,
    gap: 18,
    overflow: 'hidden',
  },
  serviceCard: {
    width: 170,
    minHeight: 150,
    borderRadius: 18,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    gap: 8,
  },
  serviceIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  serviceArrow: {
    marginTop: 'auto',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  servicesCta: {
    alignSelf: 'flex-start',
    marginLeft: 20,
    backgroundColor: '#fff',
    borderRadius: radius.full,
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  testimonial: { width: 280, gap: 10, borderWidth: 1, paddingTop: 18 },
  quoteMark: { position: 'absolute', top: 8, right: 16 },
  testimonialFooter: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  area: {
    height: 46,
    borderRadius: radius.full,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    borderWidth: 1,
  },
});
