import { Pressable } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '@/theme';

export function TextLink({ title, onPress }: { title: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => ({
        alignSelf: 'center',
        minHeight: 32,
        justifyContent: 'center',
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <AppText v="label" color={c.brandText}>
        {title}
      </AppText>
    </Pressable>
  );
}
