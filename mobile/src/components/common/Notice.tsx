import { StyleSheet, View } from 'react-native';
import { ReactNode } from 'react';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { isSample } from '@/api/client';
import { radius, useTheme } from '@/theme';

export function FormError({ text }: { text: string }) {
  const { c } = useTheme();
  return text ? (
    <View accessibilityLiveRegion="assertive" style={[styles.note, { backgroundColor: c.badSoft }]}>
      <Icon name="ti-alert-circle" size={19} color={c.bad} />
      <AppText v="small" style={{ flex: 1 }}>
        {text}
      </AppText>
    </View>
  ) : null;
}

export function Notice({ icon = 'ti-info-circle', children }: { icon?: string; children: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={[styles.note, { backgroundColor: c.brandSoft }]}>
      <Icon name={icon} size={19} color={c.brandText} />
      <AppText v="small" color={c.soft} style={{ flex: 1 }}>
        {children}
      </AppText>
    </View>
  );
}

export const SampleNotice = ({ children }: { children: ReactNode }) =>
  isSample ? <Notice>{children}</Notice> : null;

const styles = StyleSheet.create({
  note: { borderRadius: radius.m, padding: 12, flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
});
