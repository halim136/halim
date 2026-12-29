/** الوادي كما يُرى من الطريق: تلال بعيدة، والبحيرة من أعلى، والبلدة حولها، والعبّارة صغيرة عند مرساها. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Part} from '../../characters/_rig/paint';
import {Ferry} from '../lake-dock/ferry';
import {FERRY, WATER} from '../lake-dock/geom';
import {SkyLayer} from '../lake-dock/view';
import {Crate} from '../props/crate';
import {FlourSack} from '../props/flour_sack';
import {Bush, Cypress, House} from '../radio-studio/view';
import {wave} from '../radio-studio/kit';
import {squareColors} from '../town-square/colors';
import type {LayerProps} from '../types';

/** ميل النهار إلى العصر: values.late من 0 إلى 1، أو flags.late = 1. */
export const lateOf = ({flags, values}: LayerProps): number => Math.max(0, Math.min(1, values?.late ?? (flags?.late ? 1 : 0)));
/** العبّارة على البحيرة: موضع سطح الماء والحجم. */
export const SMALL_FERRY = {x: 1130, y: 842, s: 0.19} as const;

export const PathSkyLayer: FC<LayerProps> = (p) => {
  const k = p.time === 'day' ? lateOf(p) : 0;
  return (
    <g>
      <SkyLayer {...p} />
      {k > 0 ? (
        <g opacity={k}>
          <linearGradient id="path-late-sky" x1={0} y1={0} x2={0} y2={1}>
            <stop offset="0" stopColor="#F2C48E" stopOpacity={0.1} /><stop offset="0.55" stopColor="#F8D09A" stopOpacity={0.42} /><stop offset="1" stopColor="#F5BC82" stopOpacity={0.42} />
          </linearGradient>
          <rect x={-320} y={-320} width={3520} height={1100} fill="url(#path-late-sky)" />
          <radialGradient id="path-late-sun"><stop offset="0" stopColor="#FFF3CF" /><stop offset="0.2" stopColor="#FFEDBE" stopOpacity={0.95} /><stop offset="0.24" stopColor="#FFE3A4" stopOpacity={0.5} /><stop offset="1" stopColor="#FFD992" stopOpacity={0} /></radialGradient>
          <circle cx={430} cy={350} r={380} fill="url(#path-late-sun)" />
        </g>
      ) : null}
    </g>
  );
};

export const ValleyLayer: FC<LayerProps> = (p) => {
  const {frame, time, values = {}} = p;
  const {S: C} = squareColors(time);
  const lit = time === 'evening';
  const k = time === 'day' ? lateOf(p) : 0;
  const row = (x0: number, x1: number, y: (x: number) => number, s: number, seed: string) => {
    const out = [];
    for (let x = x0, i = 0; x < x1; i++) {
      const w = 40 + random(`${seed}w${i}`) * 24;
      const h = 38 + random(`${seed}h${i}`) * 22;
      out.push(<g key={i} transform={`translate(${x} ${y(x)}) scale(${s})`}><House C={C} x={0} y={0} w={w} h={h} k={i * 3 + seed.length} dome={random(`${seed}d${i}`) > 0.75} lit={lit} /></g>);
      x += (w + 4 + random(`${seed}g${i}`) * 22) * s;
    }
    return <g>{out}</g>;
  };
  const f = SMALL_FERRY;
  const ashore = Math.round(Math.max(0, Math.min(8, values.dock_cargo ?? 0)));
  return (
    <g>
      <Part d="M -320 760 V 560 C -60 520 200 560 460 590 C 760 624 980 650 1300 652 C 1600 650 1820 600 2100 566 C 2450 530 2800 500 3200 520 V 760 Z" c={C.hillFar} w={2.6} />
      {row(-60, 420, (x) => 604 + x * 0.05, 0.95, 'va')}
      {row(1960, 2500, (x) => 628 - (x - 1960) * 0.05, 0.95, 'vbb')}
      <Cypress C={C} x={520} y={632} h={52} /><Cypress C={C} x={1880} y={634} h={56} />
      {/* البحيرة من أعلى */}
      <Part d="M -320 1300 V 660 C -40 640 260 668 560 660 C 900 640 1500 640 1880 658 C 2160 666 2500 650 3200 664 V 1300 Z" c={C.hill} w={2.4} />
      <linearGradient id="path-late-air" x1={0} y1={0} x2={0} y2={1}><stop offset="0" stopColor="#F2A661" stopOpacity={0} /><stop offset="0.22" stopColor="#F2A661" stopOpacity={0.17} /></linearGradient>
      <linearGradient id={`path-lake-${time}`} x1={0} y1={0} x2={0} y2={1}><stop offset="0" stopColor={C.lakeTop} /><stop offset="1" stopColor={C.lakeLow} /></linearGradient>
      <path d="M 300 760 C 380 700 700 676 1160 674 C 1640 672 2040 700 2110 752 C 2170 806 1960 868 1660 894 C 1300 920 860 926 600 896 C 380 872 230 818 300 760 Z" fill={`url(#path-lake-${time})`} stroke={C.lakeLine} strokeWidth={7} />
      {Array.from({length: 26}, (_, i) => {
        const a = random(`pl${i}`) * Math.PI * 2;
        const r = Math.sqrt(random(`pr${i}`)) * 0.84;
        const g = wave(frame, 3.6 + (i % 5) * 0.6, i * 0.17);
        return <path key={i} d={`M ${1200 + Math.cos(a) * r * 860 + g * 5} ${790 + Math.sin(a) * r * 104} q 20 -5 42 0`} stroke={C.lakeLine} strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.4 + g * 0.2} />;
      })}
      {/* لمعان الشمس على الماء */}
      {lit || k > 0 ? Array.from({length: 11}, (_, i) => {
        const len = 34 + random(`sh${i}`) * 90;
        return <path key={i} d={`M ${(lit ? 1010 : 640) + (random(`sx${i}`) - 0.5) * 130 - len / 2 + wave(frame, 3 + (i % 3), i * 0.21) * 7} ${702 + i * 15} h ${len}`} stroke="#FFEFC4" strokeWidth={5} strokeLinecap="round" opacity={0.6 * (lit ? 1 : k)} />;
      }) : null}
      <g transform={`translate(${f.x - FERRY.x * f.s} ${f.y - WATER.near * f.s}) scale(${f.s})`}><Ferry frame={frame} time={time} load={values.ferry_load ?? 0} /></g>
      {/* الرصيف وما أُنزل عليه */}
      <Part d={`M ${f.x - 220} ${f.y + 34} H ${f.x + 250} L ${f.x + 262} ${f.y + 56} H ${f.x - 232} Z`} c={C.stone} w={2.8} />
      <path d={[-190, -80, 40, 150, 230].map((d) => `M ${f.x + d} ${f.y + 56} v 22`).join(' ')} stroke={C.woodDark.base} strokeWidth={8} strokeLinecap="round" />
      {Array.from({length: ashore}, (_, i) => {
        const Item = i % 3 === 1 ? Crate : FlourSack;
        const top = i > 4;
        return <g key={i} transform={`translate(${f.x + 70 + (top ? (i - 5) * 36 + 18 : i * 36)} ${f.y + (top ? 16 : 46)}) scale(0.16)`}><Item frame={frame} /></g>;
      })}
      {/* الضفة القريبة والبلدة تحتنا */}
      <Part d="M -320 1400 V 850 C 40 850 260 880 520 916 C 760 944 960 900 1130 900 C 1300 900 1560 930 1760 900 C 2060 860 2500 830 3200 830 V 1400 Z" c={C.hill} w={2.4} />
      {row(-80, 720, (x) => 926 + x * 0.05, 1.3, 'vc1')}
      {row(1580, 2360, (x) => 962 - (x - 1580) * 0.06, 1.3, 'vdd')}
      <Cypress C={C} x={770} y={982} h={86} /><Bush C={C} x={860} y={960} r={20} /><Bush C={C} x={1490} y={960} r={22} />
      {row(-140, 640, (x) => 1030 + x * 0.04, 1.6, 'vee2')}
      {row(1700, 2400, () => 1046, 1.6, 'vf12')}
      <Cypress C={C} x={1640} y={1060} h={104} /><Cypress C={C} x={720} y={1066} h={96} />
      {k > 0 ? <rect x={-320} y={500} width={3520} height={900} fill="url(#path-late-air)" opacity={k} /> : null}
    </g>
  );
};
