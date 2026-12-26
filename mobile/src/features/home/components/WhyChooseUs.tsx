import { View } from 'react-native';
import { Feature } from '@/api/types';
import { AppText, Icon, Section } from '@/components/common';
import { useApp } from '@/state/AppProvider';
import { useTheme } from '@/theme';

export function WhyChooseUs({ reasons }: { reasons: Feature[] }) {
  const { c } = useTheme();
  const { config } = useApp();
  const storeName = config?.store.name?.trim();
  return (
    <View style={{ paddingVertical: 24, gap: 14, backgroundColor: c.muted }}>
      <Section
        title="Why shop with us"
        eyebrow={storeName ? `The ${storeName} difference` : 'Why choose us'}
        subtitle="Quality, value and service in every order"
        align="center"
      >
        <View style={styles.grid}>
          {reasons.map((w, i) => (
            <View key={w.title} style={[styles.item, { backgroundColor: c.card, borderColor: c.border }]}>
              <AppText style={styles.num} color={c.brandSoft}>
                {String(i + 1).padStart(2, '0')}
              </AppText>
              <View style={[styles.iconWrap, { backgroundColor: c.brandSoft }]}>
                <Icon name={w.icon} size={22} color={c.brandText} />
              </View>
              <AppText v="strong" style={{ marginTop: 10 }}>
                {w.title}
              </AppText>
              <AppText v="small" color={c.faint} style={{ marginTop: 4, lineHeight: 18 }}>
                {w.description}
              </AppText>
            </View>
          ))}
        </View>
      </Section>
    </View>
  );
}

const styles = {
  grid: {
    paddingHorizontal: 16,
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 10,
  },
  item: {
    width: '48.4%' as const,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    minHeight: 150,
    overflow: 'hidden' as const,
  },
  num: {
    position: 'absolute' as const,
    top: 6,
    right: 10,
    fontSize: 42,
    lineHeight: 42,
    fontWeight: '800' as const,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
};
