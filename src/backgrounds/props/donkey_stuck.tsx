/**
 * حمار عالق بخُرجيه بين جدارين في زقاق ضيق، يُرى من بعيد عبر النافذة. الأصل منتصف القاعدة، نحو 230×190.
 * هادئ غير متألم: يرمش ويحرك أذنيه فقط.
 */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {rich, soft} from '../../characters/colors/tone';
import {el, rr, wave} from '../radio-studio/kit';
import type {PropDef} from '../types';

const HIDE = rich('#94868A', '#6E6268', '#33252B', '#B5A8A9');
const MUZZLE = rich('#E9DCC8', '#C9B79D', '#33252B', '#FFF6E6');
const BAG = rich('#C9694A', '#9C4932', '#33252B', '#E08F70');
const WALL = soft('#E3CDA6', '#C8AD85', '#8A6E4E', '#F1E1C2');
const ROOF = soft('#C9694F', '#A95240', '#6B2F26', '#DD8A70');

export const DonkeyStuck: FC<{frame: number; secondary?: number}> = ({frame}) => {
  const ear = wave(frame, 2.6) * 7;
  const shut = (frame + 20) % 74 < 5;
  return (
    <g>
      <path d="M -52 0 L -34 -96 H 34 L 52 0 Z" fill="#E3D2AF" />
      {[-24, 24].map((x) => <Part key={x} d={rr(x - 8, -44, 16, 42, 4)} c={HIDE} w={3} />)}
      <Part d={el(0, -66, 40, 36)} c={HIDE} w={3.4} />
      {[-1, 1].map((s) => <Part key={s} d={el(s * 46, -62, 20, 27)} c={BAG} w={3.4} />)}
      {[-1, 1].map((s) => <g key={s} transform={`rotate(${s * (20 + ear)} ${s * 12} -122)`}><Part d={el(s * 14, -146, 8, 27)} c={HIDE} w={3.2} /></g>)}
      <Part d="M -25 -112 C -25 -136 25 -136 25 -112 C 25 -92 19 -62 0 -62 C -19 -62 -25 -92 -25 -112 Z" c={HIDE} w={3.4} />
      <Part d={el(0, -74, 19, 15)} c={MUZZLE} w={3.2} />
      <path d="M -7 -77 v 3 M 7 -77 v 3 M -6 -67 Q 0 -70 6 -67" stroke="#33252B" strokeWidth={3} strokeLinecap="round" fill="none" />
      {[-11, 11].map((x) => (shut ? <path key={x} d={`M ${x - 5} -106 h 10`} stroke="#33252B" strokeWidth={3} strokeLinecap="round" /> : <g key={x}><ellipse cx={x} cy={-106} rx={6} ry={7} fill="#FFFDF5" stroke="#33252B" strokeWidth={2} /><circle cx={x} cy={-105} r={3} fill="#33252B" /></g>))}
      {/* الجداران أمام الخُرجين، فيظهر الانحشار */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <Part d="M 52 2 V -150 H 116 V 2 Z" c={WALL} g={false} w={3} />
          <Part d="M 44 -148 L 60 -178 H 118 V -148 Z" c={ROOF} g={false} w={3} />
          <path d={rr(74, -116, 24, 34, 5)} fill="#8A6E4E" />
        </g>
      ))}
    </g>
  );
};
export const donkeyStuck: PropDef = {id: 'donkey_stuck', Component: DonkeyStuck};
