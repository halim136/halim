/**
 * قطرات ماء على نظارة تالة (three_quarter مع flip). الأصل منتصف جسر النظارة، بوحدات العالم.
 * رذاذ مستدير على أطراف العدستين (لا تحت العينين كي لا يبدو دمعاً)، وقطرة تتجمع عند الطرف الخارجي للإطار ثم تسقط أمام الخد كل 40 إطاراً. لا تتبع الرأس: للقطة رأسها هادئ.
 * values.fall: 0..1 يضبط السقوط يدوياً.
 */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {rich} from '../../characters/colors/tone';
import type {PropDef} from '../types';

const WATER = rich('#8FD3EC', '#4FA6CB', '#2C6F92', '#E9FAFF');
const Drop: FC<{x: number; y: number; k: number; o?: number}> = ({x, y, k, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} opacity={o}>
    <Part d="M 0 -15 C 5 -6 10 -1 10 6 C 10 13 5 16 0 16 C -5 16 -10 13 -10 6 C -10 -1 -5 -6 0 -15 Z" c={WATER} w={3} />
    <ellipse cx={-3.4} cy={5} rx={2.4} ry={4} fill="#FFFFFF" />
  </g>
);
const Bead: FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={WATER.base} stroke={WATER.line} strokeWidth={2.4} />
    <circle cx={x - r * 0.3} cy={y - r * 0.32} r={r * 0.34} fill="#FFFFFF" />
  </g>
);
export const DropsGlasses: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, values}) => {
  const t = values?.fall ?? (frame % 40) / 40;
  const grow = Math.min(1, t / 0.55);
  const fall = Math.max(0, (t - 0.55) / 0.45);
  return (
    <g>
      <Bead x={-64} y={-22} r={8.5} /><Bead x={-40} y={-35} r={6} /><Bead x={-20} y={25} r={5.5} />
      <Bead x={26} y={-31} r={7} /><Bead x={62} y={-24} r={9} /><Bead x={72} y={8} r={6} />
      <Drop x={-80} y={14 + fall * fall * 240} k={0.35 + grow * 0.65} o={Math.min(1, (1 - fall) * 5)} />
    </g>
  );
};
export const dropsGlasses: PropDef = {id: 'drops_glasses', Component: DropsGlasses};
