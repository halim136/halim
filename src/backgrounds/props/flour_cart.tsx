/**
 * عربة يد خشبية بأربع عجلات. الأصل منتصف الأرض بين العجلات، ومن x = -452 إلى 312. المقبض يساراً فتُدفع يميناً.
 * values: sacks من 0 إلى 6 (الافتراضي 6، والكسر يُنزل الكيس التالي من أعلى)، roll دوران العجلات بالدرجات،
 * x إزاحة العربة بوحدات الأداة. إن غاب roll حُسب من x، فلا تنزلق العجلات على الأرض.
 */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import type {RichTone} from '../../characters/palette';
import {dockProps as P} from '../lake-dock/colors';
import {el, rr} from '../radio-studio/kit';
import type {PropDef} from '../types';
import {FlourSack} from './flour_sack';

export const WHEEL_R = 86;
/** درجات الدوران لكل وحدة مسافة. */
export const ROLL_PER_UNIT = 180 / (Math.PI * WHEEL_R);
/** موضع الكفين عند الدفع. */
export const CART_GRIP = {x: -432, y: -452} as const;
const SACK = 0.8;
const BED = -198;
/** ثلاثة تحت، ثم اثنان، ثم واحد. */
const SLOTS: [number, number][] = [[-186, 0], [4, 0], [192, 0], [-92, 1], [98, 1], [4, 2]];
const ROW = 164;

const Wheel: FC<{x: number; y: number; roll: number; c: RichTone}> = ({x, y, roll, c}) => (
  <g transform={`translate(${x} ${y}) rotate(${roll})`}>
    {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><Part d={rr(-(WHEEL_R - 12), -7, (WHEEL_R - 12) * 2, 14, 3)} c={c} g={false} w={4} /></g>)}
    <g fill="none">
      <circle r={WHEEL_R - 11} stroke={c.line} strokeWidth={22} />
      <circle r={WHEEL_R - 11} stroke={c.base} strokeWidth={16.4} />
    </g>
    <Part d={el(0, 0, 21)} c={c} g={false} w={4.2} />
    <circle r={6} fill={c.line} />
  </g>
);

export const FlourCart: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, values = {}}) => {
  const n = Math.max(0, Math.min(6, values.sacks ?? 6));
  const x = values.x ?? 0;
  const roll = values.roll ?? x * ROLL_PER_UNIT;
  const bar = `M -286 -186 L ${CART_GRIP.x} ${CART_GRIP.y}`;
  return (
    <g transform={x ? `translate(${x} 0)` : undefined}>
      <ellipse cx={0} cy={0} rx={320} ry={20} fill="#3A2230" opacity={0.15} />
      {[-190, 190].map((w) => <Wheel key={w} x={w + 24} y={-WHEEL_R - 10} roll={roll + 24} c={P.cartFar} />)}
      {/* ذراع الدفع */}
      <g fill="none" strokeLinecap="round"><path d={bar} stroke={P.cart.line} strokeWidth={26} /><path d={bar} stroke={P.cart.base} strokeWidth={20.4} /></g>
      <Part d={rr(CART_GRIP.x - 20, CART_GRIP.y - 17, 62, 34, 16)} c={P.leg} w={4.6} />
      <Part d={rr(-304, BED - 128, 28, 150, 6)} c={P.cartFar} w={4.6} />
      <Part d={rr(276, BED - 128, 28, 150, 6)} c={P.cartFar} w={4.6} />
      {SLOTS.slice(0, Math.ceil(n)).map(([sx, row], i) => {
        const k = Math.min(1, n - i);
        return (
          <g key={i} transform={`translate(${sx} ${BED - row * ROW - (1 - k) * 110}) scale(${SACK})`} opacity={Math.min(1, k * 4)}><FlourSack frame={frame} /></g>
        );
      })}
      <Part d={rr(-312, BED - 26, 624, 58, 8)} c={P.cart} w={4.6}>
        <Fold d={`M -312 ${BED + 4} H 312`} c={P.cart.line} w={3.2} />
      </Part>
      {[-290, 0, 290].flatMap((bx) => [BED - 12, BED + 18].map((y) => <circle key={`${bx}/${y}`} cx={bx} cy={y} r={4.4} fill={P.cart.line} />))}
      {[-190, 190].map((w) => <Wheel key={w} x={w} y={-WHEEL_R} roll={roll} c={P.cart} />)}
    </g>
  );
};
export const flourCart: PropDef = {id: 'flour_cart', Component: FlourCart};
