import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { api } from '@/api/endpoints';
import {
  AppText,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  ScreenLayout,
  TextField,
} from '@/components/common';
import { ProductPicture } from '@/components/product';
import { useLoad } from '@/hooks/useData';
import { useAppNavigation } from '@/navigation/routes';
import { useTheme } from '@/theme';
import { rupees } from '@/utils/format';

export function SearchScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setTerm(q.trim()), 250);
    return () => clearTimeout(t);
  }, [q]);
  const found = useLoad(`s-${term}`, async () => (term.length < 2 ? null : api.suggest(term)));
  const go = (search: string) =>
    search.trim() &&
    nav.push('Products', { title: `“${search.trim()}”`, filters: { search: search.trim() } });
  const d = found.data;
  const none = d && !d.products.length && !d.brands.length && !d.categories.length;
  return (
    <ScreenLayout title="Search">
      <TextField
        label="What are you looking for?"
        value={q}
        onChangeText={setQ}
        autoFocus
        returnKeyType="search"
        onSubmitEditing={() => go(q)}
        placeholder="iPhone, OLED, Sony"
        autoCorrect={false}
      />
      {term.length < 2 && (
        <View style={{ gap: 10 }}>
          <AppText v="strong">Popular searches</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {['iPhone', 'OLED', 'MacBook', 'Headphones', 'Router', 'Front load', 'PlayStation'].map((k) => (
              <Chip key={k} label={k} onPress={() => go(k)} />
            ))}
          </View>
        </View>
      )}
      {found.error && <ErrorState text={found.error} retry={found.reload} />}
      {none && (
        <EmptyState
          icon="ti-search"
          title={`Nothing found for “${term}”`}
          note="Check the spelling, or search for a brand or type of product."
        />
      )}
      {!!d && !none && (
        <>
          {(d.categories.length > 0 || d.brands.length > 0) && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {d.categories.map((k) => (
                <Chip
                  key={`c${k.slug}`}
                  icon="ti-category"
                  label={k.name}
                  onPress={() => nav.push('Products', { title: k.name, filters: { category: k.slug } })}
                />
              ))}
              {d.brands.map((k) => (
                <Chip
                  key={`b${k.slug}`}
                  icon="ti-tag"
                  label={k.name}
                  onPress={() => nav.push('Products', { title: k.name, filters: { brand: k.slug } })}
                />
              ))}
            </View>
          )}
          <Card style={{ paddingVertical: 4 }}>
            {d.products.map((p, i) => (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                onPress={() => nav.push('Product', { slug: p.slug })}
                style={{
                  flexDirection: 'row',
                  gap: 12,
                  alignItems: 'center',
                  paddingVertical: 10,
                  borderBottomWidth: i === d.products.length - 1 ? 0 : StyleSheet.hairlineWidth,
                  borderColor: c.border,
                }}
              >
                <ProductPicture p={p} style={{ width: 56, height: 56 }} />
                <View style={{ flex: 1 }}>
                  <AppText v="strong" numberOfLines={2}>
                    {p.name}
                  </AppText>
                  <AppText v="small" color={c.faint}>
                    {rupees(p.effective_price)}
                  </AppText>
                </View>
              </Pressable>
            ))}
          </Card>
          <Button tone="soft" title={`See all results for “${term}”`} onPress={() => go(term)} />
        </>
      )}
    </ScreenLayout>
  );
}
