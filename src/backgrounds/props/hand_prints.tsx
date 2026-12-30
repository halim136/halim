/**
 * بصمات كفّ وأصابع ملونة، تُوضع وحدها. الأصل مركز المجموعة.
 * values.kind: 0 كفوف على الجدار أو الستارة (الافتراضي، نحو 510×370)، 1 على سطح الطاولة مضغوطة بالمنظور (نحو 330×70)، 2 أطراف أصابع لغرض صغير (نحو 80×70).
 * values.count: عدد البصمات الظاهرة من كل نوع. الافتراضي كلها.
 */
import type {FC} from 'react';
import type {PropDef} from '../types';

export const PRINT = {pink: '#E23F7C', teal: '#12958C', yellow: '#F6B71E', violet: '#6E4BC0'} as const;
type Ink = keyof typeof PRINT;

/** طرف إصبع بخطّي بصمة فاتحين. */
export const FingerPrint: FC<{x: number; y: number; a?: number; k?: number; c: Ink}> = ({x, y, a = 0, k = 1, c}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`}>
    <ellipse rx={9.5} ry={12.5} fill={PRINT[c]} />
    <path d="M -6.2 4 C -7 -9 7 -9 6.2 4 M -3 6 C -4 -4 4 -4 3 6 M -3.6 9 Q 0 7.4 3.6 9" fill="none" stroke="#FFF6E2" strokeWidth={1.3} strokeLinecap="round" opacity={0.7} />
  </g>
);
/** كف طفلة، نحو 92×108 عند k = 1. m = -1 لليد الأخرى. */
const Palm: FC<{x: number; y: number; a?: number; k?: number; m?: 1 | -1; c: Ink}> = ({x, y, a = 0, k = 1, m = 1, c}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k * m} ${k})`}>
    <path d="M -25 6 C -26 -8 -14 -13 0 -13 C 15 -13 26 -6 25 8 C 24 28 16 42 0 42 C -16 42 -24 26 -25 6 Z" fill={PRINT[c]} />
    <path d="M -19 -21 L -27 -46 M -6 -25 L -8 -57 M 8 -24 L 12 -54 M 21 -17 L 31 -40 M -31 12 L -45 -5" fill="none" stroke={PRINT[c]} strokeWidth={15} strokeLinecap="round" />
    <path d="M -14 8 C -4 0 8 2 16 10 M -10 24 C -2 18 6 18 12 24" fill="none" stroke="#FFF6E2" strokeWidth={3} strokeLinecap="round" opacity={0.55} />
  </g>
);

type P0 = {x: number; y: number; a: number; k: number; m?: 1 | -1; c: Ink};
const WALL: P0[] = [
  {x: -205, y: -15, a: -16, k: 1, c: 'pink'}, {x: 185, y: -75, a: 14, k: 1, m: -1, c: 'teal'}, {x: -178, y: -150, a: 10, k: 0.9, m: -1, c: 'yellow'},
  {x: 128, y: 48, a: 18, k: 0.92, c: 'violet'}, {x: 95, y: -150, a: -10, k: 0.88, c: 'pink'}, {x: -215, y: 115, a: -26, k: 0.88, m: -1, c: 'teal'},
];
const DESK: P0[] = [{x: -115, y: 2, a: -14, k: 0.8, c: 'pink'}, {x: 0, y: -4, a: 10, k: 0.76, m: -1, c: 'teal'}, {x: 104, y: 6, a: 22, k: 0.8, c: 'yellow'}];
const TIPS: P0[] = [{x: -24, y: -10, a: -18, k: 1, c: 'pink'}, {x: 0, y: -20, a: 0, k: 1, c: 'pink'}, {x: 24, y: -10, a: 16, k: 1, c: 'pink'}, {x: -10, y: 18, a: -8, k: 1, c: 'teal'}, {x: 16, y: 20, a: 12, k: 1, c: 'teal'}];

export const HandPrints: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({values = {}}) => {
  const kind = Math.round(values.kind ?? 0);
  const set = (kind === 1 ? DESK : kind === 2 ? TIPS : WALL).slice(0, Math.max(0, Math.round(values.count ?? 9)));
  return (
    <g transform={kind === 1 ? 'scale(1 0.5)' : undefined} opacity={0.94}>
      {set.map((p, i) => (kind === 2 ? <FingerPrint key={i} {...p} /> : <Palm key={i} {...p} />))}
    </g>
  );
};
export const handPrints: PropDef = {id: 'hand_prints', Component: HandPrints};
