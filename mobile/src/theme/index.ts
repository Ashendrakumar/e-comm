import { Platform, TextStyle, useColorScheme as useSystemScheme } from 'react-native';
import { useWebScheme } from '@/preview/scheme';

/** The store's design tokens (static/css/tokens.css), light and dark. */
const light = {
  page: '#edf2f2',
  card: '#ffffff',
  muted: '#e2eae9',
  border: '#dbe4e3',
  text: '#0f1f1d',
  soft: '#37474a',
  faint: '#5f6f70',
  brand: '#0f766e',
  brandText: '#0f766e',
  onBrand: '#ffffff',
  brandSoft: '#d5efeb',
  field: '#0f766e',
  fieldDeep: '#0b5a54',
  accent: '#c2410c',
  accentSoft: '#ffe9dc',
  star: '#d97706',
  starEmpty: '#cfd8d8',
  good: '#15803d',
  goodSoft: '#dcfce7',
  bad: '#dc2626',
  badSoft: '#fee2e2',
  overlay: 'rgba(3,18,16,.55)',
};
const dark: typeof light = {
  page: '#07110f',
  card: '#10201e',
  muted: '#1b2f2c',
  border: '#223835',
  text: '#eaf4f2',
  soft: '#c1d1ce',
  faint: '#93a8a4',
  brand: '#0d9488',
  brandText: '#2dd4bf',
  onBrand: '#ffffff',
  brandSoft: '#123a36',
  field: '#0b3b38',
  fieldDeep: '#072a28',
  accent: '#fb923c',
  accentSoft: '#3b2010',
  star: '#fbbf24',
  starEmpty: '#3a4d4a',
  good: '#4ade80',
  goodSoft: '#12331f',
  bad: '#f87171',
  badSoft: '#3d1717',
  overlay: 'rgba(0,0,0,.66)',
};
export type Colors = typeof light;

export function useTheme(): { c: Colors; dark: boolean } {
  const system = useSystemScheme();
  const isDark = useWebScheme(system === 'dark');
  return { c: isDark ? dark : light, dark: isDark };
}

const family = Platform.select({
  web: "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif",
  default: undefined,
});
const face = (
  fontSize: number,
  lineHeight: number,
  fontWeight: TextStyle['fontWeight'],
  letterSpacing = 0,
): TextStyle => ({ fontFamily: family, fontSize, lineHeight, fontWeight, letterSpacing });
export const type = {
  display: face(28, 32, '700', -0.6),
  title: face(22, 27, '700', -0.4),
  heading: face(18, 23, '700', -0.2),
  body: face(15, 22, '400'),
  strong: face(15, 21, '600'),
  label: face(14, 19, '600'),
  small: face(13, 18, '400'),
  smallStrong: face(13, 18, '600'),
  input: face(16, 21, '400'),
  price: face(17, 21, '700', -0.2),
};
export const radius = { s: 8, m: 12, l: 18, xl: 26, full: 999 };
