import { ProductTile } from './ProductTile';
import { ProductCard } from '@/api/types';
import { HorizontalRail, Section } from '@/components/common';

export function ProductShelf({
  title,
  items,
  onAll,
}: {
  title: string;
  items: ProductCard[];
  onAll?: () => void;
}) {
  if (!items.length) return null;
  return (
    <Section title={title} action={onAll && 'See all'} onAction={onAll}>
      <HorizontalRail gap={10}>
        {items.map((p) => (
          <ProductTile key={p.id} p={p} width={160} />
        ))}
      </HorizontalRail>
    </Section>
  );
}
