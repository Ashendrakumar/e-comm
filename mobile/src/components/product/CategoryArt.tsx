import { ProductArt, guessLook } from './ProductArt';
import { Category } from '@/api/types';
import { RemoteImage } from '@/components/common';

/** Picture for each category tile, by slug. */
export function CategoryArt({ cat }: { cat: Pick<Category, 'slug' | 'name' | 'image'> }) {
  const look =
    cat.slug === 'home-appliances'
      ? { kind: 'washer' }
      : cat.slug === 'accessories'
        ? { kind: 'mouse' }
        : cat.slug === 'audio'
          ? { kind: 'headphones' }
          : cat.slug === 'gaming'
            ? { kind: 'gamepad', color: 'white' }
            : cat.slug === 'smart-home'
              ? { kind: 'bulb' }
              : { ...guessLook(cat.name), name: cat.name };
  return cat.image ? (
    <RemoteImage uri={cat.image} style={{ width: '100%', aspectRatio: 1 }} />
  ) : (
    <ProductArt look={look} seed={cat.slug} />
  );
}
