import { useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api/endpoints';
import { AppText, AsyncView, BottomSheet, Card, ScreenLayout, StarRating } from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { useTheme } from '@/theme';

export function TestimonialsScreen() {
  const { c } = useTheme();
  const [id, setId] = useState<number>();
  const list = useLoad('testimonials', api.testimonials);
  const one = useLoad(`t-${id}`, async () => (id ? api.testimonial(id) : null));
  return (
    <View style={{ flex: 1 }}>
      <ScreenLayout title="What customers say">
        <AsyncView from={list}>
          {(all) => (
            <>
              {all.map((t) => (
                <Card
                  key={t.id}
                  label={`Read what ${t.name} said`}
                  onPress={() => setId(t.id)}
                  style={{ gap: 7 }}
                >
                  <StarRating value={t.rating} />
                  <AppText color={c.soft} numberOfLines={3}>
                    {t.content}
                  </AppText>
                  <AppText v="smallStrong">{t.name}</AppText>
                  <AppText v="small" color={c.faint}>
                    {t.designation}
                  </AppText>
                </Card>
              ))}
            </>
          )}
        </AsyncView>
      </ScreenLayout>
      <BottomSheet open={!!id} onClose={() => setId(undefined)} title={one.data?.name ?? 'Customer'}>
        <AsyncView from={one}>
          {(t) =>
            t && (
              <View style={{ gap: 12 }}>
                <StarRating value={t.rating} size={20} />
                <AppText v="heading" style={{ fontWeight: '500', lineHeight: 27 }}>
                  {t.content}
                </AppText>
                <AppText color={c.faint}>{t.designation}</AppText>
              </View>
            )
          }
        </AsyncView>
      </BottomSheet>
    </View>
  );
}
