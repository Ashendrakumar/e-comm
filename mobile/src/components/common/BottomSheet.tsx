import { ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { IconButton } from './IconButton';
import { radius, useTheme } from '@/theme';

/** Panel that slides over the current screen. Drawn in place so it stays inside the app frame. */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { c } = useTheme();
  const inset = useSafeAreaInsets();
  if (!open) return null;
  return (
    <View
      style={[StyleSheet.absoluteFill, { zIndex: 20, justifyContent: 'flex-end' }]}
      accessibilityViewIsModal
    >
      <Pressable
        accessibilityLabel="Close"
        onPress={onClose}
        style={[StyleSheet.absoluteFill, { backgroundColor: c.overlay }]}
      />
      <View style={[styles.sheet, { backgroundColor: c.page }]}>
        <View style={styles.sheetHead}>
          <AppText v="heading" style={{ flex: 1 }}>
            {title}
          </AppText>
          <IconButton icon="ti-x" label="Close" onPress={onClose} />
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            padding: 16,
            paddingTop: 4,
            gap: 18,
            paddingBottom: footer ? 16 : 24 + inset.bottom,
          }}
        >
          {children}
        </ScrollView>
        {footer && (
          <View
            style={[
              styles.footer,
              { backgroundColor: c.card, borderColor: c.border, paddingBottom: 12 + inset.bottom },
            ]}
          >
            {footer}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    maxHeight: '86%',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    overflow: 'hidden',
  },
  sheetHead: { flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 6, paddingTop: 8 },
  footer: {
    padding: 12,
    paddingHorizontal: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
});
