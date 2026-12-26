import { Pressable, View } from 'react-native';
import { CategoryNode } from '@/api/types';
import { AppText } from '@/components/common';
import { CategoryArt, useTint } from '@/components/product';
import { radius, useTheme } from '@/theme';
import { plural } from '@/utils/format';

export function SubCategoryTile({
  cat,
  count,
  onPress,
}: {
  cat: CategoryNode;
  count: number;
  onPress: () => void;
}) {
  const { c } = useTheme();
  const tint = useTint(cat.slug);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        width: '47%',
        flexGrow: 1,
        maxWidth: '49%',
        opacity: pressed ? 0.7 : 1,
        gap: 6,
        marginBottom: 6,
      })}
    >
      <View
        style={{
          backgroundColor: tint,
          borderRadius: radius.l,
          padding: 14,
          aspectRatio: 1.1,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <View style={{ width: '88%' }}>
          <CategoryArt cat={cat} />
        </View>
      </View>
      <View>
        <AppText v="smallStrong">{cat.name}</AppText>
        <AppText v="small" color={c.faint}>
          {plural(count, 'product')}
        </AppText>
      </View>
    </Pressable>
  );
}
