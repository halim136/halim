/** رزمة أوراق تالة على الطاولة. الأصل منتصف الحافة السفلى. عرضها نحو 190 وحدة. بلا نص. */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import {propColors as P} from '../colors';
import type {PropDef} from '../types';

export const Papers: FC<{frame: number; secondary?: number}> = ({secondary = 0}) => (
  <g>
    <Part d="M -92 -10 L -44 -48 L 84 -42 L 66 -1 Z" c={P.paperBlue} w={3.4} />
    <Part d="M -84 -17 L -58 -54 L 74 -58 L 92 -14 Z" c={P.paper} w={3.4} />
    <g transform={`rotate(${-3 + secondary * 0.4} -70 -20)`}>
      <Part d="M -78 -24 L -44 -62 C 0 -60 40 -62 78 -66 C 82 -52 74 -36 82 -20 C 30 -16 -30 -18 -78 -24 Z" c={P.paper} w={3.6}
        shade="M 78 -66 L 62 -65 C 62 -48 56 -34 64 -19 L 84 -18 Z">
        <Fold d="M -36 -53 C -10 -51 20 -53 54 -56 M -44 -44 C -10 -42 20 -43 46 -45" c={P.ink} w={3} o={0.8} />
        <Fold d="M -52 -35 C -20 -32 0 -33 18 -34" c={P.inkRed} w={3.4} />
        <Fold d="M 34 -36 l 8 7 l 14 -13" c={P.inkRed} w={3.6} />
      </Part>
      <Fold d="M -30 -66 L -36 -50 Q -39 -43 -33 -43 Q -29 -43 -26 -50 L -20 -65" c={P.clip.line} w={5.6} />
      <Fold d="M -30 -66 L -36 -50 Q -39 -43 -33 -43 Q -29 -43 -26 -50 L -20 -65" c={P.clip.base} w={2.8} />
    </g>
  </g>
);

export const papers: PropDef = {id: 'papers', Component: Papers};
