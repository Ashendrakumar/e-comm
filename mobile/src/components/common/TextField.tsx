import { Platform, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { ReactNode, useState } from 'react';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { IconButton } from './IconButton';
import { radius, type, useTheme } from '@/theme';

export function TextField({
  label,
  error,
  hint,
  icon,
  aside,
  style,
  ...p
}: TextInputProps & { label: string; error?: string; hint?: string; icon?: string; aside?: ReactNode }) {
  const { c } = useTheme();
  const [focus, setFocus] = useState(false);
  const [show, setShow] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <AppText v="label" color={c.soft} style={{ flex: 1 }}>
          {label}
        </AppText>
        {aside}
      </View>
      <View
        style={[
          styles.input,
          { backgroundColor: c.card, borderColor: error ? c.bad : focus ? c.brand : c.border },
        ]}
      >
        {icon && (
          <View style={{ marginRight: 10 }}>
            <Icon name={icon} size={20} color={focus ? c.brandText : c.faint} />
          </View>
        )}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={c.faint}
          {...p}
          secureTextEntry={p.secureTextEntry && !show}
          onFocus={(e) => {
            setFocus(true);
            p.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            p.onBlur?.(e);
          }}
          style={[
            type.input,
            {
              flex: 1,
              color: c.text,
              paddingVertical: 13,
              minHeight: p.multiline ? 116 : 48,
              textAlignVertical: p.multiline ? 'top' : 'center',
            },
            Platform.OS === 'web' && ({ outlineStyle: 'none', minWidth: 0 } as object),
            style,
          ]}
        />
        {p.secureTextEntry && (
          <IconButton
            icon={show ? 'ti-eye-off' : 'ti-eye'}
            label={show ? 'Hide password' : 'Show password'}
            color={c.faint}
            onPress={() => setShow(!show)}
          />
        )}
      </View>
      {error ? (
        <AppText v="small" color={c.bad} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText v="small" color={c.faint}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1.5,
    borderRadius: radius.m,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
