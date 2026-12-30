/** قبعة قبطان من ورق مطوي على قرن فُتات. الأصل نقطة التعليق (طرف القرن)، والقبعة فوقه وإلى يساره، 82×54. */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import {propColors as P} from '../colors';
import {dockProps as D} from '../lake-dock/colors';
import type {PropDef} from '../types';

export const PaperHat: FC<{frame: number; secondary?: number}> = ({secondary = 0}) => (
  <g transform={`translate(-19 -4) rotate(${16 + secondary * 0.25})`}>
    <Part d="M -30 -14 L 0 -54 L 30 -14 Z" c={P.paper} w={3.2}><Fold d="M 0 -54 L 4 -14" c={P.paper.line} w={2.2} /></Part>
    <Part d="M -42 -20 C -24 -14 24 -14 42 -20 L 32 2 C 18 6 -18 6 -32 2 Z" c={P.paper} w={3.2}>
      <path d="M -40 -4 C -18 1 18 1 40 -4" fill="none" stroke={D.book.base} strokeWidth={5} />
    </Part>
    {/* مرساة مرسومة */}
    <path d="M 0 -38 V -20 M -7 -27 C -7 -18 7 -18 7 -27 M -5 -34 H 5" fill="none" stroke={D.book.base} strokeWidth={3.2} strokeLinecap="round" />
  </g>
);
export const paperHat: PropDef = {id: 'paper_hat', Component: PaperHat};
