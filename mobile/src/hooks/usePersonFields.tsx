import { useState } from 'react';
import { Pressable } from 'react-native';
import { AppText, Notice, TextField } from '@/components/common';
import { useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';
import { useTheme } from '@/theme';
import { rules } from '@/utils/validation';

/** Name and email for a form. Signed-in customers skip them: the store fills them in. */
export function usePersonFields(err: (k: string) => string | undefined) {
  const { user } = useApp();
  const { c } = useTheme();
  const nav = useAppNavigation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  if (user)
    return {
      body: {},
      problems: {},
      inputs: (
        <Notice icon="ti-user">
          Sending as {`${user.first_name} ${user.last_name}`.trim() || user.email}, {user.email}
        </Notice>
      ),
    };
  return {
    body: { name: name.trim(), email: email.trim() },
    problems: { name: rules.name(name), email: rules.email(email) },
    inputs: (
      <>
        <TextField
          label="Your name"
          value={name}
          onChangeText={setName}
          autoComplete="name"
          error={err('name')}
        />
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={err('email')}
        />
        <Pressable accessibilityRole="link" hitSlop={8} onPress={() => nav.navigate('Login')}>
          <AppText v="label" color={c.brandText}>
            Sign in to skip these
          </AppText>
        </Pressable>
      </>
    ),
  };
}
