/**
 * كومة صناديق كثيرة على الرصيف. الأصل منتصف القاعدة. الافتراضي 12 صندوقاً: 5 ثم 4 ثم 3، نحو 640×345.
 * values.count من 1 إلى 12، تُبنى من أسفل، ولا صندوق معلّق في الهواء.
 */
import type {FC} from 'react';
import {random} from 'remotion';
import type {PropDef} from '../types';
import {Crate} from './crate';

const K = 0.56;
const W = 220 * K + 4;
const H = 200 * K;
const ROWS = [5, 4, 3];
const BOXES = ROWS.flatMap((n, r) => Array.from({length: n}, (_, i) => ({x: (i - (n - 1) / 2) * W + (random(`crate${r}/${i}`) - 0.5) * 8, y: -r * H, m: random(`crateM${r}/${i}`) > 0.5 ? 1 : -1})));

export const CrateStack: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, values}) => {
  const n = Math.round(Math.max(1, Math.min(BOXES.length, values?.count ?? BOXES.length)));
  return (
    <g>
      <ellipse cx={0} cy={0} rx={Math.min(n, 5) * W * 0.54} ry={15} fill="#3A2230" opacity={0.14} />
      {BOXES.slice(0, n).map((b, i) => <g key={i} transform={`translate(${b.x.toFixed(1)} ${b.y}) scale(${K * b.m} ${K})`}><Crate frame={frame} /></g>)}
    </g>
  );
};
export const crateStack: PropDef = {id: 'crate_stack', Component: CrateStack};
