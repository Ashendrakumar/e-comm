import { View } from 'react-native';
import { CommentSection } from './components/CommentSection';
import { PostCard } from './components/PostCard';
import { PostPicture } from './components/PostPicture';
import { api } from '@/api/endpoints';
import { AppText, AsyncView, Chip, RichText, ScreenLayout, Section } from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { ScreenProps, useAppNavigation } from '@/navigation/routes';
import { useTheme } from '@/theme';
import { day, htmlBlocks } from '@/utils/format';

export function PostScreen({ route }: ScreenProps<'Post'>) {
  const { slug } = route.params;
  const { c } = useTheme();
  const nav = useAppNavigation();
  const from = useLoad(slug, () => api.post(slug));
  return (
    <ScreenLayout title="">
      <AsyncView from={from}>
        {(p) => (
          <>
            <PostPicture p={p} tall />
            <AppText v="display" accessibilityRole="header">
              {p.title}
            </AppText>
            <AppText v="small" color={c.faint}>
              {p.author}, {day(p.published_at)}, {p.reading_minutes} min read
            </AppText>
            <RichText blocks={htmlBlocks(p.content)} />
            {p.tags.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {p.tags.map((t) => (
                  <Chip key={t} icon="ti-tag" label={t} onPress={() => nav.push('Blog', { tag: t })} />
                ))}
              </View>
            )}
            <CommentSection slug={slug} open={p.allow_comments} />
            {p.related_posts.length > 0 && (
              <Section inset={false} title="Read next">
                {p.related_posts.map((x) => (
                  <PostCard key={x.id} p={x} />
                ))}
              </Section>
            )}
          </>
        )}
      </AsyncView>
    </ScreenLayout>
  );
}
