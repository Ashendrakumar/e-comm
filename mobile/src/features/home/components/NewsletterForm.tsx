import { useState } from 'react';
import { api } from '@/api/endpoints';
import { AppText, Button, Card, FormError, TextField } from '@/components/common';
import { useForm } from '@/hooks/useForm';
import { useApp } from '@/state/AppProvider';
import { useTheme } from '@/theme';
import { rules } from '@/utils/validation';

export function NewsletterForm() {
  const { c } = useTheme();
  const { say } = useApp();
  const form = useForm();
  const [email, setEmail] = useState('');
  return (
    <Card style={{ marginHorizontal: 16, gap: 12 }}>
      <AppText v="heading">Get new arrivals by email</AppText>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        error={form.err('email')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        placeholder="you@example.com"
      />
      <FormError text={form.message} />
      <Button
        title="Subscribe"
        tone="soft"
        busy={form.busy}
        onPress={() =>
          form.run(
            async () => {
              const r = await api.newsletter(email.trim());
              setEmail('');
              say(r.detail);
            },
            { email: rules.email(email) },
          )
        }
      />
      <AppText v="small" color={c.faint}>
        You can unsubscribe at any time.
      </AppText>
    </Card>
  );
}
