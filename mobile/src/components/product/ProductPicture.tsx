import { StyleProp, View, ViewStyle } from 'react-native';
import { ProductArt, guessLook, useTint } from './ProductArt';
import { ProductCard } from '@/api/types';
import { RemoteImage } from '@/components/common';
import { sampleLook } from '@/sample/server';
import { radius } from '@/theme';

type Pictured = Pick<ProductCard, 'id' | 'name' | 'category' | 'primary_image'>;

/** The product's photo, or a drawing of that kind of device when the store has no photo. */
export function ProductPicture({
  p,
  color,
  uri,
  style,
  pad = '9%',
}: {
  p: Pictured;
  color?: string;
  uri?: string | null;
  style?: StyleProp<ViewStyle>;
  pad?: `${number}%` | number;
}) {
  const tint = useTint(p.category);
  const src = uri ?? p.primary_image;
  const look = sampleLook(p.id) ?? guessLook(`${p.category} ${p.name}`);
  return (
    <View
      style={[
        {
          backgroundColor: src ? '#ffffff' : tint,
          borderRadius: radius.m,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      {src ? (
        <RemoteImage uri={src} fit="contain" alt={p.name} style={{ width: '100%', height: '100%' }} />
      ) : (
        <View style={pad === 0 ? { height: '88%', aspectRatio: 1 } : { width: '100%', padding: pad }}>
          <ProductArt look={{ ...look, name: p.name, color: color ?? look.color }} seed={p.id} />
        </View>
      )}
    </View>
  );
}
