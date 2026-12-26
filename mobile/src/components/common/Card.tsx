import { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { radius, useTheme } from '@/theme';

export function Card({
  children,
  style,
  onPress,
  label,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  label?: string;
}) {
  const { c } = useTheme();
  const box = [styles.card, { backgroundColor: c.card }, style];
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [box, pressed && { opacity: 0.75 }]}
    >
      {children}
    </Pressable>
  ) : (
    <View style={box}>{children}</View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.l, padding: 16, overflow: 'hidden' },
});
