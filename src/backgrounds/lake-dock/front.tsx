/** مقدمة خفيفة: غصن في الزاوية العليا اليسرى فقط، بعيداً عن الوجوه والترجمة. */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {wave} from '../radio-studio/kit';
import type {LayerProps} from '../types';
import {dockColors} from './colors';

const LEAVES: [number, number, number, number][] = [
  [-120, 40, 70, 1.5], [-40, 70, 100, 1.4], [30, 30, 40, 1.35], [90, 78, 96, 1.25], [140, 34, 30, 1.2], [200, 74, 80, 1.1], [246, 40, 20, 1], [290, 62, 50, 0.95], [-170, 130, 120, 1.4], [-90, 150, 95, 1.3], [-150, -20, 10, 1.3],
];

export const FrontLayer: FC<LayerProps> = ({frame, time}) => {
  const {S: C} = dockColors(time);
  return (
    <g transform={`rotate(${wave(frame, 7) * 0.7} -260 0)`}>
      <path d="M -300 0 C -140 30 60 40 310 58 M -300 60 C -220 90 -160 110 -100 160" fill="none" stroke={C.woodDark.base} strokeWidth={11} strokeLinecap="round" />
      {LEAVES.map(([x, y, a, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a - 90 + wave(frame, 5, i * 0.13) * 2}) scale(${s})`}>
          <Part d="M 0 0 C -24 10 -30 44 0 78 C 30 44 24 10 0 0 Z" c={i % 3 ? C.leaf : {...C.leaf, base: C.leaf.shade, light: C.leaf.base}} w={3.4} />
        </g>
      ))}
    </g>
  );
};
