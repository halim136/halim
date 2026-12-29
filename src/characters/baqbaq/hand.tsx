/** كف بَقْباق المكتنزة، على هيكل كف فُتات بخط أرفع: ثلاث أصابع وإبهام. الأصل عند الرسغ، الأصابع نحو +y والإبهام نحو +x. */
import type {FC} from 'react';
import type {RichTone} from '../palette';
import type {HandShape} from '../types';

type Art = {palm: string; fingers: string[]; thumb: string; /** الإبهام فوق الكف */ over: boolean; creases: string[]};

const PALM = 'M -16 -8 C -25 4 -31 16 -29 32 C -27 46 -12 51 1 51 C 17 51 28 45 28 30 C 28 14 23 4 16 -8 Z';

const ART: Record<HandShape, Art> = {
  relaxed: {
    palm: PALM,
    fingers: ['M -16 34 C -19 46 -17 54 -12 60', 'M 1 38 C 0 50 2 60 5 65', 'M 16 34 C 19 44 19 50 18 56'],
    thumb: 'M 16 8 C 28 14 34 24 33 38',
    over: true,
    creases: ['M -7 66 C -10 58 -10 53 -9 47', 'M 11 65 C 9 58 9 53 10 48'],
  },
  open: {
    palm: PALM,
    fingers: ['M -14 30 C -26 41 -39 51 -50 58', 'M -1 36 C -2 52 -3 68 -4 83', 'M 14 32 C 24 45 34 57 42 68'],
    thumb: 'M 10 12 C 28 6 44 6 60 10',
    over: false,
    creases: ['M 16 26 C 7 27 0 22 -2 14'],
  },
  point: {
    palm: PALM,
    fingers: ['M -13 30 C -14 52 -13 72 -11 92', 'M 5 38 L 6 48', 'M 19 34 L 20 42'],
    thumb: 'M 17 11 C 33 24 22 35 0 33',
    over: true,
    creases: ['M 13 57 L 13 47'],
  },
  fist: {
    palm: PALM,
    fingers: ['M -17 34 L -17 44', 'M 1 38 L 1 49', 'M 18 34 L 18 44'],
    thumb: 'M 17 11 C 33 24 20 34 -4 32',
    over: true,
    creases: ['M -8 58 L -8 45', 'M 10 58 L 10 45'],
  },
};

const cap = {fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
const F = 23;
const T = 21;

export const StubHand: FC<{c: RichTone; shape?: HandShape; thumb?: 1 | -1; scale?: number; ink: number; pass: 'line' | 'fill'}> = ({
  c, shape = 'relaxed', thumb = 1, scale = 1, ink, pass,
}) => {
  const a = ART[shape];
  const i2 = (ink * 2) / scale;
  const finger = (d: string, w: number) => (
    <g key={d}>
      <path d={d} stroke={c.shade} strokeWidth={w} {...cap} />
      <path d={d} stroke={c.base} strokeWidth={w - 6} {...cap} transform="translate(-2.5 -2)" />
    </g>
  );
  return (
    <g transform={`scale(${thumb * scale} ${scale})`}>
      {pass === 'line' ? (
        <>
          <path d={a.palm} fill={c.line} stroke={c.line} strokeWidth={i2} strokeLinejoin="round" />
          {a.fingers.map((d) => <path key={d} d={d} stroke={c.line} strokeWidth={F + i2} {...cap} />)}
          <path d={a.thumb} stroke={c.line} strokeWidth={T + i2} {...cap} />
        </>
      ) : (
        <>
          {a.fingers.map((d) => finger(d, F))}
          {a.over ? null : finger(a.thumb, T)}
          <path d={a.palm} fill={c.base} />
          {a.creases.map((d) => <path key={d} d={d} stroke={c.line} strokeWidth={4} {...cap} />)}
          {a.over ? (
            <>
              <path d={a.thumb} stroke={c.line} strokeWidth={T + 7} {...cap} transform="translate(-1 1)" />
              <path d={a.thumb} stroke={c.base} strokeWidth={T} {...cap} />
              <path d={a.thumb} stroke={c.light} strokeWidth={6} {...cap} opacity={0.8} transform="translate(1 -4)" />
            </>
          ) : null}
        </>
      )}
    </g>
  );
};
