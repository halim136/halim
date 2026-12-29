/** ذراع سلوان: كم عباءة واسع تتدلى حافته مع الجاذبية ويكشف بطانته، تحته كم كريمي ضيق يستر الساعد. */
import type {FC} from 'react';
import {Attached, Clip, GRIP, isRaised, Joint} from '../_rig/core';
import {Fold, Ink, Part} from '../_rig/paint';
import {RichHand} from '../_rig/rich-hand';
import {palette} from '../palette';
import type {Attachment, Pose, View} from '../types';
import {armAngles, bones, diamond, f, flatten, motif, PIVOTS} from './geom';

const P = palette.salwan;
const R0 = 46;
const R1 = 39;
const U = bones.upperArm;
const F = bones.lowerArm;

export const raised = (side: 'L' | 'R', view: View, pose: Pose): boolean =>
  view !== 'side' && isRaised(armAngles(side, view, pose)[0], side === 'L' ? 1 : -1);

const cap = {fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round'} as const;

/** الفنجان: الأصل وسط جسمه، والعروة نحو اليد (+x قبل العكس). */
const Cup: FC = () => (
  <g>
    <path d="M -9 -40 C -17 -50 0 -57 -8 -69 M 10 -40 C 2 -51 18 -60 9 -74" stroke={P.steamLine} strokeWidth={7.4} {...cap} />
    <path d="M -9 -40 C -17 -50 0 -57 -8 -69 M 10 -40 C 2 -51 18 -60 9 -74" stroke={P.steam} strokeWidth={4} {...cap} />
    <path d="M 30 -10 C 56 -16 56 18 24 17" stroke={P.cup.line} strokeWidth={14} {...cap} />
    <path d="M 30 -10 C 56 -16 56 18 24 17" stroke={P.cup.base} strokeWidth={6.4} {...cap} />
    <Part d="M -13 30 L 13 30 L 17 39 L -17 39 Z" c={P.cup} g="right" w={4} />
    <Part d="M -35 -23 C -35 8 -25 34 0 34 C 25 34 35 8 35 -23 Z" c={P.cup} g="right">
      <path d="M -40 -9 C -20 -1 20 -1 40 -9 L 40 -4 C 20 4 -20 4 -40 -4 Z" fill={P.cupBlue} />
      <path d="M -40 14 C -20 21 20 21 40 14 L 40 17 C 20 24 -20 24 -40 17 Z" fill={P.cupBlue} />
      <path d="M -24 4 L -18 11 L -24 17 L -30 10 Z M -8 6 L -2 13 L -8 20 L -14 13 Z M 8 6 L 14 13 L 8 20 L 2 13 Z M 24 4 L 30 10 L 24 17 L 18 11 Z" fill={P.cupBlue} />
      <Fold d="M -28 -12 C -27 4 -23 16 -17 24" c={P.cup.light} w={4} />
    </Part>
    <ellipse cy={-23} rx={35} ry={9.5} fill={P.cup.base} stroke={P.cup.line} strokeWidth={4} />
    <ellipse cy={-22} rx={28.5} ry={6.2} fill={P.tea.base} />
    <path d="M -28 -23 A 28.5 6.2 0 0 1 28 -23 C 14 -26 -14 -26 -28 -23 Z" fill={P.tea.shade} />
    <ellipse cx={-9} cy={-19.6} rx={8} ry={1.5} fill={P.tea.light} />
  </g>
);

const UPPER = `M ${-R0} 0 C ${-R0 - 4} 46 ${-R1 - 5} 90 ${-R1} ${U} A ${R1} ${R1} 0 0 0 ${R1} ${U} C ${R1 + 1} 90 ${R0} 46 ${R0} 0 A ${R0} ${R0} 0 0 0 ${-R0} 0 Z`;
const L_EDGE = `C ${-R0 - 4} 46 ${-R1 - 5} 90 ${-R1} ${U}`;
const R_EDGE = `C ${R0} 46 ${R1 + 1} 90 ${R1} ${U}`;
/** الكتف مفتوح جهة الجذع فيلتحم الكم بالعباءة. */
const UPPER_OPEN: Record<'in' | 'out' | 'both', string> = {
  in: `M ${R0 * 0.4} ${-R0 * 0.92} A ${R0} ${R0} 0 0 0 ${-R0} 0 ${L_EDGE} M ${R0 - 1} 34 C ${R0 - 2} 62 ${R1 + 1} 96 ${R1} ${U}`,
  out: `M ${-R0 * 0.4} ${-R0 * 0.92} A ${R0} ${R0} 0 0 1 ${R0} 0 ${R_EDGE} M ${-R0 - 3} 34 C ${-R0 - 3} 62 ${-R1 - 4} 96 ${-R1} ${U}`,
  both: `M ${-R0} 0 ${L_EDGE} M ${R0} 0 ${R_EDGE}`,
};
/** ذراع مرفوعة فوق الجذع: الحافة العليا كاملة، والسفلى تبدأ عند تقاطعها مع جانب العباءة (42 وحدة من الكتف). */
const upperRaised = (side: 'L' | 'R', a: number): string => {
  const q = (a * Math.PI) / 180;
  const y = Math.max(0, Math.min(96, (42 + 49 * Math.cos(q)) / Math.max(0.2, Math.abs(Math.sin(q))) - 10));
  const w = (t: number): number => R0 + 2 + (R1 - R0 - 2) * (t / U);
  const low = `${f(w(y))} ${f(y)} L`;
  return side === 'L' ? `M ${R0} 0 ${R_EDGE} M -${low} ${-R1} ${U}` : `M ${-R0} 0 ${L_EDGE} M ${low} ${R1} ${U}`;
};

/** شريط الظل على الحافة البعيدة عن الضوء، ويتبع زاوية القماش على الشاشة. */
const lit = (a: number): number => {
  const q = (a * Math.PI) / 180;
  return Math.max(-1, Math.min(1, (Math.cos(q) * 0.5 + Math.sin(q) * 0.86) * 2));
};
const band = (k: number, r0: number, r1: number, len: number, w: number, e: number): string => {
  const s = k >= 0 ? 1 : -1;
  const v = w * Math.abs(k);
  return `M ${f(s * (r0 - v))} -90 L ${f(s * (r0 - v))} 0 C ${f(s * (r0 - v * (1 + (e - 1) * 0.4)))} ${f(len * 0.4)} ${f(s * (r1 - v * (1 + (e - 1) * 0.7)))} ${f(len * 0.7)} ${f(s * (r1 - v * e))} ${len + 80} L ${s * 300} ${len + 80} L ${s * 300} -90 Z`;
};

type Bell = {d: string; lip: string; lining: string; wL: number; wR: number; my: number; gx: number};
/** g هي الزاوية الكلية للساعد على الشاشة، ومنها جهة تدلي الكم. */
const bell = (g: number): Bell => {
  const q = (g * Math.PI) / 180;
  const gx = Math.sin(q);
  const gy = Math.cos(q);
  const sag = Math.abs(gx);
  const slide = Math.max(0, -gy);
  const my = F - 2 - slide * 42;
  const hang = 54 + sag * 40 * (1 - slide * 0.45);
  const tight = 54 - sag * 15;
  const wL = gx < 0 ? hang : tight;
  const wR = gx < 0 ? tight : hang;
  const yL = my + (gx < 0 ? -10 * sag : 4 * sag);
  const yR = my + (gx < 0 ? 4 * sag : -10 * sag);
  const near = `C ${f(-wL * 0.5)} ${f(my - 17)} ${f(wR * 0.5)} ${f(my - 17)} ${f(wR)} ${f(yR)}`;
  const side = (w: number, s: number, hangs: boolean): string => `${f(s * (R1 + (hangs ? sag * 16 : 0)))} ${f(34 - (hangs ? sag * 6 : 0))} ${f(s * w * (hangs ? 1.02 : 0.86))} ${f(my * 0.52)}`;
  return {
    d:
      `M ${-R1} 0 C ${side(wL, -1, gx < 0)} ${f(-wL)} ${f(yL)} ${near} ` +
      `C ${side(wR, 1, gx >= 0).split(' ').slice(2).join(' ')} ${side(wR, 1, gx >= 0).split(' ').slice(0, 2).join(' ')} ${R1} 0 A ${R1} ${R1} 0 0 0 ${-R1} 0 Z`,
    lip: `M ${f(-wL)} ${f(yL)} ${near}`,
    lining: `M ${f(-wL)} ${f(yL)} C ${f(-wL * 0.6)} ${f(my + 17)} ${f(wR * 0.6)} ${f(my + 17)} ${f(wR)} ${f(yR)} L ${f(wR * 0.6)} ${f(my - 24)} L ${f(-wL * 0.6)} ${f(my - 24)} Z`,
    wL, wR, my, gx,
  };
};

export const Arm: FC<{side: 'L' | 'R'; view: View; pose: Pose; torso: number; cup: boolean; /** إعادة رسم الساعد وحده فوق الحجاب، والعضد تحته. */ foreOnly?: boolean; items?: Attachment[]; /** كتف بخط كامل فوق السترة */ closed?: boolean}> = ({side, view, pose, torso, cup, foreOnly = false, items, closed = false}) => {
  const isR = side === 'R';
  const at = isR ? PIVOTS[view].shoulderR : PIVOTS[view].shoulderL;
  const [a1, a2, a3] = armAngles(side, view, pose);
  const g = torso + a1 + a2;
  const b = bell(g);
  const front = view === 'front';
  const line = closed || (!isR && !front) ? UPPER : raised(side, view, pose) ? upperRaised(side, a1) : UPPER_OPEN[!front ? 'both' : isR ? 'in' : 'out'];
  const shape = isR ? (pose.handShapeR ?? (cup ? 'fist' : undefined)) : pose.handShapeL;
  const thumb = front && !isR ? -1 : 1;
  const bend = Math.min(1, Math.abs(a2) / 80) * Math.max(0, Math.min(1, (125 - Math.abs(a2)) / 25));
  const s = a2 < 0 ? 1 : -1;
  const lipPts = flatten(b.lip, 20);
  const upper = (
    <Clip d={UPPER}>
      <path d={UPPER} fill={P.abaya.base} />
      <path d={band(lit(torso + a1), R0, R1, U, 20, 1)} fill={P.abaya.shade} opacity={0.75} />
      <Fold d={`M ${-R0 + 12} 6 C ${-R0 + 6} 44 ${-R1 + 6} 74 ${-R1 + 8} 100`} c={P.abaya.light} w={3} o={0.7} />
      <Fold d="M 8 -20 C 14 14 10 44 -4 72" c={P.abaya.shade} w={3.4} />
    </Clip>
  );
  const under = b.my - 34;
  const hang = b.gx < 0 ? -1 : 1;
  const wH = b.gx < 0 ? b.wL : b.wR;
  // الفنجان قائم دائماً، إلى الجهة التي تشير إليها الكف، والعروة نحوها.
  const reachX = Math.max(-1, Math.min(1, -Math.sin(((g + a3) * Math.PI) / 180) * 3));
  return (
    <Joint x={at[0]} y={at[1]} a={a1}>
      {foreOnly ? null : <><path d={line} stroke={P.abaya.line} strokeWidth={8.2} {...cap} />{upper}</>}
      <Joint x={0} y={U} a={a2}>
        <Part d={b.lining} c={P.lining} g={false} w={4.6} shade={`M -150 ${f(b.my - 40)} L 150 ${f(b.my - 40)} L 150 ${f(b.my - 2)} C 60 ${f(b.my + 6)} -60 ${f(b.my + 6)} -150 ${f(b.my - 2)} Z`} />
        <Joint x={0} y={F} a={a3}>
          {cup ? (
            <Joint x={0} y={34} a={-(g + a3)}>
              <g transform={`translate(${f(47 * reachX)} ${f(-2 - 26 * (1 - Math.abs(reachX)))}) scale(${reachX < 0 ? 1 : -1} 1)`}><Cup /></g>
            </Joint>
          ) : null}
          {isR && items ? <Attached items={items} slot="handR" at={GRIP} turn={g + a3} /> : null}
          <g transform="translate(0 6) scale(1.1)">
            <RichHand c={P.skin} shape={shape} thumb={thumb} pass="line" />
            <RichHand c={P.skin} shape={shape} thumb={thumb} pass="fill" />
          </g>
        </Joint>
        <Part d={`M -21 ${f(under)} L -17 ${F - 2} C -9 ${F + 5} 9 ${F + 5} 17 ${F - 2} L 21 ${f(under)} Z`} c={P.underSleeve} g="right" w={4.2}>
          <Fold d={`M -20 ${F - 12} C -9 ${F - 6} 9 ${F - 6} 20 ${F - 12}`} c={P.underSleeve.line} w={2.2} o={0.7} />
          <path d={`M -40 ${f(b.my - 30)} L 40 ${f(b.my - 30)} L 40 ${f(b.my - 4)} C 14 ${f(b.my + 3)} -14 ${f(b.my + 3)} -40 ${f(b.my - 4)} Z`} fill={P.underSleeve.shade} />
        </Part>
        <path d={b.d} stroke={P.abaya.line} strokeWidth={8.2} {...cap} />
      </Joint>
      <Clip d={`M -45 ${U} A 45 45 0 0 1 45 ${U} A 45 45 0 0 1 -45 ${U} Z`}>{upper}</Clip>
      <Joint x={0} y={U} a={a2}>
        <Clip d={b.d}>
          <path d={b.d} fill={P.abaya.base} />
          <path d={band(lit(g), R1, (lit(g) >= 0 ? b.wR : b.wL), b.my, 20, 1.5)} fill={P.abaya.shade} opacity={0.75} />
          <Fold d={`M ${f(hang * 10)} 8 C ${f(hang * 26)} 34 ${f(hang * wH * 0.5)} 60 ${f(hang * wH * 0.52)} ${f(b.my)}`} c={P.abaya.shade} w={3.6} />
          <Fold d={`M ${f(hang * -8)} 30 C ${f(hang * -4)} 54 ${f(hang * 4)} 70 ${f(hang * 4)} ${f(b.my)}`} c={P.abaya.shade} w={3} />
          <g fill="none">
            <path d={b.lip} stroke={P.embroidery.line} strokeWidth={26} />
            <path d={b.lip} stroke={P.embroidery.base} strokeWidth={21} />
          </g>
          <path d={motif(lipPts, 9, 5.4, diamond(4.4, 3.6))} fill={P.abaya.shade} />
          <path d={motif(lipPts, 14, 17, diamond(2.4, 2.4))} fill={P.embroidery.base} />
        </Clip>
        <Ink d={b.lip} c={P.abaya.line} />
      </Joint>
      <Fold d={`M ${s * 34} ${U - 24} C ${s * 18} ${U - 20} ${s * 2} ${U - 22} ${s * -10} ${U - 32} M ${s * 30} ${U - 8} C ${s * 16} ${U - 2} ${s * 0} ${U - 2} ${s * -14} ${U - 8}`} c={P.abaya.line} w={2.8} o={0.75 * bend} />
    </Joint>
  );
};
