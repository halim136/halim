/** صندوق مؤن خشبي. الأصل منتصف القاعدة. 220×200 وحدة. */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import {dockProps as P} from '../lake-dock/colors';
import {rr} from '../radio-studio/kit';
import type {PropDef} from '../types';

export const Crate: FC<{frame: number; secondary?: number}> = () => (
  <g>
    <Part d={rr(-104, -194, 208, 192, 6)} c={P.crateIn} w={4.6}>
      <Fold d="M -104 -130 H 104 M -104 -66 H 104" c={P.crate.line} w={3.4} />
    </Part>
    <Part d="M -84 -34 L 58 -166 L 84 -166 V -160 L -58 -28 L -84 -28 Z" c={P.crate} w={4} />
    <Part d={rr(-110, -200, 34, 200, 5)} c={P.crate} w={4.6} />
    <Part d={rr(76, -200, 34, 200, 5)} c={P.crate} w={4.6} />
    <Part d={rr(-110, -200, 220, 32, 5)} c={P.crate} w={4.6} />
    <Part d={rr(-110, -32, 220, 32, 5)} c={P.crate} w={4.6} />
    {[-93, 93].flatMap((x) => [-184, -16].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={4.4} fill={P.crate.line} />))}
  </g>
);
export const crate: PropDef = {id: 'crate', Component: Crate};
