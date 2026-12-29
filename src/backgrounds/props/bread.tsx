/** رغيف واحد (الأصل منتصف القاعدة، 190×62) وكومة أرغفة من values.count، من 1 إلى 8. الكسر يُنزل الرغيف التالي من أعلى. */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {squareProps as P} from '../town-square/colors';
import type {PropDef} from '../types';

type P0 = {frame: number; secondary?: number; values?: Record<string, number>};
export const Bread: FC<P0> = () => (
  <g>
    <Part d="M -94 -24 C -92 -54 -48 -64 0 -64 C 48 -64 92 -54 94 -24 C 95 -6 58 0 0 0 C -58 0 -95 -6 -94 -24 Z" c={P.crust} w={4.4}
      shade="M -96 -16 C -50 -8 50 -8 96 -16 V 6 H -96 Z" gloss="M -72 -36 C -52 -54 -20 -56 6 -56 C -20 -48 -46 -42 -62 -26 Z" />
    <g fill="none" stroke={P.crumb} strokeWidth={7} strokeLinecap="round">
      <path d="M -44 -50 Q -30 -40 -28 -24 M -4 -56 Q 8 -42 10 -26 M 38 -50 Q 48 -40 48 -26" />
    </g>
  </g>
);

export const LOAF_STEP = 48;
const JOG = [0, 9, -7, 6, -10, 8, -4, 5];
const stack = (fallback: number, dx = 0): FC<P0> => ({frame, secondary = 0, values}) => {
  const n = Math.max(0, Math.min(8, values?.count ?? fallback));
  return (
    <g transform={dx ? `translate(${dx} 0)` : undefined}>
      {Array.from({length: Math.ceil(n)}, (_, i) => {
        const k = Math.min(1, n - i);
        return (
          <g key={i} transform={`translate(${JOG[i] + secondary * i * 0.12} ${-i * LOAF_STEP - (1 - k) * 90}) rotate(${(i % 2 ? 1 : -1) * 1.6})`} opacity={Math.min(1, k * 4)}><Bread frame={frame} /></g>
        );
      })}
    </g>
  );
};
export const bread: PropDef = {id: 'bread', Component: Bread};
export const breadStack: PropDef = {id: 'bread_stack', Component: stack(8)};
/** المحرك لا يمرر values إلى غرض ممسوك بـ hold، فهذه نسخ بعدد ثابت. bread_stack_8 مزاحة نحو الجسم لتخفي الوجه كله. */
export const breadStacks: PropDef[] = [2, 3, 5, 8].map((n) => ({id: `bread_stack_${n}`, Component: stack(n, n === 8 ? -84 : 0)}));
