import { StyleProp, View, ViewStyle } from 'react-native';
import { ReactNode, useId } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/theme';

/** Drawn stand-ins for products that have no photo. Light comes from the top left. */
export interface Look {
  kind: string;
  color?: string;
  name?: string;
}

const BODY: [RegExp, [string, string, string]][] = [
  // light edge, face, shade
  [/white|smoke|platinum|silver|natural/i, ['#ffffff', '#e8ecee', '#b9c2c7']],
  [/blue|navy|cobalt/i, ['#8fb2dc', '#4673a8', '#28476e']],
  [/red/i, ['#f39a8d', '#cf4433', '#852417']],
  [/yellow|gold/i, ['#ffe9a3', '#efc044', '#a97d16']],
  [/green|mint/i, ['#a9d6bd', '#52936f', '#2d5b43']],
  [/gr[ea]y|slate|graphite|titanium/i, ['#a9b2b8', '#6d777e', '#3e464c']],
];
const INK: [string, string, string] = ['#5b666d', '#2b3238', '#13171a'];
const SCREENS = [
  ['#ffb46b', '#d6456b', '#3b2a7a'],
  ['#7be0d3', '#1f8f9c', '#123a5e'],
  ['#ffd98a', '#ef7f45', '#8c2f4c'],
  ['#9fd0ff', '#4a74d8', '#2a2670'],
  ['#c9f2b5', '#38a07b', '#0d4a50'],
];
const hash = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

export function ProductArt({
  look,
  seed,
  size,
  style,
}: {
  look: Look;
  seed: string;
  size?: number | `${number}%`;
  style?: StyleProp<ViewStyle>;
}) {
  const id = useId().replace(/\W/g, '');
  const [hi, mid, lo] = BODY.find(([re]) => re.test(look.color ?? ''))?.[1] ?? INK;
  const s = SCREENS[hash(seed) % SCREENS.length];
  const B = `url(#b${id})`,
    S = `url(#s${id})`,
    D = `url(#d${id})`;
  return (
    <View style={[{ width: size ?? '100%', aspectRatio: 1 }, style]} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 200 200">
        <Defs>
          <LinearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={hi} />
            <Stop offset="0.32" stopColor={mid} />
            <Stop offset="1" stopColor={lo} />
          </LinearGradient>
          <LinearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={s[0]} />
            <Stop offset="0.5" stopColor={s[1]} />
            <Stop offset="1" stopColor={s[2]} />
          </LinearGradient>
          <LinearGradient id={`d${id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#3c464c" />
            <Stop offset="1" stopColor="#0c0f11" />
          </LinearGradient>
        </Defs>
        {(DRAW[look.kind] ?? DRAW.box)({ B, S, D, hi, mid, lo, name: look.name ?? '' })}
      </Svg>
    </View>
  );
}

interface Paint {
  B: string;
  S: string;
  D: string;
  hi: string;
  mid: string;
  lo: string;
  name: string;
}
const shadow = (w = 60, y = 176, x = 100) => (
  <Ellipse cx={x} cy={y} rx={w} ry={6} fill="#06211e" opacity={0.16} />
);
const glare = (d: string, o = 0.16) => <Path d={d} fill="#fff" opacity={o} />;
/** Sky, sun and hills: a picture for every lit screen. */
const scene = (x: number, y: number, w: number, h: number, S: string, r = 2) => (
  <G>
    <Rect x={x} y={y} width={w} height={h} rx={r} fill={S} />
    <Circle cx={x + w * 0.68} cy={y + h * 0.34} r={Math.min(w, h) * 0.13} fill="#fff" opacity={0.75} />
    <Path
      d={`M${x} ${y + h * 0.7} Q${x + w * 0.25} ${y + h * 0.42} ${x + w * 0.52} ${y + h * 0.7} T${x + w} ${y + h * 0.6} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r}Z`}
      fill="#07131f"
      opacity={0.3}
    />
    <Path
      d={`M${x} ${y + h * 0.86} Q${x + w * 0.4} ${y + h * 0.62} ${x + w} ${y + h * 0.84} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r}Z`}
      fill="#07131f"
      opacity={0.38}
    />
  </G>
);
const keys = (
  x: number,
  y: number,
  cols: number,
  rows: number,
  w: number,
  h: number,
  gap: number,
  fill: string,
) =>
  Array.from({ length: cols * rows }, (_, i) => (
    <Rect
      key={i}
      x={x + (i % cols) * (w + gap)}
      y={y + Math.floor(i / cols) * (h + gap)}
      width={w}
      height={h}
      rx={1.6}
      fill={fill}
    />
  ));

/** Camera layouts people know the big phone families by. */
function cameras(name: string, lo: string) {
  const at = /galaxy|nothing|redmi/i.test(name)
    ? [
        [60, 44],
        [60, 62],
        [60, 80],
      ]
    : /pixel/i.test(name)
      ? [
          [58, 52],
          [74, 52],
        ]
      : /oneplus|xiaomi|realme/i.test(name)
        ? [
            [60, 45],
            [76, 45],
            [60, 61],
            [76, 61],
          ]
        : [
            [61, 42],
            [78, 42],
            [61, 60],
          ];
  return (
    <G>
      {at.length === 4 ? (
        <Circle cx={66} cy={54} r={21} fill={lo} />
      ) : at.length === 2 ? (
        <Rect x={44} y={43} width={60} height={18} fill={lo} />
      ) : at[2][1] === 60 ? (
        <Rect x={51} y={31} width={36} height={40} rx={11} fill={lo} opacity={0.75} />
      ) : null}
      {at.map(([x, y]) => (
        <G key={`${x}-${y}`}>
          <Circle cx={x} cy={y} r={7} fill="#0d1113" />
          <Circle cx={x - 1.5} cy={y - 1.5} r={2.6} fill="#6b8fb5" />
        </G>
      ))}
    </G>
  );
}

const DRAW: Record<string, (p: Paint) => ReactNode> = {
  phone: ({ B, S, D, lo, name }) => (
    <>
      {shadow(56)}
      <Rect x={44} y={24} width={74} height={150} rx={15} fill={B} />
      {cameras(name, lo)}
      <Rect x={84} y={30} width={74} height={148} rx={15} fill={D} />
      {scene(88, 34, 66, 140, S, 11)}
      <Rect x={110} y={39} width={22} height={6} rx={3} fill="#0a0d0e" />
      {glare('M99 34 H122 L92 120 L88 118 V45 Q88 34 99 34Z')}
    </>
  ),
  tablet: ({ B, S }) => (
    <>
      {shadow(74, 170)}
      <Rect x={34} y={30} width={132} height={138} rx={12} fill={B} />
      <Rect x={38} y={34} width={124} height={130} rx={9} fill="#0d1113" />
      {scene(43, 39, 114, 120, S, 5)}
      {glare('M48 39 H92 L50 159 H43 V44Z')}
    </>
  ),
  laptop: ({ B, S, hi, lo }) => (
    <>
      {shadow(92, 158)}
      <Path d="M40 46 Q40 38 48 38 H152 Q160 38 160 46 V130 H40Z" fill={B} />
      <Rect x={44} y={42} width={112} height={82} rx={4} fill="#0d1113" />
      {scene(47, 45, 106, 76, S)}
      {glare('M47 45 H92 L62 121 H47Z')}
      <Path d="M36 130 H164 L184 148 Q184 154 177 154 H23 Q16 154 16 148Z" fill={B} />
      <Path d="M46 133 H154 L162 142 H38Z" fill={lo} opacity={0.75} />
      <Path d="M82 143.500 H118 L121 149 H79Z" fill={hi} opacity={0.55} />
    </>
  ),
  tv: ({ S }) => (
    <>
      {shadow(82, 160)}
      <Path d="M52 138 L40 158 H47 L62 138ZM148 138 L160 158 H153 L138 138Z" fill="#2b3238" />
      <Rect x={12} y={34} width={176} height={106} rx={4} fill="#11161a" />
      {scene(15, 37, 170, 98, S)}
      {glare('M15 37 H86 L44 135 H15Z', 0.13)}
    </>
  ),
  monitor: ({ B, S, lo }) => (
    <>
      {shadow(48, 172)}
      <Path d="M90 134 H110 L113 162 H87Z" fill={lo} />
      <Rect x={62} y={160} width={76} height={9} rx={4.5} fill={B} />
      <Rect x={22} y={30} width={156} height={106} rx={6} fill={B} />
      <Rect x={26} y={34} width={148} height={94} rx={3} fill="#0d1113" />
      {scene(28, 36, 144, 90, S)}
      {glare('M28 36 H88 L52 126 H28Z')}
    </>
  ),
  aio: ({ S, hi, mid }) => (
    <>
      {shadow(52, 174)}
      <Path d="M84 138 H116 L121 168 H79Z" fill="#c3cbcf" />
      <Rect x={68} y={165} width={64} height={6} rx={3} fill="#e8ecee" />
      <Rect x={24} y={28} width={152} height={114} rx={8} fill="#e8ecee" />
      <Rect x={24} y={28} width={152} height={94} rx={8} fill="#0d1113" />
      {scene(30, 34, 140, 84, S)}
      <Circle cx={100} cy={132} r={3} fill={mid === hi ? '#999' : '#b9c2c7'} />
      {glare('M30 34 H86 L56 118 H30Z')}
    </>
  ),
  desktop: ({ B, S, lo }) => (
    <>
      {shadow(58)}
      <Path d="M58 28 H124 L146 36 V170 H58Z" fill={lo} />
      <Rect x={54} y={26} width={72} height={146} rx={5} fill={B} />
      <Path d="M126 32 L146 40 V166 L126 172Z" fill="#0b0e10" opacity={0.45} />
      <Rect x={62} y={36} width={56} height={96} rx={4} fill="#0c1012" />
      {[62, 106].map((y) => (
        <G key={y}>
          <Circle cx={90} cy={y} r={19} fill="none" stroke={S} strokeWidth={5} />
          <Circle cx={90} cy={y} r={11} fill="none" stroke="#39444b" strokeWidth={3} />
          <Circle cx={90} cy={y} r={4} fill="#55626a" />
        </G>
      ))}
      <Circle cx={68} cy={146} r={4} fill={S} />
      {[0, 1, 2].map((i) => (
        <Rect key={i} x={80 + i * 13} y={143} width={9} height={5} rx={1.5} fill="#0c1012" />
      ))}
      {keys(64, 156, 9, 2, 3.5, 3, 2.5, '#0c1012')}
    </>
  ),
  mini: () => (
    <>
      {shadow(70, 140)}
      <Path
        d="M36 96 Q36 74 58 74 H142 Q164 74 164 96 V118 Q164 136 146 136 H54 Q36 136 36 118Z"
        fill="#b9c2c7"
      />
      <Path d="M36 96 Q36 74 58 74 H142 Q164 74 164 96 Q164 106 146 106 H54 Q36 106 36 96Z" fill="#eef1f2" />
      <Rect x={52} y={118} width={12} height={5} rx={2.5} fill="#2b3238" />
      <Rect x={70} y={118} width={12} height={5} rx={2.5} fill="#2b3238" />
      <Circle cx={148} cy={120} r={2.5} fill="#fff" />
    </>
  ),
  headphones: ({ B, D, hi, lo }) => (
    <>
      {shadow(52, 178)}
      <Path
        d="M42 116 V96 A58 60 0 0 1 158 96 V116"
        fill="none"
        stroke={B}
        strokeWidth={13}
        strokeLinecap="round"
      />
      <Path
        d="M49 84 A54 54 0 0 1 104 43"
        fill="none"
        stroke={hi}
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.8}
      />
      <Rect x={26} y={98} width={40} height={68} rx={19} fill={B} />
      <Rect x={134} y={98} width={40} height={68} rx={19} fill={B} />
      <Rect x={58} y={104} width={17} height={56} rx={8.5} fill={D} />
      <Rect x={125} y={104} width={17} height={56} rx={8.5} fill={D} />
      <Path
        d="M33 116 Q35 105 44 104"
        stroke="#fff"
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.5}
        fill="none"
      />
      <Rect x={154} y={122} width={4} height={22} rx={2} fill={lo} />
    </>
  ),
  headset: ({ B, D, S, hi }) => (
    <>
      {shadow(52, 180)}
      <Path d="M44 112 V92 A56 58 0 0 1 156 92 V112" fill="none" stroke={B} strokeWidth={11} />
      <Path d="M62 74 A44 42 0 0 1 138 74" fill="none" stroke={D} strokeWidth={9} strokeLinecap="round" />
      <Path d="M48 82 A54 54 0 0 1 90 37" fill="none" stroke={hi} strokeWidth={2.5} opacity={0.7} />
      <Circle cx={46} cy={126} r={29} fill={B} />
      <Circle cx={154} cy={126} r={29} fill={B} />
      <Circle cx={46} cy={126} r={17} fill="none" stroke={S} strokeWidth={5} />
      <Circle cx={154} cy={126} r={17} fill="none" stroke={S} strokeWidth={5} />
      <Path d="M46 152 Q56 176 96 170" fill="none" stroke="#2b3238" strokeWidth={5} strokeLinecap="round" />
      <Rect x={90} y={163} width={24} height={12} rx={6} fill="#13171a" />
    </>
  ),
  earbuds: ({ B, D, hi, lo }) => (
    <>
      {shadow(62, 174)}
      <Path d="M44 116 H156 V136 Q156 170 122 170 H78 Q44 170 44 136Z" fill={B} />
      <Path d="M44 116 H156 V123 H44Z" fill={lo} opacity={0.55} />
      <Circle cx={100} cy={142} r={3} fill="#4ade80" />
      <Path
        d="M52 128 Q53 152 70 161"
        stroke="#fff"
        strokeWidth={3}
        opacity={0.45}
        fill="none"
        strokeLinecap="round"
      />
      {[0, 1].map((i) => (
        <G key={i} transform={i ? 'translate(200 0) scale(-1 1)' : undefined}>
          <Rect x={70} y={56} width={14} height={52} rx={7} fill={B} />
          <Ellipse cx={69} cy={55} rx={21} ry={20} fill={B} />
          <Ellipse cx={53} cy={62} rx={8} ry={11} fill={D} transform="rotate(24 53 62)" />
          <Path d="M58 43 Q66 36 76 40" stroke={hi} strokeWidth={3} fill="none" strokeLinecap="round" />
        </G>
      ))}
    </>
  ),
  speaker: ({ B, D, S, hi }) => (
    <>
      {shadow(80, 150)}
      <Rect x={18} y={62} width={164} height={84} rx={42} fill={B} />
      <Rect x={42} y={66} width={116} height={76} rx={16} fill={D} />
      {Array.from({ length: 60 }, (_, i) => (
        <Circle
          key={i}
          cx={51 + (i % 12) * 9}
          cy={77 + Math.floor(i / 12) * 13.5}
          r={2}
          fill="#6a767d"
          opacity={0.7}
        />
      ))}
      <Rect x={80} y={94} width={40} height={20} rx={5} fill={S} />
      <Ellipse cx={30} cy={104} rx={8} ry={29} fill="#0c1012" opacity={0.6} />
      <Ellipse cx={170} cy={104} rx={8} ry={29} fill="#0c1012" opacity={0.6} />
      <Path d="M52 66 H146" stroke={hi} strokeWidth={2.5} opacity={0.7} />
    </>
  ),
  smartspeaker: ({ B, D, S }) => (
    <>
      {shadow(56, 170)}
      <Circle cx={100} cy={104} r={66} fill={B} />
      <Path d="M36 120 A66 66 0 0 0 164 120 Q100 142 36 120Z" fill={D} opacity={0.65} />
      <Ellipse cx={100} cy={161} rx={42} ry={6} fill={S} />
      {[
        [86, 58],
        [114, 58],
        [100, 50],
        [100, 66],
      ].map(([x, y]) => (
        <Circle key={`${x}${y}`} cx={x} cy={y} r={3} fill="#0c1012" opacity={0.6} />
      ))}
      {glare('M50 84 Q62 52 92 46 Q66 64 58 92Z', 0.3)}
    </>
  ),
  soundbar: ({ B, D, hi }) => (
    <>
      {shadow(92, 156)}
      <Rect x={134} y={50} width={46} height={84} rx={6} fill={B} />
      <Circle cx={157} cy={98} r={16} fill="#0c1012" />
      <Circle cx={157} cy={98} r={9} fill="#333d43" />
      <Rect x={10} y={122} width={180} height={30} rx={8} fill={B} />
      <Rect x={14} y={128} width={172} height={19} rx={5} fill={D} />
      {Array.from({ length: 28 }, (_, i) => (
        <Rect key={i} x={20 + i * 5.8} y={131} width={2} height={13} rx={1} fill="#5b666d" opacity={0.7} />
      ))}
      <Path d="M18 123.500 H182" stroke={hi} strokeWidth={2} opacity={0.7} />
      <Circle cx={100} cy={137} r={2.5} fill="#5eead4" />
    </>
  ),
  watch: ({ B, S, hi, lo }) => (
    <>
      <Path d="M72 58 L78 14 H122 L128 58ZM72 142 L78 188 H122 L128 142Z" fill={B} />
      <Path d="M80 178 H120 M80 170 H120" stroke={lo} strokeWidth={2} />
      <Rect x={54} y={48} width={92} height={104} rx={27} fill="#2b3238" />
      <Rect x={146} y={84} width={8} height={22} rx={4} fill={lo} />
      <Rect x={60} y={54} width={80} height={92} rx={21} fill="#0a0d0e" />
      <Circle cx={100} cy={100} r={31} fill="none" stroke="#26303a" strokeWidth={7} />
      <Path d="M100 69 A31 31 0 1 1 71 111" fill="none" stroke={S} strokeWidth={7} strokeLinecap="round" />
      <Path d="M100 100 V82 M100 100 L112 108" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      <Path
        d="M62 74 Q64 55 82 54"
        stroke={hi}
        strokeWidth={2.5}
        fill="none"
        opacity={0.6}
        strokeLinecap="round"
      />
    </>
  ),
  camera: ({ D, B, hi }) => (
    <>
      {shadow(78, 164)}
      <Path d="M70 58 L80 36 H120 L130 58Z" fill="#2b3238" />
      <Rect x={22} y={54} width={156} height={104} rx={14} fill={D} />
      <Rect x={22} y={80} width={156} height={52} fill="#171c1f" />
      <Rect x={32} y={46} width={26} height={10} rx={3} fill="#4a555c" />
      <Circle cx={156} cy={52} r={9} fill="#4a555c" />
      <Circle cx={160} cy={70} r={4} fill="#ef4444" />
      <Circle cx={100} cy={106} r={47} fill="#0a0d0e" />
      <Circle cx={100} cy={106} r={41} fill={B} opacity={0.8} />
      <Circle cx={100} cy={106} r={31} fill="#0a0d0e" />
      <Circle cx={100} cy={106} r={23} fill="#21405f" />
      <Circle cx={100} cy={106} r={12} fill="#0a1826" />
      <Path
        d="M84 98 Q88 86 101 85"
        stroke="#b7dcff"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
        opacity={0.85}
      />
      <Circle cx={109} cy={115} r={4} fill="#8a6fd1" opacity={0.7} />
      <Path d="M30 57 H64" stroke={hi} strokeWidth={2} opacity={0.6} />
    </>
  ),
  console: ({ S }) => (
    <>
      {shadow(66)}
      <Path d="M66 24 Q100 34 92 100 T84 172 H60 Q48 96 66 24Z" fill="#f4f6f7" />
      <Path d="M88 34 Q100 60 97 104 T94 172 H82 Q94 104 88 34Z" fill="#11161a" />
      <Path d="M96 30 Q118 44 116 102 T110 172 H94 Q104 100 96 30Z" fill="#d5dbde" />
      <Path d="M90 60 Q97 80 94 120" stroke={S} strokeWidth={3} fill="none" />
      <Path
        d="M118 122 Q121 110 132 111 H162 Q173 110 177 122 L184 150 Q186 164 176 164 Q170 164 163 152 H131 Q124 164 118 164 Q109 164 111 150Z"
        fill="#f4f6f7"
      />
      <Path d="M136 112 H158 L155 130 H139Z" fill="#11161a" />
      <Circle cx={136} cy={140} r={6} fill="#2b3238" />
      <Circle cx={158} cy={140} r={6} fill="#2b3238" />
      <Circle cx={170} cy={124} r={3} fill="#8aa0ad" />
      <Path d="M121 126 H129 M125 122 V130" stroke="#8aa0ad" strokeWidth={3} />
    </>
  ),
  handheld: ({ S, D }) => (
    <>
      {shadow(88, 146)}
      <Rect x={10} y={58} width={180} height={80} rx={24} fill={D} />
      <Path d="M34 58 H46 V138 H34 Q10 138 10 114 V82 Q10 58 34 58Z" fill="#1f9fb8" />
      <Path d="M166 58 H154 V138 H166 Q190 138 190 114 V82 Q190 58 166 58Z" fill="#e2513f" />
      <Rect x={48} y={62} width={104} height={72} rx={4} fill="#0a0d0e" />
      {scene(51, 65, 98, 66, S)}
      <Circle cx={28} cy={82} r={8} fill="#13171a" />
      <Circle cx={172} cy={112} r={8} fill="#13171a" />
      {[
        [28, 105],
        [28, 117],
        [22, 111],
        [34, 111],
        [172, 76],
        [172, 90],
        [165, 83],
        [179, 83],
      ].map(([x, y]) => (
        <Circle key={`${x}-${y}`} cx={x} cy={y} r={3} fill="#13171a" />
      ))}
    </>
  ),
  vr: ({ S }) => (
    <>
      {shadow(74, 156)}
      <Path d="M30 88 Q26 40 100 40 T170 88" fill="none" stroke="#c3cbcf" strokeWidth={13} />
      <Path
        d="M28 84 Q28 72 42 72 H158 Q172 72 172 84 V120 Q172 146 144 146 H122 Q112 146 107 136 Q100 126 93 136 Q88 146 78 146 H56 Q28 146 28 120Z"
        fill="#f4f6f7"
      />
      <Path
        d="M42 84 H158 V118 Q158 132 142 132 H124 Q116 114 100 114 T76 132 H58 Q42 132 42 118Z"
        fill="#13171a"
      />
      <Path d="M50 92 H150" stroke={S} strokeWidth={5} strokeLinecap="round" />
      {glare('M46 86 H86 L62 128 Q46 128 46 114Z', 0.12)}
    </>
  ),
  gamepad: ({ B, S, D, hi }) => (
    <>
      {shadow(66, 164)}
      <Path
        d="M50 62 Q56 50 74 52 H126 Q144 50 150 62 Q166 84 180 138 Q184 160 168 160 Q156 160 140 132 H60 Q44 160 32 160 Q16 160 20 138 Q34 84 50 62Z"
        fill={B}
      />
      <Path d="M72 54 H128 L121 96 H79Z" fill={D} />
      <Path d="M74 98 H126" stroke={S} strokeWidth={3} strokeLinecap="round" />
      <Circle cx={76} cy={114} r={13} fill="#0c1012" />
      <Circle cx={124} cy={114} r={13} fill="#0c1012" />
      <Circle cx={76} cy={112} r={8} fill="#4a555c" />
      <Circle cx={124} cy={112} r={8} fill="#4a555c" />
      <Path d="M46 84 H62 M54 76 V92" stroke="#0c1012" strokeWidth={6} strokeLinecap="round" />
      {[
        [146, 74, '#5eead4'],
        [155, 84, '#f87171'],
        [137, 84, '#f9a8d4'],
        [146, 94, '#93c5fd'],
      ].map(([x, y, f]) => (
        <Circle key={`${x}${y}`} cx={x} cy={y} r={4.5} fill={String(f)} />
      ))}
      <Path d="M52 66 Q58 57 70 57" stroke={hi} strokeWidth={3} fill="none" strokeLinecap="round" />
    </>
  ),
  mouse: ({ B, D, S, hi }) => (
    <>
      {shadow(44, 172)}
      <Path d="M100 28 Q146 28 146 84 V118 Q146 170 100 170 T54 118 V84 Q54 28 100 28Z" fill={B} />
      <Path
        d="M100 28 V92 M56 92 Q100 104 144 92"
        stroke="#0c1012"
        strokeWidth={2.5}
        fill="none"
        opacity={0.6}
      />
      <Rect x={93} y={46} width={14} height={32} rx={7} fill={D} />
      <Rect x={97} y={53} width={6} height={14} rx={3} fill={S} />
      <Path
        d="M62 78 Q64 44 86 36"
        stroke={hi}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
        opacity={0.8}
      />
    </>
  ),
  keyboard: ({ B, D, S }) => (
    <>
      {shadow(92, 142)}
      <Rect x={8} y={62} width={184} height={76} rx={9} fill={B} />
      <Rect x={13} y={67} width={174} height={66} rx={6} fill="#0c1012" />
      {keys(17, 71, 15, 3, 9, 11, 2.4, '#4a555c')}
      {keys(17, 111.2, 3, 1, 12, 11, 2.4, '#4a555c')}
      <Rect x={60} y={111.2} width={76} height={11} rx={2} fill={S} />
      {keys(139, 111.2, 3, 1, 12.6, 11, 2.4, '#4a555c')}
      <Rect x={13} y={126} width={174} height={3} fill={D} />
    </>
  ),
  fridge: ({ lo }) => (
    <>
      {shadow(48, 184)}
      <Rect x={56} y={14} width={88} height={168} rx={7} fill="#cfd6da" />
      <Rect x={59} y={17} width={82} height={54} rx={4} fill="#eef1f2" />
      <Rect x={59} y={75} width={82} height={102} rx={4} fill="#e3e8ea" />
      <Path
        d="M112 17 H137 Q141 17 141 21 V71 H98ZM96 75 H141 V173 Q141 177 137 177 H72Z"
        fill="#b7c0c5"
        opacity={0.35}
      />
      <Rect x={65} y={38} width={5} height={26} rx={2.5} fill="#7d898f" />
      <Rect x={65} y={83} width={5} height={42} rx={2.5} fill="#7d898f" />
      <Rect x={110} y={26} width={22} height={11} rx={2} fill="#13272b" />
      <Circle cx={116} cy={31.5} r={2} fill="#5eead4" />
      <Path d="M122 31.500 H128" stroke="#5eead4" strokeWidth={2} />
      <Rect x={62} y={181} width={12} height={4} fill={lo} />
      <Rect x={126} y={181} width={12} height={4} fill={lo} />
    </>
  ),
  washer: ({ S, D }) => (
    <>
      {shadow(66, 180)}
      <Rect x={36} y={22} width={128} height={156} rx={9} fill="#e8ecee" />
      <Path d="M112 22 H155 Q164 22 164 31 V169 Q164 178 155 178 H64Z" fill="#b7c0c5" opacity={0.32} />
      <Rect x={44} y={30} width={42} height={20} rx={3} fill="#fff" />
      <Circle cx={108} cy={40} r={10} fill="#c3cbcf" />
      <Path d="M108 40 V32" stroke="#4a555c" strokeWidth={2.5} />
      <Rect x={126} y={32} width={30} height={16} rx={3} fill="#13272b" />
      <Path d="M131 40 H146" stroke="#5eead4" strokeWidth={3} />
      <Path d="M36 56 H164" stroke="#c3cbcf" strokeWidth={2} />
      <Circle cx={100} cy={114} r={49} fill="#a9b4ba" />
      <Circle cx={100} cy={114} r={43} fill={D} />
      <Circle cx={100} cy={114} r={33} fill="#16323a" />
      <Path d="M68 118 Q84 104 100 118 T132 118 A33 33 0 0 1 68 118Z" fill={S} opacity={0.9} />
      <Path
        d="M76 101 Q84 87 99 86"
        stroke="#fff"
        strokeWidth={5}
        opacity={0.5}
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  ac: () => (
    <>
      <Ellipse cx={100} cy={128} rx={82} ry={6} fill="#06211e" opacity={0.12} />
      <Path
        d="M12 66 Q12 54 24 54 H176 Q188 54 188 66 V104 Q188 122 170 122 H30 Q12 122 12 104Z"
        fill="#eef1f2"
      />
      <Path d="M12 100 H188 V104 Q188 122 170 122 H30 Q12 122 12 104Z" fill="#c3cbcf" />
      <Rect x={26} y={106} width={148} height={9} rx={4.5} fill="#3a474d" />
      <Path d="M34 110.500 H166" stroke="#7d898f" strokeWidth={1.5} />
      <Rect x={144} y={76} width={28} height={14} rx={4} fill="#13272b" />
      <Path d="M150 80 V86 M156 80 H161 V86 H156Z" stroke="#5eead4" strokeWidth={1.8} fill="none" />
      <Path d="M22 62 H150" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      {[56, 100, 144].map((x, i) => (
        <Path
          key={x}
          d={`M${x} 134 q-9 10 0 20 t0 ${i === 1 ? 24 : 18}`}
          stroke="#5cc3d6"
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
          opacity={0.7}
        />
      ))}
    </>
  ),
  microwave: ({ B, S, hi }) => (
    <>
      {shadow(86, 158)}
      <Rect x={14} y={48} width={172} height={104} rx={8} fill={B} />
      <Rect x={22} y={56} width={112} height={88} rx={6} fill="#0c1012" />
      <Rect x={32} y={66} width={92} height={68} rx={4} fill="#e0a23f" opacity={0.85} />
      <Ellipse cx={78} cy={122} rx={34} ry={6} fill="#7c4a12" opacity={0.6} />
      <Path d="M58 108 H98 Q96 122 78 122 T58 108Z" fill="#fff" />
      <Path
        d="M70 100 q-4 -6 0 -11 M80 100 q-4 -6 0 -11 M90 100 q-4 -6 0 -11"
        stroke="#fff"
        strokeWidth={2.5}
        opacity={0.7}
        fill="none"
        strokeLinecap="round"
      />
      <Rect x={137} y={62} width={4} height={76} rx={2} fill={hi} />
      <Rect x={148} y={60} width={30} height={16} rx={3} fill="#13272b" />
      <Path d="M153 68 H172" stroke="#5eead4" strokeWidth={3} />
      {keys(149, 84, 3, 3, 7, 7, 3.5, '#8b979d')}
      <Circle cx={163} cy={128} r={9} fill={S} />
    </>
  ),
  router: ({ B, D, hi }) => (
    <>
      {shadow(80, 158)}
      {[
        [36, -10],
        [76, -3],
        [124, 3],
        [164, 10],
      ].map(([x, a]) => (
        <Rect
          key={x}
          x={x - 4}
          y={32}
          width={8}
          height={80}
          rx={4}
          fill={D}
          transform={`rotate(${a} ${x} 112)`}
        />
      ))}
      <Path d="M30 106 H170 L186 138 Q188 152 174 152 H26 Q12 152 14 138Z" fill={B} />
      <Path d="M34 108 H166 L172 122 H28Z" fill="#fff" opacity={0.12} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Circle key={i} cx={76 + i * 12} cy={139} r={3} fill={i < 4 ? '#5eead4' : '#fbbf24'} />
      ))}
      <Path d="M36 107 H164" stroke={hi} strokeWidth={2} opacity={0.7} />
    </>
  ),
  powerbank: ({ B, D, hi }) => (
    <>
      {shadow(44, 174)}
      <Rect x={58} y={24} width={84} height={148} rx={15} fill={B} />
      <Path d="M62 40 Q62 28 74 28 H88 L64 118 H62Z" fill="#fff" opacity={0.16} />
      {[0, 1, 2, 3].map((i) => (
        <Circle
          key={i}
          cx={82 + i * 12}
          cy={148}
          r={3.5}
          fill={i < 3 ? '#5eead4' : hi}
          opacity={i < 3 ? 1 : 0.4}
        />
      ))}
      <Path d="M105 66 L86 98 H99 L94 124 L115 88 H102Z" fill="#fff" opacity={0.85} />
      <Rect x={76} y={21} width={18} height={6} rx={2} fill={D} />
      <Rect x={106} y={21} width={18} height={6} rx={2} fill={D} />
    </>
  ),
  charger: ({ S }) => (
    <>
      {shadow(48, 168)}
      <Rect x={80} y={24} width={9} height={30} rx={2} fill="#a9b4ba" />
      <Rect x={111} y={24} width={9} height={30} rx={2} fill="#a9b4ba" />
      <Rect x={56} y={48} width={88} height={92} rx={18} fill="#eef1f2" />
      <Path d="M112 48 H126 Q144 48 144 66 V122 Q144 140 126 140 H84Z" fill="#b7c0c5" opacity={0.35} />
      <Rect x={86} y={118} width={28} height={9} rx={4.5} fill="#2b3238" />
      <Path
        d="M100 127 V146 Q100 164 122 164 H168"
        stroke={S}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      <Path d="M104 66 L88 90 H99 L95 108 L112 84 H101Z" fill="#0f766e" />
    </>
  ),
  ssd: ({ B, S, hi }) => (
    <>
      {shadow(48, 170)}
      <Rect x={52} y={34} width={96} height={132} rx={15} fill={B} />
      <Path d="M52 68 H148 V74 H52Z" fill={S} />
      <Rect x={86} y={162} width={28} height={6} rx={2} fill="#0c1012" />
      <Path d="M66 92 H104 M66 104 H92" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      <Rect x={120} y={40} width={20} height={20} rx={6} fill="none" stroke={hi} strokeWidth={3.5} />
    </>
  ),
  printer: ({ S, B }) => (
    <>
      {shadow(80, 166)}
      <Path d="M56 34 H136 L144 42 V84 H56Z" fill="#fff" />
      <Path d="M66 48 H118 M66 58 H104" stroke="#c3cbcf" strokeWidth={4} strokeLinecap="round" />
      <Rect x={20} y={74} width={160} height={70} rx={11} fill={B} />
      <Rect x={20} y={74} width={160} height={20} rx={10} fill="#fff" opacity={0.14} />
      <Rect x={132} y={82} width={36} height={16} rx={3} fill="#13272b" />
      <Path d="M138 90 H154" stroke="#5eead4" strokeWidth={3} />
      <Rect x={44} y={112} width={112} height={9} rx={3} fill="#0c1012" />
      <Path d="M52 117 H148 L156 162 H44Z" fill="#fff" />
      {<Path d="M66 128 H112 L114 150 H62Z" fill={S} />}
      <Path d="M122 132 H138 M123 141 H141" stroke="#c3cbcf" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  scanner: ({ D, S }) => (
    <>
      {shadow(82, 152)}
      <Path d="M30 50 L166 36 L174 88 L26 104Z" fill={D} />
      <Path d="M38 57 L160 44 L166 82 L34 96Z" fill="#eef1f2" opacity={0.9} />
      <Rect x={18} y={104} width={164} height={44} rx={8} fill="#2b3238" />
      <Path d="M28 110 H172 L166 126 H34Z" fill="#9adfe8" />
      <Path d="M60 118 H142" stroke={S} strokeWidth={5} strokeLinecap="round" />
      <Circle cx={164} cy={138} r={3} fill="#5eead4" />
    </>
  ),
  bulb: ({ S }) => (
    <>
      <Circle cx={100} cy={82} r={78} fill={S} opacity={0.18} />
      <Path
        d="M100 22 Q152 24 152 78 Q152 102 132 120 Q124 128 123 140 H77 Q76 128 68 120 Q48 102 48 78 Q48 24 100 22Z"
        fill={S}
      />
      <Path
        d="M62 76 Q62 46 88 38"
        stroke="#fff"
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
        opacity={0.75}
      />
      <Path d="M77 140 H123 L120 172 Q118 180 100 180 T80 172Z" fill="#c3cbcf" />
      <Path d="M78 150 H122 M79 160 H121 M81 170 H119" stroke="#7d898f" strokeWidth={3} />
    </>
  ),
  box: ({ S }) => (
    <>
      {shadow(62, 172)}
      <Path d="M100 34 L164 62 V136 L100 168 L36 136 V62Z" fill="#c99a63" />
      <Path d="M100 92 L164 62 V136 L100 168Z" fill="#a67843" />
      <Path d="M100 34 L164 62 L100 92 L36 62Z" fill="#e2bb87" />
      <Path d="M66 48 L132 77 V98 L118 104 V84 L54 54Z" fill={S} opacity={0.8} />
    </>
  ),
};

/** Best illustration for a live product, judged by its category and name. */
const GUESS: [RegExp, string][] = [
  [/vr|headset display/i, 'vr'],
  [/tablet|ipad|\btab\b|\bpad\b/i, 'tablet'],
  [/headphone/i, 'headphones'],
  [/earbud|tws|buds|airpod|airdope/i, 'earbuds'],
  [/watch|wearable|band/i, 'watch'],
  [/soundbar|home theater/i, 'soundbar'],
  [/power bank|battery pack/i, 'powerbank'],
  [/charger|cable|adapter/i, 'charger'],
  [/keyboard/i, 'keyboard'],
  [/mouse|mice/i, 'mouse'],
  [/storage|ssd|drive/i, 'ssd'],
  [/monitor/i, 'monitor'],
  [/laptop|macbook|notebook/i, 'laptop'],
  [/phone|mobile|galaxy/i, 'phone'],
  [/refrigerator|fridge/i, 'fridge'],
  [/washing|washer/i, 'washer'],
  [/air condition|\bac\b/i, 'ac'],
  [/microwave|oven/i, 'microwave'],
  [/router|network|wifi|wi-fi/i, 'router'],
  [/scanner/i, 'scanner'],
  [/printer/i, 'printer'],
  [/console|playstation|xbox|nintendo/i, 'console'],
  [/controller|gamepad|gaming acc/i, 'gamepad'],
  [/\btvs?\b|television/i, 'tv'],
  [/desktop|computer/i, 'desktop'],
  [/speaker|audio/i, 'speaker'],
  [/camera/i, 'camera'],
  [/bulb|light/i, 'bulb'],
];
export const guessLook = (words: string): Look => ({
  kind: GUESS.find(([re]) => re.test(words))?.[1] ?? 'box',
});

/** The soft colour behind a product picture. */
const TINTS: [string, string][] = [
  ['#dcefec', '#16302d'],
  ['#fbe8d8', '#33261b'],
  ['#e2e8f7', '#1d2638'],
  ['#f8e3e4', '#35201f'],
  ['#e9ecdc', '#282c1c'],
  ['#ece4f4', '#2a2136'],
];
export function useTint(seed: string) {
  const { dark } = useTheme();
  return TINTS[hash(seed) % TINTS.length][dark ? 1 : 0];
}
