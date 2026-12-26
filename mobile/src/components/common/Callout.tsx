import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { radius, useTheme } from '@/theme';

/** A tinted box with a short message and one small action beside it. */
export function Callout({
  title,
  text,
  action,
  actionLabel = action,
  onAction,
  disabled,
  tone = 'brand',
}: {
  title: string;
  text: string;
  action: string;
  /** What a screen reader says, when the visible text is too short on its own. */
  actionLabel?: string;
  onAction: () => void;
  disabled?: boolean;
  tone?: 'brand' | 'plain';
}) {
  const { c } = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: tone === 'brand' ? c.brandSoft : c.muted }]}>
      <View style={{ flex: 1 }}>
        <AppText v="strong">{title}</AppText>
        <AppText v="small" color={c.soft}>
          {text}
        </AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
        disabled={disabled}
        onPress={onAction}
        style={[styles.action, { backgroundColor: c.card }]}
      >
        <AppText v="label" color={c.brandText}>
          {action}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.l, padding: 14 },
  action: { height: 44, paddingHorizontal: 18, borderRadius: radius.full, justifyContent: 'center' },
});
