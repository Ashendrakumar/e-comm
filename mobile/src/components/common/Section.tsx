import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '@/theme';

export function Section({
  title,
  action,
  onAction,
  children,
  inset = true,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  children: ReactNode;
  inset?: boolean;
}) {
  const { c } = useTheme();
  return (
    <View style={{ gap: 12 }}>
      <View style={[styles.section, inset && { paddingHorizontal: 16 }]}>
        <AppText v="heading" accessibilityRole="header" style={{ flex: 1 }}>
          {title}
        </AppText>
        {action && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${action}: ${title}`}
            onPress={onAction}
            hitSlop={12}
          >
            <AppText v="label" color={c.brandText}>
              {action}
            </AppText>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
