/** مقدمة خفيفة في الزاويتين العلويتين فقط: لا تمس الوجوه ولا منطقة الترجمة. */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import {studioColors} from '../colors';
import type {LayerProps} from '../types';
import {wave} from './kit';

const VINES: [number, number, number][] = [[-150, 250, 0], [-90, 360, 0.2], [-22, 300, 0.45], [36, 190, 0.7], [92, 110, 0.9]];

export const FrontLayer: FC<LayerProps> = ({frame, time}) => {
  const C = studioColors(time);
  return (
    <g>
      {VINES.map(([x, len, ph], v) => (
        <g key={x} transform={`rotate(${wave(frame, 6, ph) * 1.3} ${x} -120)`}>
          <Fold d={`M ${x} -160 C ${x + 14} ${len * 0.3} ${x - 12} ${len * 0.6} ${x + 4} ${len}`} c={C.leaf.line} w={5} />
          {Array.from({length: Math.floor((len + 130) / 36)}, (_, i) => {
            const y = -120 + i * 36;
            const s = 1.15 - (i * 36) / (len + 130) * 0.45;
            return (
              <g key={i} transform={`translate(${x + (i % 2 ? 5 : -3)} ${y}) rotate(${i % 2 ? -58 : 58}) scale(${s})`}>
                <Part d="M 0 0 C -20 6 -26 26 -14 36 C -8 42 -4 44 0 54 C 4 44 8 42 14 36 C 26 26 20 6 0 0 Z" c={(i + v) % 3 ? C.leaf : {...C.leaf, base: C.leaf.shade, light: C.leaf.base}} w={3.6}>
                  <Fold d="M 0 4 V 46" c={C.leaf.line} w={2} o={0.5} />
                </Part>
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
};
