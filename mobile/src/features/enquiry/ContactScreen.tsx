import { useState } from 'react';
import { api } from '@/api/endpoints';
import {
  AppText,
  Button,
  Card,
  Chip,
  EmptyState,
  FormError,
  HorizontalRail,
  ListRow,
  SampleNotice,
  ScreenLayout,
  TextField,
} from '@/components/common';
import { useForm } from '@/hooks/useForm';
import { useOpenLink } from '@/hooks/useOpenLink';
import { usePersonFields } from '@/hooks/usePersonFields';
import { useAppNavigation } from '@/navigation/routes';
import { useApp } from '@/state/AppProvider';
import { rules } from '@/utils/validation';

export function ContactScreen() {
  const { config } = useApp();
  const nav = useAppNavigation();
  const open = useOpenLink();
  const form = useForm();
  const who = usePersonFields(form.err);
  const [kind, setKind] = useState('general');
  const [f, set] = useState({ subject: '', message: '', phone: '' });
  const [done, setDone] = useState('');
  const shop = config?.store;
  if (done)
    return (
      <ScreenLayout title="Contact us">
        <EmptyState
          icon="ti-circle-check"
          title="Message received"
          note={done}
          action="Done"
          onAction={() => nav.goBack()}
        />
        <SampleNotice>This is the sample store, so nothing was sent.</SampleNotice>
      </ScreenLayout>
    );
  return (
    <ScreenLayout
      title="Contact us"
      footer={
        <Button
          style={{ flex: 1 }}
          icon="ti-send"
          title="Send message"
          busy={form.busy}
          onPress={() =>
            form.run(
              async () => setDone((await api.contact({ ...who.body, ...f, inquiry_type: kind })).detail),
              {
                subject: f.subject.trim().length < 2 && 'Enter a subject.',
                message: rules.message(f.message),
                phone: rules.phone(f.phone),
                ...who.problems,
              },
            )
          }
        />
      }
    >
      {shop && (
        <Card style={{ paddingVertical: 4 }}>
          {!!shop.phone && (
            <ListRow
              icon="ti-phone"
              title="Call"
              note={shop.phone}
              onPress={() => open(`tel:${shop.phone.replace(/[^\d+]/g, '')}`, shop.phone)}
            />
          )}
          {!!shop.whatsapp && (
            <ListRow
              icon="ti-brand-whatsapp"
              title="WhatsApp"
              note={shop.phone}
              onPress={() => open(`https://wa.me/${shop.whatsapp.replace(/\D/g, '')}`, shop.phone)}
            />
          )}
          {!!shop.email && (
            <ListRow
              icon="ti-mail"
              title="Email"
              note={shop.email}
              onPress={() => open(`mailto:${shop.email}`, shop.email)}
            />
          )}
          <ListRow icon="ti-map-pin" title={shop.working_hours} note={shop.address} last />
        </Card>
      )}
      <AppText v="heading">Send a message</AppText>
      <HorizontalRail style={{ marginHorizontal: -16 }}>
        {config?.choices.contact_inquiry_type.map((k) => (
          <Chip key={k.value} label={k.label} on={kind === k.value} onPress={() => setKind(k.value)} />
        ))}
      </HorizontalRail>
      <TextField
        label="Subject"
        maxLength={200}
        value={f.subject}
        onChangeText={(subject) => set({ ...f, subject })}
        error={form.err('subject')}
      />
      <TextField
        label="Message"
        multiline
        maxLength={2000}
        value={f.message}
        onChangeText={(message) => set({ ...f, message })}
        error={form.err('message')}
        hint="At least 10 characters"
      />
      {who.inputs}
      <TextField
        label="Phone (optional)"
        value={f.phone}
        onChangeText={(phone) => set({ ...f, phone })}
        keyboardType="phone-pad"
        error={form.err('phone')}
      />
      <FormError text={form.message} />
    </ScreenLayout>
  );
}
