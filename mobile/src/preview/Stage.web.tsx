import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { activity, isSample } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import { useApp } from '@/state/AppProvider';
import { radius, useTheme } from '@/theme';
import { AppText, Icon } from '@/components/common';
import { FrameWidth } from './frame';

/** Web preview only: a phone around the app, with the store requests it makes beside it. */
export function Stage({ children }: { children: ReactNode }) {
  const { c, dark } = useTheme();
  const { width, height } = useWindowDimensions();
  const { config } = useApp();
  const storeName = config?.store.name?.trim() || 'Store';
  useEffect(() => {
    if (typeof document !== 'undefined') document.title = `${storeName} app`;
  }, [storeName]);
  if (width < 640)
    return (
      <FrameWidth.Provider value={width}>
        <View style={{ flex: 1, backgroundColor: c.page }}>{children}</View>
      </FrameWidth.Provider>
    );
  const phoneH = Math.min(860, height - 32);
  const phoneW = Math.min(390, Math.round(phoneH * 0.56) < 340 ? 340 : 390);
  return (
    <View style={[s.stage, { backgroundColor: dark ? '#04201e' : '#0b5a54', gap: width > 900 ? 56 : 24 }]}>
      <View style={[s.phone, { width: phoneW + 20, height: phoneH }]}>
        <View style={{ flex: 1, borderRadius: 36, overflow: 'hidden', backgroundColor: c.page }}>
          <View
            style={{
              height: 30,
              backgroundColor: c.fieldDeep,
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 22,
            }}
          >
            <AppText v="smallStrong" color="#fff" style={{ flex: 1 }}>
              10:24
            </AppText>
            <View style={{ width: 78, height: 18, borderRadius: 9, backgroundColor: '#000' }} />
            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 5 }}>
              <Icon name="ti-wifi" size={16} color="#fff" />
              <Icon name="ti-battery-3" size={18} color="#fff" />
            </View>
          </View>
          <FrameWidth.Provider value={phoneW}>
            <View style={{ flex: 1 }}>{children}</View>
          </FrameWidth.Provider>
        </View>
      </View>
      <Requests height={phoneH} width={Math.min(340, width - phoneW - 20 - (width > 900 ? 56 : 24) - 32)} />
    </View>
  );
}

function Requests({ height, width }: { height: number; width: number }) {
  const { log, hit } = useSyncExternalStore(activity.subscribe, activity.get);
  const { config } = useApp();
  const storeName = config?.store.name?.trim() || 'Store';
  if (width < 200) return null;
  return (
    <View style={{ width, height, justifyContent: 'center' }}>
      <View style={{ maxHeight: height, gap: 14, paddingVertical: 12 }}>
        <AppText v="display" color="#fff">
          {storeName} app
        </AppText>
        <AppText color="#cfe9e5">
          Tap through the phone.{' '}
          {isSample
            ? 'It runs on sample data from the store’s own catalogue, and nothing you send reaches a real shop.'
            : 'It is connected to the live store.'}
        </AppText>
        <View style={{ gap: 6 }}>
          <AppText v="label" color="#fff">
            {hit.length} of {ENDPOINTS.length} store APIs used so far
          </AppText>
          <View
            style={{
              height: 8,
              borderRadius: 4,
              backgroundColor: 'rgba(255,255,255,.18)',
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                height: 8,
                borderRadius: 4,
                width: `${(hit.length / ENDPOINTS.length) * 100}%`,
                backgroundColor: '#5eead4',
              }}
            />
          </View>
        </View>
        <ScrollView
          style={{ flexShrink: 1, maxHeight: 420, borderRadius: radius.l, backgroundColor: 'rgba(0,0,0,.2)' }}
          contentContainerStyle={{ padding: 14, gap: 9 }}
        >
          {log.map((l) => (
            <View key={l.id} style={{ flexDirection: 'row', gap: 8 }}>
              <AppText v="smallStrong" color={l.status < 300 ? '#5eead4' : '#fdba74'} style={{ width: 58 }}>
                {l.method}
              </AppText>
              <AppText v="small" color="#e6f5f2" numberOfLines={2} style={{ flex: 1 }}>
                {decodeURIComponent(l.url).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, 'id')}
              </AppText>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  stage: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  phone: {
    backgroundColor: '#0a0f0e',
    borderRadius: 46,
    padding: 10,
    boxShadow: '0 30px 60px rgba(0,0,0,.35), inset 0 0 0 2px #44524f',
  },
});
