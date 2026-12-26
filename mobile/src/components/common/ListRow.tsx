import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { radius, useTheme } from '@/theme';

export function ListRow({
  icon,
  title,
  note,
  onPress,
  right,
  last,
  tint,
}: {
  icon?: string;
  title: string;
  note?: string;
  onPress?: () => void;
  right?: ReactNode;
  last?: boolean;
  tint?: string;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          borderBottomColor: c.border,
          borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      {icon && (
        <View style={[styles.rowIcon, { backgroundColor: c.brandSoft }]}>
          <Icon name={icon} size={20} color={tint ?? c.brandText} />
        </View>
      )}
      <View style={{ flex: 1, gap: 1 }}>
        <AppText v="strong" color={tint}>
          {title}
        </AppText>
        {!!note && (
          <AppText v="small" color={c.faint}>
            {note}
          </AppText>
        )}
      </View>
      {right ?? (onPress ? <Icon name="ti-chevron-right" size={18} color={c.faint} /> : null)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 10 },
  rowIcon: { width: 40, height: 40, borderRadius: radius.m, alignItems: 'center', justifyContent: 'center' },
});
