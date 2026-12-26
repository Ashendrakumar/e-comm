import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, View } from 'react-native';
import { AppText, Icon } from '@/components/common';
import { useApp } from '@/state/AppProvider';
import { radius, useTheme } from '@/theme';

const TABS: Record<string, [string, string]> = {
  Home: ['ti-home', 'Home'],
  Shop: ['ti-category', 'Categories'],
  Services: ['ti-tool', 'Services'],
  Saved: ['ti-heart', 'Saved'],
  Account: ['ti-user', 'Account'],
};

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const { c } = useTheme();
  const { wish } = useApp();
  const inset = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: c.card,
        paddingBottom: Math.max(inset.bottom, 6),
        paddingTop: 6,
      }}
    >
      {state.routes.map((r, i) => {
        const on = i === state.index;
        const [icon, label] = TABS[r.name];
        const go = () => {
          const e = navigation.emit({ type: 'tabPress', target: r.key, canPreventDefault: true });
          if (!on && !e.defaultPrevented) navigation.navigate(r.name);
        };
        return (
          <Pressable
            key={r.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={label}
            onPress={go}
            style={{ flex: 1, alignItems: 'center', gap: 2, minHeight: 48 }}
          >
            <View
              style={{
                width: 52,
                height: 28,
                borderRadius: radius.full,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? c.brandSoft : 'transparent',
              }}
            >
              <Icon name={icon} size={22} color={on ? c.brandText : c.faint} />
              {r.name === 'Saved' && wish.length > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: 3,
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: c.accent,
                  }}
                />
              )}
            </View>
            <AppText
              v={on ? 'smallStrong' : 'small'}
              color={on ? c.brandText : c.faint}
              style={{ fontSize: 12, lineHeight: 15 }}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
