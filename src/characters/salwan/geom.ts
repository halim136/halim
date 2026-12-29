/** هندسة سلوان: المفاصل، وضع الراحة، وتوزيع النقوش على المسارات. */
import {ang} from '../_rig/core';
import type {Pivots, Pose, View} from '../types';

export const bones = {upperArm: 132, lowerArm: 112, upperLeg: 190, lowerLeg: 180};

export const PIVOTS: Record<View, Pivots> = {
  front: {hips: [0, -430], neck: [0, -842], shoulderL: [112, -748], shoulderR: [-112, -748], hipL: [58, -418], hipR: [-58, -418], bones},
  three_quarter: {hips: [0, -430], neck: [6, -842], shoulderL: [98, -748], shoulderR: [-88, -746], hipL: [54, -418], hipR: [-42, -418], bones},
  side: {hips: [0, -430], neck: [4, -842], shoulderL: [12, -744], shoulderR: [-16, -744], hipL: [22, -418], hipR: [-10, -418], bones},
};

type Rest = {torso: number; head: number; armR: [number, number]; armL: [number, number]};
/**
 * اليد اليمنى تحمل الفنجان. في الأمامي ترفعه إلى جانب الكتف خارج كتلة الجسم كي يظهر في الظل،
 * وفي الزاويتين الأخريين أمام الصدر.
 */
export const REST: Record<View, Rest> = {
  front: {torso: 0, head: 0, armR: [11, 151], armL: [-17, 13]},
  three_quarter: {torso: 0, head: 0, armR: [8, -96], armL: [-20, 8]},
  side: {torso: 1, head: 0, armR: [14, -106], armL: [-8, -20]},
};

export const armAngles = (side: 'L' | 'R', view: View, pose: Pose): [number, number, number] => {
  const r = side === 'L' ? REST[view].armL : REST[view].armR;
  return [r[0] + ang(pose, `upperArm${side}`), r[1] + ang(pose, `lowerArm${side}`), ang(pose, `hand${side}`)];
};

export type P2 = [number, number];
export const f = (n: number): string => n.toFixed(1);
export const poly = (p: P2[]): string => p.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ');

/** نقاط متتابعة على مسار من أوامر M وC وL المطلقة. */
export const flatten = (d: string, n = 24): P2[] => {
  const t = d.match(/[MCLZ]|-?[\d.]+/g) ?? [];
  const out: P2[] = [];
  let cmd = '';
  let i = 0;
  const num = (): number => Number(t[i++]);
  while (i < t.length) {
    if (/[MCLZ]/.test(t[i])) cmd = t[i++];
    if (cmd === 'Z') break;
    if (cmd === 'C') {
      const [x0, y0] = out[out.length - 1];
      const [a, b, c, e, x, y] = [num(), num(), num(), num(), num(), num()];
      for (let k = 1; k <= n; k++) {
        const u = k / n;
        const v = 1 - u;
        const w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
        out.push([w[0] * x0 + w[1] * a + w[2] * c + w[3] * x, w[0] * y0 + w[1] * b + w[2] * e + w[3] * y]);
      }
    } else out.push([num(), num()]);
  }
  return out;
};

/** يوزع نقشاً متساوي التباعد على خط. النقطة (u,v): u على المماس، وv على يساره بعد إزاحة off. */
export const motif = (p: P2[], count: number, off: number, shape: P2[], skip = 0): string => {
  const acc = [0];
  for (let i = 1; i < p.length; i++) acc.push(acc[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const total = acc[acc.length - 1];
  let d = '';
  let j = 1;
  for (let k = skip; k < count - skip; k++) {
    const s = ((k + 0.5) / count) * total;
    while (j < acc.length - 1 && acc[j] < s) j++;
    const q = (s - acc[j - 1]) / (acc[j] - acc[j - 1] || 1);
    const x = p[j - 1][0] + (p[j][0] - p[j - 1][0]) * q;
    const y = p[j - 1][1] + (p[j][1] - p[j - 1][1]) * q;
    const l = Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]) || 1;
    const tx = (p[j][0] - p[j - 1][0]) / l;
    const ty = (p[j][1] - p[j - 1][1]) / l;
    d += `${poly(shape.map(([u, v]) => [x + tx * u + ty * (v + off), y + ty * u - tx * (v + off)] as P2))} Z `;
  }
  return d;
};

export const diamond = (w: number, h: number): P2[] => [[-w, 0], [0, h], [w, 0], [0, -h]];
export const triangle = (w: number, h: number): P2[] => [[-w, 0], [0, h], [w, 0]];
