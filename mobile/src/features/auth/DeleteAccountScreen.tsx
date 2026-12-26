import { useState } from 'react';
import { View } from 'react-native';
import { EmblemArt } from './components/AuthArt';
import { AuthLayout } from './components/AuthLayout';
import { passwordInput } from './inputs';
import { api } from '@/api/endpoints';
import { AppText, Button, FormError, Icon, TextField } from '@/components/common';
import { useForm } from '@/hooks/useForm';
import { useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';
import { useTheme } from '@/theme';

export function DeleteAccountScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const { forget, say } = useApp();
  const form = useForm();
  const [password, setPassword] = useState('');
  return (
    <AuthLayout title="Delete account" note="This cannot be undone." art={<EmblemArt icon="ti-user-x" />}>
      <View style={{ gap: 12 }}>
        {(
          [
            ['ti-trash', 'Your account and saved products are deleted for good.'],
            ['ti-star', 'Published reviews stay, without your account attached.'],
          ] as const
        ).map(([icon, text]) => (
          <View key={icon} style={{ flexDirection: 'row', gap: 12 }}>
            <Icon name={icon} size={21} color={c.bad} />
            <AppText color={c.soft} style={{ flex: 1 }}>
              {text}
            </AppText>
          </View>
        ))}
      </View>
      <TextField
        label="Enter your password to confirm"
        value={password}
        onChangeText={setPassword}
        {...passwordInput}
        autoComplete="current-password"
        error={form.err('password')}
      />
      <FormError text={form.message} />
      <Button title="Keep my account" size="large" onPress={() => nav.goBack()} />
      <Button
        tone="danger"
        title="Delete my account"
        busy={form.busy}
        size="large"
        onPress={() =>
          form.run(
            async () => {
              await api.deleteAccount(password);
              forget();
              say('Account deleted');
              nav.popTo('Tabs', { screen: 'Account' });
            },
            { password: !password && 'Enter your password.' },
          )
        }
      />
    </AuthLayout>
  );
}
