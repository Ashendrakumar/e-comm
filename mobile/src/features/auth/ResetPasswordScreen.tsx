import { useState } from 'react';
import { View } from 'react-native';
import { EmblemArt } from './components/AuthArt';
import { AuthLayout } from './components/AuthLayout';
import { PasswordRules } from './components/PasswordRules';
import { checkNewPassword, emailInput, passwordInput } from './inputs';
import { isSample } from '@/api/client';
import { api } from '@/api/endpoints';
import { Button, Callout, FormError, Notice, TextField, TextLink } from '@/components/common';
import { useForm } from '@/hooks/useForm';
import { ScreenProps, useAppNavigation } from '@/navigation/routes';
import { sampleResetEmail } from '@/sample/server';
import { useApp } from '@/state/AppProvider';
import { useTheme } from '@/theme';
import { rules } from '@/utils/validation';

export function ResetPasswordScreen({ route }: ScreenProps<'Reset'>) {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const { signIn, say } = useApp();
  const ask = useForm();
  const form = useForm();
  const [address, setAddress] = useState('');
  const [sent, setSent] = useState(route.params?.uid ? 'Choose a new password.' : '');
  const [f, set] = useState({
    uid: route.params?.uid ?? '',
    token: route.params?.token ?? '',
    new_password: '',
  });
  const mail = isSample && sent ? sampleResetEmail(address) : null;
  const steps = (
    <View accessibilityLabel={`Step ${sent ? 2 : 1} of 2`} style={{ flexDirection: 'row', gap: 6 }}>
      {[0, 1].map((i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height: 5,
            borderRadius: 3,
            backgroundColor: i === 0 || sent ? c.brand : c.muted,
          }}
        />
      ))}
    </View>
  );
  if (!sent)
    return (
      <AuthLayout
        title="Forgot it?"
        note="We'll email you a reset code."
        art={<EmblemArt icon="ti-lock-question" />}
      >
        {steps}
        <TextField
          label="Email"
          value={address}
          onChangeText={setAddress}
          {...emailInput}
          placeholder="you@example.com"
          error={ask.err('email')}
        />
        <FormError text={ask.message} />
        <Button
          title="Send reset code"
          busy={ask.busy}
          size="large"
          onPress={() =>
            ask.run(async () => setSent((await api.requestReset(address.trim())).detail), {
              email: rules.email(address),
            })
          }
        />
        <TextLink
          title="I already have a code"
          onPress={() => setSent('Enter the details from your email.')}
        />
      </AuthLayout>
    );
  return (
    <AuthLayout
      title="Check your email"
      note="Then choose a new password."
      art={<EmblemArt icon="ti-mail-opened" />}
    >
      {steps}
      <Notice icon="ti-mail">{sent}</Notice>
      {mail && (
        <Callout
          tone="plain"
          title="Sample email"
          text={`ID ${mail.uid}, code ${mail.token}`}
          action="Use these"
          onAction={() => set({ ...f, ...mail })}
        />
      )}
      <TextField
        label="Reset ID"
        icon="ti-hash"
        value={f.uid}
        onChangeText={(uid) => set({ ...f, uid })}
        autoCapitalize="none"
        autoCorrect={false}
        error={form.err('uid')}
      />
      <TextField
        label="Reset code"
        icon="ti-key"
        value={f.token}
        onChangeText={(token) => set({ ...f, token })}
        autoCapitalize="none"
        autoCorrect={false}
        error={form.err('token')}
      />
      <TextField
        label="New password"
        value={f.new_password}
        onChangeText={(new_password) => set({ ...f, new_password })}
        {...passwordInput}
        autoComplete="new-password"
        error={form.err('new_password')}
      />
      <PasswordRules value={f.new_password} owner={address} />
      <FormError text={form.message} />
      <Button
        title="Save and sign in"
        busy={form.busy}
        size="large"
        onPress={() =>
          form.run(
            async () => {
              await signIn(await api.confirmReset({ ...f, uid: f.uid.trim(), token: f.token.trim() }));
              say('Password changed');
              nav.popTo('Tabs', { screen: 'Account' });
            },
            {
              uid: !f.uid.trim() && 'Enter the reset ID.',
              token: !f.token.trim() && 'Enter the reset code.',
              new_password: checkNewPassword(f.new_password),
            },
          )
        }
      />
      <TextLink
        title="Send it again"
        onPress={() => {
          setSent('');
          set({ uid: '', token: '', new_password: '' });
        }}
      />
    </AuthLayout>
  );
}
