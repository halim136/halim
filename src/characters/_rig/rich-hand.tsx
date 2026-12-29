/** الكف الغنية المشتركة: أربع أصابع نحيلة وإبهام. الأصل عند الرسغ، الأصابع نحو +y والإبهام نحو +x. */
import type {FC} from 'react';
import type {RichTone} from '../palette';
import type {HandShape} from '../types';

type Art = {palm: string; parts: {d: string; w: number}[]; over?: {d: string; w: number}; creases: string[]};

const ART: Record<HandShape, Art> = {
  relaxed: {
    palm: 'M -10.5 -12 C -13 2 -20 12 -20 28 C -20 40 -12 45 0 45 C 13 45 19 38 18 26 C 17 12 12 2 10.5 -12 Z',
    parts: [
      {d: 'M -13 32 C -15 44 -14 54 -9 62', w: 13},
      {d: 'M -4 36 C -5 50 -3 60 2 68', w: 13.5},
      {d: 'M 5 36 C 6 48 7 56 11 63', w: 13},
      {d: 'M 12 32 C 15 42 16 47 18 53', w: 12},
    ],
    over: {d: 'M 7 12 C 19 18 24 30 21 44', w: 13.5},
    creases: ['M -7 64 C -9 57 -10 52 -9 46', 'M 5 68 C 1 60 0 54 1 48'],
  },
  open: {
    palm: 'M -10.5 -12 C -12 2 -20 12 -21 28 C -22 42 -14 49 1 49 C 15 49 21 41 19 28 C 17 12 12 2 10.5 -12 Z',
    parts: [
      {d: 'M -15 38 C -22 51 -30 62 -38 70', w: 12.5},
      {d: 'M -8 43 C -12 60 -16 74 -20 87', w: 13.5},
      {d: 'M 3 44 C 4 62 4 78 3 92', w: 13.5},
      {d: 'M 13 40 C 18 55 22 69 25 81', w: 13},
      {d: 'M 8 13 C 24 17 34 25 45 33', w: 14.5},
    ],
    creases: ['M 14 27 C 6 27 1 21 0 13', 'M -15 34 C -6 39 4 39 13 36'],
  },
  point: {
    palm: 'M -10.5 -12 C -13 2 -21 10 -21 26 C -21 40 -12 45 0 45 C 14 45 20 38 18 26 C 17 12 12 2 10.5 -12 Z',
    parts: [
      {d: 'M 11 30 C 13 50 14 66 13 82', w: 13.5},
      {d: 'M -14 32 L -14 40', w: 13},
      {d: 'M -6 36 L -6 44', w: 13.5},
      {d: 'M 2 38 L 2 45', w: 13},
    ],
    over: {d: 'M 11 12 C 21 22 12 32 -3 31', w: 13.5},
    creases: ['M -10 49 L -10 40', 'M -2 51 L -2 42'],
  },
  fist: {
    palm: 'M -10.5 -12 C -13 0 -23 8 -23 25 C -23 42 -13 49 1 49 C 16 49 23 41 21 25 C 20 10 12 2 10.5 -12 Z',
    parts: [
      {d: 'M -15 36 L -15 42', w: 13},
      {d: 'M -5 40 L -5 47', w: 13.5},
      {d: 'M 5 40 L 5 47', w: 13.5},
      {d: 'M 14 36 L 14 42', w: 13},
    ],
    over: {d: 'M 14 12 C 23 23 14 32 -4 31', w: 14},
    creases: ['M -10 52 L -10 40', 'M 0 54 L 0 42', 'M 10 52 L 10 41'],
  },
};

const cap = {fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round'} as const;

export const RichHand: FC<{c: RichTone; shape?: HandShape; thumb?: 1 | -1; pass: 'line' | 'fill'}> = ({c, shape = 'relaxed', thumb = 1, pass}) => {
  const a = ART[shape];
  const ink = 7;
  return (
    <g transform={`scale(${thumb * 0.98} 0.98)`}>
      {pass === 'line' ? (
        <>
          <path d={a.palm} fill={c.line} stroke={c.line} strokeWidth={ink} strokeLinejoin="round" />
          {[...a.parts, ...(a.over ? [a.over] : [])].map((p) => (
            <path key={p.d} d={p.d} stroke={c.line} strokeWidth={p.w + ink} {...cap} />
          ))}
        </>
      ) : (
        <>
          {a.parts.map((p) => (
            <g key={p.d}>
              <path d={p.d} stroke={c.shade} strokeWidth={p.w} {...cap} />
              <path d={p.d} stroke={c.base} strokeWidth={p.w - 3} {...cap} transform="translate(-1.4 -1)" />
            </g>
          ))}
          <path d={a.palm} fill={c.base} />
          {a.creases.map((d) => (
            <path key={d} d={d} stroke={c.line} strokeWidth={2.4} {...cap} opacity={0.8} />
          ))}
          {a.over ? (
            <>
              <path d={a.over.d} stroke={c.shade} strokeWidth={a.over.w + 3} {...cap} transform="translate(-1.5 2)" />
              <path d={a.over.d} stroke={c.base} strokeWidth={a.over.w} {...cap} />
              <path d={a.over.d} stroke={c.light} strokeWidth={3} {...cap} opacity={0.6} transform="translate(1.5 -2)" />
            </>
          ) : null}
        </>
      )}
    </g>
  );
};
