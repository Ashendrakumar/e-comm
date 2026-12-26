import { Text, TextProps } from 'react-native';
import { type, useTheme } from '@/theme';

export function AppText({
  v = 'body',
  color,
  style,
  ...p
}: TextProps & { v?: keyof typeof type; color?: string }) {
  const { c } = useTheme();
  return <Text {...p} style={[type[v], { color: color ?? c.text }, style]} />;
}
