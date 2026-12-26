import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '@/theme';

export function Section({
  title,
  eyebrow,
  subtitle,
  action,
  onAction,
  children,
  inset = true,
  align = 'left',
}: {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
  children: ReactNode;
  inset?: boolean;
  align?: 'left' | 'center';
}) {
  const { c } = useTheme();
  const centered = align === 'center';
  return (
    <View style={{ gap: 14 }}>
      <View style={[styles.section, inset && { paddingHorizontal: 16 }, centered && styles.center]}>
        <View style={{ flex: 1, gap: 4, alignItems: centered ? 'center' : 'flex-start' }}>
          {!!eyebrow && (
            <View style={styles.eyebrowRow}>
              <View style={[styles.rule, { backgroundColor: c.brandText }]} />
              <AppText v="smallStrong" color={c.brandText} style={styles.eyebrow}>
                {eyebrow}
              </AppText>
              {centered && <View style={[styles.rule, { backgroundColor: c.brandText }]} />}
            </View>
          )}
          <AppText
            v="heading"
            accessibilityRole="header"
            style={[{ fontSize: 22, lineHeight: 27 }, centered && { textAlign: 'center' }]}
          >
            {title}
          </AppText>
          {!!subtitle && (
            <AppText v="small" color={c.faint} style={centered && { textAlign: 'center' }}>
              {subtitle}
            </AppText>
          )}
        </View>
        {!centered && action && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${action}: ${title}`}
            onPress={onAction}
            hitSlop={12}
            style={[styles.actionPill, { borderColor: c.brandSoft, backgroundColor: c.card }]}
          >
            <AppText v="label" color={c.brandText}>
              {action}
            </AppText>
          </Pressable>
        )}
      </View>
      {children}
      {centered && action && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${action}: ${title}`}
          onPress={onAction}
          hitSlop={12}
          style={[styles.actionPill, styles.centerAction, { borderColor: c.brandSoft, backgroundColor: c.card }]}
        >
          <AppText v="label" color={c.brandText}>
            {action}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  center: { justifyContent: 'center' },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rule: { width: 18, height: 2, borderRadius: 2 },
  eyebrow: { textTransform: 'uppercase', letterSpacing: 1.2, fontSize: 11 },
  actionPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  centerAction: { alignSelf: 'center' },
});
