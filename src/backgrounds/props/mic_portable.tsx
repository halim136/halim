/** ميكروفون الإذاعة المحمول، بلا سلك. الأصل موضع القبضة، من y = -112 إلى 44، وعرضه 58. */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {dockProps as P} from '../lake-dock/colors';
import {rich} from '../../characters/colors/tone';
import {rr} from '../radio-studio/kit';
import type {PropDef} from '../types';

const BODY = rich('#4C5A68', '#33404C', '#33252B', '#76889A');
export const MicPortable: FC<{frame: number; secondary?: number}> = () => (
  <g>
    <Part d="M -17 -42 H 17 L 12 38 Q 11 44 5 44 H -5 Q -11 44 -12 38 Z" c={BODY} g="right" w={4.2} />
    <Part d="M -28 -80 C -28 -102 -16 -112 0 -112 C 16 -112 28 -102 28 -80 V -66 C 28 -56 20 -50 12 -50 H -12 C -20 -50 -28 -56 -28 -66 Z" c={P.leg} w={4.2}>
      <path d="M -30 -96 H 30 M -30 -84 H 30" stroke={P.leg.line} strokeWidth={3} />
      <path d="M -30 -68 H 30" stroke={P.brass.base} strokeWidth={11} />
    </Part>
    <Part d={rr(-20, -52, 40, 14, 5)} c={P.brass} w={3.8} />
  </g>
);
export const micPortable: PropDef = {id: 'mic_portable', Component: MicPortable};
