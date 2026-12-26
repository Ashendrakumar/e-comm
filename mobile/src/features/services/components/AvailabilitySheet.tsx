import { api } from '@/api/endpoints';
import { AppText, AsyncView, BottomSheet, Button } from '@/components/common';
import { useLoad } from '@/hooks/useData';
import { useAppNavigation } from '@/navigation/routes';

export function AvailabilitySheet({ id, onClose }: { id?: number; onClose: () => void }) {
  const nav = useAppNavigation();
  const from = useLoad(`avail-${id}`, async () => (id ? api.availabilityItem(id) : null));
  return (
    <BottomSheet
      open={!!id}
      onClose={onClose}
      title={from.data?.title ?? 'Service'}
      footer={
        <Button
          style={{ flex: 1 }}
          title="Ask about this"
          onPress={() => {
            onClose();
            nav.push('Contact');
          }}
        />
      }
    >
      <AsyncView from={from}>
        {(d) => (
          <AppText>
            {d?.description}. Tell us your city and what you need, and the local team will confirm timing and
            cost.
          </AppText>
        )}
      </AsyncView>
    </BottomSheet>
  );
}
