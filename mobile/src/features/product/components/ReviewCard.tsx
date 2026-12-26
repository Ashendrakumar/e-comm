import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { api } from '@/api/endpoints';
import { Review } from '@/api/types';
import { AppText, Card, Icon, StarRating } from '@/components/common';
import { useApp } from '@/state/AppProvider';
import { useTheme } from '@/theme';
import { day } from '@/utils/format';

export function ReviewCard({ r: first }: { r: Review }) {
  const { c } = useTheme();
  const { say } = useApp();
  const [r, set] = useState(first);
  const [voted, vote] = useState(false);
  const helpful = async () => {
    vote(true);
    try {
      const x = await api.helpful(r.id);
      set({ ...r, helpful_count: x.helpful_count });
      if (!x.counted) say('You already marked this review.');
    } catch (e) {
      vote(false);
      say((e as Error).message);
    }
  };
  return (
    <Card style={{ gap: 7 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <StarRating value={r.rating} />
        <AppText v="small" color={c.faint} style={{ flex: 1, textAlign: 'right' }}>
          {day(r.created_at)}
        </AppText>
      </View>
      {!!r.title && <AppText v="strong">{r.title}</AppText>}
      <AppText color={c.soft}>{r.content}</AppText>
      {!!r.pros && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Icon name="ti-thumb-up" size={17} color={c.good} />
          <AppText v="small" style={{ flex: 1 }}>
            {r.pros}
          </AppText>
        </View>
      )}
      {!!r.cons && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Icon name="ti-thumb-down" size={17} color={c.bad} />
          <AppText v="small" style={{ flex: 1 }}>
            {r.cons}
          </AppText>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }}>
        <AppText v="small" color={c.faint} style={{ flex: 1 }}>
          {r.name}
          {r.is_verified_purchase ? ', verified purchase' : ''}
        </AppText>
        <Pressable accessibilityRole="button" disabled={voted} hitSlop={12} onPress={helpful}>
          <AppText v="smallStrong" color={voted ? c.faint : c.brandText}>
            Helpful ({r.helpful_count})
          </AppText>
        </Pressable>
      </View>
    </Card>
  );
}
