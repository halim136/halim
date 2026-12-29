/** ما يُرى من النافذة والباب: سماء وبحيرة، والعبّارة راسية طافية بلا ميل. */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {rr} from '../radio-studio/kit';
import {Bush, Cloud, Cypress, House} from '../radio-studio/view';
import type {LayerProps} from '../types';
import {workshopColors} from './colors';

export const ViewLayer: FC<LayerProps> = ({frame, time}) => {
  const W = workshopColors(time);
  const C = W.S;
  const lit = time === 'evening';
  return (
    <g>
      <linearGradient id={`ws-sky-${time}`} x1={0} y1={0} x2={0} y2={1}>
        <stop offset="0" stopColor={C.skyTop} /><stop offset="0.6" stopColor={C.skyMid} /><stop offset="1" stopColor={C.skyLow} />
      </linearGradient>
      <rect x={420} y={150} width={1000} height={420} fill={`url(#ws-sky-${time})`} />
      <Cloud C={C} x={860 + frame * 0.05} y={400} s={0.7} />
      <path d="M 420 580 V 500 C 600 440 760 520 900 480 C 1040 440 1200 500 1420 470 V 580 Z" fill={C.range} />
      <Part d="M 420 590 V 520 C 640 500 780 540 1420 566 V 590 Z" c={C.hillFar} w={2.4} />
      {[0, 1, 2, 3].map((i) => <House key={i} C={C} x={742 + i * 47} y={566 + i * 4} w={42} h={40 + (i % 2) * 14} k={i} dome={i === 2} lit={lit} />)}
      <rect x={420} y={572} width={1000} height={400} fill={C.lakeTone.base} />
      <rect x={420} y={640} width={1000} height={330} fill={C.lakeLow} opacity={0.45} />
      {/* العبّارة الفارغة، وخطها الأحمر فوق الماء */}
      <g transform="translate(968 640)">
        <Part d="M -62 -26 H 60 L 54 4 H -52 Z" c={C.metal} w={3} />
        <path d="M -58 -9 H 57" stroke="#D92E26" strokeWidth={4} />
        <Part d={rr(14, -56, 34, 31, 4)} c={C.cream} w={2.8} />
        <Part d="M 8 -56 C 14 -66 48 -66 54 -56 Z" c={C.leafGlass} w={2.6} />
        <path d="M -72 4 q 9 -5 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0 V 10 H -72 Z" fill={C.lakeTone.base} />
        <path d="M -72 4 q 9 -5 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0" fill="none" stroke={C.lakeLine} strokeWidth={3} />
      </g>
      {/* خارج الباب */}
      <rect x={2380} y={100} width={900} height={1500} fill={`url(#ws-sky-${time})`} />
      <Part d="M 2380 1500 V 960 C 2600 900 2800 940 3280 880 V 1500 Z" c={C.hillFar} w={3} />
      <g transform="translate(2660 960) scale(2.2)"><House C={C} x={0} y={0} w={54} h={62} k={1} dome lit={lit} /></g>
      <Cypress C={C} x={2820} y={990} h={210} />
      <Part d="M 2380 1500 V 1040 C 2600 1010 2900 1050 3280 1000 V 1500 Z" c={C.hill} w={3} />
      <Bush C={C} x={2690} y={1120} r={44} />
      <Part d="M 2560 1500 C 2660 1330 2740 1200 2800 1070 L 2850 1070 C 2860 1220 2920 1340 3010 1500 Z" c={C.stone} w={3} />
    </g>
  );
};
