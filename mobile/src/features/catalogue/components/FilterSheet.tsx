import { useState } from 'react';
import { View } from 'react-native';
import { ProductFilters, api } from '@/api/endpoints';
import { AppText, BottomSheet, Button, Chip, TextField } from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { useApp } from '@/state/AppProvider';
import { rupees } from '@/utils/format';

const BUDGETS: [string, string][] = [
  ['', '10000'],
  ['10000', '30000'],
  ['30000', '60000'],
  ['60000', '100000'],
  ['100000', ''],
];

const budgetName = ([a, b]: [string, string]) =>
  !a ? `Under ${rupees(b)}` : !b ? `Over ${rupees(a)}` : `${rupees(a)} to ${rupees(b)}`;

export function FilterSheet({
  value,
  base,
  onClose,
  onApply,
}: {
  value: ProductFilters;
  base: ProductFilters;
  onClose: () => void;
  onApply: (f: ProductFilters) => void;
}) {
  const { config } = useApp();
  const [f, set] = useState(value);
  const brands = useLoad('brands-featured', () => api.brands({ featured: true }));
  const roots = useLoad('roots', () => api.categories({ root: true }));
  const chosen = (f.brand ?? '').split(',').filter(Boolean);
  const flip = <K extends keyof ProductFilters>(k: K, v: ProductFilters[K]) =>
    set({ ...f, [k]: f[k] === v ? undefined : v });
  const block = (title: string, chips: React.ReactNode) => (
    <View style={{ gap: 10 }}>
      <AppText v="strong">{title}</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{chips}</View>
    </View>
  );
  const digits = (t: string) => t.replace(/\D/g, '') || undefined;
  return (
    <BottomSheet
      open
      onClose={onClose}
      title="Filter"
      footer={
        <>
          <Button tone="line" title="Clear" onPress={() => set({ ...base, ordering: f.ordering })} />
          <Button title="Show products" style={{ flex: 1 }} onPress={() => onApply(f)} />
        </>
      }
    >
      {block(
        'Price',
        BUDGETS.map((b) => {
          const on = (f.min_price ?? '') === b[0] && (f.max_price ?? '') === b[1];
          return (
            <Chip
              key={b.join()}
              label={budgetName(b)}
              on={on}
              onPress={() =>
                set({
                  ...f,
                  min_price: on ? undefined : b[0] || undefined,
                  max_price: on ? undefined : b[1] || undefined,
                })
              }
            />
          );
        }),
      )}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <TextField
            label="Lowest price"
            keyboardType="number-pad"
            value={f.min_price ?? ''}
            placeholder="₹"
            onChangeText={(t) => set({ ...f, min_price: digits(t) })}
          />
        </View>
        <View style={{ flex: 1 }}>
          <TextField
            label="Highest price"
            keyboardType="number-pad"
            value={f.max_price ?? ''}
            placeholder="₹"
            onChangeText={(t) => set({ ...f, max_price: digits(t) })}
          />
        </View>
      </View>
      {!base.category &&
        !!roots.data &&
        block(
          'Category',
          roots.data.results.map((k) => (
            <Chip
              key={k.slug}
              label={k.name}
              on={f.category === k.slug}
              onPress={() => flip('category', k.slug)}
            />
          )),
        )}
      {!base.brand &&
        !!brands.data &&
        block(
          'Brand',
          brands.data.results.map((b) => {
            const on = chosen.includes(b.slug);
            return (
              <Chip
                key={b.slug}
                label={b.name}
                on={on}
                onPress={() =>
                  set({
                    ...f,
                    brand:
                      (on ? chosen.filter((x) => x !== b.slug) : [...chosen, b.slug]).join(',') || undefined,
                  })
                }
              />
            );
          }),
        )}
      {block(
        'Show only',
        <>
          <Chip label="In stock" on={!!f.in_stock} onPress={() => flip('in_stock', true)} />
          {!base.on_sale && <Chip label="On sale" on={!!f.on_sale} onPress={() => flip('on_sale', true)} />}
        </>,
      )}
      {block(
        'Discount',
        ['5', '10', '15'].map((d) => (
          <Chip
            key={d}
            label={`${d}% or more`}
            on={f.min_discount === d}
            onPress={() => flip('min_discount', d)}
          />
        )),
      )}
      {block(
        'Rating',
        ['4', '3'].map((r) => (
          <Chip
            key={r}
            icon="ti-star"
            label={`${r} and up`}
            on={f.min_rating === r}
            onPress={() => flip('min_rating', r)}
          />
        )),
      )}
      {block(
        'Colour',
        ['Black', 'White', 'Silver', 'Blue', 'Grey'].map((k) => (
          <Chip key={k} label={k} on={f.color === k} onPress={() => flip('color', k)} />
        )),
      )}
      {!!config &&
        block(
          'Condition',
          config.choices.product_condition.map((k) => (
            <Chip
              key={k.value}
              label={k.label}
              on={f.condition === k.value}
              onPress={() => flip('condition', k.value)}
            />
          )),
        )}
    </BottomSheet>
  );
}
