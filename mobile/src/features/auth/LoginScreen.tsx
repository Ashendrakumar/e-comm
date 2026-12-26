import { useState } from 'react';
import { Pressable } from 'react-native';
import { DevicesArt } from './components/AuthArt';
import { AuthLayout } from './components/AuthLayout';
import { AuthSwitch } from './components/AuthSwitch';
import { emailInput, passwordInput } from './inputs';
import { isSample } from '@/api/client';
import { api } from '@/api/endpoints';
import { AppText, Button, Callout, FormError, TextField, TextLink } from '@/components/common';
import { useForm } from '@/hooks/useForm';
import { useAppNavigation } from '@/navigation/routes';
import { SAMPLE_LOGIN } from '@/sample/server';
import { useApp } from '@/state/AppProvider';
import { useTheme } from '@/theme';

export function LoginScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const { signIn, say } = useApp();
  const form = useForm();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const enter = (id: string, pw: string) =>
    form.run(
      async () => {
        const x = await api.login(id.trim(), pw);
        await signIn(x);
        say(`Welcome back${x.user.first_name ? `, ${x.user.first_name}` : ''}`);
        nav.goBack();
      },
      { login: !id.trim() && 'Enter your email.', password: !pw && 'Enter your password.' },
    );
  return (
    <AuthLayout title="Welcome back" note="Your saved products are waiting." art={<DevicesArt />}>
      <AuthSwitch on="Login" />
      <TextField
        label="Email"
        value={login}
        onChangeText={setLogin}
        {...emailInput}
        placeholder="you@example.com"
        error={form.err('login')}
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        {...passwordInput}
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={() => enter(login, password)}
        error={form.err('password')}
        aside={
          <Pressable accessibilityRole="link" hitSlop={12} onPress={() => nav.navigate('Reset')}>
            <AppText v="label" color={c.brandText}>
              Forgot password?
            </AppText>
          </Pressable>
        }
      />
      <FormError text={form.message} />
      <Button title="Sign in" busy={form.busy} size="large" onPress={() => enter(login, password)} />
      {isSample && (
        <Callout
          title="Just looking?"
          text="This is a sample store, so please don't use a real password."
          action="Try it"
          actionLabel="Use the sample account"
          disabled={form.busy}
          onAction={() => {
            setLogin(SAMPLE_LOGIN.email);
            setPassword(SAMPLE_LOGIN.password);
            void enter(SAMPLE_LOGIN.email, SAMPLE_LOGIN.password);
          }}
        />
      )}
      <TextLink title="Continue without an account" onPress={() => nav.goBack()} />
    </AuthLayout>
  );
}
