import { ReactNode } from 'react';
import { ScrollView, StyleProp, ViewStyle } from 'react-native';

export function HorizontalRail({
  children,
  gap = 8,
  style,
}: {
  children: ReactNode;
  gap?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[{ flexGrow: 0 }, style]}
      contentContainerStyle={{ gap, paddingHorizontal: 16 }}
    >
      {children}
    </ScrollView>
  );
}
