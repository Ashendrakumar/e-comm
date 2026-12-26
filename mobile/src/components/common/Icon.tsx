import paths from './iconPaths.json';
import Svg, { Path } from 'react-native-svg';

const known = paths as Record<string, string[]>;
/** Tabler icons. Accepts the API's class names ("ti-truck", "ti ti-truck") as well as plain names. */
export function Icon({
  name,
  size = 22,
  color,
  fill,
  stroke = 1.8,
}: {
  name: string;
  size?: number;
  color: string;
  fill?: string;
  stroke?: number;
}) {
  const key = name.trim().split(/\s+/).pop()!.replace(/^ti-/, '');
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ?? 'none'}
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {(known[key] ?? known['circle-check']).map((d, i) => (
        <Path key={`${d}-${i}`} d={d} />
      ))}
    </Svg>
  );
}
