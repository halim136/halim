/** البصلة. الأصل منتصف القاعدة. نحو 84×118 وحدة. بلا وجه. */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import {dockProps as P} from '../lake-dock/colors';
import type {PropDef} from '../types';

export const Onion: FC<{frame: number; secondary?: number}> = ({secondary = 0}) => (
  <g>
    <path d="M -9 -3 l -5 5 M 0 -3 v 6 M 9 -3 l 5 5" stroke={P.root} strokeWidth={3} strokeLinecap="round" />
    <g transform={`rotate(${secondary * 0.5} 0 -76)`}>
      <Part d="M -5 -78 C -16 -92 -26 -98 -24 -114 C -10 -110 -4 -98 -1 -88 C -2 -102 4 -116 14 -122 C 18 -108 14 -92 7 -78 Z" c={P.sprout} w={3.4} />
    </g>
    <Part d="M 0 -86 C 8 -72 42 -70 42 -36 C 42 -10 22 0 0 0 C -22 0 -42 -10 -42 -36 C -42 -70 -8 -72 0 -86 Z" c={P.onion} w={3.8} gloss="M -30 -46 C -28 -58 -20 -62 -14 -62 C -20 -50 -24 -40 -22 -26 C -30 -30 -32 -38 -30 -46 Z">
      <Fold d="M -5 -76 C -20 -56 -20 -24 -8 -3 M 5 -76 C 22 -56 22 -24 10 -3" c={P.onion.line} w={2.2} o={0.9} />
    </Part>
  </g>
);
export const onion: PropDef = {id: 'onion', Component: Onion};
