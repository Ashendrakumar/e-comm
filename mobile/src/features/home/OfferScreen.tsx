import { ScrollView, View } from 'react-native';
import { api } from '@/api/endpoints';
import { AppText, AsyncView, Button, ScreenLayout } from '@/components/common';
import { BannerArt } from '@/components/product';
import { useLoad } from '@/hooks/useData';
import { useOpenLink } from '@/hooks/useOpenLink';
import { ScreenProps, useAppNavigation } from '@/navigation/routes';
import { radius, useTheme } from '@/theme';

/** Where a banner leads: store links open the matching screen, other links open outside. */
export function OfferScreen({ route }: ScreenProps<'Offer'>) {
  const nav = useAppNavigation();
  const open = useOpenLink();
  const { c } = useTheme();
  const from = useLoad(`offer-${route.params.id}`, () => api.banner(route.params.id));
  const follow = (link: string) => {
    const path = link.replace(/^https?:\/\/[^/]+/, '');
    const cat = path.match(/^\/products\/category\/([\w-]+)/) ?? path.match(/[?&]category=([\w-]+)/);
    const product = path.match(/^\/products\/([\w-]+)\/?$/);
    const service = path.match(/^\/(?:pages\/)?services\/([\w-]+)/);
    if (cat) nav.push('Products', { title: 'Offer', filters: { category: cat[1] } });
    else if (product) nav.push('Product', { slug: product[1] });
    else if (service) nav.push('Service', { slug: service[1] });
    else if (/^https?:/.test(link)) open(link, link);
    else nav.push('Products', { title: 'On sale', filters: { on_sale: true } });
  };
  return (
    <View style={{ flex: 1, backgroundColor: c.page }}>
      <ScreenLayout title="Offer" scroll={false}>
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <AsyncView from={from}>
            {(b) => (
              <View
                style={{
                  backgroundColor: c.field,
                  borderRadius: radius.xl,
                  padding: 24,
                  gap: 12,
                  alignItems: 'center',
                }}
              >
                <BannerArt b={b} size={250} />
                <AppText v="display" color="#fff" style={{ textAlign: 'center' }}>
                  {b.title}
                </AppText>
                <AppText color="#d3ebe7" style={{ textAlign: 'center' }}>
                  {b.subtitle}
                </AppText>
                <Button
                  tone="light"
                  title={b.button_text || 'See details'}
                  onPress={() => follow(b.link)}
                  style={{ alignSelf: 'stretch', marginTop: 8 }}
                />
              </View>
            )}
          </AsyncView>
        </ScrollView>
      </ScreenLayout>
    </View>
  );
}
