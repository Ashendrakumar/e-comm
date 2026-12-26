import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common';
import { useAppNavigation } from '@/navigation/routes';
import { radius, useTheme } from '@/theme';

export function AuthSwitch({ on }: { on: 'Login' | 'Register' }) {
  const { c } = useTheme();
  const nav = useAppNavigation();
  return (
    <View accessibilityRole="tablist" style={[styles.switch, { backgroundColor: c.muted }]}>
      {(
        [
          ['Login', 'Sign in'],
          ['Register', 'Register'],
        ] as const
      ).map(([route, label]) => (
        <Pressable
          key={route}
          accessibilityRole="tab"
          accessibilityState={{ selected: on === route }}
          onPress={() => on !== route && nav.replace(route)}
          style={[styles.half, on === route && { backgroundColor: c.card }]}
        >
          <AppText v="label" color={on === route ? c.text : c.faint}>
            {label}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  switch: { flexDirection: 'row', borderRadius: radius.full, padding: 4 },
  half: { flex: 1, height: 44, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
});
