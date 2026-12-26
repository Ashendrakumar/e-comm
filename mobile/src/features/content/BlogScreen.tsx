import { useState } from 'react';
import { PostCard } from './components/PostCard';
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
import { useLoad, usePages } from '@/hooks/useData';
import { ScreenProps } from '@/navigation/routes';
import { useTheme } from '@/theme';

export function BlogScreen({ route }: ScreenProps<'Blog'>) {
  const { c } = useTheme();
  const tag = route.params?.tag;
  const [cat, setCat] = useState('');
  const cats = useLoad('blogcats', api.blogCategories);
  const about = useLoad(`blogcat-${cat}`, async () => (cat ? api.blogCategory(cat) : null));
  const list = usePages(`${cat}|${tag ?? ''}`, (page) => api.posts({ category: cat, tag }, page));
  return (
    <ScreenLayout title={tag ? `Tagged ${tag}` : 'Guides and news'}>
      {!tag && !!cats.data && (
        <HorizontalRail style={{ marginHorizontal: -16 }}>
          <Chip label="All" on={!cat} onPress={() => setCat('')} />
          {cats.data.map((k) => (
            <Chip
              key={k.slug}
              icon={k.icon}
              label={k.name}
              on={cat === k.slug}
              onPress={() => setCat(k.slug)}
            />
          ))}
        </HorizontalRail>
      )}
      {!!about.data?.description && <AppText color={c.soft}>{about.data.description}</AppText>}
      {list.items.map((p) => (
        <PostCard key={p.id} p={p} />
      ))}
      {list.error ? (
        <ErrorState text={list.error} retry={list.retry} />
      ) : list.loading ? (
        <Skeleton style={{ height: 260 }} />
      ) : !list.items.length ? (
        <EmptyState icon="ti-article" title="Nothing here yet" />
      ) : list.more ? (
        <Button tone="soft" title="Show more" onPress={list.next} />
      ) : null}
    </ScreenLayout>
  );
}
