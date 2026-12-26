import { useState } from 'react';
import { EmblemArt } from './components/AuthArt';
import { AuthLayout } from './components/AuthLayout';
import { PasswordRules } from './components/PasswordRules';
import { checkNewPassword, passwordInput } from './inputs';
import { api } from '@/api/endpoints';
import { Button, FormError, TextField } from '@/components/common';
import { useForm } from '@/hooks/useForm';
import { useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';

export function ChangePasswordScreen() {
  const nav = useAppNavigation();
  const { user, signIn, say } = useApp();
  const form = useForm();
  const [old, setOld] = useState('');
  const [next, setNext] = useState('');
  return (
    <AuthLayout
      title="New password"
      note="Your other phones will be signed out."
      art={<EmblemArt icon="ti-shield-lock" />}
    >
      <TextField
        label="Current password"
        value={old}
        onChangeText={setOld}
        {...passwordInput}
        autoComplete="current-password"
        error={form.err('old_password')}
      />
      <TextField
        label="New password"
        value={next}
        onChangeText={setNext}
        {...passwordInput}
        icon="ti-key"
        autoComplete="new-password"
        error={form.err('new_password')}
      />
      <PasswordRules value={next} owner={user?.email} />
      <FormError text={form.message} />
      <Button
        title="Change password"
        busy={form.busy}
        size="large"
        onPress={() =>
          form.run(
            async () => {
              await signIn(await api.changePassword(old, next));
              say('Password changed');
              nav.goBack();
            },
            { old_password: !old && 'Enter your current password.', new_password: checkNewPassword(next) },
          )
        }
      />
    </AuthLayout>
  );
}
