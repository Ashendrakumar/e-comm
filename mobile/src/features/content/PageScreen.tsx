import { api } from '@/api/endpoints';
import { AppText, AsyncView, RichText, ScreenLayout } from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { ScreenProps } from '@/navigation/routes';
import { useTheme } from '@/theme';
import { day, htmlBlocks } from '@/utils/format';

export function PageScreen({ route }: ScreenProps<'Page'>) {
  const { c } = useTheme();
  const from = useLoad(route.params.slug, () => api.page(route.params.slug));
  return (
    <ScreenLayout title={route.params.title}>
      <AsyncView from={from}>
        {(p) => (
          <>
            <RichText blocks={htmlBlocks(p.content)} />
            {!!p.updated_at && (
              <AppText v="small" color={c.faint}>
                Updated {day(p.updated_at)}
              </AppText>
            )}
          </>
        )}
      </AsyncView>
    </ScreenLayout>
  );
}
