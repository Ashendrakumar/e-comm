import { useState } from 'react';
import { View } from 'react-native';
import { AvailabilityList } from './components/AvailabilityList';
import { AvailabilitySheet } from './components/AvailabilitySheet';
import { api } from '@/api/endpoints';
import { AppText, AsyncView, Card, ListRow, ScreenLayout, Section } from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { useOpenLink } from '@/hooks/useOpenLink';
import { ScreenProps } from '@/navigation/routes';
import { useTheme } from '@/theme';

export function AreaScreen({ route }: ScreenProps<'Area'>) {
  const from = useLoad(route.params.slug, () => api.area(route.params.slug));
  const open = useOpenLink();
  const { c } = useTheme();
  const [item, setItem] = useState<number>();
  return (
    <View style={{ flex: 1 }}>
      <ScreenLayout title={from.data?.city ?? 'Area'}>
        <AsyncView from={from}>
          {(a) => (
            <>
              {!!a.description && <AppText color={c.soft}>{a.description}</AppText>}
              {!!(a.address || a.contact_phone || a.contact_email || a.pincodes.length) && (
                <Card style={{ paddingVertical: 4 }}>
                  {!!a.contact_phone && (
                    <ListRow
                      icon="ti-phone"
                      title="Call the local team"
                      note={a.contact_phone}
                      onPress={() => open(`tel:${a.contact_phone.replace(/[^\d+]/g, '')}`, a.contact_phone)}
                    />
                  )}
                  {!!a.contact_email && (
                    <ListRow
                      icon="ti-mail"
                      title="Email"
                      note={a.contact_email}
                      onPress={() => open(`mailto:${a.contact_email}`, a.contact_email)}
                    />
                  )}
                  {!!a.address && (
                    <ListRow
                      icon="ti-map-pin"
                      title="Address"
                      note={a.address}
                      onPress={() =>
                        open(
                          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.address)}`,
                          a.address,
                        )
                      }
                    />
                  )}
                  {a.pincodes.length > 0 && (
                    <ListRow icon="ti-mailbox" title="Pincodes" note={a.pincodes.join(', ')} last />
                  )}
                </Card>
              )}
              {a.available_services.length > 0 && (
                <Section inset={false} title={`Available in ${a.city}`}>
                  <AvailabilityList items={a.available_services} onOpen={setItem} />
                </Section>
              )}
            </>
          )}
        </AsyncView>
      </ScreenLayout>
      <AvailabilitySheet id={item} onClose={() => setItem(undefined)} />
    </View>
  );
}
