import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { KeyPoints } from './KeyPoints';
import { RatingSummary } from './RatingSummary';
import { ReviewCard } from './ReviewCard';
import { SpecTable } from './SpecTable';
import { api } from '@/api/endpoints';
import { ProductDetail } from '@/api/types';
import {
  Accordion,
  AppText,
  Button,
  Card,
  Chip,
  HorizontalRail,
  Icon,
  RichText,
  Section,
  StarRating,
} from '@/components/common';
import { ProductPicture, ProductPrice, ProductShelf } from '@/components/product';
import { useLoad } from '@/hooks/useData';
import { useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';
import { radius, useTheme } from '@/theme';
import { describe, leafName, plural, rupees } from '@/utils/format';

export function ProductDetails({ p }: { p: ProductDetail }) {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const { compare } = useApp();
  const [vid, setVid] = useState(p.variants[0]?.id);
  const [shot, setShot] = useState(0);
  const variant = p.variants.find((v) => v.id === vid);
  const images = [...p.images]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.order - b.order)
    .map((i) => i.image);
  if (variant?.image) images.unshift(variant.image);
  const related = useLoad(`r-${p.slug}`, () => api.related(p.slug));
  const { blocks, points } = describe(p.description);
  const extra = Number(variant?.price_modifier ?? 0);
  const facts = [
    ['Warranty', p.warranty],
    ['Colour', variant?.name || p.color],
    ['Weight', p.weight ? `${Number(p.weight)} kg` : ''],
    ['SKU', p.sku],
  ].filter((f) => f[1]);
  return (
    <View style={{ gap: 26 }}>
      <View style={{ paddingHorizontal: 16, gap: 14 }}>
        <ProductPicture
          p={p}
          color={variant?.name}
          uri={images[shot]}
          style={{ width: '100%', aspectRatio: 1.08, borderRadius: radius.xl }}
          pad="12%"
        />
        {images.length > 1 && (
          <HorizontalRail style={{ marginHorizontal: -16 }}>
            {images.map((u, i) => (
              <Pressable
                key={u}
                accessibilityLabel={`Photo ${i + 1}`}
                onPress={() => setShot(i)}
                style={{
                  borderWidth: 2,
                  borderColor: i === shot ? c.brand : 'transparent',
                  borderRadius: radius.m + 2,
                }}
              >
                <ProductPicture p={p} uri={u} style={{ width: 60, height: 60 }} />
              </Pressable>
            ))}
          </HorizontalRail>
        )}
        <View style={{ gap: 6 }}>
          <Pressable
            accessibilityRole="link"
            hitSlop={8}
            disabled={!p.brand_slug}
            onPress={() => nav.push('Products', { title: p.brand!, filters: { brand: p.brand_slug! } })}
          >
            <AppText v="label" color={c.brandText}>
              {p.brand}
            </AppText>
          </Pressable>
          <AppText v="title" accessibilityRole="header">
            {p.name}
          </AppText>
          {p.review_count > 0 && (
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => nav.push('Reviews', { slug: p.slug, name: p.name })}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
            >
              <StarRating value={p.average_rating} size={16} />
              <AppText v="label">{p.average_rating.toFixed(1)}</AppText>
              <AppText v="small" color={c.faint}>
                {plural(p.review_count, 'review')}
              </AppText>
            </Pressable>
          )}
        </View>
        <View style={{ gap: 4 }}>
          <ProductPrice
            big
            p={extra ? { ...p, effective_price: variant!.price, sale_price: null, discount_percent: 0 } : p}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon
              name={p.is_in_stock ? 'ti-circle-check' : 'ti-circle-x'}
              size={17}
              color={p.is_in_stock ? c.good : c.bad}
            />
            <AppText v="label" color={p.is_in_stock ? c.good : c.bad}>
              {!p.is_in_stock ? 'Out of stock' : p.is_low_stock ? `Only ${p.stock} left` : 'In stock'}
            </AppText>
            {!extra && Number(p.savings_amount) > 0 && (
              <AppText v="small" color={c.faint}>
                You save {rupees(p.savings_amount)}
              </AppText>
            )}
          </View>
        </View>
        {p.variants.length > 1 && (
          <View style={{ gap: 8 }}>
            <AppText v="strong">Options</AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {p.variants.map((v) => (
                <Chip
                  key={v.id}
                  label={v.name}
                  on={v.id === vid}
                  onPress={() => {
                    setVid(v.id);
                    setShot(0);
                  }}
                />
              ))}
            </View>
          </View>
        )}
        {!!p.short_description && (
          <AppText color={c.soft} style={{ lineHeight: 23 }}>
            {p.short_description}
          </AppText>
        )}
        {compare.length > 1 && compare.includes(p.id) && (
          <Button
            tone="soft"
            icon="ti-scale"
            title={`Compare ${compare.length} products`}
            onPress={() => nav.navigate('Compare')}
          />
        )}
      </View>
      {points.length > 0 && <KeyPoints points={points} />}
      <Section title="Details">
        <SpecTable rows={[...facts, ...p.specifications.map((x) => [x.name, x.value])]} />
      </Section>
      {blocks.length > 0 &&
        blocks
          .map((b) => b.text)
          .join(' ')
          .trim() !== p.short_description.trim() && (
          <Section title="About this product">
            <View style={{ paddingHorizontal: 16 }}>
              <RichText blocks={blocks} />
            </View>
          </Section>
        )}
      {!!related.data && (
        <ProductShelf title="Goes well with" items={related.data.frequently_viewed_together} />
      )}
      <Section
        title="Reviews"
        action={p.review_count > 0 ? 'See all' : undefined}
        onAction={() => nav.push('Reviews', { slug: p.slug, name: p.name })}
      >
        <View style={{ paddingHorizontal: 16, gap: 10 }}>
          {p.review_count > 0 ? (
            <>
              <RatingSummary average={p.average_rating} distribution={p.rating_distribution} />
              {p.reviews.slice(0, 2).map((r) => (
                <ReviewCard key={r.id} r={r} />
              ))}
            </>
          ) : (
            <AppText color={c.soft}>No reviews yet. Tell other shoppers what you think.</AppText>
          )}
          <Button
            tone="soft"
            icon="ti-pencil"
            title="Write a review"
            onPress={() => nav.push('WriteReview', { slug: p.slug, name: p.name })}
          />
        </View>
      </Section>
      {p.faqs.length > 0 && (
        <Section title="Questions and answers">
          <Card style={{ marginHorizontal: 16, paddingVertical: 4 }}>
            {p.faqs.map((f, i) => (
              <Accordion key={f.question} q={f.question} a={f.answer} last={i === p.faqs.length - 1} />
            ))}
          </Card>
        </Section>
      )}
      {!!related.data && (
        <>
          <ProductShelf
            title="Similar products"
            items={related.data.related}
            onAll={() =>
              nav.push('Products', { title: leafName(p.category), filters: { category: p.category_slug } })
            }
          />
          <ProductShelf
            title={`Popular in ${leafName(p.category)}`}
            items={related.data.popular_in_category}
          />
          <ProductShelf
            title={`More from ${p.brand}`}
            items={related.data.same_brand}
            onAll={
              p.brand_slug
                ? () => nav.push('Products', { title: p.brand!, filters: { brand: p.brand_slug! } })
                : undefined
            }
          />
        </>
      )}
    </View>
  );
}
