import { View } from 'react-native';
import { AppText, Icon } from '@/components/common';
import { useTheme } from '@/theme';

/** The store's password rules, ticked off while typing. */
export function PasswordRules({ value, owner = '' }: { value: string; owner?: string }) {
  const { c } = useTheme();
  const name = owner.split('@')[0].toLowerCase();
  const checks: [string, boolean][] = [
    ['8 or more characters', value.length >= 8],
    ['Not only numbers', /\D/.test(value)],
  ];
  if (name.length > 2)
    checks.push(['Different from your email', !!value && !value.toLowerCase().includes(name)]);
  return (
    <View style={{ gap: 5 }}>
      {checks.map(([label, ok]) => (
        <View
          key={label}
          accessibilityLabel={`${label}: ${ok ? 'done' : 'not yet'}`}
          style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}
        >
          <Icon name={ok ? 'ti-circle-check' : 'ti-circle'} size={17} color={ok ? c.good : c.faint} />
          <AppText v="small" color={ok ? c.text : c.faint}>
            {label}
          </AppText>
        </View>
      ))}
    </View>
  );
}
