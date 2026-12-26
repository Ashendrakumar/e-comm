import { Image, StyleProp, ViewStyle } from 'react-native';

export function RemoteImage({
  uri,
  style,
  fit = 'cover',
  alt,
}: {
  uri: string;
  style: StyleProp<ViewStyle>;
  fit?: 'cover' | 'contain';
  alt?: string;
}) {
  return <Image source={{ uri }} accessibilityLabel={alt} resizeMode={fit} style={style as object} />;
}
