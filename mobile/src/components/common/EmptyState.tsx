import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';
import { useTheme } from '@/theme';

export function EmptyState({
  icon,
  title,
  note,
  action,
  onAction,
}: {
  icon: string;
  title: string;
  note?: string;
  action?: string;
  onAction?: () => void;
}) {
  const { c } = useTheme();
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: c.brandSoft }]}>
        <Icon name={icon} size={32} color={c.brandText} />
      </View>
      <AppText v="heading" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      {!!note && (
        <AppText color={c.soft} style={{ textAlign: 'center' }}>
          {note}
        </AppText>
      )}
      {action && <Button title={action} onPress={onAction!} style={{ marginTop: 8 }} />}
    </View>
  );
}

export const ErrorState = ({ text, retry }: { text: string; retry: () => void }) => (
  <EmptyState icon="ti-cloud-off" title="This did not load" note={text} action="Try again" onAction={retry} />
);

const styles = StyleSheet.create({
  empty: { alignItems: 'center', gap: 8, paddingVertical: 48, paddingHorizontal: 28 },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
});
