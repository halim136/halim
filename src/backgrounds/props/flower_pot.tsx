/** أصيص سلوان الصغير. الأصل منتصف القاعدة. flowers من 0 إلى 5، والكسر زهرة تتفتح. */
import type {FC} from 'react';
import {Part, Ribbon} from '../../characters/_rig/paint';
import {el, wave} from '../radio-studio/kit';
import type {PropDef} from '../types';
import {labColors as P} from '../workshop/colors';

const STEMS: [number, number][] = [[0, -212], [-44, -182], [46, -188], [-66, -138], [70, -142]];
const Leaf: FC<{x: number; y: number; a: number; k?: number}> = ({x, y, a, k = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`}><Part d="M 0 0 C -16 -12 -14 -36 0 -50 C 14 -36 16 -12 0 0 Z" c={P.leaf} w={3.4} /></g>
);

export const FlowerPot: FC<{frame: number; secondary?: number; flowers?: number}> = ({frame, secondary = 0, flowers = 1}) => (
  <g>
    <ellipse cx={0} cy={0} rx={52} ry={8} fill="#33252B" opacity={0.14} />
    <g transform={`rotate(${wave(frame, 4.5) * 1.2 + secondary} 0 -84)`}>
      {STEMS.map(([x, y], i) => {
        const k = Math.max(0, Math.min(1, flowers - i));
        return (
          <g key={i}>
            <Ribbon d={`M ${x * 0.2} -78 Q ${x * 0.35} ${(y - 78) / 2 - 10} ${x} ${y}`} c={P.leaf} w={5} />
            {k <= 0 ? <Part d={el(x, y - 4, 7, 10)} c={P.leaf} w={3} /> : (
              <g transform={`translate(${x} ${y}) rotate(${i * 17}) scale(${0.3 + 0.7 * k})`}>
                {[0, 72, 144, 216, 288].map((r) => <path key={r} d={el(0, -14, 10, 12)} transform={`rotate(${r})`} fill={P.petals[i]} stroke={P.leaf.line} strokeWidth={2.6} />)}
                <circle r={8} fill={i === 0 ? P.pot.base : P.petals[0]} stroke={P.leaf.line} strokeWidth={2.4} />
              </g>
            )}
          </g>
        );
      })}
      <Leaf x={-8} y={-80} a={-52} /><Leaf x={10} y={-80} a={50} /><Leaf x={-4} y={-82} a={-18} k={0.9} /><Leaf x={6} y={-82} a={20} k={0.84} />
    </g>
    <Part d="M -42 -74 L -32 -6 Q -30 0 -22 0 H 22 Q 30 0 32 -6 L 42 -74 Z" c={P.pot} w={4.4} />
    <Part d="M -52 -92 H 52 L 48 -66 H -48 Z" c={P.pot} w={4.4} />
  </g>
);
const Default: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, secondary, values: v = {}}) => <FlowerPot frame={frame} secondary={secondary} flowers={v.flowers} />;
export const flowerPot: PropDef = {id: 'flower_pot', Component: Default};
