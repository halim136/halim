/**
 * صينية ضخمة عليها كعكة بحجم زر، بلا شمع. النكتة في الفراغ حول الكعكة، فلا يُضاف إليها شيء.
 * cake_tray: للحمل باليدين. الأصل كف سُنبلة اليمنى، واليسرى نحو (84, 0)، والصينية فوقهما ومركزها بينهما.
 * cake_tray_table: للطاولة. الأصل منتصف القاعدة.
 * values: cake من 0 إلى 1 ظهور الكعكة (الافتراضي 1)، tilt ميل الصينية بالدرجات.
 */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {dockProps as P} from '../lake-dock/colors';
import {el} from '../radio-studio/kit';
import type {PropDef} from '../types';

type Props = {frame: number; secondary?: number; values?: Record<string, number>};
/** نصف العرض بلا المقبضين، ونصف المسافة بين الكفين. */
export const TRAY = {rx: 300, ry: 40, hands: 42} as const;
const {rx, ry} = TRAY;

/** قرص صغير بطبقة سكر وردية. الأصل منتصف القاعدة، 40×28. */
const ButtonCake: FC = () => (
  <g>
    <ellipse cx={3} cy={1} rx={25} ry={6} fill="#3A2230" opacity={0.2} />
    <Part d="M -19 -18 V -3 C -14 5 14 5 19 -3 V -18 Z" c={P.cake} w={3.8} />
    <Part d="M -20 -19 C -20 -30 20 -30 20 -19 C 20 -12 15 -8 11 -13 C 7 -7 1 -6 -2 -12 C -6 -7 -12 -7 -13 -13 C -17 -10 -20 -14 -20 -19 Z" c={P.glaze} w={3.8} />
  </g>
);

/** الأصل منتصف القاعدة. */
const Tray: FC<{cake: number}> = ({cake}) => {
  const y = -ry - 16;
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s} fill="none" strokeLinecap="round">
          {([[P.tin.line, 21], [P.tin.shade, 15.4]] as [string, number][]).map(([c, w]) => <path key={w} d={`M ${s * (rx - 14)} ${y - 13} C ${s * (rx + 54)} ${y - 24} ${s * (rx + 54)} ${y + 24} ${s * (rx - 14)} ${y + 13}`} stroke={c} strokeWidth={w} />)}
        </g>
      ))}
      <Part d={`M ${-rx} ${y} C ${-rx} ${y + 34} -190 0 0 0 C 190 0 ${rx} ${y + 34} ${rx} ${y} Z`} c={P.tin} w={4.6} />
      <Part d={el(0, y, rx, ry)} c={P.tin} w={4.6} />
      <Part d={el(0, y + 3, rx - 26, ry - 9)} c={P.tinIn} w={3.4} />
      {cake > 0 ? <g transform={`translate(0 ${y + 8})`} opacity={Math.min(1, cake)}><ButtonCake /></g> : null}
    </g>
  );
};

export const CakeTray: FC<Props> = ({secondary = 0, values = {}}) => (
  <g transform={`rotate(${(values.tilt ?? 0) + secondary * 0.15})`}>
    <g transform={`translate(${TRAY.hands} 8)`}><Tray cake={values.cake ?? 1} /></g>
  </g>
);
export const CakeTrayTable: FC<Props> = ({values = {}}) => (
  <g>
    <ellipse cx={0} cy={-6} rx={250} ry={13} fill="#3A2230" opacity={0.2} />
    <g transform={`rotate(${values.tilt ?? 0})`}><Tray cake={values.cake ?? 1} /></g>
  </g>
);
export const cakeTray: PropDef = {id: 'cake_tray', Component: CakeTray};
export const cakeTrayTable: PropDef = {id: 'cake_tray_table', Component: CakeTrayTable};
