/**
 * أطراف مشتركة بين هدّار وسُنبلة. كل طرف: الخطوط أولاً ثم التعبئة فوقها، فيلتحم المفصل الأوسط بلا فجوة.
 * خط الكتف يُحسب: لا يظهر منه ما يقع داخل الجذع قرب المفصل، فيلتحم الكم بالثوب عند كل زاوية.
 */
import type {FC, ReactNode} from 'react';
import {Clip, Joint} from '../_rig/core';
import {Ink} from '../_rig/paint';
import {RichHand} from '../_rig/rich-hand';
import type {RichTone} from '../palette';
import type {HandShape, Pt} from '../types';

export type P2 = [number, number];
const f = (n: number): string => n.toFixed(1);
const poly = (p: P2[]): string => p.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ');
/** التعبئة تغطي نصف الخط الداخلي، فالمرسوم ضعف السماكة. */
const IW = 9.2;
const RAD = Math.PI / 180;

/** مقطع مستدق: من أسفل اليسار، فوق قوس المفصل، إلى أسفل اليمين. bl/br انتفاخ الحافتين. */
type Seg = {len: number; r0: number; r1: number; bl?: number; br?: number};
const edge = ({len, r0, r1, bl = 0, br = 0}: Seg): P2[] => {
  const n = Math.ceil(len / 5);
  const x = (t: number, b: number): number => r0 + (r1 - r0) * t + b * Math.sin(Math.PI * t);
  const L: P2[] = [];
  const R: P2[] = [];
  for (let i = 0; i <= n; i++) {
    L.unshift([-x(i / n, bl), (len * i) / n]);
    R.push([x(i / n, br), (len * i) / n]);
  }
  const cap: P2[] = [];
  for (let i = 1; i < 20; i++) cap.push([-r0 * Math.cos((Math.PI * i) / 20), -r0 * Math.sin((Math.PI * i) / 20)]);
  return [...L, ...cap, ...R];
};
/** foot: المفصل التالي دائري، أو نهاية مستقيمة قليلة التقوس. */
const closed = (s: Seg, round: boolean): string =>
  `${poly(edge(s))} ${round ? `A ${s.r1} ${s.r1} 0 0 1 ${-s.r1} ${s.len}` : `Q 0 ${s.len + s.r1 * 0.3} ${-s.r1} ${s.len}`} Z`;

const inside = (poly2: P2[], [x, y]: P2): boolean => {
  let c = false;
  for (let i = 0, j = poly2.length - 1; i < poly2.length; j = i++) {
    const [xi, yi] = poly2[i];
    const [xj, yj] = poly2[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

/** ظل خفيف على الحافة البعيدة عن الضوء، يتبع زاوية الطرف على الشاشة. */
const band = (g: number, s: Seg, w: number): string => {
  const k = Math.max(-1, Math.min(1, (Math.cos(g * RAD) * 0.5 + Math.sin(g * RAD) * 0.86) * 2));
  const m = k >= 0 ? 1 : -1;
  const v = w * Math.abs(k);
  const b = (m > 0 ? s.br : s.bl) ?? 0;
  return `M ${f(m * (s.r0 - v))} ${-s.r0 * 1.2} L ${f(m * (s.r0 - v))} 0 Q ${f(m * ((s.r0 + s.r1) / 2 + b * 1.6 - v))} ${s.len / 2} ${f(m * (s.r1 - v))} ${s.len} L ${f(m * (s.r1 - v))} ${s.len + s.r1 * 1.3} L ${m * 200} ${s.len + s.r1 * 1.3} L ${m * 200} ${-s.r0 * 1.2} Z`;
};

const Fill: FC<{d: string; c: RichTone; g: number; s: Seg; w: number; children?: ReactNode}> = ({d, c, g, s, w, children}) => (
  <Clip d={d}>
    <path d={d} fill={c.base} />
    <path d={band(g, s, w)} fill={c.shade} opacity={0.8} />
    {children}
  </Clip>
);

export type ArmSpec = {upper: Seg; lower: Seg; c: RichTone; c2: RichTone; skin: RichTone; hand: number};

export const Arm: FC<{
  s: ArmSpec; at: Pt; a: [number, number, number]; /** ميل الجذع، للظل فقط */ lean: number;
  /** حد الجذع إن كانت الذراع فوقه؛ يخفي خط الكتف داخله. */ body?: P2[];
  /** قطعة بلون آخر فوق الجذع (مئزر): الخط يظهر فوقها دائماً. */ patch?: P2[];
  shape?: HandShape; thumb: 1 | -1; held?: ReactNode;
  /** تفاصيل فوق الساعد وفي إطار المرفق. */ onLower?: ReactNode; /** مقصوصة على الساعد */ inLower?: ReactNode; flip?: boolean;
}> = ({s, at, a, lean, body, patch, shape, thumb, held, onLower, inLower, flip}) => {
  const side = (q: Seg): Seg => (flip ? {...q, bl: q.br, br: q.bl} : q);
  const up = side(s.upper);
  const lo = side(s.lower);
  const c = Math.cos(a[0] * RAD);
  const n = Math.sin(a[0] * RAD);
  // الذراع المتدلية يظهر خطها بعد الكتف بقليل، والمرفوعة بعد خروجها من الجذع.
  const lift = Math.max(0, Math.min(1, (Math.abs(a[0]) - 34) / 40));
  const thr = up.r0 * 0.62 + lift * up.len * 0.5;
  const pts = edge(up);
  let d = '';
  let on = false;
  for (const [x, y] of pts) {
    const q: P2 = [at[0] + x * c - y * n, at[1] + x * n + y * c];
    const show = !body || y > thr || !inside(body, q) || (patch !== undefined && inside(patch, q));
    if (show) d += `${on ? 'L' : 'M'} ${f(x)} ${f(y)} `;
    on = show;
  }
  return (
    <Joint x={at[0]} y={at[1]} a={a[0]}>
      <Joint x={0} y={up.len} a={a[1]}>
        <Joint x={0} y={lo.len} a={a[2]}>
          {held}
          <g transform={`scale(${s.hand})`}>
            <RichHand c={s.skin} shape={shape} thumb={thumb} pass="line" />
            <RichHand c={s.skin} shape={shape} thumb={thumb} pass="fill" />
          </g>
        </Joint>
        <Ink d={closed(lo, false)} c={s.c2.line} w={IW} />
      </Joint>
      <Ink d={d} c={s.c.line} w={IW} />
      <Fill d={closed(up, true)} c={s.c} g={lean + a[0]} s={up} w={13} />
      <Joint x={0} y={up.len} a={a[1]}>
        <Fill d={closed(lo, false)} c={s.c2} g={lean + a[0] + a[1]} s={lo} w={11}>{inLower}</Fill>
        {onLower}
      </Joint>
    </Joint>
  );
};

export type LegSpec = {upper: Seg; lower: Seg; c: RichTone};
/** shoe في إطار الكاحل، وhem فوق الساق في إطار الركبة. */
export const Leg: FC<{s: LegSpec; at: Pt; a: [number, number, number]; flip?: boolean; shoe: ReactNode; hem?: ReactNode}> = ({s, at, a, flip, shoe, hem}) => {
  const side = (q: Seg): Seg => (flip ? {...q, bl: q.br, br: q.bl} : q);
  const up = side(s.upper);
  const lo = side(s.lower);
  return (
    <Joint x={at[0]} y={at[1]} a={a[0]}>
      <Joint x={0} y={up.len} a={a[1]}>
        <Joint x={0} y={lo.len} a={a[2]}>{shoe}</Joint>
        <Ink d={closed(lo, false)} c={s.c.line} w={IW} />
      </Joint>
      <Ink d={closed(up, true)} c={s.c.line} w={IW} />
      <Fill d={closed(up, true)} c={s.c} g={a[0]} s={up} w={16} />
      <Joint x={0} y={up.len} a={a[1]}>
        <Fill d={closed(lo, false)} c={s.c} g={a[0] + a[1]} s={lo} w={13} />
        {hem}
      </Joint>
    </Joint>
  );
};

/** ما بين الفخذين: قوس يتبع زاويتيهما. */
export const Seat: FC<{hipL: Pt; hipR: Pt; aL: number; aR: number; c: RichTone; r: number; drop: number}> = ({hipL, hipR, aL, aR, c, r, drop}) => {
  const p = (h: Pt, a: number): P2 => [h[0] - Math.sin(a * RAD) * drop, h[1] + Math.cos(a * RAD) * drop];
  const l = p(hipL, aL);
  const q = p(hipR, aR);
  const arch = `C ${f((q[0] * 2 + hipR[0]) / 3 + 14)} ${f(hipR[1] + r)} ${f((l[0] * 2 + hipL[0]) / 3 - 14)} ${f(hipL[1] + r)} ${f(l[0])} ${f(l[1])}`;
  return (
    <g>
      <path d={`M ${hipR[0]} ${hipR[1]} L ${f(q[0])} ${f(q[1])} ${arch} L ${hipL[0]} ${hipL[1]} Z`} fill={c.shade} />
      <Ink d={`M ${f(q[0])} ${f(q[1])} ${arch}`} c={c.line} />
    </g>
  );
};
