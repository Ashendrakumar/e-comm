import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/common';
import { ProductArt } from '@/components/product';

export const DevicesArt = () => (
  <>
    <ProductArt
      look={{ kind: 'laptop', color: 'silver' }}
      seed="auth-d"
      size={150}
      style={{ position: 'absolute', right: 6, top: 0 }}
    />
    <ProductArt
      look={{ kind: 'headphones', color: 'white' }}
      seed="auth-b"
      size={92}
      style={{ position: 'absolute', right: 92, top: 74 }}
    />
    <ProductArt
      look={{ kind: 'phone', color: 'blue', name: 'iPhone' }}
      seed="auth-a"
      size={96}
      style={{ position: 'absolute', right: 8, top: 72 }}
    />
  </>
);

export const EmblemArt = ({ icon }: { icon: string }) => (
  <View style={styles.emblem}>
    <View style={styles.emblemIn}>
      <Icon name={icon} size={46} color="#0b5a54" />
    </View>
  </View>
);

const styles = StyleSheet.create({
  emblem: {
    position: 'absolute',
    right: 32,
    top: 26,
    width: 112,
    height: 112,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,.18)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-8deg' }],
  },
  emblemIn: {
    width: 86,
    height: 86,
    borderRadius: 27,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
