import { Pressable, View } from 'react-native';
import { Category } from '@/api/types';
import { AppText } from '@/components/common';
import { CategoryArt, useTint } from '@/components/product';
import { useAppNavigation } from '@/navigation/routes';

export function CategoryTile({ cat }: { cat: Category }) {
  const nav = useAppNavigation();
  const tint = useTint(cat.slug);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => nav.push('Products', { title: cat.name, filters: { category: cat.slug } })}
      style={({ pressed }) => ({ width: 82, gap: 6, alignItems: 'center', opacity: pressed ? 0.7 : 1 })}
    >
      <View
        style={{
          width: 76,
          height: 76,
          borderRadius: 24,
          backgroundColor: tint,
          padding: 9,
          overflow: 'hidden',
        }}
      >
        <CategoryArt cat={cat} />
      </View>
      <AppText v="smallStrong" numberOfLines={2} style={{ textAlign: 'center' }}>
        {cat.name}
      </AppText>
    </Pressable>
  );
}
