import { PostPicture } from './PostPicture';
import { BlogPost } from '@/api/types';
import { AppText, Card } from '@/components/common';
import { useAppNavigation } from '@/navigation/routes';
import { useTheme } from '@/theme';
import { day } from '@/utils/format';

export function PostCard({ p }: { p: BlogPost }) {
  const { c } = useTheme();
  const nav = useAppNavigation();
  return (
    <Card label={p.title} onPress={() => nav.push('Post', { slug: p.slug })} style={{ gap: 8, padding: 12 }}>
      <PostPicture p={p} />
      <AppText v="small" color={c.faint}>
        {[p.category, `${p.reading_minutes} min read`, day(p.published_at)].filter(Boolean).join(', ')}
      </AppText>
      <AppText v="heading">{p.title}</AppText>
      <AppText color={c.soft} numberOfLines={2}>
        {p.excerpt}
      </AppText>
    </Card>
  );
}
