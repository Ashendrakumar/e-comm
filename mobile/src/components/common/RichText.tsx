import { View } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '@/theme';
import { Block } from '@/utils/format';

export function RichText({ blocks }: { blocks: Block[] }) {
  const { c } = useTheme();
  return (
    <View style={{ gap: 12 }}>
      {blocks.map((b, i) =>
        b.kind === 'h' ? (
          <AppText key={i} v="heading">
            {b.text}
          </AppText>
        ) : b.kind === 'li' ? (
          <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.brand, marginTop: 9 }} />
            <AppText color={c.soft} style={{ flex: 1 }}>
              {b.text}
            </AppText>
          </View>
        ) : (
          <AppText key={i} color={c.soft} style={{ lineHeight: 24 }}>
            {b.text}
          </AppText>
        ),
      )}
    </View>
  );
}
