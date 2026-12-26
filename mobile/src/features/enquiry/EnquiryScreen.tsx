import { useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api/endpoints';
import {
  AppText,
  Button,
  Chip,
  EmptyState,
  FormError,
  HorizontalRail,
  SampleNotice,
  ScreenLayout,
  TextField,
} from '@/components/common';
import { useForm } from '@/hooks/useForm';
import { usePersonFields } from '@/hooks/usePersonFields';
import { ScreenProps, useAppNavigation } from '@/navigation/routes';
import { useTheme } from '@/theme';
import { rules } from '@/utils/validation';

const QUICK_QUESTIONS = [
  'What is your best price?',
  'Is it available in the store today?',
  'Can you deliver and install it?',
  'Do you offer EMI?',
];

export function EnquiryScreen({ route }: ScreenProps<'Enquiry'>) {
  const { kind, slug, name } = route.params;
  const { c } = useTheme();
  const nav = useAppNavigation();
  const form = useForm();
  const who = usePersonFields(form.err);
  const [message, setMessage] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [done, setDone] = useState('');
  if (done)
    return (
      <ScreenLayout title="Enquiry">
        <EmptyState
          icon="ti-circle-check"
          title="Enquiry received"
          note={done}
          action="Keep browsing"
          onAction={() => nav.goBack()}
        />
        <SampleNotice>This is the sample store, so nothing was sent.</SampleNotice>
      </ScreenLayout>
    );
  const send = () =>
    form.run(
      async () => {
        const body = { ...who.body, message: message.trim(), phone: phone.trim() };
        const r =
          kind === 'product'
            ? await api.productInquiry(slug, body)
            : await api.serviceInquiry(slug, { ...body, city: city.trim() });
        setDone(r.detail);
      },
      {
        message: rules.message(message),
        phone: rules.phone(phone),
        city: city.trim().length === 1 && 'Enter at least 2 characters.',
        ...who.problems,
      },
    );
  return (
    <ScreenLayout
      title={kind === 'product' ? 'Enquire to buy' : 'Book or ask'}
      footer={
        <Button style={{ flex: 1 }} icon="ti-send" title="Send enquiry" busy={form.busy} onPress={send} />
      }
    >
      <View>
        <AppText v="heading">{name}</AppText>
        <AppText color={c.soft}>
          Tell us what you need. The store replies with price, stock and next steps.
        </AppText>
      </View>
      {kind === 'product' && (
        <HorizontalRail style={{ marginHorizontal: -16 }}>
          {QUICK_QUESTIONS.map((q) => (
            <Chip
              key={q}
              label={q}
              on={message.includes(q)}
              onPress={() =>
                setMessage((m) => (m.includes(q) ? m.replace(q, '').trim() : `${m} ${q}`.trim()))
              }
            />
          ))}
        </HorizontalRail>
      )}
      <TextField
        label="Message"
        multiline
        maxLength={2000}
        value={message}
        onChangeText={setMessage}
        error={form.err('message')}
        hint="At least 10 characters"
      />
      {who.inputs}
      <TextField
        label="Phone (optional)"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
        error={form.err('phone')}
      />
      {kind === 'service' && (
        <TextField label="City (optional)" value={city} onChangeText={setCity} error={form.err('city')} />
      )}
      <FormError text={form.message} />
    </ScreenLayout>
  );
}
