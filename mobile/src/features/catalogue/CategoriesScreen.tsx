import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SubCategoryTile } from './components/SubCategoryTile';
import { api } from '@/api/endpoints';
import { CategoryNode } from '@/api/types';
import { AppText, AsyncView, Button, EmptyState, Icon, IconButton, Skeleton } from '@/components/common';
import { BannerArt } from '@/components/product';
import { useLoad } from '@/hooks/useData';
import { useAppNavigation } from '@/navigation/routes';
import { radius, useTheme } from '@/theme';

const productTotal = (n: CategoryNode): number =>
  n.product_count + n.children.reduce((t, k) => t + productTotal(k), 0);

export function CategoriesScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const inset = useSafeAreaInsets();
  const tree = useLoad('tree', api.categoryTree);
  const promos = useLoad('banners-category', () => api.banners('category'));
  const [picked, pick] = useState<string>();
  return (
    <View style={{ flex: 1, backgroundColor: c.page, paddingTop: inset.top + 6 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: 20,
          paddingRight: 8,
          paddingBottom: 8,
        }}
      >
        <AppText v="title" accessibilityRole="header" style={{ flex: 1 }}>
          Categories
        </AppText>
        <IconButton icon="ti-search" label="Search" onPress={() => nav.navigate('Search')} />
      </View>
      <AsyncView
        from={tree}
        skeleton={
          <View style={{ padding: 16 }}>
            <Skeleton style={{ height: 420 }} />
          </View>
        }
      >
        {(roots) => {
          const on = roots.find((r) => r.slug === picked) ?? roots[0];
          if (!on) return <EmptyState icon="ti-category" title="No categories yet" />;
          const open = (k: CategoryNode) =>
            nav.push('Products', { title: k.name, filters: { category: k.slug } });
          return (
            <View style={{ flex: 1, flexDirection: 'row' }}>
              <ScrollView
                style={{ width: 104, flexGrow: 0, flexShrink: 0 }}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
              >
                {roots.map((r) => {
                  const sel = r === on;
                  return (
                    <Pressable
                      key={r.id}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: sel }}
                      onPress={() => pick(r.slug)}
                      style={[styles.side, sel && { backgroundColor: c.card }]}
                    >
                      <View style={[styles.mark, { backgroundColor: sel ? c.brand : 'transparent' }]} />
                      <Icon name={r.icon} size={24} color={sel ? c.brandText : c.faint} />
                      <AppText
                        v={sel ? 'smallStrong' : 'small'}
                        color={sel ? c.text : c.soft}
                        style={{ textAlign: 'center' }}
                      >
                        {r.name}
                      </AppText>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <ScrollView
                key={on.id}
                style={{ flex: 1, backgroundColor: c.card, borderTopLeftRadius: radius.xl }}
                contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 28 }}
              >
                <AppText v="heading">{on.name}</AppText>
                {!!on.description && (
                  <AppText v="small" color={c.faint}>
                    {on.description}
                  </AppText>
                )}
                <Button title={`See all ${productTotal(on)}`} tone="soft" onPress={() => open(on)} />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                  {on.children.map((k) => (
                    <SubCategoryTile key={k.id} cat={k} count={productTotal(k)} onPress={() => open(k)} />
                  ))}
                </View>
                {on.slug === 'home-appliances' &&
                  promos.data?.map((b) => (
                    <Pressable
                      key={b.id}
                      accessibilityRole="button"
                      onPress={() => nav.push('Offer', { id: b.id })}
                      style={{
                        backgroundColor: c.accentSoft,
                        borderRadius: radius.l,
                        padding: 14,
                        paddingRight: 4,
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <AppText v="strong">{b.title}</AppText>
                        <AppText v="small" color={c.soft}>
                          {b.subtitle}
                        </AppText>
                      </View>
                      <BannerArt b={b} size={84} />
                    </Pressable>
                  ))}
              </ScrollView>
            </View>
          );
        }}
      </AsyncView>
    </View>
  );
}

const styles = StyleSheet.create({
  side: { alignItems: 'center', gap: 5, paddingVertical: 13, paddingHorizontal: 6 },
  mark: {
    position: 'absolute',
    left: 0,
    top: 14,
    bottom: 14,
    width: 4,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
});
