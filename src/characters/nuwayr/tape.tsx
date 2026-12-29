/** شريط القياس: شرائط مدرّجة على منحنيات، ولفتان حول الرقبة وطرف أمامي وطرف طائر. */
import type {FC, ReactNode} from 'react';
import {Joint, Turn} from '../_rig/core';
import {Fold, Part} from '../_rig/paint';
import {palette} from '../palette';
import type {Pt, View} from '../types';

const P = palette.nuwayr;
const f = (n: number): string => n.toFixed(1);

/** نقطة بداية ثم قطع بيزيه مكعبة: [تحكم 1، تحكم 2، نهاية]. */
type Curve = {from: Pt; to: (readonly [Pt, Pt, Pt])[]};
type Sample = {x: number; y: number; nx: number; ny: number; s: number};

const sample = ({from, to}: Curve): Sample[] => {
  const pts: [number, number][] = [[from[0], from[1]]];
  let a = from;
  for (const [b, c, d] of to) {
    for (let i = 1; i <= 24; i++) {
      const t = i / 24;
      const u = 1 - t;
      const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      pts.push([k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]]);
    }
    a = d;
  }
  let s = 0;
  return pts.map(([x, y], i) => {
    const p = pts[Math.max(0, i - 1)];
    const q = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    if (i) s += Math.hypot(x - p[0], y - p[1]);
    return {x, y, nx: -(q[1] - p[1]) / l, ny: (q[0] - p[0]) / l, s};
  });
};

/** شريط بعرض w. edge: الحافة التي تنطلق منها العلامات (1 = يسار اتجاه السير على الشاشة إلى أسفل). */
const Band: FC<{c: Curve; w: number; edge?: 1 | -1; children?: ReactNode}> = ({c, w, edge = 1, children}) => {
  const q = sample(c);
  const side = (k: number): string[] => q.map((p) => `${f(p.x + p.nx * w * k)} ${f(p.y + p.ny * w * k)}`);
  const strip = (a: number, b: number): string => `M ${side(a).join(' L ')} L ${side(b).reverse().join(' L ')} Z`;
  const minor: string[] = [];
  const major: string[] = [];
  const total = q[q.length - 1].s;
  let j = 0;
  for (let n = 1; n * 7 < total - 3; n++) {
    while (j < q.length - 2 && q[j + 1].s < n * 7) j++;
    const t = (n * 7 - q[j].s) / (q[j + 1].s - q[j].s || 1);
    const m = (k: 'x' | 'y' | 'nx' | 'ny'): number => q[j][k] + (q[j + 1][k] - q[j][k]) * t;
    const long = n % 5 === 0;
    const e = edge * w * 0.5;
    const i = edge * w * (long ? -0.12 : 0.16);
    (long ? major : minor).push(`M ${f(m('x') + m('nx') * e)} ${f(m('y') + m('ny') * e)} L ${f(m('x') + m('nx') * i)} ${f(m('y') + m('ny') * i)}`);
  }
  return (
    <Part d={strip(0.5, -0.5)} c={P.tape} g={false} w={4.4}>
      <path d={strip(-0.26 * edge, -0.55 * edge)} fill={P.tape.shade} opacity={0.55} />
      <path d={strip(0.34 * edge, 0.42 * edge)} fill={P.tape.light} opacity={0.6} />
      <Fold d={minor.join(' ')} c={P.tapeInk} w={1.9} />
      <Fold d={major.join(' ')} c={P.tapeMark} w={2.8} />
      {children}
    </Part>
  );
};

/** مشبك معدني في طرف الشريط، ممتد نحو +y. */
const Clasp: FC<{w: number}> = ({w}) => (
  <Part d={`M ${-w / 2 - 2} -6 L ${w / 2 + 2} -6 L ${w / 2 + 2} 7 C ${w / 2 + 2} 10 ${w / 2} 11 ${w / 2 - 2} 11 L ${-w / 2 + 2} 11 C ${-w / 2} 11 ${-w / 2 - 2} 10 ${-w / 2 - 2} 7 Z`} c={P.metal} g="right" w={4}>
    <circle cx={0} cy={3} r={2.4} fill={P.metal.line} />
  </Part>
);

const FLY: Curve = {from: [-14, -622], to: [[[-60, -652], [-112, -650], [-133, -615]], [[-146, -590], [-168, -578], [-192, -594]]]};

/** الطرف الحر: يطير خلف الكتف خارج حد الجسم، فيُقرأ في الظل. */
export const TapeFly: FC<{sway: number}> = ({sway}) => (
  <Turn at={[-14, -622]} a={sway}>
    <Band c={FLY} w={25} edge={-1} />
    <Joint x={-192} y={-594} a={123}><Clasp w={25} /></Joint>
  </Turn>
);

type Wrap = {back: string; low: Curve; high: Curve; hang?: Curve; clasp?: [number, number, number]};
const WRAP: Record<View, Wrap> = {
  front: {
    back: 'M -46 -640 C -30 -654 30 -654 46 -640 L 40 -606 L -40 -606 Z',
    low: {from: [-36, -676], to: [[[-60, -640], [-24, -593], [2, -593]], [[28, -593], [60, -640], [36, -676]]]},
    high: {from: [-32, -680], to: [[[-52, -646], [-22, -611], [2, -613]], [[28, -614], [52, -646], [33, -680]]]},
    hang: {from: [-14, -606], to: [[[-22, -574], [-10, -548], [-15, -508]]]},
    clasp: [-15, -506, 6],
  },
  three_quarter: {
    back: 'M -38 -664 C -20 -672 34 -666 46 -650 L 44 -606 L -34 -606 Z',
    low: {from: [-24, -684], to: [[[-64, -650], [-18, -593], [12, -594]], [[38, -595], [64, -640], [38, -678]]]},
    high: {from: [-20, -690], to: [[[-50, -660], [-16, -611], [12, -613]], [[36, -615], [56, -648], [35, -682]]]},
    hang: {from: [6, -606], to: [[[-2, -574], [12, -548], [7, -508]]]},
    clasp: [7, -506, 6],
  },
  side: {
    back: 'M -32 -668 C -16 -674 24 -664 34 -646 L 32 -606 L -30 -606 Z',
    low: {from: [-18, -680], to: [[[-58, -650], [-10, -596], [10, -594]], [[30, -593], [50, -630], [30, -670]]]},
    high: {from: [-14, -686], to: [[[-46, -656], [-10, -614], [10, -613]], [[28, -612], [42, -642], [26, -676]]]},
  },
};

/** خلف الرقبة: بطن اللفة. */
export const TapeBack: FC<{view: View}> = ({view}) => (
  <path d={WRAP[view].back} fill={P.tape.shade} stroke={P.tape.line} strokeWidth={4} strokeLinejoin="round" />
);

/** short: بالسترة يبقى الشريط حول الرقبة وحدها، فلا يغطي طرفه المشبك. */
export const TapeScarf: FC<{view: View; sway: number; short?: boolean}> = ({view, sway, short = false}) => {
  const {low, high, hang, clasp} = WRAP[view];
  return (
    <g>
      {hang && clasp && !short ? (
        <Turn at={hang.from} a={sway * 0.5}>
          <Band c={hang} w={22} />
          <Joint x={clasp[0]} y={clasp[1]} a={clasp[2]}><Clasp w={22} /></Joint>
        </Turn>
      ) : null}
      <Band c={low} w={23} />
      <Band c={high} w={22} />
    </g>
  );
};
