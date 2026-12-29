/** البصلة بسترة نجاة مقفلة على مقاسها. الأصل منتصف القاعدة، ومقاسها مقاس onion. */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {palette} from '../../characters/palette';
import {rr} from '../radio-studio/kit';
import type {PropDef} from '../types';
import {Onion} from './onion';

const V = palette.vest;
export const OnionVest: FC<{frame: number; secondary?: number}> = (p) => (
  <g>
    <Onion {...p} />
    <Part d="M -31 -62 C -24 -68 -16 -70 -12 -70 C -10 -58 -4 -52 0 -52 C 4 -52 10 -58 12 -70 C 16 -70 24 -68 31 -62 C 48 -50 50 -24 38 -7 C 20 3 -20 3 -38 -7 C -50 -24 -48 -50 -31 -62 Z" c={V.body} w={3.8} />
    <path d="M -46 -15 C -20 -7 20 -7 46 -15" fill="none" stroke={V.band} strokeWidth={5} />
    <path d="M 0 -52 V 0" stroke={V.body.line} strokeWidth={2.2} />
    <path d="M -46 -32 C -20 -26 20 -26 46 -32" fill="none" stroke={V.strap} strokeWidth={7} />
    <Part d={rr(-11, -36, 22, 15, 4)} c={{base: V.buckle, light: V.buckle, shade: V.buckle, line: V.body.line}} w={3} />
    <path d="M 0 -33 v 9" stroke={V.strap} strokeWidth={2.4} />
  </g>
);
export const onionVest: PropDef = {id: 'onion_vest', Component: OnionVest};
