import { useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { FilterSheet } from './components/FilterSheet';
import { ProductFilters, api } from '@/api/endpoints';
import {
  AppText,
  BottomSheet,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  HorizontalRail,
  Icon,
  IconButton,
  ListRow,
  ScreenLayout,
  Skeleton,
} from '@/components/common';
import { ProductTile } from '@/components/product';
import { useLoad, usePages } from '@/hooks/useData';
import { ScreenProps, useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';
import { useTheme } from '@/theme';
import { plural } from '@/utils/format';

const activeFilters = (f: ProductFilters) =>
  (['min_price', 'condition', 'min_rating', 'min_discount', 'in_stock', 'on_sale', 'color'] as const).filter(
    (k) => f[k],
  ).length + (f.max_price && !f.min_price ? 1 : 0);

export function ProductListScreen({ route }: ScreenProps<'Products'>) {
  const { c } = useTheme();
  const { config } = useApp();
  const nav = useAppNavigation();
  const start = route.params.filters;
  const [filters, set] = useState<ProductFilters>(start);
  const [sheet, setSheet] = useState<'filter' | 'sort' | null>(null);
  const list = usePages(JSON.stringify(filters), (page) => api.products(filters, page));
  const hub = useLoad(`cat-${start.category ?? ''}`, async () =>
    start.category ? api.category(start.category) : null,
  );
  const brand = useLoad(`brand-${start.brand ?? ''}`, async () =>
    start.brand && !start.brand.includes(',') ? api.brand(start.brand) : null,
  );
  const sorts = config?.choices.product_ordering ?? [];
  const sort = sorts.find((o) => o.value === (filters.ordering ?? '-created_at'));
  const crumbs = hub.data?.breadcrumbs ?? [];
  const active = activeFilters(filters) + (filters.brand && filters.brand !== start.brand ? 1 : 0);
  return (
    <View style={{ flex: 1 }}>
      <ScreenLayout
        title={route.params.title}
        scroll={false}
        right={<IconButton icon="ti-search" label="Search" onPress={() => nav.navigate('Search')} />}
      >
        <FlatList
          data={list.items}
          numColumns={2}
          keyExtractor={(p) => p.id}
          columnWrapperStyle={{ gap: 10, paddingHorizontal: 16 }}
          contentContainerStyle={{ gap: 10, paddingBottom: 32 }}
          onEndReached={list.next}
          onEndReachedThreshold={0.6}
          renderItem={({ item }) => <ProductTile p={item} />}
          ListHeaderComponent={
            <View style={{ gap: 12, paddingBottom: 6 }}>
              {crumbs.length > 1 && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16 }}>
                  {crumbs.slice(0, -1).map((k) => (
                    <Pressable
                      key={k.slug}
                      accessibilityRole="link"
                      hitSlop={10}
                      onPress={() => nav.push('Products', { title: k.name, filters: { category: k.slug } })}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                    >
                      <AppText v="label" color={c.brandText}>
                        {k.name}
                      </AppText>
                      <Icon name="ti-chevron-right" size={14} color={c.faint} />
                    </Pressable>
                  ))}
                  <AppText v="small" color={c.faint}>
                    {crumbs[crumbs.length - 1].name}
                  </AppText>
                </View>
              )}
              {!!(hub.data?.description || brand.data?.description) && (
                <AppText color={c.soft} style={{ paddingHorizontal: 16 }}>
                  {hub.data?.description || brand.data?.description}
                </AppText>
              )}
              {!!hub.data?.children.length && (
                <HorizontalRail>
                  {hub.data.children.map((k) => (
                    <Chip
                      key={k.slug}
                      label={k.name}
                      icon={k.icon}
                      onPress={() => nav.push('Products', { title: k.name, filters: { category: k.slug } })}
                    />
                  ))}
                </HorizontalRail>
              )}
              <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, alignItems: 'center' }}>
                <AppText v="small" color={c.faint} style={{ flex: 1 }}>
                  {list.loading ? 'Loading' : plural(list.count, 'product')}
                </AppText>
                <Chip
                  icon="ti-arrows-sort"
                  label={sort && filters.ordering ? sort.label.replace('Price: ', '') : 'Sort'}
                  onPress={() => setSheet('sort')}
                />
                <Chip
                  icon="ti-adjustments-horizontal"
                  label={active ? `Filter (${active})` : 'Filter'}
                  on={active > 0}
                  onPress={() => setSheet('filter')}
                />
              </View>
            </View>
          }
          ListEmptyComponent={
            list.error ? (
              <ErrorState text={list.error} retry={list.retry} />
            ) : list.loading ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16 }}>
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} style={{ height: 210, width: '48%' }} />
                ))}
              </View>
            ) : (
              <EmptyState
                icon="ti-mood-empty"
                title="Nothing matches"
                note="Try fewer filters or a different search."
                action={active ? 'Clear filters' : undefined}
                onAction={() => set(start)}
              />
            )
          }
          ListFooterComponent={
            list.items.length && list.more ? (
              list.error ? (
                <ErrorState text={list.error} retry={list.retry} />
              ) : (
                <View style={{ padding: 16 }}>
                  <Button tone="soft" title="Show more" onPress={list.next} />
                </View>
              )
            ) : undefined
          }
        />
      </ScreenLayout>
      <BottomSheet open={sheet === 'sort'} onClose={() => setSheet(null)} title="Sort by">
        <Card style={{ paddingVertical: 4 }}>
          {sorts.map((o, i) => (
            <ListRow
              key={o.value}
              title={o.label}
              last={i === sorts.length - 1}
              onPress={() => {
                set({ ...filters, ordering: o.value });
                setSheet(null);
              }}
              right={o === sort ? <Icon name="ti-check" size={20} color={c.brandText} /> : <View />}
            />
          ))}
        </Card>
      </BottomSheet>
      {sheet === 'filter' && (
        <FilterSheet
          value={filters}
          base={start}
          onClose={() => setSheet(null)}
          onApply={(f) => {
            set(f);
            setSheet(null);
          }}
        />
      )}
    </View>
  );
}
