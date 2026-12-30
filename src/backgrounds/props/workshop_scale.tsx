/** ميزان الورشة بمؤشر. الأصل منتصف القاعدة، 210×170. الكفة عند y = -156. علامة الخمسين في الأعلى تماماً ومثلث أحمر يميزها. */
import type {FC, ReactNode} from 'react';
import {Part} from '../../characters/_rig/paint';
import {el, rr} from '../radio-studio/kit';
import type {PropDef} from '../types';
import {labColors as P} from '../workshop/colors';
import {BALL_R, ClayBall, ClayBoat, ClayHelmet} from './clay';

export const PAN_Y = -156;
export type ScaleContent = 'none' | 'ball' | 'boat' | 'helmet' | 'small_ball' | 'tiny_ball';
const LOAD: Record<ScaleContent, {g: number; node: ReactNode}> = {
  none: {g: 0, node: null},
  ball: {g: 50, node: <ClayBall />},
  boat: {g: 50, node: <ClayBoat frame={0} />},
  helmet: {g: 50, node: <ClayHelmet frame={0} />},
  small_ball: {g: 10, node: <ClayBall r={BALL_R.small_ball} />},
  tiny_ball: {g: 1, node: <ClayBall r={BALL_R.tiny_ball} />},
};
export type WorkshopScaleProps = {frame: number; content?: ScaleContent; /** قراءة المؤشر 0..100. الافتراضي وزن المحتوى الصحيح. */ grams?: number; /** يكتب «50» على لوحة فوق أعلى القرص، حيث يشير المؤشر. يلزم تحميل الخط. */ label?: boolean | number};

export const WorkshopScale: FC<WorkshopScaleProps> = ({content = 'none', grams = LOAD[content].g, label = false}) => {
  const cy = -58;
  const R = 50;
  const a = (g: number) => -120 + (Math.max(0, Math.min(100, g)) / 100) * 240;
  return (
    <g>
      <ellipse cx={0} cy={0} rx={112} ry={10} fill="#33252B" opacity={0.14} />
      {[-70, 46].map((x) => <Part key={x} d={rr(x, -8, 24, 12, 4)} c={P.steel} w={3.4} />)}
      <Part d={rr(-16, -146, 32, 34, 4)} c={P.steel} w={3.8} />
      <Part d="M -72 -122 H 72 Q 82 -122 85 -110 L 100 -14 Q 100 -4 90 -4 H -90 Q -100 -4 -100 -14 L -85 -110 Q -82 -122 -72 -122 Z" c={P.scale} w={4.6} />
      <Part d={el(0, cy, R)} c={P.dial} w={4}>
        {Array.from({length: 11}, (_, i) => (
          <path key={i} d={`M 0 ${cy - R + 5} v ${i === 5 ? 13 : i % 5 ? 6 : 10}`} stroke={P.dial.line} strokeWidth={i === 5 ? 4 : 2.4} transform={`rotate(${a(i * 10)} 0 ${cy})`} />
        ))}
        <path d={`M -2.6 ${cy + 10} L 0 ${cy - R + 15} L 2.6 ${cy + 10} Z`} fill={P.red} stroke={P.red} strokeWidth={2} strokeLinejoin="round" transform={`rotate(${a(grams)} 0 ${cy})`} />
        <circle cx={0} cy={cy} r={6} fill={P.dial.line} />
      </Part>
      {label ? (
        <g>
          <Part d={rr(-25, -139, 50, 28, 6)} c={P.dial} w={3.4} />
          <text x={0} y={-116} textAnchor="middle" fontFamily={'"Baloo Bhaijaan 2"'} fontWeight={800} fontSize={28} fill={P.dial.line}>50</text>
        </g>
      ) : null}
      <path d={label ? `M -7 -110 h 14 l -7 10 Z` : `M -7 ${cy - R - 11} h 14 l -7 9 Z`} fill={P.red} stroke={P.dial.line} strokeWidth={2} strokeLinejoin="round" />
      <Part d="M -92 -156 C -90 -140 -60 -138 0 -138 C 60 -138 90 -140 92 -156 C 60 -163 -60 -163 -92 -156 Z" c={P.steel} w={4.2} />
      <g transform={`translate(0 ${PAN_Y + 4})`}>{LOAD[content].node}</g>
    </g>
  );
};
/** values.content: 0 فارغ، 1 كرة، 2 قارب، 3 خوذة، 4 كرة صغيرة، 5 كرة بحجم حمّصة. */
const CONTENT: ScaleContent[] = ['none', 'ball', 'boat', 'helmet', 'small_ball', 'tiny_ball'];
const Default: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, values: v = {}}) => (
  <WorkshopScale frame={frame} content={CONTENT[Math.round(v.content ?? 0)] ?? 'none'} grams={v.grams} label={(v.label ?? 1) > 0.5} />
);
export const workshopScale: PropDef = {id: 'workshop_scale', Component: Default, readable: true};
