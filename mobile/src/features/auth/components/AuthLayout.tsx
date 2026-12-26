import { ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AppText, IconButton } from '@/components/common';
import { useAppNavigation } from '@/navigation/routes';
import { useTheme } from '@/theme';

/** Teal header with a picture, and the form on a sheet that overlaps it. */
export function AuthLayout({
  title,
  note,
  art,
  children,
}: {
  title: string;
  note: string;
  art: ReactNode;
  children: ReactNode;
}) {
  const { c } = useTheme();
  const nav = useAppNavigation();
  const inset = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.card }}>
      <StatusBar style="light" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        bounces={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View
          style={{
            backgroundColor: c.field,
            paddingTop: inset.top + 4,
            paddingBottom: 48,
            overflow: 'hidden',
          }}
        >
          <View style={[styles.glow, { backgroundColor: c.fieldDeep }]} />
          <View style={{ paddingHorizontal: 6 }}>
            <IconButton
              icon="ti-arrow-left"
              label="Back"
              color="#fff"
              onPress={() => (nav.canGoBack() ? nav.goBack() : nav.popTo('Tabs'))}
            />
          </View>
          <View
            style={{ paddingLeft: 24, paddingRight: 170, minHeight: 112, justifyContent: 'center', gap: 6 }}
          >
            <AppText v="display" color="#fff" accessibilityRole="header">
              {title}
            </AppText>
            <AppText color="#d3ebe7">{note}</AppText>
          </View>
          <View style={[styles.art, { top: inset.top + 14 }]} pointerEvents="none">
            {art}
          </View>
        </View>
        <View style={[styles.sheet, { backgroundColor: c.card, paddingBottom: 28 + inset.bottom }]}>
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', width: 300, height: 300, borderRadius: 150, right: -90, top: -70 },
  art: { position: 'absolute', right: 0, width: 200, height: 170 },
  sheet: {
    flex: 1,
    marginTop: -28,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 22,
    gap: 16,
  },
});
