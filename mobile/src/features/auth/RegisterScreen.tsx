import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { DevicesArt } from './components/AuthArt';
import { AuthLayout } from './components/AuthLayout';
import { AuthSwitch } from './components/AuthSwitch';
import { PasswordRules } from './components/PasswordRules';
import { checkNewPassword, emailInput, passwordInput } from './inputs';
import { isSample } from '@/api/client';
import { api } from '@/api/endpoints';
import { AppText, Button, FormError, Notice, TextField } from '@/components/common';
import { useForm } from '@/hooks/useForm';
import { useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';
import { useTheme } from '@/theme';
import { rules } from '@/utils/validation';

export function RegisterScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const { signIn, say } = useApp();
  const form = useForm();
  const [f, set] = useState({ first_name: '', last_name: '', email: '', password: '' });
  return (
    <AuthLayout title="Join us" note="Save products and enquire faster." art={<DevicesArt />}>
      <AuthSwitch on="Register" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <TextField
            label="First name"
            value={f.first_name}
            onChangeText={(first_name) => set({ ...f, first_name })}
            autoComplete="given-name"
            error={form.err('first_name')}
          />
        </View>
        <View style={{ flex: 1 }}>
          <TextField
            label="Last name"
            value={f.last_name}
            onChangeText={(last_name) => set({ ...f, last_name })}
            autoComplete="family-name"
            error={form.err('last_name')}
          />
        </View>
      </View>
      <TextField
        label="Email"
        value={f.email}
        onChangeText={(v) => set({ ...f, email: v })}
        {...emailInput}
        placeholder="you@example.com"
        error={form.err('email')}
      />
      <TextField
        label="Password"
        value={f.password}
        onChangeText={(password) => set({ ...f, password })}
        {...passwordInput}
        autoComplete="new-password"
        error={form.err('password')}
      />
      <PasswordRules value={f.password} owner={f.email} />
      <FormError text={form.message} />
      <Button
        title="Create account"
        busy={form.busy}
        size="large"
        onPress={() =>
          form.run(
            async () => {
              await signIn(await api.register({ ...f, email: f.email.trim() }));
              say('Your account is ready');
              nav.goBack();
            },
            { email: rules.email(f.email), password: checkNewPassword(f.password) },
          )
        }
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 5 }}>
        <AppText v="small" color={c.faint}>
          By joining you agree to our
        </AppText>
        <Pressable
          accessibilityRole="link"
          hitSlop={8}
          onPress={() => nav.push('Page', { slug: 'terms-of-service', title: 'Terms of Service' })}
        >
          <AppText v="smallStrong" color={c.brandText}>
            terms
          </AppText>
        </Pressable>
        <AppText v="small" color={c.faint}>
          and
        </AppText>
        <Pressable
          accessibilityRole="link"
          hitSlop={8}
          onPress={() => nav.push('Page', { slug: 'privacy-policy', title: 'Privacy Policy' })}
        >
          <AppText v="smallStrong" color={c.brandText}>
            privacy policy
          </AppText>
        </Pressable>
      </View>
      {isSample && (
        <Notice>
          This is a sample store. Make up a password; the account disappears when you close the app.
        </Notice>
      )}
    </AuthLayout>
  );
}
