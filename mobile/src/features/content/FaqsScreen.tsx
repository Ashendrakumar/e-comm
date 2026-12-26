import { View } from 'react-native';
import { api } from '@/api/endpoints';
import { Accordion, AppText, AsyncView, Button, Card, Icon, ScreenLayout } from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { useAppNavigation } from '@/navigation/routes';
import { useTheme } from '@/theme';

export function FaqsScreen() {
  const nav = useAppNavigation();
  const from = useLoad('faqs', api.faqs);
  return (
    <ScreenLayout title="Questions and answers">
      <AsyncView from={from}>
        {(groups) => (
          <>
            {groups.map((g) => (
              <Card key={g.name} style={{ paddingBottom: 4 }}>
                <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 2 }}>
                  <FaqIcon name={g.icon} />
                  <AppText v="heading">{g.name}</AppText>
                </View>
                {g.faqs.map((f, i) => (
                  <Accordion key={f.id} q={f.question} a={f.answer} last={i === g.faqs.length - 1} />
                ))}
              </Card>
            ))}
            <Button
              tone="soft"
              icon="ti-message-circle"
              title="Ask something else"
              onPress={() => nav.navigate('Contact')}
            />
          </>
        )}
      </AsyncView>
    </ScreenLayout>
  );
}

function FaqIcon({ name }: { name: string }) {
  const { c } = useTheme();
  return <Icon name={name} color={c.brandText} />;
}
