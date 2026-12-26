import { useEffect } from 'react';
import { Platform, ScrollView, Share, View } from 'react-native';
import { ProductDetails } from './components/ProductDetails';
import { isSample } from '@/api/client';
import { api } from '@/api/endpoints';
import { AsyncView, Button, IconButton, ScreenLayout, Skeleton } from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { useOpenLink } from '@/hooks/useOpenLink';
import { ScreenProps, useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';
import { useTheme } from '@/theme';
import { rupees } from '@/utils/format';

export function ProductScreen({ route }: ScreenProps<'Product'>) {
  const { slug } = route.params;
  const from = useLoad(`p-${slug}`, () => api.product(slug));
  const { wish, toggleWish, compare, toggleCompare, seen, say } = useApp();
  const { c } = useTheme();
  const nav = useAppNavigation();
  const open = useOpenLink();
  const { config } = useApp();
  const p = from.data;
  const id = p?.id;
  useEffect(() => {
    if (id) seen(id);
  }, [id, seen]);
  const share = async () => {
    if (!p) return;
    if (Platform.OS === 'web') {
      say('Sharing opens on a phone.');
      return;
    }
    try {
      await Share.share({
        message: isSample ? `${p.name}, ${rupees(p.effective_price)}` : `${p.name}\n${p.web_url}`,
      });
    } catch {
      /* closed */
    }
  };
  const saved = !!p && wish.includes(p.id);
  const picked = !!p && compare.includes(p.id);
  const whatsapp = config?.store.whatsapp.replace(/\D/g, '');
  return (
    <ScreenLayout
      title=""
      scroll={false}
      right={
        p && (
          <>
            <IconButton
              icon="ti-scale"
              label={picked ? 'Remove from compare' : 'Add to compare'}
              color={picked ? c.brandText : c.text}
              onPress={() => toggleCompare(p.id)}
            />
            <IconButton icon="ti-share-2" label="Share" onPress={share} />
            <IconButton
              icon="ti-heart"
              label={saved ? 'Remove from saved' : 'Save'}
              color={saved ? c.accent : c.text}
              fill={saved ? c.accent : undefined}
              onPress={() => toggleWish(p.id, p.name)}
            />
          </>
        )
      }
      footer={
        p && (
          <>
            {!!whatsapp && (
              <IconButton
                icon="ti-brand-whatsapp"
                label="Ask on WhatsApp"
                size={48}
                bg={c.brandSoft}
                color={c.brandText}
                onPress={() =>
                  open(
                    `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hello, I have a question about ${p.name}. ${p.web_url}`)}`,
                    `WhatsApp ${config!.store.phone}`,
                  )
                }
              />
            )}
            <Button
              style={{ flex: 1 }}
              icon="ti-message-circle"
              title={p.is_in_stock ? 'Enquire to buy' : 'Ask when it is back'}
              onPress={() => nav.push('Enquiry', { kind: 'product', slug, name: p.name })}
            />
          </>
        )
      }
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <AsyncView
          from={from}
          skeleton={
            <View style={{ padding: 16, gap: 14 }}>
              <Skeleton style={{ height: 320 }} />
              <Skeleton style={{ height: 40 }} />
              <Skeleton style={{ height: 90 }} />
            </View>
          }
        >
          {(d) => <ProductDetails p={d} />}
        </AsyncView>
      </ScrollView>
    </ScreenLayout>
  );
}
