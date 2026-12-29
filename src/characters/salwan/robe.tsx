/**
 * عباءة سلوان والحذاء والحجاب على الصدر.
 * حافة العباءة تبقى أفقية قرب الأرض مهما مال الجذع، ولا يُرسم من الساق إلا الحذاء تحت الحافة.
 */
import type {FC} from 'react';
import {ang, Clip, Joint, reach, Turn} from '../_rig/core';
import {Fold, Part} from '../_rig/paint';
import {Vest} from '../_rig/vest';
import {palette} from '../palette';
import type {Pose, View} from '../types';
import {bones, diamond, f, flatten, motif, PIVOTS, poly, triangle} from './geom';
import type {P2} from './geom';

const P = palette.salwan;
const LEG = [bones.upperLeg, bones.lowerLeg] as const;
const HIP_Y = -430;

type Hem = {l: number; r: number; w: number; x: number; seam: number; px: number};
const HEM: Record<View, Hem> = {
  front: {l: -252, r: 252, w: 154, x: 0, seam: 0.5, px: 0},
  three_quarter: {l: -238, r: 226, w: 132, x: 4, seam: 0.68, px: 52},
  side: {l: -216, r: 194, w: 96, x: 0, seam: 0.93, px: 84},
};
/** عدد طيات الحافة، والموضع الأفقي لكل طية على الخصر. */
const N = 6;

const foot = (side: 'L' | 'R', view: View, pose: Pose) => {
  const at = side === 'L' ? PIVOTS[view].hipL : PIVOTS[view].hipR;
  const a1 = ang(pose, `upperLeg${side}`);
  const a2 = ang(pose, `lowerLeg${side}`);
  const ankle = reach(at, LEG, a1, a2);
  const knee = reach(at, [bones.upperLeg, 0], a1, 0);
  // القدم المرفوعة عالياً يغطيها القماش، فلا تجر الحافة معها.
  const low = Math.max(0, Math.min(1, (ankle[1] + 330) / 200));
  return {at, a1, a2, ankle, knee, dx: (ankle[0] - at[0]) * low, kx: knee[0] - at[0]};
};

const hemOf = (view: View, pose: Pose) => {
  const h = HEM[view];
  const L = foot('L', view, pose);
  const R = foot('R', view, pose);
  const l = h.l + Math.min(0, L.dx * 0.75, R.dx * 0.75, L.kx * 0.5, R.kx * 0.5);
  const r = h.r + Math.max(0, L.dx * 0.75, R.dx * 0.75, L.kx * 0.5, R.kx * 0.5);
  const push = (d: number): number => 100 + 20 * Math.min(1, Math.abs(d) / 100);
  const ml = Math.min(l + 60, L.knee[0] - push(L.kx), R.knee[0] - push(R.kx), (Math.min(L.at[0] + L.dx, R.at[0] + R.dx) - 90) * 1.05);
  const mr = Math.max(r - 60, L.knee[0] + push(L.kx), R.knee[0] + push(R.kx), (Math.max(L.at[0] + L.dx, R.at[0] + R.dx) + 90) * 1.05);
  return {...h, l, r, ml, mr};
};

/** نقطة الحافة عند النسبة t: قوس هادئ فوقه طيات. */
const hemPt = (l: number, r: number, t: number): P2 => [l + (r - l) * t, -48 + 30 * Math.sqrt(4 * t * (1 - t)) + 5.5 * Math.cos(2 * Math.PI * N * t)];

/** يلغي ميل الجذع تدريجاً من الصدر إلى الركبة، فتبقى الحافة على الأرض. */
const grounded = (torso: number) => ([x, y]: P2): P2 => {
  const u = Math.max(0, Math.min(1, (y + 690) / 420));
  const q = (-torso * u * u * (3 - 2 * u) * Math.PI) / 180;
  const dy = y - HIP_Y;
  return [x * Math.cos(q) - dy * Math.sin(q), HIP_Y + x * Math.sin(q) + dy * Math.cos(q)];
};

const SHOE: Record<'front' | 'other', string> = {
  front: 'M -27 -40 C -29 0 -44 12 -45 31 C -46 44 -38 48 -4 48 C 30 48 38 44 36 31 C 34 14 28 2 27 -40 Z',
  other: 'M -29 -40 C -30 4 -35 18 -35 33 C -35 44 -30 48 -18 48 L 56 48 C 72 48 76 42 71 31 C 62 16 42 10 28 -6 L 27 -40 Z',
};

export const Feet: FC<{view: View; pose: Pose}> = ({view, pose}) => {
  const h = hemOf(view, pose);
  const front = view === 'front';
  return (
    <Clip d={`M ${f(h.l + 30)} -66 L ${f(h.r - 30)} -66 L ${f(h.r + 60)} 60 L ${f(h.l - 60)} 60 Z`}>
      {(['L', 'R'] as const).map((s) => {
        const {at, a1, a2} = foot(s, view, pose);
        return (
          <Joint key={s} x={at[0]} y={at[1]} a={a1}>
            <Joint x={0} y={LEG[0]} a={a2}>
              <Joint x={0} y={LEG[1]} a={ang(pose, `foot${s}`)}>
                <g transform={front && s === 'L' ? 'scale(-1 1)' : undefined}>
                  <Part d={front ? SHOE.front : SHOE.other} c={P.shoe} g="right">
                    <path d={front ? 'M -60 38 L 60 38 L 60 60 L -60 60 Z' : 'M -60 38 L 90 38 L 90 60 L -60 60 Z'} fill={P.shoe.line} opacity={0.55} />
                    <Fold d={front ? 'M -32 25 C -20 20 -4 20 8 24' : 'M 34 22 C 44 24 54 27 60 32'} c={P.shoe.light} w={4} />
                  </Part>
                </g>
              </Joint>
            </Joint>
          </Joint>
        );
      })}
    </Clip>
  );
};

/** الطيات: نسبة موضعها على الحافة، ثم أعلى نقطة لها (نسبة من نصف العرض، وارتفاع)، وعرض أسفلها. */
const PLEATS: Record<View, [number, number, number, number][]> = {
  front: [[1.5 / 6, -0.62, -690, 0.03], [0.5 / 6, -0.86, -500, 0.022], [2.5 / 6, -0.26, -420, 0.022], [3.5 / 6, 0.24, -450, 0.022], [4.5 / 6, 0.66, -690, 0.032], [5.5 / 6, 0.9, -520, 0.026]],
  three_quarter: [[1.5 / 6, -0.5, -690, 0.032], [0.5 / 6, -0.84, -500, 0.022], [2.5 / 6, -0.08, -440, 0.026], [3.5 / 6, 0.24, -640, 0.024], [4.5 / 6, 0.66, -420, 0.022], [5.5 / 6, 0.92, -560, 0.024]],
  side: [[1.5 / 6, -0.6, -470, 0.03], [0.5 / 6, -0.9, -640, 0.024], [2.5 / 6, -0.2, -400, 0.03], [3.5 / 6, 0.2, -500, 0.028], [4.5 / 6, 0.56, -640, 0.028]],
};

export const Abaya: FC<{view: View; pose: Pose; torso: number}> = ({view, pose, torso}) => {
  const {l, r, ml, mr, w, x: c, seam, px} = hemOf(view, pose);
  const G = grounded(torso);
  const p = (x: number, y: number): string => G([x, y]).map(f).join(' ');
  const line = (pts: P2[]): string => poly(pts.map(G));
  const hem: P2[] = Array.from({length: 73}, (_, i) => G(hemPt(l, r, i / 72)));
  const [x0, y0] = hemPt(l, r, 0);
  const [x1, y1] = hemPt(l, r, 1);
  const d =
    `M ${p(x1, y1)} C ${p(mr, -262)} ${p(c + w + 14, -560)} ${p(c + w + 2, -730)} C ${p(c + w, -790)} ${p(c + w * 0.84, -826)} ${p(c + 52, -846)} ` +
    `L ${p(c - 52, -846)} C ${p(c - w * 0.84, -826)} ${p(c - w, -790)} ${p(c - w - 2, -730)} C ${p(c - w - 14, -560)} ${p(ml, -262)} ${p(x0, y0)} ` +
    `${poly(hem).replace('M', 'L')} Z`;
  // منحنى من نقطة على الصدر إلى نقطة على الحافة، بمرونة القماش.
  const fall = (k: number, y: number, t: number): string => {
    const [hx, hy] = hemPt(l, r, t);
    const tx = c + k * w;
    return `C ${p(tx + (tx - c) * 0.06, y + (hy - y) * 0.36)} ${p(tx + (hx - tx) * 0.5, y + (hy - y) * 0.68)} ${p(hx, hy + 6)}`;
  };
  const back = (k: number, y: number, t: number): string => {
    const [hx, hy] = hemPt(l, r, t);
    const tx = c + k * w;
    return `C ${p(tx + (hx - tx) * 0.5, y + (hy - y) * 0.68)} ${p(tx + (tx - c) * 0.06, y + (hy - y) * 0.36)} ${p(tx, y)}`;
  };
  const start = (k: number, y: number): string => `M ${p(c + k * w, y)}`;
  const ks = (px - c) / w;
  const seamD = `${start(ks, -720)} ${fall(ks, -720, seam)}`;
  const seamPts = flatten(seamD, 60);
  const count = view === 'side' ? 14 : 18;
  /** مثلثات قائمة فوق شريط الحافة، موزعة بالتساوي ولا تتزاحم في الطيات. */
  const teeth = (up: number, half: number, tall: number): string =>
    Array.from({length: count}, (_, i) => {
      const at = (o: number): P2 => hemPt(l, r, Math.max(0, Math.min(1, (i + 0.5) / count + o / (r - l))));
      const [a, m, b] = [at(-half), at(0), at(half)];
      return `${line([[a[0], a[1] - up], [m[0], m[1] - up - tall], [b[0], b[1] - up]])} Z`;
    }).join(' ');
  const right = `M ${p(c + w + 40, -760)} L ${p(c + w * 0.86, -740)} C ${p(c + w * 0.84, -540)} ${p(mr - 74, -262)} ${p(x1 - 62, y1 + 30)} L ${p(x1 + 200, y1 + 60)} L ${p(mr + 200, -262)} Z`;
  return (
    <g>
      <Part d={d} c={P.abaya} g={false} shade={right}>
        {PLEATS[view].map(([t, k, y, b]) => (
          <g key={t}>
            <path d={`${start(k, y)} ${fall(k, y, t - b)} L ${p(...hemPt(l, r, t + b * 1.5))} ${back(k, y, t + b * 1.5)} Z`} fill={P.abaya.shade} opacity={0.62} />
            <Fold d={`${start(k, y)} ${fall(k, y, t - b)}`} c={P.abaya.line} w={2.8} o={0.75} />
            <Fold d={`${start(k - 0.07, y + 90)} ${fall(k - 0.07, y + 90, t - b * 1.9)}`} c={P.abaya.light} w={3.2} o={0.6} />
          </g>
        ))}
        <path d={seamD} fill="none" stroke={P.abaya.shade} strokeWidth={24} transform="translate(5 0)" />
        <path d={seamD} fill="none" stroke={P.embroidery.line} strokeWidth={17} />
        <path d={seamD} fill="none" stroke={P.embroidery.base} strokeWidth={12.6} />
        <path d={motif(seamPts, 44, 0, diamond(5, 3.4))} fill={P.abaya.shade} />
        <g fill="none" strokeLinejoin="round">
          <path d={line(Array.from({length: 73}, (_, i) => { const q = hemPt(l, r, i / 72); return [q[0], q[1] - 12] as P2; }))} stroke={P.embroidery.line} strokeWidth={18} />
          <path d={line(Array.from({length: 73}, (_, i) => { const q = hemPt(l, r, i / 72); return [q[0], q[1] - 12] as P2; }))} stroke={P.embroidery.base} strokeWidth={13.4} />
        </g>
        <path d={motif(hem, view === 'side' ? 30 : 36, 12, diamond(4.6, 3.6))} fill={P.abaya.shade} />
        <path d={teeth(23, 11.5, 20)} fill={P.embroidery.base} stroke={P.embroidery.line} strokeWidth={2.2} strokeLinejoin="round" />
        <path d={teeth(49, 3.4, 9)} fill={P.embroidery.base} />
      </Part>
      {view === 'side' ? null : [0, 1, 2, 3].map((i) => {
        const at = seamPts[Math.min(60, 4 + i * 6)];
        return at ? (
          <g key={i} transform={`translate(${f(at[0])} ${f(at[1])})`}>
            <circle r={8.4} fill={P.copper.line} />
            <circle r={5.8} fill={P.copper.base} />
            <circle cx={-1.8} cy={-1.8} r={2.2} fill={P.glint} />
          </g>
        ) : null;
      })}
    </g>
  );
};

/* ---------- سترة النجاة ---------- */

/** أسفل السترة، وأعلاها تحت الحجاب. */
const VEST_Y = {top: -780, hem: -432};
/**
 * سترة نجاة فوق العباءة. جانباها من منحنى العباءة نفسه، وتمر بالتحويل نفسه،
 * فتبقى محكمة على الجسم حين يميل الجذع أو تتسع الخطوة.
 */
export const AbayaVest: FC<{view: View; pose: Pose; torso: number}> = ({view, pose, torso}) => {
  const {l, r, ml, mr, w, x: c, px} = hemOf(view, pose);
  const G = grounded(torso);
  // العباءة تحوّل نقاط التحكم لا نقاط المنحنى، فتُحسب الحافة بالطريقة نفسها كي تتطابقا.
  const edge = (s: 1 | -1): {raw: P2; at: P2}[] => {
    const [x0, y0] = hemPt(l, r, s > 0 ? 1 : 0);
    const curve = (m: (p: P2) => P2): P2[] => {
      const q = (x: number, y: number): string => m([x, y]).map(f).join(' ');
      return flatten(`M ${q(x0, y0)} C ${q(s > 0 ? mr : ml, -262)} ${q(c + s * (w + 14), -560)} ${q(c + s * (w + 2), -730)} C ${q(c + s * w, -790)} ${q(c + s * w * 0.84, -826)} ${q(c + s * 52, -846)}`, 40);
    };
    const moved = curve(G);
    return curve((p) => p).map((raw, i) => ({raw, at: [moved[i][0] + s * 6, moved[i][1]] as P2})).filter(({raw: [, y]}) => y <= VEST_Y.hem && y >= VEST_Y.top);
  };
  const R = edge(1);
  const L = edge(-1).reverse();
  const bow = (y: number, a: number, b: number, dip: number): P2[] =>
    Array.from({length: 17}, (_, i): P2 => { const t = i / 16; return [a + (b - a) * t, y + dip * 4 * t * (1 - t)]; });
  const hemL = L[L.length - 1].raw;
  const hemR = R[0].raw;
  const side = view === 'side';
  // فتحة V تظهر أسفل الحجاب مباشرة. في الجانبي تختفي تحته.
  const neck: P2[] = side ? [] : [[px + 58, -770], [px, -622], [px - 58, -770]];
  const line = (p: P2[]): string => poly(p.map(G));
  const hem = bow(hemL[1], hemL[0], hemR[0], 14).slice(1, -1);
  const d = `${poly([...L.map((e) => e.at), ...hem.map(G), ...R.map((e) => e.at), ...neck.map(G)])} Z`;
  const [near, far] = [Math.min(hemL[0], c - w) - 30, Math.max(hemR[0], c + w) + 30];
  const at = (y: number): [number, number, number, number] => {
    const [x, v] = G([side ? c + w - 14 + (y + 560) * 0.05 : px, y]);
    return [x, v, side ? -3 : 0, side ? 0.66 : 1];
  };
  const chest = -556;
  const waist = -480;
  return (
    <Vest
      u={19}
      a={{
        d,
        seam: side ? undefined : line([[px, -624], [px, -400]]),
        belts: [line(bow(chest - 12, near, far, 12)), line(bow(waist - 12, near, far, 12))],
        bands: side ? [line(bow(-648, near, far, 6))] : [line([[near, -664], [px, -630]]), line([[px, -630], [far, -664]])],
        buckles: [at(chest), at(waist)],
        shade: `${line([[c + w - 26, -800], [c + w - 20, -600], [c + w - 4, -400], [far + 60, -400], [far + 60, -800]])} Z`,
      }}
    />
  );
};

/* ---------- الحجاب على الكتفين ---------- */

const DRAPE: Record<View, {edge: string; top: string}> = {
  front: {edge: 'M -137 -768 C -112 -716 -56 -684 6 -679 C 64 -686 112 -716 138 -768', top: 'C 140 -806 120 -842 92 -874 L -92 -874 C -120 -842 -139 -806 -137 -768 Z'},
  three_quarter: {edge: 'M -126 -764 C -96 -712 -28 -682 46 -679 C 88 -690 116 -720 130 -768', top: 'C 130 -806 114 -842 92 -874 L -86 -874 C -112 -840 -128 -804 -126 -764 Z'},
  side: {edge: 'M -116 -758 C -84 -712 -10 -688 66 -684 C 90 -704 102 -740 101 -780', top: 'C 98 -814 88 -842 76 -870 L -82 -870 C -104 -838 -118 -798 -116 -758 Z'},
};
/** لفة علوية تعبر من تحت الذقن إلى الكتف. */
const SWATH: Record<View, string> = {
  front: 'M -108 -856 C -134 -834 -138 -806 -126 -786 C -70 -744 46 -742 126 -786 C 138 -812 130 -838 104 -862 Z',
  three_quarter: 'M -98 -856 C -124 -832 -126 -804 -114 -784 C -54 -742 58 -738 120 -786 C 130 -812 122 -838 102 -862 Z',
  side: 'M -90 -852 C -114 -830 -118 -800 -106 -778 C -54 -742 34 -734 92 -780 C 100 -806 96 -834 80 -858 Z',
};
/** ظلال الطيات وخطوطها على اللفة. */
const SWATH_FOLDS: Record<View, {shade: string[]; line: string[]}> = {
  front: {
    shade: ['M 124 -834 C 70 -778 -44 -772 -128 -806 C -60 -760 60 -756 128 -800 Z', 'M 108 -858 C 64 -812 -20 -796 -100 -816 C -40 -782 52 -786 116 -838 Z'],
    line: ['M 124 -834 C 70 -778 -44 -772 -124 -806', 'M 108 -856 C 64 -812 -20 -796 -92 -814'],
  },
  three_quarter: {
    shade: ['M 120 -834 C 72 -774 -34 -768 -118 -806 C -50 -756 66 -752 124 -800 Z', 'M 106 -858 C 66 -808 -10 -794 -90 -816 C -30 -780 56 -782 114 -838 Z'],
    line: ['M 120 -834 C 72 -774 -34 -768 -114 -806', 'M 106 -856 C 66 -808 -10 -794 -82 -814'],
  },
  side: {
    shade: ['M 96 -826 C 50 -772 -34 -764 -110 -800 C -48 -752 44 -748 97 -794 Z', 'M 84 -852 C 46 -806 -20 -792 -84 -812 C -30 -778 40 -782 90 -832 Z'],
    line: ['M 96 -826 C 50 -772 -34 -764 -106 -800', 'M 84 -850 C 46 -806 -20 -792 -78 -810'],
  },
};
const DRAPE_FOLDS: Record<View, string[]> = {
  front: ['M -70 -752 C -60 -730 -48 -716 -34 -706', 'M 8 -744 C 12 -728 12 -716 10 -702', 'M 78 -752 C 74 -736 66 -722 56 -712'],
  three_quarter: ['M -58 -750 C -46 -728 -32 -714 -16 -704', 'M 30 -742 C 36 -726 38 -714 38 -702', 'M 90 -752 C 90 -738 86 -726 80 -714'],
  side: ['M -58 -746 C -44 -728 -28 -716 -10 -708', 'M 20 -738 C 30 -726 38 -716 44 -706'],
};

export const Drape: FC<{view: View; sway: number}> = ({view, sway}) => {
  const {edge, top} = DRAPE[view];
  const pts = flatten(edge);
  return (
    <g>
      <Turn at={[0, -860]} a={sway * 0.4}>
        <Part d={`${edge} ${top}`} c={P.hijab} g={false} shade={`M 180 -900 L 180 -660 L 20 -660 C 70 -690 104 -724 114 -790 Z M -160 -800 C -90 -720 80 -716 160 -800 L 160 -770 C 70 -704 -70 -706 -160 -770 Z`}>
          {DRAPE_FOLDS[view].map((q) => <Fold key={q} d={q} c={P.hijab.line} w={2.6} o={0.65} />)}
          <path d={edge} fill="none" stroke={P.hijabTrim} strokeWidth={13} />
          <path d={motif(pts, 24, 11, triangle(6.4, 11))} fill={P.hijabTrim} />
          <path d={motif(pts, 24, 26, diamond(2.6, 2.6), 1)} fill={P.embroidery.shade} />
        </Part>
      </Turn>
      <Turn at={[0, -860]} a={sway * 0.12}>
        <Part d={SWATH[view]} c={P.hijab} g={false}>
          {SWATH_FOLDS[view].shade.map((q) => <path key={q} d={q} fill={P.hijab.shade} opacity={0.7} />)}
          {SWATH_FOLDS[view].line.map((q) => <Fold key={q} d={q} c={P.hijab.line} w={2.8} o={0.8} />)}
        </Part>
      </Turn>
    </g>
  );
};
