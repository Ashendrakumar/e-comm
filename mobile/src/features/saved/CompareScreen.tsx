import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { CompareLine } from './components/CompareLine';
import { api } from '@/api/endpoints';
import { AppText, AsyncView, Chip, EmptyState, IconButton, Notice, ScreenLayout } from '@/components/common';
import { ProductPicture, ProductPrice } from '@/components/product';
import { useLoad } from '@/hooks/useData';
import { useAppNavigation } from '@/navigation/routes';
import { useFrameWidth } from '@/preview/frame';
import { MAX_COMPARE, useApp } from '@/state/AppProvider';
import { useTheme } from '@/theme';

export function CompareScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const width = useFrameWidth();
  const { compare, toggleCompare, clearCompare } = useApp();
  const [onlyDiff, setOnlyDiff] = useState(false);
  const from = useLoad(`cmp-${compare.join()}`, () => api.compare(compare));
  if (!compare.length)
    return (
      <ScreenLayout title="Compare">
        <EmptyState
          icon="ti-scale"
          title="Pick products to compare"
          note={`Open a product and tap the scales. You can compare up to ${MAX_COMPARE}.`}
          action="Browse categories"
          onAction={() => nav.popTo('Tabs', { screen: 'Shop' })}
        />
      </ScreenLayout>
    );
  return (
    <ScreenLayout
      title="Compare"
      right={
        <Pressable
          accessibilityRole="button"
          onPress={clearCompare}
          hitSlop={10}
          style={{ paddingHorizontal: 12 }}
        >
          <AppText v="label" color={c.brandText}>
            Clear
          </AppText>
        </Pressable>
      }
    >
      <AsyncView from={from}>
        {(d) => {
          const n = d.products.length;
          const col = Math.max(116, (width - 32) / Math.max(n, 2));
          const rows = [...d.general_rows, ...d.spec_rows].filter((r) => !onlyDiff || r.differs);
          return (
            <>
              {n < 2 ? (
                <Notice>Add one more product to see the differences side by side.</Notice>
              ) : (
                <View style={{ flexDirection: 'row' }}>
                  <Chip label="Only differences" on={onlyDiff} onPress={() => setOnlyDiff(!onlyDiff)} />
                </View>
              )}
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View>
                  <View style={{ flexDirection: 'row' }}>
                    {d.products.map((p) => (
                      <View key={p.id} style={{ width: col, paddingRight: 8, gap: 6 }}>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => nav.push('Product', { slug: p.slug })}
                          style={{ gap: 6 }}
                        >
                          <ProductPicture p={p} style={{ width: '100%', aspectRatio: 1 }} />
                          <AppText v="strong" numberOfLines={3} style={{ minHeight: 63 }}>
                            {p.name}
                          </AppText>
                        </Pressable>
                        <ProductPrice p={{ ...p, sale_price: null }} />
                        <AppText v="smallStrong" color={c.good} style={{ minHeight: 18 }}>
                          {d.price_differs && d.best_price === p.effective_price ? 'Lowest price' : ''}
                        </AppText>
                        <View style={{ position: 'absolute', right: 12, top: 4 }}>
                          <IconButton
                            size={34}
                            bg={c.card}
                            icon="ti-x"
                            label={`Remove ${p.name}`}
                            onPress={() => toggleCompare(p.id)}
                          />
                        </View>
                      </View>
                    ))}
                  </View>
                  {rows.map((r) => (
                    <CompareLine key={r.label} r={r} col={col} on={n > 1 && r.differs} />
                  ))}
                </View>
              </ScrollView>
            </>
          );
        }}
      </AsyncView>
    </ScreenLayout>
  );
}
