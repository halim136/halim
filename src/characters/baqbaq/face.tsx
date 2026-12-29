/** وجه بَقْباق: الفم والعرق من _rig/face، والعينان المتدليتان والحاجبان القلقان هنا. */
import type {FC} from 'react';
import {Clip} from '../_rig/core';
import {Face} from '../_rig/face';
import type {EyeSpec, FaceLayout} from '../_rig/face';
import {palette} from '../palette';
import type {Emotion, PuppetProps, View} from '../types';

const P = palette.baqbaq;
const {eyeWhite, shine} = palette.common;

type Layout = {eyes: EyeSpec[]; brow: number; profile?: boolean; mouth: FaceLayout['mouth']; sweat: [number, number]};
export const FACE: Record<View, Layout> = {
  front: {
    eyes: [{x: -53, y: -344, rx: 44, ry: 47, s: -1}, {x: 53, y: -344, rx: 44, ry: 47, s: 1}],
    brow: 70,
    mouth: {x: 0, y: -258, hw: 54, sx: 1, open: 0.84},
    sweat: [128, -400],
  },
  three_quarter: {
    eyes: [{x: -8, y: -344, rx: 44, ry: 47, s: -1}, {x: 87, y: -344, rx: 32, ry: 45, s: 1}],
    brow: 70,
    mouth: {x: 46, y: -258, hw: 54, sx: 0.9, rot: -1, open: 0.84},
    sweat: [134, -398],
  },
  side: {
    eyes: [{x: 76, y: -344, rx: 32, ry: 45, s: -1}],
    brow: 62, profile: true,
    mouth: {x: 152, y: -256, hw: 60, sx: 1, rot: 2, open: 0.84, profile: true},
    sweat: [4, -400],
  },
};

type Mood = {
  top: [number, number];
  /** سالب = الطرف الخارجي أخفض، وهو طبعه. */ tilt: number;
  bot: number; scale: number; iris: number; px: number; py: number;
  /** رفع الطرف الداخلي ثم الخارجي بوحدة ry. الداخلي أعلى دائماً، حتى في الفرح والغضب. */ brow: [[number, number], [number, number]]; arch: number; arc?: boolean;
};
const both = (a: number, b: number): [[number, number], [number, number]] => [[a, b], [a, b]];
const MOOD: Record<Emotion, Mood> = {
  neutral: {top: [0.22, 0.22], tilt: -0.24, bot: 0.02, scale: 1, iris: 1, px: 0, py: 0.06, brow: both(0.3, -0.3), arch: 0.1},
  happy: {top: [0.06, 0.06], tilt: -0.14, bot: 0.24, scale: 1.02, iris: 1.05, px: 0, py: -0.04, brow: both(0.42, -0.08), arch: 0.2},
  sad: {top: [0.32, 0.32], tilt: -0.44, bot: 0, scale: 1, iris: 1.06, px: 0, py: 0.42, brow: both(0.44, -0.5), arch: 0.02},
  angry: {top: [0.3, 0.3], tilt: 0.1, bot: 0.2, scale: 1, iris: 0.86, px: 0, py: 0.05, brow: both(0.02, -0.26), arch: -0.12},
  surprised: {top: [-0.1, -0.1], tilt: 0, bot: 0, scale: 1.13, iris: 0.8, px: 0, py: 0, brow: both(0.6, 0.1), arch: 0.24},
  scared: {top: [-0.06, -0.06], tilt: -0.12, bot: 0.05, scale: 1.12, iris: 0.6, px: 0, py: 0.05, brow: both(0.6, -0.26), arch: -0.06},
  thinking: {top: [0.18, 0.1], tilt: -0.16, bot: 0.04, scale: 1, iris: 0.96, px: 0.62, py: -0.56, brow: [[0.16, -0.34], [0.52, 0]], arch: 0.14},
  laughing: {top: [0, 0], tilt: 0, bot: 0, scale: 1, iris: 1, px: 0, py: 0, brow: both(0.44, -0.12), arch: 0.2, arc: true},
};

const f = (n: number): string => n.toFixed(1);
const poly = (p: [number, number][]): string => p.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ');
const clamp = (v: number): number => Math.max(-1, Math.min(1, v));
const cap = {fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round'} as const;

const Eye: FC<{e: EyeSpec; i: number; m: Mood; blink: number; look: {x: number; y: number}}> = ({e, i, m, blink, look}) => {
  const rx = e.rx * (1 + (m.scale - 1) * 0.5);
  const ry = e.ry * m.scale;
  if (m.arc) {
    return (
      <g transform={`translate(${e.x} ${e.y})`}>
        <path d={`M ${f(-rx * 0.92)} ${f(ry * 0.4)} C ${f(-rx * 0.6)} ${f(-ry * 0.5)} ${f(rx * 0.6)} ${f(-ry * 0.5)} ${f(rx * 0.92)} ${f(ry * 0.4)}`} stroke={P.lid.line} strokeWidth={9} {...cap} />
      </g>
    );
  }
  const b = Math.min(1, Math.max(0, blink));
  const meet = 0.68;
  // الجفن يتبع النظرة: ينفتح إلى أعلى ويهبط إلى أسفل.
  const top0 = m.top[i] + clamp(look.y) * (look.y < 0 ? 0.14 : 0.05);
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
  const lid = `M ${f(-rx)} 0 A ${f(rx)} ${f(ry)} 0 0 1 ${f(rx)} 0 ${poly([...upper].reverse()).replace('M', 'L')} Z`;
  const ir = Math.min(rx * 0.74, ry * 0.6) * m.iris;
  const lx = clamp(look.x + m.px);
  const ly = clamp(look.y + m.py);
  const ix = lx * (rx - ir * 0.72) * 0.74 - e.s * rx * 0.12 * (1 - Math.abs(lx) * 0.7);
  const iy = ly * (ry - ir) * 0.74;
  const pu = ir * 0.6;
  return (
    <g transform={`translate(${e.x} ${e.y})`}>
      <path d={`M ${f(-rx * 0.62)} ${f(ry + 9)} Q ${f(e.s * rx * 0.1)} ${f(ry + 17)} ${f(rx * 0.62)} ${f(ry + 9)}`} stroke={P.lid.shade} strokeWidth={6} {...cap} />
      <path d={lid} fill={P.lid.base} stroke={P.lid.line} strokeWidth={5} strokeLinejoin="round" />
      {b < 0.97 ? (
        <Clip d={vis}>
          <path d={vis} fill={eyeWhite} />
          <g transform={`translate(${f(ix)} ${f(iy)})`}>
            <ellipse rx={f(ir)} ry={f(ir * 1.06)} fill={P.iris.base} stroke={P.iris.line} strokeWidth={3} />
            <ellipse cy={f(ir * 0.52)} rx={f(ir * 0.6)} ry={f(ir * 0.4)} fill={P.iris.light} />
            <ellipse rx={f(pu)} ry={f(pu * 1.1)} fill={P.iris.pupil} />
            <circle cx={f(-ir * 0.34)} cy={f(-ir * 0.38)} r={f(Math.max(5, ir * 0.3))} fill={shine} />
            <circle cx={f(ir * 0.4)} cy={f(ir * 0.36)} r={f(Math.max(2.5, ir * 0.14))} fill={shine} />
          </g>
        </Clip>
      ) : null}
      <path d={poly(lower)} stroke={P.body.line} strokeWidth={5} {...cap} />
      <path d={poly(upper)} stroke={P.lid.line} strokeWidth={8.5} {...cap} />
    </g>
  );
};

/** حاجب كشظية حجر: سميك من الداخل ومدبب من الخارج. */
const Brow: FC<{e: EyeSpec; i: number; m: Mood; len: number; profile?: boolean}> = ({e, i, m, len, profile}) => {
  const [raw, outer] = m.brow[i];
  const inner = profile ? raw * 0.75 : raw;
  const u = e.ry;
  const y = e.y - u - 13 - (m.scale - 1) * u;
  const xi = e.x - e.s * len * 0.44;
  const xo = e.x + e.s * len * 0.56;
  const yi = y - inner * u;
  const yo = y - outer * u + 5;
  const cx = e.x + e.s * len * 0.12;
  const cy = (yi + yo) / 2 - m.arch * u * 1.3;
  const w = 19;
  return (
    <path
      d={`M ${f(xi)} ${f(yi - w * 0.5)} Q ${f(cx)} ${f(cy - w * 0.6)} ${f(xo)} ${f(yo)} Q ${f(cx)} ${f(cy + w * 0.66)} ${f(xi + e.s * 3)} ${f(yi + w * 0.55)} Z`}
      fill={P.brow} stroke={P.brow} strokeWidth={6} strokeLinejoin="round"
    />
  );
};

export const BaqbaqFace: FC<PuppetProps & {view: View}> = (props) => {
  const {view, emotion = 'neutral', blink = 0, lookAt = {x: 0, y: 0}} = props;
  const l = FACE[view];
  const m = MOOD[emotion];
  return (
    <g>
      <Face
        {...props}
        layout={{eyes: [], brow: {up: 0, len: 0, w: 0}, mouth: l.mouth}}
        c={{skin: P.body, brow: P.brow, lip: P.lip, lash: P.lid.line}}
        sweatAt={l.sweat}
      />
      {l.eyes.map((e, i) => <Eye key={e.x} e={e} i={i} m={m} blink={blink} look={lookAt} />)}
      {l.eyes.map((e, i) => <Brow key={e.x} e={e} i={i} m={m} profile={l.profile} len={l.brow * e.rx / l.eyes[0].rx} />)}
    </g>
  );
};
