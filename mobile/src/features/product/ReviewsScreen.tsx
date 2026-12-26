import { useState } from 'react';
import { ReviewCard } from './components/ReviewCard';
import { api } from '@/api/endpoints';
import {
  AppText,
  Button,
  Chip,
  EmptyState,
  ErrorState,
  HorizontalRail,
  ScreenLayout,
  Skeleton,
} from '@/components/common';
import { usePages } from '@/hooks/useData';
import { ScreenProps, useAppNavigation } from '@/navigation/routes';

const SORTS = [
  ['recent', 'Newest'],
  ['helpful', 'Most helpful'],
  ['rating_high', 'Highest'],
  ['rating_low', 'Lowest'],
];

export function ReviewsScreen({ route }: ScreenProps<'Reviews'>) {
  const { slug, name } = route.params;
  const nav = useAppNavigation();
  const [sort, setSort] = useState('recent');
  const list = usePages(sort, (page) => api.reviews(slug, sort, page));
  return (
    <ScreenLayout
      title="Reviews"
      footer={
        <Button
          style={{ flex: 1 }}
          icon="ti-pencil"
          title="Write a review"
          onPress={() => nav.push('WriteReview', { slug, name })}
        />
      }
    >
      <AppText v="heading">{name}</AppText>
      <HorizontalRail style={{ marginHorizontal: -16 }}>
        {SORTS.map(([k, label]) => (
          <Chip key={k} label={label} on={k === sort} onPress={() => setSort(k)} />
        ))}
      </HorizontalRail>
      {list.items.map((r) => (
        <ReviewCard key={`${sort}${r.id}`} r={r} />
      ))}
      {list.error ? (
        <ErrorState text={list.error} retry={list.retry} />
      ) : list.loading ? (
        <Skeleton style={{ height: 160 }} />
      ) : !list.items.length ? (
        <EmptyState icon="ti-star" title="No reviews yet" />
      ) : list.more ? (
        <Button tone="soft" title="Show more" onPress={list.next} />
      ) : null}
    </ScreenLayout>
  );
}
