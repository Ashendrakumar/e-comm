import { useState } from 'react';
import { api } from '@/api/endpoints';
import { User } from '@/api/types';
import { AsyncView, Button, FormError, ScreenLayout, TextField } from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { useForm } from '@/hooks/useForm';
import { useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';
import { rules } from '@/utils/validation';

const emailInput = {
  keyboardType: 'email-address',
  autoCapitalize: 'none',
  autoComplete: 'email',
  autoCorrect: false,
} as const;

/** Reads the profile fresh, since it may have changed on another phone. */
export function ProfileScreen() {
  const from = useLoad('me', api.me);
  return (
    <ScreenLayout title="Your details">
      <AsyncView from={from}>{(user) => <ProfileForm user={user} />}</AsyncView>
    </ScreenLayout>
  );
}

function ProfileForm({ user }: { user: User }) {
  const nav = useAppNavigation();
  const { setUser, say } = useApp();
  const form = useForm();
  const [f, set] = useState({ first_name: user.first_name, last_name: user.last_name, email: user.email });
  return (
    <>
      <TextField
        label="First name"
        value={f.first_name}
        onChangeText={(first_name) => set({ ...f, first_name })}
        error={form.err('first_name')}
      />
      <TextField
        label="Last name"
        value={f.last_name}
        onChangeText={(last_name) => set({ ...f, last_name })}
        error={form.err('last_name')}
      />
      <TextField
        label="Email"
        value={f.email}
        onChangeText={(v) => set({ ...f, email: v })}
        {...emailInput}
        error={form.err('email')}
      />
      <FormError text={form.message} />
      <Button
        title="Save"
        busy={form.busy}
        onPress={() =>
          form.run(
            async () => {
              setUser(await api.updateMe({ ...f, email: f.email.trim() }));
              say('Details saved');
              nav.goBack();
            },
            { email: rules.email(f.email) },
          )
        }
      />
    </>
  );
}
