import { View } from 'react-native';
import { api } from '@/api/endpoints';
import {
  AppText,
  AsyncView,
  Button,
  Card,
  Icon,
  ListRow,
  RemoteImage,
  RichText,
  ScreenLayout,
} from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { ScreenProps, useAppNavigation } from '@/navigation/routes';
import { radius, useTheme } from '@/theme';
import { htmlBlocks } from '@/utils/format';

export function ServiceScreen({ route }: ScreenProps<'Service'>) {
  const { slug } = route.params;
  const { c } = useTheme();
  const nav = useAppNavigation();
  const from = useLoad(slug, () => api.service(slug));
  const d = from.data;
  return (
    <ScreenLayout
      title="Service"
      footer={
        d && (
          <Button
            style={{ flex: 1 }}
            title={d.cta_text || 'Enquire now'}
            onPress={() => nav.push('Enquiry', { kind: 'service', slug, name: d.title })}
          />
        )
      }
    >
      <AsyncView from={from}>
        {(x) => (
          <>
            <View
              style={{
                backgroundColor: c.field,
                borderRadius: radius.xl,
                padding: 22,
                gap: 8,
                overflow: 'hidden',
              }}
            >
              <Icon name={x.icon} size={44} color="#5eead4" />
              <AppText v="display" color="#fff">
                {x.title}
              </AppText>
              <AppText color="#d3ebe7">{x.short_description}</AppText>
              {!!x.price_info && (
                <AppText v="heading" color="#5eead4">
                  {x.price_info}
                </AppText>
              )}
            </View>
            {!!(x.banner || x.image) && (
              <RemoteImage
                uri={(x.banner || x.image)!}
                alt={x.title}
                style={{ width: '100%', aspectRatio: 1.8, borderRadius: radius.l }}
              />
            )}
            <RichText blocks={htmlBlocks(x.description)} />
            {x.features.length > 0 && (
              <Card style={{ paddingVertical: 4 }}>
                {x.features.map((f, i) => (
                  <ListRow
                    key={f.title}
                    icon={f.icon}
                    title={f.title}
                    note={f.description}
                    last={i === x.features.length - 1}
                  />
                ))}
              </Card>
            )}
          </>
        )}
      </AsyncView>
    </ScreenLayout>
  );
}
