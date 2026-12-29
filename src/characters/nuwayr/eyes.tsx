/**
 * عينا نوير وحاجباه: نسخة محلية من عين _rig/face.tsx بلا جناح الأهداب، كي تناسب صبياً.
 * الفم والعرق يبقيان من Face المشترك (يُستدعى بقائمة عيون فارغة).
 */
import type {FC} from 'react';
import {Clip} from '../_rig/core';
import type {EyeSpec, FaceLayout} from '../_rig/face';
import {palette} from '../palette';
import type {Emotion, PuppetProps} from '../types';
import {Fold} from '../_rig/paint';

const P = palette.nuwayr;
const {eyeWhite, shine} = palette.common;

type EyeMood = {top: number; tilt: number; bot: number; scale: number; pupil: number; px: number; py: number; arc?: boolean};
type BrowMood = {up: number; inner: number; outer: number; arch: number};

/** top/bot مقدار إغلاق الجفنين (0..1)، وtilt موجب = الطرف الداخلي أخفض. */
const EYE: Record<Emotion, EyeMood> = {
  neutral: {top: 0.11, tilt: -0.06, bot: 0, scale: 1, pupil: 1, px: 0, py: 0},
  happy: {top: 0.02, tilt: 0, bot: 0.25, scale: 1.02, pupil: 1.06, px: 0, py: -0.05},
  sad: {top: 0.28, tilt: -0.36, bot: 0.02, scale: 1, pupil: 1.04, px: 0, py: 0.42},
  angry: {top: 0.29, tilt: 0.46, bot: 0.15, scale: 1, pupil: 0.88, px: 0, py: 0.05},
  surprised: {top: -0.1, tilt: 0, bot: 0, scale: 1.13, pupil: 0.74, px: 0, py: 0},
  scared: {top: -0.05, tilt: -0.12, bot: 0.08, scale: 1.1, pupil: 0.5, px: 0, py: 0.05},
  thinking: {top: 0.12, tilt: 0, bot: 0.04, scale: 1, pupil: 0.95, px: 0.7, py: -0.62},
  laughing: {top: 0, tilt: 0, bot: 0, scale: 1, pupil: 1, px: 0, py: 0, arc: true},
};

/** بوحدة ry للعين. up موجب = أعلى، وinner/outer رفع الطرفين. */
const BROW: Record<Emotion, BrowMood> = {
  neutral: {up: 0, inner: 0.08, outer: -0.06, arch: 0.26},
  happy: {up: 0.18, inner: 0.04, outer: -0.1, arch: 0.4},
  sad: {up: 0.06, inner: 0.44, outer: -0.3, arch: 0.02},
  angry: {up: -0.3, inner: -0.4, outer: 0.28, arch: 0.08},
  surprised: {up: 0.42, inner: 0.02, outer: -0.06, arch: 0.5},
  scared: {up: 0.24, inner: 0.4, outer: -0.22, arch: -0.1},
  thinking: {up: 0.06, inner: 0, outer: 0, arch: 0.28},
  laughing: {up: 0.24, inner: 0.06, outer: -0.12, arch: 0.5},
};

const f = (n: number): string => n.toFixed(1);
type XY = [number, number];
const poly = (p: XY[]): string => p.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ');
const clamp = (v: number): number => Math.max(-1, Math.min(1, v));

const Eye: FC<{e: EyeSpec; m: EyeMood; blink: number; look: {x: number; y: number}}> = ({e, m, blink, look}) => {
  const rx = e.rx * (1 + (m.scale - 1) * 0.6);
  const ry = e.ry * m.scale;
  if (m.arc) {
    return (
      <g transform={`translate(${e.x} ${e.y})`}>
        <Fold d={`M ${f(-rx)} ${f(ry * 0.3)} C ${f(-rx * 0.62)} ${f(-ry * 0.6)} ${f(rx * 0.62)} ${f(-ry * 0.6)} ${f(rx)} ${f(ry * 0.3)}`} c={P.hair.line} w={7} />
        <Fold d={`M ${f(-rx * 0.6)} ${f(ry * 0.58)} Q 0 ${f(ry * 0.38)} ${f(rx * 0.6)} ${f(ry * 0.58)}`} c={P.skin.line} o={0.5} />
      </g>
    );
  }
  const b = Math.min(1, Math.max(0, blink));
  // عند الرمش يلتقي الجفنان أسفل منتصف العين.
  const meet = 0.66;
  const top = m.top + (meet - m.top) * b;
  const bot = m.bot + (1 - meet - m.bot) * b;
  const upper: XY[] = [];
  const lower: XY[] = [];
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const u = -Math.cos((Math.PI * i) / n);
    const h = Math.sqrt(Math.max(0, 1 - u * u));
    const yT = -1 + 2 * top + 0.42 * (1 - 1.7 * b) * u * u + m.tilt * (1 - b) * -e.s * u;
    const yB = 1 - 2 * bot + (m.bot > 0.2 ? 0.3 * (1 - b) - 0.4 * b : -0.45) * u * u;
    let t = Math.max(-h, yT);
    let l = Math.min(h, yB);
    if (t > l) {
      t = b > 0.9 ? Math.min(h, yT) : (t + l) / 2;
      l = t;
    }
    upper.push([u * rx, t * ry]);
    lower.push([u * rx, l * ry]);
  }
  const back = (p: XY[]): string => poly([...p].reverse()).replace('M', 'L');
  const ir = Math.min(rx * 0.68, ry * 0.6) * (0.5 + 0.5 * m.pupil);
  const lx = clamp(look.x + m.px);
  const ix = lx * (rx - ir * 0.72) * 0.72 - e.s * rx * 0.16 * (1 - 0.6 * Math.abs(lx));
  const iy = clamp(look.y + m.py) * (ry - ir) * 0.72;
  // هدب يثخن في الوسط ونحو الخارج، بلا جناح.
  const lash = upper.map(([x, y], i): XY => {
    const q = i / n;
    const o = e.s > 0 ? q : 1 - q;
    return [x, y - 6.4 * Math.sin(Math.PI * Math.min(1, 0.12 + o * 0.8)) ** 0.8];
  });
  return (
    <g transform={`translate(${e.x} ${e.y})`}>
      <path d={`M ${f(-rx)} 0 A ${f(rx)} ${f(ry)} 0 0 1 ${f(rx)} 0 ${back(upper)} Z`} fill={P.lidShade} />
      {b < 0.97 ? (
        <Clip d={`${poly(upper)} ${back(lower)} Z`}>
          <ellipse rx={f(rx)} ry={f(ry)} fill={eyeWhite} />
          <g transform={`translate(${f(ix)} ${f(iy)})`}>
            <ellipse rx={f(ir)} ry={f(ir * 1.1)} fill={P.iris.shade} />
            <ellipse cy={f(ir * 0.16)} rx={f(ir * 0.86)} ry={f(ir * 0.92)} fill={P.iris.base} />
            <ellipse cy={f(ir * 0.58)} rx={f(ir * 0.56)} ry={f(ir * 0.38)} fill={P.iris.light} opacity={0.75} />
            <ellipse rx={f(ir * 0.58 * m.pupil)} ry={f(ir * 0.64 * m.pupil)} fill={P.iris.pupil} />
            <ellipse rx={f(ir)} ry={f(ir * 1.1)} fill="none" stroke={P.iris.line} strokeWidth={1.8} />
            <circle cx={f(-ir * 0.4)} cy={f(-ir * 0.46)} r={f(ir * 0.3)} fill={shine} />
            <circle cx={f(ir * 0.44)} cy={f(ir * 0.36)} r={f(ir * 0.14)} fill={shine} opacity={0.9} />
          </g>
          <path d={`${poly(upper)} ${poly(upper.map(([x, y]): XY => [x, y + 6]).reverse()).replace('M', 'L')} Z`} fill={P.skin.line} opacity={0.2} />
        </Clip>
      ) : null}
      <Fold d={poly(lower)} c={P.skin.line} w={2.6} />
      <path d={`${poly(upper)} ${back(lash)} Z`} fill={P.hair.line} stroke={P.hair.line} strokeWidth={2.6} strokeLinejoin="round" />
    </g>
  );
};

const Brow: FC<{e: EyeSpec; emotion: Emotion; spec: FaceLayout['brow']; k: number; profile: boolean}> = ({e, emotion, spec, k, profile}) => {
  const u = e.ry;
  // الخوف في الجانبي: حاجب عالٍ يرتفع طرفه الأمامي.
  const m = profile && emotion === 'scared' ? {up: 0.2, inner: 0.42, outer: -0.12, arch: -0.16} : BROW[emotion];
  // التفكير: حاجب مرفوع وآخر منخفض.
  const [au, ai] = emotion === 'thinking' ? (e.s < 0 ? [-0.1, -0.1] : [0.3, 0.05]) : [0, 0];
  const L = spec.len * k;
  const y = e.y - spec.up - (m.up + au) * u;
  const xi = e.x - e.s * L * 0.46;
  const xo = e.x + e.s * L * 0.54;
  const yi = y - (m.inner + ai) * u;
  const yo = y - m.outer * u;
  const cx = e.x + e.s * L * 0.08;
  const cy = (yi + yo) / 2 - m.arch * u * 1.5;
  const w = spec.w;
  return (
    <path
      d={`M ${f(xi)} ${f(yi - w / 2)} Q ${f(cx)} ${f(cy - w / 2)} ${f(xo)} ${f(yo)} Q ${f(cx)} ${f(cy + w * 0.62)} ${f(xi)} ${f(yi + w / 2)} Z`}
      fill={P.hair.base} stroke={P.hair.base} strokeWidth={4} strokeLinejoin="round"
    />
  );
};

export const Eyes: FC<{layout: FaceLayout} & PuppetProps> = ({layout, emotion = 'neutral', blink = 0, lookAt = {x: 0, y: 0}}) => (
  <g>
    {layout.eyes.map((e) => <Eye key={e.x} e={e} m={EYE[emotion]} blink={blink} look={lookAt} />)}
    {layout.eyes.map((e) => (
      <Brow key={e.x} e={e} emotion={emotion} spec={layout.brow} k={e.rx / layout.eyes[0].rx} profile={layout.mouth.profile === true} />
    ))}
  </g>
);
