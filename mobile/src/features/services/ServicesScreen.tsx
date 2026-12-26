import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AvailabilityList } from './components/AvailabilityList';
import { AvailabilitySheet } from './components/AvailabilitySheet';
import { api } from '@/api/endpoints';
import {
  AppText,
  AsyncView,
  Card,
  EmptyState,
  Icon,
  ListRow,
  ScreenLayout,
  Section,
} from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { useAppNavigation } from '@/navigation/routes';
import { radius, useTheme } from '@/theme';

export function ServicesScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const list = useLoad('services', () => api.services());
  const local = useLoad('availability', () => api.availability());
  const [item, setItem] = useState<number>();
  return (
    <View style={{ flex: 1 }}>
      <ScreenLayout title="Services" back={false}>
        <AsyncView from={list}>
          {(all) => {
            const [first, ...rest] = [...all].sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
            if (!first) return <EmptyState icon="ti-tool" title="No services listed yet" />;
            return (
              <>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => nav.push('Service', { slug: first.slug })}
                  style={({ pressed }) => ({
                    backgroundColor: c.field,
                    borderRadius: radius.xl,
                    padding: 20,
                    gap: 8,
                    opacity: pressed ? 0.85 : 1,
                  })}
                >
                  <Icon name={first.icon} size={36} color="#5eead4" />
                  <AppText v="title" color="#fff">
                    {first.title}
                  </AppText>
                  <AppText color="#d3ebe7">{first.short_description}</AppText>
                  <AppText v="strong" color="#5eead4">
                    {first.price_info}
                  </AppText>
                </Pressable>
                <Card style={{ paddingVertical: 4 }}>
                  {rest.map((x, i) => (
                    <ListRow
                      key={x.id}
                      icon={x.icon}
                      title={x.title}
                      note={x.price_info}
                      last={i === rest.length - 1}
                      onPress={() => nav.push('Service', { slug: x.slug })}
                    />
                  ))}
                </Card>
              </>
            );
          }}
        </AsyncView>
        {!!local.data?.length && (
          <Section
            inset={false}
            title="In your area"
            action="Check pincode"
            onAction={() => nav.navigate('Areas')}
          >
            <AvailabilityList items={local.data} onOpen={setItem} />
          </Section>
        )}
      </ScreenLayout>
      <AvailabilitySheet id={item} onClose={() => setItem(undefined)} />
    </View>
  );
}
