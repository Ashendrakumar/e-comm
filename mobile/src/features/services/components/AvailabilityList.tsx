import { Availability } from '@/api/types';
import { Card, ListRow } from '@/components/common';

export const AvailabilityList = ({
  items,
  onOpen,
}: {
  items: Availability[];
  onOpen: (id: number) => void;
}) => (
  <Card style={{ paddingVertical: 4 }}>
    {items.map((x, i) => (
      <ListRow
        key={x.id}
        icon={x.icon}
        title={x.title}
        note={x.description}
        last={i === items.length - 1}
        onPress={() => onOpen(x.id)}
      />
    ))}
  </Card>
);
