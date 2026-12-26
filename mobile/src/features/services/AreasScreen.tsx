import { useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api/endpoints';
import { PincodeResult } from '@/api/types';
import {
  AppText,
  AsyncView,
  Button,
  Card,
  FormError,
  Icon,
  ListRow,
  ScreenLayout,
  TextField,
} from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { useForm } from '@/hooks/useForm';
import { useAppNavigation } from '@/navigation/routes';
import { useTheme } from '@/theme';

export function AreasScreen() {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const list = useLoad('areas', api.areas);
  const form = useForm();
  const [pin, setPin] = useState('');
  const [result, setResult] = useState<PincodeResult>();
  return (
    <ScreenLayout title="Areas we serve">
      <Card style={{ gap: 12 }}>
        <TextField
          label="Check your pincode"
          value={pin}
          onChangeText={(t) => {
            setPin(t.replace(/\D/g, '').slice(0, 6));
            setResult(undefined);
          }}
          keyboardType="number-pad"
          placeholder="395003"
          error={form.err('pincode')}
        />
        <Button
          title="Check"
          busy={form.busy}
          onPress={() =>
            form.run(async () => setResult(await api.checkPincode(pin)), {
              pincode: pin.length !== 6 && 'Enter a 6-digit pincode.',
            })
          }
        />
        <FormError text={form.message} />
        {result && (
          <View
            accessibilityLiveRegion="polite"
            style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}
          >
            <Icon
              name={result.serviceable ? 'ti-circle-check' : 'ti-circle-x'}
              color={result.serviceable ? c.good : c.bad}
            />
            <AppText style={{ flex: 1 }}>
              {result.serviceable
                ? `Yes, we serve ${result.pincode} from ${result.areas.map((a) => a.city).join(', ')}.`
                : `${result.pincode} is not on our list yet. Contact us to check delivery.`}
            </AppText>
          </View>
        )}
      </Card>
      <AsyncView from={list}>
        {(all) => (
          <Card style={{ paddingVertical: 4 }}>
            {all.map((a, i) => (
              <ListRow
                key={a.id}
                icon="ti-map-pin"
                title={a.city}
                note={a.state}
                last={i === all.length - 1}
                onPress={() => nav.push('Area', { slug: a.slug })}
              />
            ))}
          </Card>
        )}
      </AsyncView>
    </ScreenLayout>
  );
}
