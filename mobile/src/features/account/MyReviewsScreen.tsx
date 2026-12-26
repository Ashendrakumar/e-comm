import { View } from 'react-native';
import { api } from '@/api/endpoints';
import {
  AppText,
  Button,
  Card,
  EmptyState,
  ErrorState,
  ScreenLayout,
  Skeleton,
  StarRating,
} from '@/components/common';
import { usePages } from '@/hooks/useData';
import { useAppNavigation } from '@/navigation/routes';
import { useTheme } from '@/theme';

export function MyReviewsScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const list = usePages('mine', api.myReviews);
  return (
    <ScreenLayout title="Your reviews">
      {list.items.map((r) => (
        <Card
          key={r.id}
          label={r.product.name}
          onPress={() => nav.push('Product', { slug: r.product.slug })}
          style={{ gap: 6 }}
        >
          <AppText v="strong">{r.product.name}</AppText>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <StarRating value={r.rating} />
            <AppText v="smallStrong" color={r.is_approved ? c.good : c.accent}>
              {r.is_approved ? 'Published' : 'Waiting for approval'}
            </AppText>
          </View>
          <AppText color={c.soft}>{r.content}</AppText>
        </Card>
      ))}
      {list.error ? (
        <ErrorState text={list.error} retry={list.retry} />
      ) : list.loading ? (
        <Skeleton style={{ height: 120 }} />
      ) : !list.items.length ? (
        <EmptyState
          icon="ti-star"
          title="No reviews yet"
          note="Reviews you write show up here, even before they are approved."
        />
      ) : list.more ? (
        <Button tone="soft" title="Show more" onPress={list.next} />
      ) : null}
    </ScreenLayout>
  );
}
