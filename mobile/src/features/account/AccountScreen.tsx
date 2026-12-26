import { useState } from 'react';
import { View } from 'react-native';
import { isSample } from '@/api/client';
import { api } from '@/api/endpoints';
import { AppText, Button, Card, ListRow, ScreenLayout } from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { useOpenLink } from '@/hooks/useOpenLink';
import { useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';
import { radius, useTheme } from '@/theme';
import { day } from '@/utils/format';

const SOCIAL_ICONS: Record<string, string> = {
  facebook: 'ti-brand-facebook',
  instagram: 'ti-brand-instagram',
  youtube: 'ti-brand-youtube',
  whatsapp: 'ti-brand-whatsapp',
  twitter: 'ti-brand-x',
  linkedin: 'ti-brand-linkedin',
};

export function AccountScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const open = useOpenLink();
  const { user, config, signOut, say, recent } = useApp();
  const pages = useLoad('pages', api.pages);
  const [leaving, setLeaving] = useState(false);
  const name = user && (`${user.first_name} ${user.last_name}`.trim() || user.email);
  return (
    <ScreenLayout title="Account" back={false}>
      <View style={{ backgroundColor: c.field, borderRadius: radius.xl, padding: 20, gap: 6 }}>
        {user ? (
          <>
            <AppText v="title" color="#fff">
              {name}
            </AppText>
            <AppText color="#d3ebe7">{user.email}</AppText>
            <AppText v="small" color="#d3ebe7">
              Customer since {day(user.date_joined)}
            </AppText>
          </>
        ) : (
          <>
            <AppText v="title" color="#fff">
              Sign in to your account
            </AppText>
            <AppText color="#d3ebe7">Keep saved products on every phone and send enquiries faster.</AppText>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <Button
                tone="light"
                title="Sign in"
                style={{ flex: 1 }}
                onPress={() => nav.navigate('Login')}
              />
              <Button
                title="Register"
                style={{ flex: 1, backgroundColor: 'transparent', borderColor: '#8cc9c1' }}
                onPress={() => nav.navigate('Register')}
              />
            </View>
          </>
        )}
      </View>
      {user && (
        <Card style={{ paddingVertical: 4 }}>
          <ListRow icon="ti-user" title="Your details" onPress={() => nav.navigate('Profile')} />
          <ListRow icon="ti-star" title="Your reviews" onPress={() => nav.navigate('MyReviews')} />
          <ListRow icon="ti-lock" title="Change password" last onPress={() => nav.navigate('Password')} />
        </Card>
      )}
      <Card style={{ paddingVertical: 4 }}>
        <ListRow icon="ti-scale" title="Compare products" onPress={() => nav.navigate('Compare')} />
        {recent.length > 0 && (
          <ListRow
            icon="ti-history"
            title="Recently viewed"
            onPress={() =>
              nav.push('Products', { title: 'Recently viewed', filters: { ids: recent.join(',') } })
            }
          />
        )}
        <ListRow icon="ti-article" title="Guides and news" onPress={() => nav.navigate('Blog')} />
        <ListRow icon="ti-map-pin" title="Areas we serve" onPress={() => nav.navigate('Areas')} />
        <ListRow icon="ti-help-circle" title="Questions and answers" onPress={() => nav.navigate('Faqs')} />
        <ListRow
          icon="ti-message-circle"
          title="Contact us"
          note={config?.store.working_hours}
          last
          onPress={() => nav.navigate('Contact')}
        />
      </Card>
      {!!pages.data?.length && (
        <Card style={{ paddingVertical: 4 }}>
          {pages.data.map((p, i) => (
            <ListRow
              key={p.slug}
              icon={p.icon}
              title={p.title}
              last={i === pages.data!.length - 1}
              onPress={() => nav.push('Page', p)}
            />
          ))}
        </Card>
      )}
      {!!config?.social_links.length && (
        <Card style={{ paddingVertical: 4 }}>
          {config.social_links.map((l, i, a) => (
            <ListRow
              key={l.platform}
              icon={SOCIAL_ICONS[l.platform] ?? 'ti-world'}
              title={l.label}
              last={i === a.length - 1}
              onPress={() => open(l.url, l.label)}
            />
          ))}
        </Card>
      )}
      {user && (
        <>
          <Button
            tone="line"
            icon="ti-logout"
            title="Sign out"
            busy={leaving}
            onPress={async () => {
              setLeaving(true);
              await signOut();
              setLeaving(false);
              say('Signed out');
            }}
          />
          <AppText v="small" color={c.faint} style={{ textAlign: 'center' }}>
            Signing out ends your session on all your phones.
          </AppText>
          <Button tone="danger" title="Delete account" onPress={() => nav.navigate('DeleteAccount')} />
        </>
      )}
      {isSample && (
        <AppText v="small" color={c.faint} style={{ textAlign: 'center' }}>
          Sample store. Nothing you do here reaches a real shop.
        </AppText>
      )}
    </ScreenLayout>
  );
}
