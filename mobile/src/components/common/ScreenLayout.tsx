import { ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { IconButton } from './IconButton';
import { useAppNavigation } from '@/navigation/routes';
import { useTheme } from '@/theme';

/** Screen with the standard top bar. Lists pass scroll={false} and bring their own scroller. */
export function ScreenLayout({
  title,
  right,
  children,
  scroll = true,
  footer,
  back = true,
}: {
  title: string;
  right?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
  footer?: ReactNode;
  back?: boolean;
}) {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const inset = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.page }}>
      <View style={[styles.bar, { paddingTop: inset.top + 4, backgroundColor: c.page }]}>
        {back ? (
          <IconButton
            icon="ti-arrow-left"
            label="Back"
            onPress={() => (nav.canGoBack() ? nav.goBack() : nav.popTo('Tabs'))}
          />
        ) : (
          <View style={{ width: 12 }} />
        )}
        <AppText
          v={back ? 'heading' : 'title'}
          numberOfLines={1}
          style={{ flex: 1 }}
          accessibilityRole="header"
        >
          {title}
        </AppText>
        {right}
      </View>
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{ padding: 16, paddingBottom: 32 + (footer ? 0 : inset.bottom), gap: 14 }}
        >
          {children}
        </ScrollView>
      ) : (
        children
      )}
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
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
    paddingBottom: 4,
    minHeight: 52,
  },
  footer: {
    padding: 12,
    paddingHorizontal: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
});
