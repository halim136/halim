/** جورب تالة المفقود. الأصل عند نقطة التعليق في حافة الساق، ويتدلى إلى أسفل نحو 150 وحدة. */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import {propColors as P} from '../colors';
import type {PropDef} from '../types';

const BODY = 'M -25 14 C -23 42 -26 66 -28 88 C -31 112 -20 128 0 130 C 14 131 26 134 42 142 C 60 151 80 144 82 126 C 84 108 70 98 52 95 C 36 92 26 84 26 68 C 26 48 25 32 25 14 Z';
const CUFF = 'M -30 -5 C -14 1 14 1 30 -5 C 33 4 32 14 29 22 C 12 27 -12 27 -29 22 C -32 14 -33 4 -30 -5 Z';
const DOTS: [number, number, number][] = [[-15, 34, 5.5], [8, 33, 4.5], [20, 50, 5], [-20, 72, 3.5], [14, 82, 6], [-6, 84, 4], [14, 110, 6], [36, 106, 5], [34, 128, 5.5]];

export const Sock: FC<{frame: number; secondary?: number}> = ({frame, secondary = 0}) => {
  const a = secondary + Math.sin((frame / 24 / 2.6) * Math.PI * 2) * 1.6;
  return (
    <g transform={`rotate(${a})`}>
      <Part d={BODY} c={P.sock} g="right" w={4.2} shade="M 26 14 L 14 14 C 15 44 10 66 18 82 C 28 98 60 98 70 112 C 76 124 66 140 44 143 C 80 156 96 130 84 108 L 60 60 Z">
        {DOTS.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={P.dot} />)}
        <path d="M -40 82 C -20 82 -6 94 -2 112 C -1 122 -3 130 -6 140 L -40 140 Z" fill={P.heel.base} />
        <path d="M -40 112 C -24 122 -10 124 0 122 L 0 140 L -40 140 Z" fill={P.heel.shade} opacity={0.7} />
        <Fold d="M -30 82 C -16 84 -6 94 -2 112 C -1 122 -3 126 -4 132" c={P.heel.line} w={2.6} />
        <path d="M 62 90 C 50 104 48 128 56 156 L 100 156 L 100 90 Z" fill={P.heel.base} />
        <path d="M 54 134 C 66 138 78 130 86 116 L 96 150 L 54 156 Z" fill={P.heel.shade} opacity={0.7} />
        <Fold d="M 61 94 C 51 106 49 128 56 150" c={P.heel.line} w={2.6} />
        <Fold d="M 24 74 C 16 80 8 80 2 78 M 26 86 C 16 94 8 94 2 92" c={P.sock.line} w={2} o={0.55} />
      </Part>
      {/* رقعة بغرز ظاهرة */}
      <g transform="translate(-4 56) rotate(-9)">
        <Part d="M -13 -13 C -4 -15 6 -14 14 -12 C 15 -4 15 5 13 13 C 4 14 -5 14 -13 12 C -15 4 -14 -5 -13 -13 Z" c={P.patch} w={2.8} />
        <Fold d="M -9 -17 v 7 M 0 -18 v 7 M 9 -17 v 7 M -9 10 v 7 M 0 11 v 7 M 9 10 v 7 M -18 -6 h 7 M -18 5 h 7 M 11 -6 h 7 M 11 5 h 7" c={P.stitch} w={2.4} />
      </g>
      <path d="M -30 -5 C -14 -13 14 -13 30 -5 C 14 1 -14 1 -30 -5 Z" fill={P.inside} stroke={P.sock.line} strokeWidth={3} strokeLinejoin="round" />
      <Part d={CUFF} c={P.heel} g="right" w={4}>
        <Fold d="M -20 0 v 22 M -10 1 v 24 M 0 1 v 25 M 10 1 v 24 M 20 0 v 22" c={P.heel.line} w={2} o={0.5} />
      </Part>
    </g>
  );
};

export const sock: PropDef = {id: 'sock', Component: Sock};
