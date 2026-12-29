/** البلدة العليا خلف الجدار: بيوت أكبر على المصطبة الأقرب، وبيت الجدة أعلى بيت، وفقاعات الهمس. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Part} from '../../characters/_rig/paint';
import {mix} from '../../characters/colors/tone';
import {Bush, Cypress, House} from '../radio-studio/view';
import {archD, Glow, rr} from '../radio-studio/kit';
import type {LayerProps} from '../types';
import {squareColors} from './colors';
import {GRANNY, HOLLOW} from './geom';

/** نافذة الجدة: values.lamp من 0 (مطفأة) إلى 1. مستقلة عن وقت اليوم. */
const Granny: FC<LayerProps> = ({frame, time, values = {}}) => {
  const {S: C, Q} = squareColors(time);
  const k = Math.max(0, Math.min(1, values.lamp ?? 0));
  const {x, base, w, h} = GRANNY;
  const flick = 1 + Math.sin(frame / 9) * 0.03;
  const pane = archD(x - 25, x + 25, base - 78, 25, base - 40);
  return (
    <g>
      <Part d={`M ${x - 330} 480 C ${x - 210} 430 ${x - 150} ${base + 8} ${x - 60} ${base - 4} H ${x + 110} C ${x + 200} ${base + 14} ${x + 280} 390 ${x + 420} 480 Z`} c={C.hill} w={2.6} />
      {k > 0 ? <Glow id="granny-glow" x={x} y={base - 72} r={(70 + 170 * k) * flick} c="#FFD98A" o={0.9 * k} /> : null}
      <Cypress C={C} x={x + 104} y={base + 10} h={120} />
      <Part d={`M ${x - w / 2} ${base} V ${base - h} H ${x + w / 2} V ${base} Z`} c={Q.bake} w={3.6} shade={`M ${x + w * 0.28} 0 H ${x + w} V ${base} H ${x + w * 0.28} Z`} />
      <Part d={`M ${x - w / 2 - 14} ${base - h + 4} L ${x - 30} ${base - h - 46} H ${x + 30} L ${x + w / 2 + 14} ${base - h + 4} Z`} c={{...C.stoneRose, base: C.roof, shade: mix(C.roof, C.houseLine, 0.25), light: C.roof}} w={3.4} />
      <Part d={rr(x + 26, base - h - 66, 20, 38, 3)} c={C.stone} w={3} />
      {k > 0 ? <Glow id="granny-near" x={x} y={base - 72} r={(50 + 60 * k) * flick} c="#FFD98A" o={0.6 * k} /> : null}
      <path d={pane} fill={mix('#4C4F62', '#FFE29A', k)} stroke={C.houseLine} strokeWidth={5} strokeLinejoin="round" />
      {/* ستارتان وإبريق مصباح */}
      <path d={`M ${x - 24} ${base - 84} Q ${x - 10} ${base - 66} ${x - 21} ${base - 42} H ${x - 25} Z M ${x + 24} ${base - 84} Q ${x + 10} ${base - 66} ${x + 21} ${base - 42} H ${x + 25} Z`} fill={mix('#8A8494', '#FFF3CF', k)} />
      <path d={`M ${x - 9} ${base - 42} L ${x - 5} ${base - 52} H ${x + 5} L ${x + 9} ${base - 42} Z`} fill={mix('#3B3D4E', '#B5743C', k)} />
      <ellipse cx={x} cy={base - 60} rx={6} ry={9} fill={mix('#5D6072', '#FFFBEA', k)} />
      <Part d={rr(x - 34, base - 40, 68, 10, 3)} c={C.wood} w={2.8} />
      {[-20, 0, 20].map((d, i) => <circle key={d} cx={x + d} cy={base - 43} r={6} fill={Q.flower[i]} />)}
    </g>
  );
};

export const UpperTownLayer: FC<LayerProps> = (p) => {
  const {S: C} = squareColors(p.time);
  const lit = p.time === 'evening';
  const row = (x0: number, x1: number, y: number, s: number, seed: string) => {
    const out = [];
    for (let x = x0, i = 0; x < x1; i++) {
      const w = 46 + random(`${seed}w${i}`) * 26;
      const h = 44 + random(`${seed}h${i}`) * 20;
      out.push(<g key={i} transform={`translate(${x} ${y}) scale(${s})`}><House C={C} x={0} y={0} w={w} h={h} k={i * 3 + seed.length} dome={random(`${seed}d${i}`) > 0.72} lit={lit} /></g>);
      x += (w + 3 + random(`${seed}g${i}`) * 16) * s;
    }
    return <g>{out}</g>;
  };
  return (
    <g>
      <Granny {...p} />
      <Part d={`M 1000 760 V 634 C 1200 612 1400 640 1560 640 C 1800 640 2050 604 2300 560 C 2550 530 2850 520 3200 520 V 760 Z`} c={C.hill} w={2.4} />
      {row(1130, 1330, 662, 2, 'sq1')}
      <Cypress C={C} x={1404} y={668} h={112} />
      <Bush C={C} x={1730} y={666} r={22} />
      {row(1800, 2960, 668, 2.05, 'sqq22')}
    </g>
  );
};

/** ثلاث فقاعات كلام فيها ثقل وعلامة استفهام. bubbles من 0 إلى 1: تنتفخ فوق الناس ثم تطير إلى تجويف الجبل. */
const START: [number, number][] = [[1190, 560], [1500, 500], [1830, 560]];
export const BubblesLayer: FC<LayerProps> = ({frame, values = {}}) => {
  const v = Math.max(0, Math.min(1, values.bubbles ?? 0));
  if (v <= 0 || v >= 1) return null;
  return (
    <g>
      {START.map(([x, y], i) => {
        const u = Math.max(0, Math.min(1, (v - i * 0.12) / 0.76));
        if (u <= 0 || u >= 1) return null;
        const pop = Math.min(1, u / 0.16);
        const f = Math.max(0, (u - 0.24) / 0.76);
        const e = f * f * (3 - 2 * f);
        const bx = x + (HOLLOW.x - x) * e + Math.sin(e * Math.PI) * (i - 1) * 70;
        const by = y + (HOLLOW.y - y) * e - Math.sin(e * Math.PI) * 130 + Math.sin(frame / 14 + i * 2) * 6 * (1 - e);
        const s = (0.2 + 0.8 * pop) * (1 - 0.8 * e);
        return (
          <g key={i} transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(${s.toFixed(3)}) rotate(${Math.sin(frame / 18 + i) * 4})`} opacity={Math.min(1, pop, (1 - u) * 9)}>
            <path d="M -130 -20 C -130 -84 -80 -104 0 -104 C 80 -104 130 -84 130 -20 C 130 44 80 64 10 64 C -8 64 -20 63 -32 62 C -44 86 -66 100 -92 104 C -78 88 -74 70 -76 52 C -112 40 -130 16 -130 -20 Z" fill="#FFFDF4" stroke="#33252B" strokeWidth={5} strokeLinejoin="round" />
            {/* ثقل بحلقة */}
            <path d="M 46 -52 a 17 17 0 1 1 0.1 0" fill="none" stroke="#4B4F5E" strokeWidth={9} />
            <path d="M 16 -50 H 76 L 94 28 Q 94 34 88 34 H 4 Q -2 34 -2 28 Z" fill="#5E6475" stroke="#33252B" strokeWidth={4.5} strokeLinejoin="round" />
            <path d="M 22 -40 L 10 18" stroke="#8D94A5" strokeWidth={7} strokeLinecap="round" />
            <text x={-60} y={22} textAnchor="middle" fontFamily={'"Baloo Bhaijaan 2"'} fontWeight={800} fontSize={118} fill="#D9352E">؟</text>
          </g>
        );
      })}
    </g>
  );
};
