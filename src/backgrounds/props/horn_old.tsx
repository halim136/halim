/** بوق الإذاعة القديم وعشّه. الأصل قاعدة الحامل على رأس العمود، والفوهة إلى اليسار. نحو 360×330 وحدة. values.birds من 0 إلى 5 (الافتراضي 5). */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {el, rr} from '../radio-studio/kit';
import {squareProps as P} from '../town-square/colors';
import type {PropDef} from '../types';
import {Birds} from './birds';

const STRAW = 'M -176 -22 L -214 -2 M -160 -14 L -190 22 M -140 -8 L -152 30 M -120 -8 L -112 26 M -186 -40 L -226 -34 M -100 -20 L -84 10';
export const HornOld: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, values}) => (
  <g>
    <Part d="M -22 0 L -16 -120 H 26 L 32 0 Z" c={P.oldHorn} w={4.6} g="right" />
    <g transform="rotate(4 0 -150)">
      <Part d={rr(116, -206, 74, 104, 14)} c={P.oldHorn} w={4.6} />
      <Part d="M -136 -316 C -70 -214 30 -192 126 -188 V -120 C 30 -116 -70 -98 -136 6 Z" c={P.oldHorn} w={4.8}
        shade="M -130 -40 C -60 -120 40 -134 130 -136 V -100 H 0 L -130 20 Z" gloss="M -96 -250 C -50 -206 20 -188 96 -180 V -168 C 10 -172 -60 -190 -106 -226 Z">
        <path d="M 40 -210 C 58 -190 50 -168 70 -150 C 60 -130 44 -140 34 -120 C 16 -140 26 -180 10 -200 Z" fill={P.rust} opacity={0.4} />
      </Part>
      {/* رقعة ملصوقة */}
      <g transform="rotate(-14 -20 -150)"><path d={rr(-56, -172, 66, 30, 5)} fill="#EADBB6" stroke={P.oldHorn.line} strokeWidth={2.8} /><path d={rr(-38, -190, 30, 66, 5)} fill="#EADBB6" stroke={P.oldHorn.line} strokeWidth={2.8} /></g>
      <Part d={el(-136, -155, 84, 164)} c={P.oldHorn} w={4.8} />
      <Part d={el(-140, -155, 68, 146)} c={P.oldIn} w={4} g="right" />
      <g transform="translate(-140 -155)"><Birds id="birds-old" n={values?.birds ?? 5} frame={frame} rx={68} ry={146} tilt={0} s={1} /></g>
      <path d={STRAW} fill="none" stroke={P.oldHorn.line} strokeWidth={8.5} strokeLinecap="round" /><path d={STRAW} fill="none" stroke={P.straw} strokeWidth={5} strokeLinecap="round" />
    </g>
  </g>
);
export const hornOld: PropDef = {id: 'horn_old', Component: HornOld};
