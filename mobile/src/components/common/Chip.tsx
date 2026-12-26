import { Pressable, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { radius, useTheme } from '@/theme';

export function Chip({
  label,
  on,
  onPress,
  icon,
}: {
  label: string;
  on?: boolean;
  onPress: () => void;
  icon?: string;
}) {
  const { c } = useTheme();
  const fg = on ? c.onBrand : c.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      onPress={onPress}
      hitSlop={3}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: on ? c.brand : c.card,
          borderColor: on ? c.brand : c.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      {icon && <Icon name={icon} size={17} color={fg} />}
      <AppText v="label" color={fg}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 38,
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
});
