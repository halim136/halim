/**
 * وجه فتات: الفم والعرق من _rig/face (بقائمة عيون فارغة)، والعينان والحاجبان هنا
 * لأن طبعه يحتاج جفناً حجرياً ثقيلاً مغروراً وقزحية مضيئة.
 */
import type {FC} from 'react';
import {Clip, hashId} from '../_rig/core';
import {Face} from '../_rig/face';
import type {EyeSpec, FaceLayout} from '../_rig/face';
import {palette} from '../palette';
import type {Emotion, PuppetProps, View} from '../types';

const P = palette.futat;
const {eyeWhite, shine} = palette.common;

type Eyes = {eyes: EyeSpec[]; browUp: number; browLen: number; profile?: boolean; mouth: FaceLayout['mouth']; sweat: [number, number]};

/** العين الأولى هي الكبيرة. */
export const FACE: Record<View, Eyes> = {
  front: {
    eyes: [{x: -68, y: -308, rx: 53, ry: 58, s: -1}, {x: 70, y: -302, rx: 44, ry: 49, s: 1}],
    browUp: 63, browLen: 86,
    mouth: {x: 4, y: -226, hw: 70, sx: 1, open: 0.8},
    sweat: [142, -362],
  },
  three_quarter: {
    eyes: [{x: -8, y: -308, rx: 53, ry: 58, s: -1}, {x: 112, y: -302, rx: 33, ry: 48, s: 1}],
    browUp: 63, browLen: 86,
    mouth: {x: 60, y: -226, hw: 70, open: 0.8, sx: 0.88, rot: -2},
    sweat: [-82, -362],
  },
  side: {
    eyes: [{x: 84, y: -306, rx: 38, ry: 55, s: -1}],
    browUp: 60, browLen: 78, profile: true,
    mouth: {x: 152, y: -216, hw: 72, open: 0.84, sx: 1, rot: 2, profile: true},
    sweat: [16, -362],
  },
};

type Mood = {
  /** إغلاق الجفن العلوي للعين الكبيرة والصغيرة (0..1). */ top: [number, number];
  /** موجب = الطرف الداخلي أخفض. */ tilt: number;
  bot: number; scale: number; iris: number; pupil: number; px: number; py: number;
  /** رفع الحاجب الداخلي والخارجي بوحدة ry، لكل عين. */ brow: [[number, number], [number, number]]; arch: number; arc?: boolean;
};

const MOOD: Record<Emotion, Mood> = {
  // الغرور: جفن الكبيرة نصف مسدل، وحاجب الصغيرة مرفوع.
  neutral: {top: [0.29, 0.2], tilt: 0.04, bot: 0.02, scale: 1, iris: 1, pupil: 1, px: 0, py: 0.04, brow: [[-0.1, 0.02], [0.26, 0.2]], arch: 0.24},
  happy: {top: [0.1, 0.08], tilt: 0, bot: 0.24, scale: 1.03, iris: 1.06, pupil: 1.06, px: 0, py: -0.06, brow: [[0.24, 0.12], [0.36, 0.2]], arch: 0.4},
  sad: {top: [0.3, 0.3], tilt: -0.4, bot: 0, scale: 1, iris: 1.04, pupil: 1.16, px: 0, py: 0.4, brow: [[0.42, -0.24], [0.42, -0.24]], arch: 0.04},
  angry: {top: [0.3, 0.3], tilt: 0.5, bot: 0.13, scale: 1.02, iris: 0.92, pupil: 0.78, px: 0, py: 0.06, brow: [[-0.62, 0.32], [-0.62, 0.32]], arch: 0.06},
  surprised: {top: [-0.1, -0.1], tilt: 0, bot: 0, scale: 1.13, iris: 0.82, pupil: 0.74, px: 0, py: 0, brow: [[0.34, 0.2], [0.46, 0.3]], arch: 0.36},
  scared: {top: [-0.06, -0.06], tilt: -0.1, bot: 0.06, scale: 1.12, iris: 0.6, pupil: 0.62, px: 0, py: 0.05, brow: [[0.44, -0.1], [0.44, -0.1]], arch: -0.06},
  thinking: {top: [0.2, 0.06], tilt: 0, bot: 0.05, scale: 1, iris: 0.95, pupil: 0.95, px: 0.66, py: -0.6, brow: [[-0.16, -0.02], [0.46, 0.34]], arch: 0.3},
  laughing: {top: [0, 0], tilt: 0, bot: 0, scale: 1, iris: 1, pupil: 1, px: 0, py: 0, brow: [[0.24, 0.1], [0.34, 0.16]], arch: 0.44, arc: true},
};

const f = (n: number): string => n.toFixed(1);
const poly = (p: [number, number][]): string => p.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ');
const clamp = (v: number): number => Math.max(-1, Math.min(1, v));
const oval = (rx: number, ry: number): string => `M ${f(-rx)} 0 A ${f(rx)} ${f(ry)} 0 0 1 ${f(rx)} 0 A ${f(rx)} ${f(ry)} 0 0 1 ${f(-rx)} 0 Z`;
const cap = {fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
const GLOW = hashId('futat-iris-glow');

const Eye: FC<{e: EyeSpec; i: number; m: Mood; blink: number; look: {x: number; y: number}}> = ({e, i, m, blink, look}) => {
  const rx = e.rx * (1 + (m.scale - 1) * 0.6);
  const ry = e.ry * m.scale;
  if (m.arc) {
    return (
      <g transform={`translate(${e.x} ${e.y})`}>
        <path d={`M ${f(-rx)} ${f(ry * 0.36)} C ${f(-rx * 0.62)} ${f(-ry * 0.6)} ${f(rx * 0.62)} ${f(-ry * 0.6)} ${f(rx)} ${f(ry * 0.36)}`} stroke={P.lid.line} strokeWidth={15} {...cap} />
        <path d={`M ${f(-rx * 0.6)} ${f(ry * 0.66)} Q 0 ${f(ry * 0.42)} ${f(rx * 0.6)} ${f(ry * 0.66)}`} stroke={P.body.shade} strokeWidth={8} {...cap} />
      </g>
    );
  }
  const b = Math.min(1, Math.max(0, blink));
  const meet = 0.68;
  // الجفن يتبع النظرة: ينفتح إلى أعلى ويهبط إلى أسفل.
  const top0 = m.top[i] + clamp(look.y) * (look.y < 0 ? 0.16 : 0.05);
  const top = top0 + (meet - top0) * b;
  const bot = m.bot + (1 - meet - m.bot) * b;
  const upper: [number, number][] = [];
  const lower: [number, number][] = [];
  const n = 28;
  for (let k = 0; k <= n; k++) {
    const u = -Math.cos((Math.PI * k) / n);
    const h = Math.sqrt(Math.max(0, 1 - u * u));
    const yT = -1 + 2 * top + 0.34 * (1 - 1.8 * b) * u * u + m.tilt * (1 - b) * -e.s * u;
    const yB = 1 - 2 * bot + (m.bot > 0.12 ? 0.3 * (1 - b) - 0.35 * b : -0.4) * u * u;
    let t = Math.max(-h, yT);
    let l = Math.min(h, yB);
    if (t > l) {
      t = b > 0.9 ? Math.min(h, yT) : (t + l) / 2;
      l = t;
    }
    upper.push([u * rx, t * ry]);
    lower.push([u * rx, l * ry]);
  }
  const vis = `${poly(upper)} ${poly([...lower].reverse()).replace('M', 'L')} Z`;
  // الجفن أعرض من العين قليلاً: طبقة حجر فوقها.
  const lid = `M ${f(-rx)} 0 A ${f(rx)} ${f(ry)} 0 0 1 ${f(rx)} 0 ${poly([...upper].reverse()).replace('M', 'L')} Z`;
  const ir = Math.min(rx * 0.72, ry * 0.62) * m.iris;
  const lx = clamp(look.x + m.px);
  const ly = clamp(look.y + m.py);
  const ix = lx * (rx - ir * 0.72) * 0.74 - e.s * rx * 0.12 * (1 - Math.abs(lx) * 0.7);
  const iy = ly * (ry - ir) * 0.74;
  const pu = ir * 0.54 * m.pupil;
  const open = b < 0.97;
  return (
    <g transform={`translate(${e.x} ${e.y})`}>
      <ellipse cx={2} cy={4} rx={f(rx + 11)} ry={f(ry + 10)} fill={P.body.shade} opacity={0.6} />
      <path d={lid} fill={P.lid.base} stroke={P.lid.base} strokeWidth={8} strokeLinejoin="round" />
      <Clip d={lid}>
        <path d={`M ${f(-rx * 0.86)} ${f(-ry * 0.42)} A ${f(rx * 0.92)} ${f(ry * 0.9)} 0 0 1 ${f(rx * 0.5)} ${f(-ry * 0.76)}`} stroke={P.lid.light} strokeWidth={8} {...cap} />
      </Clip>
      {open ? (
        <Clip d={vis}>
          <path d={oval(rx, ry)} fill={eyeWhite} />
          <g transform={`translate(${f(ix)} ${f(iy)})`}>
            <circle r={f(ir * 1.5)} fill={`url(#${GLOW})`} />
            <ellipse rx={f(ir)} ry={f(ir * 1.06)} fill={P.iris.shade} />
            <ellipse cy={f(ir * 0.14)} rx={f(ir * 0.85)} ry={f(ir * 0.9)} fill={P.iris.base} />
            <ellipse cy={f(ir * 0.5)} rx={f(ir * 0.62)} ry={f(ir * 0.46)} fill={P.iris.light} />
            <ellipse rx={f(pu)} ry={f(pu * 1.12)} fill={P.iris.pupil} />
            <ellipse rx={f(ir)} ry={f(ir * 1.06)} fill="none" stroke={P.iris.line} strokeWidth={5} />
            <circle cx={f(-ir * 0.36)} cy={f(-ir * 0.4)} r={f(Math.max(6, ir * 0.3))} fill={shine} />
            <circle cx={f(ir * 0.42)} cy={f(ir * 0.36)} r={f(Math.max(3, ir * 0.14))} fill={shine} />
          </g>
          <path d={poly(upper)} stroke={P.lid.shade} strokeWidth={24} opacity={0.32} {...cap} />
        </Clip>
      ) : null}
      <path d={poly(lower)} stroke={P.body.line} strokeWidth={7.5} {...cap} />
      <path d={poly(upper)} stroke={P.lid.line} strokeWidth={14} {...cap} />
    </g>
  );
};

/** حاجب غليظ كشظية حجر: عريض من الداخل ومدبب من الخارج. */
const Brow: FC<{e: EyeSpec; i: number; m: Mood; up: number; len: number; profile?: boolean}> = ({e, i, m, up, len, profile}) => {
  const [raw, outer] = m.brow[i];
  // في الجانبي الطرف الداخلي عند حافة الوجه، فلا يرتفع خارجها.
  const inner = profile && raw > 0 ? raw * 0.4 : raw;
  const u = e.ry;
  const y = e.y - up * (0.4 + 0.6 * (u / 58));
  const xi = e.x - e.s * len * 0.46;
  const xo = e.x + e.s * len * 0.52;
  const yi = y - inner * u;
  const yo = y - outer * u + 7;
  const cx = e.x + e.s * len * 0.12;
  const cy = (yi + yo) / 2 - m.arch * u * 1.3;
  const w = 21;
  const d = `M ${f(xi)} ${f(yi - w * 0.55)} Q ${f(cx)} ${f(cy - w * 0.62)} ${f(xo)} ${f(yo)} Q ${f(cx)} ${f(cy + w * 0.66)} ${f(xi + e.s * 4)} ${f(yi + w * 0.55)} Z`;
  return (
    <g>
      <path d={d} fill={P.brow} stroke={P.brow} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${f(xi + e.s * 8)} ${f(yi - w * 0.36)} Q ${f(cx)} ${f(cy - w * 0.38)} ${f(xo - e.s * 26)} ${f((yo * 2 + cy) / 3 - 3)}`} stroke={P.horn.light} strokeWidth={4.5} opacity={0.75} {...cap} />
    </g>
  );
};

export const FutatFace: FC<PuppetProps & {view: View}> = (props) => {
  const {view, emotion = 'neutral', blink = 0, lookAt = {x: 0, y: 0}} = props;
  const l = FACE[view];
  const m = MOOD[emotion];
  return (
    <g>
      <radialGradient id={GLOW}>
        <stop offset="0.55" stopColor={P.glow} stopOpacity={0.75} />
        <stop offset="1" stopColor={P.glow} stopOpacity={0} />
      </radialGradient>
      <Face
        {...props}
        layout={{eyes: [], brow: {up: 0, len: 0, w: 0}, mouth: l.mouth}}
        c={{skin: P.body, brow: P.brow, lip: P.lip, lash: P.lid.line}}
        sweatAt={l.sweat}
      />
      {l.eyes.map((e, i) => <Eye key={e.x} e={e} i={i} m={m} blink={blink} look={lookAt} />)}
      {l.eyes.map((e, i) => <Brow key={e.x} e={e} i={i} m={m} up={l.browUp} profile={l.profile} len={l.browLen * e.rx / l.eyes[0].rx} />)}
    </g>
  );
};
