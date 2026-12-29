/** الطريق الجبلي: أرض منبسطة واسعة وسور حجري منخفض من جهة الوادي، وسفح الجبل على اليمين، والحصيات الثلاث، وصخرة الجلوس. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Part} from '../../characters/_rig/paint';
import {mix} from '../../characters/colors/tone';
import {deep} from '../colors';
import {el, rr, wave} from '../radio-studio/kit';
import {Bush} from '../radio-studio/view';
import {squareColors, squareProps} from '../town-square/colors';
import type {SquareColors} from '../town-square/colors';
import type {LayerProps} from '../types';
import {lateOf} from './view';

export const WALL_TOP = 1064;
export const EDGE = 1186;
export const BIRTH = {x: 1840, y: 1480} as const;
/** سطح المقعد: 215 فوق الأرض، ليطابق حركة sit لتالة ونوير. */
export const ROCK = {x: 880, top: 1262, base: 1474} as const;

/** مضلع صخري بزوايا ملساء قليلاً. */
const crag = (pts: [number, number][], r = 16): string => {
  const n = pts.length;
  const to = (a: [number, number], b: [number, number]): string => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = Math.min(0.45, r / d);
    return `${(a[0] + (b[0] - a[0]) * k).toFixed(1)} ${(a[1] + (b[1] - a[1]) * k).toFixed(1)}`;
  };
  return `${pts.map((p, i) => `${i ? 'L' : 'M'} ${to(p, pts[(i + n - 1) % n])} Q ${p[0]} ${p[1]} ${to(p, pts[(i + 1) % n])}`).join(' ')} Z`;
};
const SLOPE = crag([[2070, 1340], [2130, 1240], [2200, 1196], [2214, 1094], [2292, 1050], [2314, 942], [2392, 900], [2406, 792], [2472, 740], [2490, 636], [2562, 590], [2582, 464], [2662, 400], [2684, 256], [2762, 190], [2792, 40], [2850, -20], [2880, -320], [3260, -320], [3260, 1340]]);

const pathColors = (p: LayerProps): SquareColors => {
  const C = squareColors(p.time);
  const k = p.time === 'day' ? lateOf(p) : 0;
  return k > 0 ? deep(C, (h) => mix(h, '#DE8F52', 0.2 * k)) : C;
};

const Tuft: FC<{C: SquareColors; x: number; y: number; s: number; f: number; flower?: number}> = ({C, x, y, s, f, flower}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-26, -10, 8, 24].map((a, i) => <path key={a} d={`M ${a * 0.4} 0 Q ${a * 0.7} -24 ${a + wave(f, 4, i * 0.2 + x) * 3} ${-44 - (i % 2) * 14} Q ${a * 0.9 + 6} -20 ${a * 0.4 + 8} 0 Z`} fill={i % 2 ? C.S.leaf.base : C.S.tree.base} stroke={C.S.tree.line} strokeWidth={2.2} strokeLinejoin="round" />)}
    {flower === undefined ? null : [-22, 14].map((a) => <circle key={a} cx={a} cy={-56} r={9} fill={C.Q.flower[flower]} stroke={C.S.houseLine} strokeWidth={2} />)}
  </g>
);

export const PathGroundLayer: FC<LayerProps> = (p) => {
  const {frame} = p;
  const C = pathColors(p);
  const {Q, S} = C;
  const k = p.time === 'day' ? lateOf(p) : 0;
  return (
    <g>
      {/* مرج لطيف الميل خلف السور */}
      <Part d="M -320 1300 V 1088 C 100 1070 500 1100 900 1096 C 1400 1084 1900 1100 3200 1076 V 1300 Z" c={Q.grass} w={2.6} />
      <Bush C={S} x={240} y={1098} r={26} /><Bush C={S} x={1330} y={1096} r={22} /><Bush C={S} x={1930} y={1100} r={28} />
      {/* سفح رجّاع */}
      <Part d={SLOPE} c={Q.rock} g="right" w={4}>
        <path d={crag([[2960, -320], [2900, -40], [2860, 120], [2890, 300], [2800, 440], [2830, 560], [2900, 700], [2820, 860], [2700, 930], [2730, 1060], [2620, 1160], [2600, 1340], [3260, 1340], [3260, -320]])} fill={Q.rock.shade} opacity={0.75} />
        {[[[2316, 944], [2392, 902], [2600, 930], [2540, 976], [2380, 990]], [[2212, 1096], [2292, 1052], [2560, 1086], [2470, 1130], [2290, 1140]], [[2474, 742], [2560, 760], [2620, 800], [2500, 812], [2410, 800]], [[2564, 592], [2610, 566], [2650, 620], [2560, 660], [2492, 640]], [[2664, 402], [2760, 390], [2790, 430], [2690, 470], [2584, 470]], [[2764, 192], [2830, 180], [2850, 230], [2760, 280], [2686, 262]]].map((q, i) => <path key={i} d={crag(q as [number, number][])} fill={Q.rock.light} opacity={0.85} />)}
        <path d="M 2380 990 L 2360 1046 M 2540 976 L 2570 1060 M 2290 1140 L 2270 1200 M 2470 1130 L 2500 1210 M 2620 800 L 2610 900 M 2690 470 L 2670 540 M 2760 280 L 2740 380" fill="none" stroke={Q.rock.line} strokeWidth={4} strokeLinecap="round" opacity={0.45} />
        {/* التجويف الذي يعيد الصدى */}
        <path d="M 2660 700 C 2640 610 2700 540 2770 548 C 2850 560 2870 650 2850 730 C 2790 760 2700 756 2660 700 Z" fill={Q.rockDark.line} opacity={0.55} />
        <path d="M 2690 700 C 2680 640 2720 590 2772 596 C 2824 606 2840 660 2826 716 C 2780 736 2720 732 2690 700 Z" fill={Q.rockDark.line} opacity={0.6} />
      </Part>
      {/* السور المنخفض من جهة الوادي */}
      {Array.from({length: 17}, (_, i) => {
        const x = -330 + i * 148;
        return (
          <g key={i}>
            {[0, 1].map((r) => <Part key={r} d={rr(x + r * 62 + random(`pw${i}${r}`) * 8, WALL_TOP + 34 + r * 48, 144 - random(`px${i}${r}`) * 12, 52, 12)} c={(i + r) % 4 === 1 ? S.stoneRose : (i + r) % 3 ? S.stone : Q.wall} w={3} />)}
          </g>
        );
      })}
      {Array.from({length: 13}, (_, i) => <Part key={i} d={rr(-330 + i * 194 + random(`pc${i}`) * 5, WALL_TOP, 188, 38, 13)} c={i % 3 === 1 ? S.stoneRose : S.stone} w={3.2} />)}
      {/* الأرض */}
      <Part d={`M -320 1800 V ${EDGE} C 300 ${EDGE - 14} 900 ${EDGE + 12} 1500 ${EDGE - 2} C 1900 ${EDGE - 10} 2050 ${EDGE + 10} 2140 ${EDGE + 34} C 2400 1262 2800 1290 3200 1280 V 1800 Z`} c={{base: Q.path, shade: Q.pathShade, light: Q.pathLight, line: C.joint}} g={false} w={3} />
      <path d={`M -320 ${EDGE + 2} C 300 ${EDGE - 12} 900 ${EDGE + 14} 1500 ${EDGE} C 1800 ${EDGE - 6} 1960 ${EDGE + 2} 2100 ${EDGE + 30} C 1800 ${EDGE + 40} 1300 ${EDGE + 34} 900 ${EDGE + 46} C 500 ${EDGE + 50} 60 ${EDGE + 34} -320 ${EDGE + 50} Z`} fill={Q.grass.base} />
      <path d="M -320 1590 C 200 1560 700 1604 1300 1586 C 1900 1570 2400 1600 3200 1560 V 1800 H -320 Z" fill={Q.grass.base} />
      {Array.from({length: 34}, (_, i) => <ellipse key={i} cx={random(`gx${i}`) * 2900} cy={1262 + random(`gy${i}`) * 300} rx={26 + random(`gw${i}`) * 60} ry={6 + random(`gh${i}`) * 8} fill={i % 2 ? Q.pathLight : Q.pathShade} opacity={0.75} />)}
      {/* الدرب الصاعد إلى الجبل */}
      <Part d="M 2170 1310 C 2360 1230 2600 1220 2760 1130 C 2840 1090 2900 1050 3200 1010 V 1110 C 3000 1130 2920 1170 2850 1220 C 2740 1290 2560 1310 2440 1350 Z" c={{base: Q.path, shade: Q.pathShade, light: Q.pathLight, line: C.joint}} g={false} w={3}>
        {[[2400, 1290], [2590, 1250], [2760, 1180], [2850, 1130]].map(([x, y], i) => <ellipse key={x} cx={x} cy={y} rx={34} ry={8} fill={i % 2 ? Q.pathLight : Q.pathShade} />)}
      </Part>
      {/* ظلال العصر الطويلة إلى اليمين */}
      {k > 0 ? <path d="M 560 1474 H 1230 C 1420 1486 1600 1500 1760 1530 C 1500 1550 1100 1530 700 1506 Z" fill="#7A4A3E" opacity={0.17 * k} /> : null}
      {/* صخور السفح ونبات قليل */}
      <Part d="M 2230 1330 C 2220 1250 2290 1200 2360 1206 C 2450 1200 2500 1270 2496 1336 C 2400 1352 2310 1350 2230 1330 Z" c={Q.rock} w={3.8} gloss="M 2262 1290 C 2270 1240 2320 1222 2366 1226 C 2330 1244 2300 1262 2290 1300 Z" />
      <Part d="M 2560 1376 C 2540 1240 2660 1180 2760 1200 C 2900 1190 2960 1280 2950 1384 C 2820 1408 2680 1404 2560 1376 Z" c={Q.rockDark} w={3.8} gloss="M 2600 1320 C 2600 1250 2670 1214 2740 1220 C 2690 1244 2650 1280 2640 1330 Z" />
      {/* الصخرة التي يربت عليها بَقْباق */}
      <Part d="M 1940 1446 C 1930 1390 1970 1350 2024 1356 C 2080 1350 2116 1396 2108 1446 C 2050 1460 1990 1458 1940 1446 Z" c={Q.rock} w={4} gloss="M 1964 1410 C 1970 1380 1996 1368 2026 1370 C 2004 1384 1992 1396 1988 1420 Z" />
      <Tuft C={C} x={2526} y={1366} s={1.25} f={frame} flower={0} /><Tuft C={C} x={2222} y={1340} s={0.9} f={frame} />
      <Tuft C={C} x={420} y={1246} s={0.95} f={frame} flower={1} /><Tuft C={C} x={1420} y={1244} s={0.85} f={frame} /><Tuft C={C} x={90} y={1262} s={1.1} f={frame} />
      <Tuft C={C} x={1660} y={1238} s={0.8} f={frame} flower={2} />
      <Tuft C={C} x={2700} y={960} s={0.9} f={frame} /><Tuft C={C} x={2450} y={920} s={0.7} f={frame} flower={1} />
    </g>
  );
};

type Track = [number, number, number][];
/** نقاط (x, y, ارتفاع القفزة قبل الوصول). كلها تنزل من السفح وتلتقي عند BIRTH. */
const RUN: Track[] = [
  [[2700, 690, 0], [2440, 960, 60], [2290, 1180, 70], [2130, 1330, 50], [1960, 1440, 30], [BIRTH.x + 38, BIRTH.y - 34, 0]],
  [[2560, 560, 0], [2360, 900, 80], [2210, 1130, 60], [1990, 1330, 60], [1730, 1420, 36], [1610, 1452, 10], [BIRTH.x - 38, BIRTH.y - 34, 0]],
  [[2760, 860, 0], [2470, 1160, 60], [2330, 1220, 40], [2080, 1500, 70], [1950, 1520, 16], [1830, 1496, 8], [BIRTH.x, BIRTH.y - 92, 46]],
];
const SHAPE = 'M -37 6 C -40 -18 -22 -34 2 -35 C 26 -36 40 -16 38 6 C 37 26 20 35 -2 35 C -24 35 -36 26 -37 6 Z';

/** pebbles: 0 لا شيء، 0..1 تتدحرج وتلتقي، 1 متلامسة، 1..2 ترتجف ثم تذوب في غبار لحظة ظهور بَقْباق عند birth. */
export const PebblesLayer: FC<LayerProps> = ({frame, values = {}}) => {
  const v = values.pebbles ?? 0;
  if (v <= 0 || v >= 2) return null;
  const merge = Math.max(0, v - 1);
  return (
    <g>
      {RUN.map((pts, i) => {
        const u = Math.max(0, Math.min(1, (Math.min(v, 1) - i * 0.07) / (0.86 - (i === 2 ? 0 : 0.04))));
        if (u <= 0) return null;
        const seg = pts.slice(1).map((q, j) => Math.hypot(q[0] - pts[j][0], q[1] - pts[j][1]));
        const total = seg.reduce((a, b) => a + b, 0);
        // تتباطأ عند الوصول
        let d = total * (1 - Math.pow(1 - u, 1.7));
        let j = 0;
        while (j < seg.length - 1 && d > seg[j]) { d -= seg[j]; j++; }
        const q = Math.min(1, d / seg[j]);
        const [a, b] = [pts[j], pts[j + 1]];
        const shake = merge > 0 ? Math.sin(frame * 2.1 + i * 2) * 5 * Math.min(1, merge * 3) : 0;
        const x = a[0] + (b[0] - a[0]) * q + shake;
        const y = a[1] + (b[1] - a[1]) * q - Math.sin(q * Math.PI) * b[2];
        const near = 0.72 + 0.28 * Math.min(1, Math.max(0, (y - 600) / 850));
        const s = near * (1 - 0.6 * Math.max(0, merge - 0.4) / 0.6);
        return (
          <g key={i} opacity={Math.min(1, (1 - merge) * 2.5)}>
            {y > 1300 ? <ellipse cx={x} cy={(i === 2 && j === pts.length - 2 ? BIRTH.y : a[1] + (b[1] - a[1]) * q + 34)} rx={38} ry={8} fill="#3A2230" opacity={0.18} /> : null}
            <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(((x - pts[pts.length - 1][0]) / 37) * 57.3).toFixed(1)}) scale(${s.toFixed(3)})`}>
              <Part d={SHAPE} c={squareProps.pebbles[i]} w={4.4} gloss={el(-12, -16, 13, 8)}><path d="M -40 10 C -14 20 14 0 40 10" fill="none" stroke={squareProps.pebbles[i].light} strokeWidth={5} /></Part>
            </g>
          </g>
        );
      })}
      {merge > 0 ? [-150, -92, -34, 34, 92, 150].map((d, i) => (
        <circle key={d} cx={BIRTH.x + d * (0.4 + merge * 0.9)} cy={BIRTH.y - 16 - merge * (30 + (i % 3) * 26)} r={(26 + (i % 3) * 9) * Math.sin(Math.min(1, merge) * Math.PI)} fill="#F3E8D0" opacity={0.92} />
      )) : null}
    </g>
  );
};

/** صخرة بمقعدين بين شخصيات back وfront، فيختبئ فُتات خلفها. */
export const RockLayer: FC<LayerProps> = (p) => {
  const C = pathColors(p);
  const {x, top, base} = ROCK;
  return (
    <g>
      <ellipse cx={x} cy={base} rx={400} ry={24} fill="#3A2230" opacity={0.15} />
      <Part d={crag([[x - 330, base + 6], [x - 392, base - 40], [x - 372, top + 76], [x - 300, top + 6], [x - 70, top - 4], [x - 30, top - 44], [x + 70, top - 38], [x + 104, top - 2], [x + 286, top + 8], [x + 356, top + 62], [x + 396, base - 60], [x + 340, base + 8], [x + 40, base + 14]], 34)}
        c={C.Q.rock} w={4.4}
        shade={crag([[x + 230, base + 30], [x + 204, top + 130], [x + 280, top + 60], [x + 290, top - 20], [x + 440, top], [x + 440, base + 30]])}>
        <path d={crag([[x - 372, top + 76], [x - 300, top], [x - 70, top - 6], [x - 30, top - 46], [x + 70, top - 40], [x + 104, top - 4], [x + 290, top + 4], [x + 280, top + 56], [x + 60, top + 40], [x - 180, top + 52]])} fill={C.Q.rock.light} opacity={0.8} />
        <path d={`M ${x - 120} ${top + 90} l 26 40 l -8 46 M ${x + 150} ${top + 120} l -22 34`} fill="none" stroke={C.Q.rock.line} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      </Part>
      <Tuft C={C} x={x - 392} y={base + 6} s={1.05} f={p.frame} flower={2} /><Tuft C={C} x={x + 392} y={base + 4} s={0.85} f={p.frame} />
    </g>
  );
};

const LEAVES: [number, number, number, number][] = [[-60, 40, 80, 1.5], [20, 76, 100, 1.4], [86, 36, 40, 1.35], [140, 84, 96, 1.25], [196, 44, 40, 1.2], [250, 78, 80, 1.05], [300, 56, 40, 0.95], [-30, 130, 120, 1.4], [50, 146, 95, 1.2]];
export const PathFrontLayer: FC<LayerProps> = (p) => {
  const C = pathColors(p);
  return (
    <g transform={`rotate(${wave(p.frame, 7) * 0.7} -260 0)`}>
      <path d="M -300 0 C -140 30 60 40 330 62 M -300 60 C -200 90 -100 110 0 150" fill="none" stroke={C.S.woodDark.base} strokeWidth={11} strokeLinecap="round" />
      {LEAVES.map(([x, y, a, s], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a - 90 + wave(p.frame, 5, i * 0.13) * 2}) scale(${s})`}><Part d="M 0 0 C -15 14 -16 52 0 84 C 16 52 15 14 0 0 Z" c={i % 3 ? C.S.leafGlass : C.S.leaf} w={3.4} /></g>)}
    </g>
  );
};
