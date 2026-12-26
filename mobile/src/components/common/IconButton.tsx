import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { useTheme } from '@/theme';

export function IconButton({
  icon,
  label,
  onPress,
  color,
  bg,
  fill,
  badge,
  size = 44,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  color?: string;
  bg?: string;
  fill?: string;
  badge?: number;
  size?: number;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={(44 - size) / 2}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          opacity: pressed ? 0.6 : 1,
        },
        styles.center,
      ]}
    >
      <Icon name={icon} size={size > 40 ? 23 : 19} color={color ?? c.text} fill={fill} />
      {!!badge && (
        <View style={[styles.badge, { backgroundColor: c.accent }]}>
          <AppText v="smallStrong" color="#fff" style={{ fontSize: 11, lineHeight: 16 }}>
            {badge}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 3,
    right: 1,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
});
