/** كيس طحين. الأصل منتصف القاعدة. نحو 215×245 وحدة. سنبلة مرسومة بلا نص. */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import {dockProps as P} from '../lake-dock/colors';
import type {PropDef} from '../types';

export const FlourSack: FC<{frame: number; secondary?: number}> = () => (
  <g>
    <Part d="M -34 -196 C -52 -222 -44 -240 -26 -236 C -10 -248 12 -248 26 -236 C 46 -240 52 -220 34 -196 Z" c={P.sack} w={4.6} />
    <Part d="M -36 -200 C -74 -186 -96 -160 -100 -112 C -104 -66 -110 -36 -98 -10 C -60 4 60 4 98 -10 C 110 -36 104 -66 100 -112 C 96 -160 74 -186 36 -200 Z" c={P.sack} w={4.6}
      shade="M 60 -210 C 92 -150 84 -70 70 10 H 130 V -210 Z">
      <Fold d="M -30 -186 C -38 -172 -46 -164 -58 -156 M 26 -186 C 34 -170 42 -164 52 -158" c={P.sack.line} w={3} />
    </Part>
    <path d="M -38 -199 C -14 -190 14 -190 38 -199" fill="none" stroke={P.sack.line} strokeWidth={15} strokeLinecap="round" />
    <path d="M -38 -199 C -14 -190 14 -190 38 -199" fill="none" stroke={P.tie} strokeWidth={10} strokeLinecap="round" />
    <g stroke={P.wheat} strokeLinecap="round" fill={P.wheat}>
      <path d="M 0 -40 V -122" strokeWidth={6} fill="none" />
      {[-112, -92, -72].map((y) => <g key={y} stroke="none"><ellipse cx={-14} cy={y} rx={8} ry={14} transform={`rotate(-38 -14 ${y})`} /><ellipse cx={14} cy={y} rx={8} ry={14} transform={`rotate(38 14 ${y})`} /></g>)}
      <ellipse cx={0} cy={-132} rx={8} ry={14} stroke="none" />
    </g>
  </g>
);
export const flourSack: PropDef = {id: 'flour_sack', Component: FlourSack};
