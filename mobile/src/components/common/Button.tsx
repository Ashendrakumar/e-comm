import { ActivityIndicator, Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { radius, useTheme } from '@/theme';

type ButtonTone = 'brand' | 'soft' | 'line' | 'danger' | 'light';

export function Button({
  title,
  onPress,
  tone = 'brand',
  size = 'medium',
  icon,
  busy,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  tone?: ButtonTone;
  /** `large` is the tall pill used for the main action of a form page. */
  size?: 'medium' | 'large';
  icon?: string;
  busy?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const [bg, fg] = {
    brand: [c.brand, c.onBrand],
    soft: [c.brandSoft, c.brandText],
    line: ['transparent', c.text],
    danger: [c.badSoft, c.bad],
    light: ['#ffffff', '#0b5a54'],
  }[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        size === 'large' && styles.large,
        {
          backgroundColor: bg,
          borderColor: tone === 'line' ? c.border : bg,
          opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Icon name={icon} size={19} color={fg} />}
          <AppText v="strong" color={fg} numberOfLines={1}>
            {title}
          </AppText>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: radius.m,
    borderWidth: 1,
    paddingHorizontal: 18,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  large: { minHeight: 54, borderRadius: radius.full },
});
