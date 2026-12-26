import { ProductArt, guessLook } from './ProductArt';
import { Banner } from '@/api/types';
import { RemoteImage } from '@/components/common';
import { radius } from '@/theme';

/** Store links look like /products/<slug>/ ; the art follows from the words. */
export function BannerArt({ b, size }: { b: Banner; size: number }) {
  const img = b.mobile_image ?? b.image;
  return img ? (
    <RemoteImage uri={img} style={{ width: size, height: size, borderRadius: radius.m }} />
  ) : (
    <ProductArt
      size={size}
      seed={b.link}
      look={{
        ...guessLook(
          `${b.badge_text} ${b.title} ${b.subtitle}`
            .replace(/audio/i, 'headphone')
            .replace('Home appliances', 'washing'),
        ),
        color: 'silver',
      }}
    />
  );
}
