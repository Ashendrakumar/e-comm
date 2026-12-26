import { View } from 'react-native';
import { BlogPost } from '@/api/types';
import { RemoteImage } from '@/components/common';
import { ProductArt, guessLook, useTint } from '@/components/product';
import { radius } from '@/theme';

export function PostPicture({ p, tall }: { p: BlogPost; tall?: boolean }) {
  const tint = useTint(p.slug);
  const words = p.title.replace(/iPhone|Smartphone|5G/i, 'phone');
  return p.featured_image ? (
    <RemoteImage
      uri={p.featured_image}
      alt={p.title}
      style={{ width: '100%', aspectRatio: tall ? 1.5 : 1.9, borderRadius: radius.m }}
    />
  ) : (
    <View
      style={{
        backgroundColor: tint,
        borderRadius: radius.m,
        height: tall ? 200 : 150,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <ProductArt size={tall ? 190 : 150} seed={p.slug} look={guessLook(words)} />
    </View>
  );
}
