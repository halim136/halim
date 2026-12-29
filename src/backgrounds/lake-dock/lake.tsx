/** البحيرة: سطح ثابت لا يرتفع ولا ينخفض مع أي حمولة، ورصيف السوق في الضفة الأخرى. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Part} from '../../characters/_rig/paint';
import {rr, wave} from '../radio-studio/kit';
import type {LayerProps} from '../types';
import {dockColors} from './colors';
import {WATER} from './geom';

const Y = WATER.shore;

export const LakeLayer: FC<LayerProps> = ({frame, time}) => {
  const {S: C} = dockColors(time);
  return (
    <g>
      <linearGradient id={`dock-lake-${time}`} x1={0} y1={0} x2={0} y2={1}>
        <stop offset="0" stopColor={C.lakeTop} /><stop offset="0.75" stopColor={C.lakeLow} />
      </linearGradient>
      <rect x={-320} y={Y} width={3520} height={700} fill={`url(#dock-lake-${time})`} />
      <path d={`M 960 ${Y + 2} C 1080 690 1160 760 1330 790 C 1480 800 1640 740 1780 690 C 1860 670 1930 655 2010 ${Y + 2} Z`} fill={C.lakeDark} opacity={0.32} />
      <path d={`M -320 ${Y + 3} C 200 ${Y - 3} 900 ${Y + 5} 1500 ${Y} C 2100 ${Y + 5} 2700 ${Y - 3} 3200 ${Y + 3}`} fill="none" stroke={C.lakeLine} strokeWidth={5} opacity={0.7} />
      {/* رصيف السوق المقابل */}
      <Part d={rr(860, Y - 12, 470, 27, 5)} c={C.stone} w={2.6} />
      <path d={`M 900 ${Y + 15} h 390`} stroke={C.lakeDark} strokeWidth={7} opacity={0.5} strokeLinecap="round" />
      {[890, 1012, 1178, 1300].map((x) => <path key={x} d={`M ${x} ${Y - 12} v -20`} stroke={C.woodDark.base} strokeWidth={7} strokeLinecap="round" />)}
      {Array.from({length: 64}, (_, i) => {
        const k = Math.pow(random(`dy${i}`), 0.8);
        const x = -200 + random(`dx${i}`) * 3260;
        const len = 20 + k * 86;
        const g = wave(frame, 3.6 + (i % 5) * 0.6, i * 0.17);
        return <path key={i} d={`M ${x + g * (4 + k * 8)} ${Y + 22 + k * 500} q ${len / 2} ${-3 - k * 6} ${len} 0`} stroke={C.lakeLine} strokeWidth={2 + k * 3} strokeLinecap="round" fill="none" opacity={0.36 + g * 0.2} />;
      })}
    </g>
  );
};
