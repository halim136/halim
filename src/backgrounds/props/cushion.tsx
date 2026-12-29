/** وسادة العرض. الأصل منتصف القاعدة، 210×58. سطحها عند y = -50. values.onion = 1 يضع البصلة عليها. */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {el} from '../radio-studio/kit';
import {squareProps as P} from '../town-square/colors';
import type {PropDef} from '../types';
import {Onion} from './onion';

export const CUSHION_TOP = 50;
const make = (fallback: number): FC<{frame: number; secondary?: number; values?: Record<string, number>}> => ({frame, secondary = 0, values}) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 100} -14) rotate(${secondary * 0.6 - s * 14})`}>
        <Part d="M -8 6 L -13 38 L -4 33 L 0 40 L 4 33 L 13 38 L 8 6 Z" c={P.gold} w={3.2} /><Part d={el(0, 2, 10)} c={P.gold} w={3.4} />
      </g>
    ))}
    <Part d="M -104 -14 C -112 -40 -92 -56 -70 -52 C -30 -60 30 -60 70 -52 C 92 -56 112 -40 104 -14 C 98 2 78 2 66 -2 C 30 4 -30 4 -66 -2 C -78 2 -98 2 -104 -14 Z" c={P.cushion} w={4.4}
      shade="M -110 -14 C -50 -4 50 -4 110 -14 V 10 H -110 Z">
      <path d="M -100 -26 C -50 -14 50 -14 100 -26" fill="none" stroke={P.gold.base} strokeWidth={5} />
      <ellipse cx={0} cy={-52} rx={48} ry={8} fill={P.cushion.shade} />
    </Part>
    {(values?.onion ?? fallback) > 0.5 ? <g transform={`translate(0 ${-CUSHION_TOP + 6})`}><Onion frame={frame} secondary={secondary} /></g> : null}
  </g>
);
export const cushion: PropDef = {id: 'cushion', Component: make(0)};
/** نسخة ممسوكة: الوسادة وعليها البصلة. */
export const cushionOnion: PropDef = {id: 'cushion_onion', Component: make(1)};
