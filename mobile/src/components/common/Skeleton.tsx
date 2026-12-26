import { Animated, Platform, StyleProp, View, ViewStyle } from 'react-native';
import { useEffect, useState } from 'react';
import { radius, useTheme } from '@/theme';

export function Skeleton({ style }: { style: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  const [pulse] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const native = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.5, duration: 600, useNativeDriver: native }),
        Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return (
    <Animated.View style={[{ backgroundColor: c.muted, borderRadius: radius.m, opacity: pulse }, style]} />
  );
}

export const LoadingRows = ({ rows = 5 }: { rows?: number }) => (
  <View accessibilityLabel="Loading" style={{ gap: 12 }}>
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} style={{ height: i ? 72 : 130 }} />
    ))}
  </View>
);
