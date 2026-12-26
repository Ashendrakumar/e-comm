import { useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api/endpoints';
import { AppText, Button, FormError, Icon, TextField } from '@/components/common';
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
    <View style={{ marginHorizontal: 16, borderRadius: 24, padding: 20, gap: 12, backgroundColor: c.fieldDeep, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', top: -30, right: -20, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.06)' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="ti-mail" size={22} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <AppText v="heading" color="#fff">
            Get new arrivals by email
          </AppText>
          <AppText v="small" color="#cfe8e5">
            Deals and fresh picks. No spam.
          </AppText>
        </View>
      </View>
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
        tone="light"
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
      <AppText v="small" color="#b9d9d5">
        You can unsubscribe at any time.
      </AppText>
    </View>
  );
}
