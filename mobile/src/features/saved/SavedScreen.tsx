import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { api } from '@/api/endpoints';
import { ProductCard } from '@/api/types';
import { AppText, AsyncView, EmptyState, Notice, ScreenLayout, Skeleton } from '@/components/common';
import { ProductTile } from '@/components/product';
import { useLoad } from '@/hooks/useData';
import { useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';
import { plural } from '@/utils/format';

/** Every page of a list, for collections capped by the API (wishlist 200, ids 100). */
async function loadAllPages<X>(load: (page: number) => Promise<{ results: X[]; next: string | null }>) {
  const all: X[] = [];
  for (let page = 1, more = true; more && page <= 10; page++) {
    const r = await load(page);
    all.push(...r.results);
    more = !!r.next;
  }
  return all;
}

export function SavedScreen() {
  const nav = useAppNavigation();
  const { user, wish, ready } = useApp();
  const [visit, setVisit] = useState(0);
  useFocusEffect(useCallback(() => setVisit((v) => v + 1), [])); // load again on every visit
  const list = useLoad(`${user?.id ?? 'guest'}-${visit}-${ready}`, async (): Promise<ProductCard[]> => {
    if (!ready || (!user && !wish.length)) return [];
    if (user) return (await loadAllPages((p) => api.wishlist(p))).map((x) => x.product);
    const cards = await loadAllPages((p) => api.products({ ids: wish.slice(0, 100).join(',') }, p));
    return [...cards].sort((a, b) => wish.indexOf(a.id) - wish.indexOf(b.id));
  });
  const items = list.data?.filter((p) => wish.includes(p.id));
  return (
    <ScreenLayout title="Saved" back={false} scroll={false}>
      <FlatList
        data={items ?? []}
        numColumns={2}
        keyExtractor={(p) => p.id}
        columnWrapperStyle={{ gap: 10 }}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        renderItem={({ item }) => <ProductTile p={item} />}
        ListHeaderComponent={
          items?.length ? (
            <View style={{ gap: 10, marginBottom: 4 }}>
              <AppText>{plural(items.length, 'product')}</AppText>
              {!user && (
                <Pressable accessibilityRole="button" onPress={() => nav.navigate('Login')}>
                  <Notice icon="ti-user">
                    Saved on this phone only. Sign in to keep them with your account.
                  </Notice>
                </Pressable>
              )}
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <AsyncView
            from={list}
            skeleton={
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Skeleton style={{ height: 260, flex: 1 }} />
                <Skeleton style={{ height: 260, flex: 1 }} />
              </View>
            }
          >
            {() => (
              <EmptyState
                icon="ti-heart"
                title="Nothing saved yet"
                note="Tap the heart on a product to keep it here."
                action="Browse categories"
                onAction={() => nav.popTo('Tabs', { screen: 'Shop' })}
              />
            )}
          </AsyncView>
        }
      />
    </ScreenLayout>
  );
}
