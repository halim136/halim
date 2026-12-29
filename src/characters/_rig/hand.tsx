import type {FC} from 'react';
import type {Tone} from '../palette';
import type {HandShape} from '../types';

type Stroke = {d: string; w: number};
type HandArt = {parts: Stroke[]; creases: string[]; palm: string};

/**
 * الكف في إطار الرسغ: الأصل عند الرسغ والأصابع نحو +y والإبهام نحو +x.
 * كل إصبع خط سميك بنهاية دائرية؛ يُرسم الإطار كله أولاً ثم التعبئة، فتلتحم الأصابع بالكف.
 */
const ART: Record<HandShape, HandArt> = {
  relaxed: {
    palm: 'M -14 -16 C -17 0 -22 10 -21 24 C -20 36 -10 42 2 41 C 14 40 20 32 19 20 C 18 8 14 -4 13 -16 Z',
    parts: [
      {d: 'M -11 24 C -12 36 -9 44 -4 49', w: 19},
      {d: 'M 0 26 C 0 38 2 46 5 51', w: 19},
      {d: 'M 9 24 C 11 34 12 40 13 44', w: 17},
      {d: 'M 8 8 C 18 12 24 20 23 30', w: 16},
    ],
    creases: ['M -1 54 C -4 48 -5 45 -5 40', 'M 9 51 C 7 47 6 44 6 40'],
  },
  open: {
    palm: 'M -14 -16 C -16 -4 -23 8 -22 22 C -21 36 -10 42 1 41 C 14 40 22 32 20 18 C 18 6 14 -4 13 -16 Z',
    parts: [
      {d: 'M -13 24 C -19 38 -27 52 -33 62', w: 18},
      {d: 'M -2 30 C -3 46 -4 62 -4 74', w: 19},
      {d: 'M 10 25 C 15 39 20 52 25 62', w: 18},
      {d: 'M 9 10 C 24 10 36 15 47 24', w: 18},
    ],
    creases: ['M 12 23 C 7 22 4 18 4 13'],
  },
  point: {
    palm: 'M -14 -16 C -17 -2 -21 8 -20 22 C -19 34 -8 38 2 37 C 13 36 19 30 18 18 C 17 6 14 -4 13 -16 Z',
    parts: [
      {d: 'M -10 24 C -11 40 -10 56 -8 70', w: 18},
      {d: 'M 3 28 C 5 34 5 36 4 38', w: 19},
      {d: 'M 13 24 C 15 28 15 30 14 32', w: 17},
      {d: 'M 14 8 C 20 18 12 24 2 24', w: 15},
    ],
    creases: ['M 11 32 C 10 36 9 38 8 41', 'M -2 32 C -2 35 -1 38 0 40', 'M 17 17 C 14 23 8 26 -1 26'],
  },
  fist: {
    palm: 'M -14 -16 C -18 -4 -23 6 -22 20 C -21 36 -10 43 1 43 C 14 43 22 34 21 20 C 20 6 14 -4 13 -16 Z',
    parts: [
      {d: 'M -11 30 L -11 34', w: 19},
      {d: 'M 0 32 L 0 37', w: 19},
      {d: 'M 11 30 L 11 34', w: 18},
      {d: 'M 15 8 C 21 18 12 24 0 24', w: 15},
    ],
    creases: ['M -5 44 L -5 34', 'M 6 44 L 6 34', 'M 19 16 C 16 25 6 27 -4 26'],
  },
};

export const Hand: FC<{c: Tone; shape?: HandShape; /** 1 الإبهام نحو +x، -1 نحو -x */ thumb?: 1 | -1; scale?: number; sw?: number; /** لرسم الخط والتعبئة على مرحلتين مع الذراع */ pass?: 'line' | 'fill'}> = ({
  c, shape = 'relaxed', thumb = 1, scale = 1, sw = 5, pass,
}) => {
  const art = ART[shape];
  const cap = {fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
  return (
    <g transform={`scale(${scale * thumb} ${scale})`}>
      {pass === 'fill' ? null : (
        <>
          <path d={art.palm} fill={c.line} stroke={c.line} strokeWidth={sw * 2} strokeLinejoin="round" />
          {art.parts.map((p) => (
            <path key={p.d} d={p.d} stroke={c.line} strokeWidth={p.w + sw * 2} {...cap} />
          ))}
        </>
      )}
      {pass === 'line' ? null : (
        <>
          <path d={art.palm} fill={c.base} />
          {art.parts.map((p) => (
            <path key={p.d} d={p.d} stroke={c.base} strokeWidth={p.w} {...cap} />
          ))}
          {pass ? null : <path d="M -14 -16 C -12 -6 8 -4 13 -10 L 13 -16 Z" fill={c.shade} />}
          {art.creases.map((d) => (
            <path key={d} d={d} stroke={c.line} strokeWidth={3} {...cap} />
          ))}
        </>
      )}
    </g>
  );
};
