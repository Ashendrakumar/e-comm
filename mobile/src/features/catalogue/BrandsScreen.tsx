import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { api } from '@/api/endpoints';
import {
  AppText,
  Button,
  EmptyState,
  ErrorState,
  ScreenLayout,
  Skeleton,
  TextField,
} from '@/components/common';
import { usePages } from '@/hooks/useData';
import { useAppNavigation } from '@/navigation/routes';
import { radius, useTheme } from '@/theme';

export function BrandsScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setTerm(q.trim()), 250);
    return () => clearTimeout(t);
  }, [q]);
  const list = usePages(term, (page) => api.brands({ search: term }, page));
  const rows = useMemo(() => list.items, [list.items]);
  return (
    <ScreenLayout title="Brands" scroll={false}>
      <FlatList
        data={rows}
        numColumns={2}
        keyExtractor={(b) => b.slug}
        columnWrapperStyle={{ gap: 10 }}
        contentContainerStyle={{ gap: 10, padding: 16, paddingBottom: 32 }}
        onEndReached={list.next}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ marginBottom: 6 }}>
            <TextField label="Find a brand" value={q} onChangeText={setQ} autoCorrect={false} />
          </View>
        }
        renderItem={({ item: b }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => nav.push('Products', { title: b.name, filters: { brand: b.slug } })}
            style={({ pressed }) => ({
              flex: 1,
              maxWidth: '49%',
              height: 76,
              backgroundColor: c.card,
              borderRadius: radius.l,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <AppText v="heading" numberOfLines={1}>
              {b.name}
            </AppText>
          </Pressable>
        )}
        ListEmptyComponent={
          list.error ? (
            <ErrorState text={list.error} retry={list.retry} />
          ) : list.loading ? (
            <Skeleton style={{ height: 300 }} />
          ) : (
            <EmptyState icon="ti-tag" title="No brand by that name" />
          )
        }
        ListFooterComponent={
          rows.length && list.more ? <Button tone="soft" title="Show more" onPress={list.next} /> : undefined
        }
      />
    </ScreenLayout>
  );
}
