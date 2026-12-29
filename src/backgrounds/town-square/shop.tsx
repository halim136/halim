/** مخبز سُنبلة: الواجهة خلف الجميع، والطاولة بين back وfront. اللافتة المعلّقة على الدعامة اليسرى تنقلب مع values.sign. */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {LIGHT} from '../colors';
import {Bread} from '../props/bread';
import {archD, el, FONT, Glow, rr, wave} from '../radio-studio/kit';
import type {LayerProps} from '../types';
import {squareColors} from './colors';
import type {SquareColors} from './colors';
import {COUNTER, SHOP, SIGN} from './geom';

/** وجوه اللافتة بترتيب المشهد 8. القيمة 3 تعود إلى الأول. */
export const SIGN_TEXT: string[][] = [['خبز اليوم'], ['خبز قريباً'], ['كان عندنا', 'خبز!']];

const Sign: FC<{C: SquareColors; v: number; frame: number}> = ({C, v, frame}) => {
  const {x, y, w, h} = SIGN;
  const at = Math.max(0, v);
  const face = SIGN_TEXT[Math.round(at) % SIGN_TEXT.length];
  const part = at - Math.floor(at);
  const turn = Math.cos(part * Math.PI);
  const sx = Math.max(0.05, Math.abs(turn));
  const swing = wave(frame, 5) * 0.8 + Math.sin(part * Math.PI * 2) * 5;
  const size = face.length > 1 ? 66 : 68;
  return (
    <g>
      <Part d={rr(x - 190, y - 172, 380, 20, 8)} c={C.gateRail} w={3.6} />
      <g transform={`rotate(${swing} ${x} ${y - 162})`}>
        <g transform={`translate(${x} 0) scale(${sx.toFixed(4)} 1)`}>
          <path d={`M ${-w / 2 + 34} ${y - 158} V ${y - h / 2 + 8} M ${w / 2 - 34} ${y - 158} V ${y - h / 2 + 8}`} stroke={C.S.dark.base} strokeWidth={6} strokeDasharray="13 5" />
          <Part d={rr(-w / 2, y - h / 2, w, h, 18)} c={C.S.wood} w={4.6} />
          <path d={rr(-w / 2 + 14, y - h / 2 + 14, w - 28, h - 28, 11)} fill={C.S.cream.light} stroke={C.S.wood.line} strokeWidth={2.6} />
          <g opacity={sx > 0.12 ? 1 : 0}>
            {face.map((t, i) => (
              <text key={t} x={0} y={y + 24 + (face.length > 1 ? (i - 0.5) * 72 : 0)} direction="rtl" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={C.S.dark.line}>{t}</text>
            ))}
          </g>
        </g>
      </g>
    </g>
  );
};

/** كمية الخبز المعروض: values.bread من 0 إلى 1، والافتراضي 1. */
const stock = (values: Record<string, number>): number => Math.max(0, Math.min(1, values.bread ?? 1));

export const ShopLayer: FC<LayerProps> = ({frame, time, values = {}}) => {
  const C = squareColors(time);
  const {S, Q} = C;
  const {x1, in0, in1, inTop, roof} = SHOP;
  const lit = time === 'evening';
  const n = 9;
  const aw = (in1 - in0 + 90) / n;
  const shelf = Math.round(stock(values) * 6);
  return (
    <g>
      {/* الجدار بفتحته */}
      <rect x={in0 - 10} y={inTop - 60} width={in1 - in0 + 20} height={980} fill={Q.bakeIn.base} />
      <linearGradient id={`shop-in-${time}`} x1={0} y1={0} x2={0} y2={1}><stop offset="0" stopColor={Q.bakeIn.line} stopOpacity={0.6} /><stop offset="0.5" stopColor={Q.bakeIn.line} stopOpacity={0} /></linearGradient>
      <rect x={in0 - 10} y={inTop - 60} width={in1 - in0 + 20} height={980} fill={`url(#shop-in-${time})`} />
      {/* فرن على اليمين ورفوف على اليسار */}
      <Part d={archD(880, 1080, 700, 120, 1200)} c={S.stoneRose} w={3.4} />
      <path d={archD(916, 1044, 740, 70, 900)} fill={Q.bakeIn.line} />
      <Glow id={`oven-${time}`} x={980} y={860} r={150 + wave(frame, 1.7) * 6} c={Q.fire} o={0.95} />
      <path d={`M 936 896 Q ${948 + wave(frame, 0.9) * 4} 838 966 880 Q ${980 + wave(frame, 0.8, 0.3) * 5} 812 996 878 Q ${1012 + wave(frame, 1, 0.6) * 4} 846 1024 896 Z`} fill={Q.fire} />
      {[560, 760].map((y, r) => (
        <g key={y}>
          {[0, 1, 2].map((i) => (r * 3 + i < shelf ? <g key={i} transform={`translate(${486 + i * 100} ${y}) scale(0.5)`}><Bread frame={frame} /></g> : null))}
          <Part d={rr(in0 - 6, y, 330, 16, 4)} c={Q.shelf} w={3} />
        </g>
      ))}
      {lit ? <Glow id="shop-lamp" x={740} y={480} r={460} c={C.lamp} o={0.5} /> : null}
      <Part d={`M -320 1240 V ${roof} H ${x1} V 1240 H ${in1} V ${inTop - 40} H ${in0} V 1240 Z`} c={Q.bake} w={4} />
      <Part d={rr(-340, roof - 34, x1 + 366, 46, 10)} c={S.stoneRose} w={3.6} />
      {[in0 - 34, in1].map((x) => Array.from({length: 6}, (_, i) => <Part key={`${x}${i}`} d={rr(x + (i % 2 ? 0 : -8) * (x === in1 ? -1 : 1), inTop + 40 + i * 150, i % 2 ? 34 : 42, 142, 6)} c={i % 2 ? S.stoneRose : S.stone} w={3} />))}
      <Part d={`M -320 1240 V 1150 H ${in0 - 34} V 1240 Z M ${in1 + 34} 1240 V 1150 H ${x1} V 1240 Z`} c={S.stoneRose} w={3.2} />
      {/* لوح الاسم */}
      <Part d={rr(470, 84, 560, 126, 20)} c={S.sign} w={4.4} />
      <path d={rr(484, 98, 532, 98, 12)} fill="none" stroke={S.brass.light} strokeWidth={3.4} />
      <text x={750} y={174} direction="rtl" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={78} fill={LIGHT.signText}>مخبز سُنبلة</text>
      {/* المظلة */}
      {Array.from({length: n}, (_, i) => {
        const x0 = in0 - 45 + i * aw;
        const k0 = in0 - 10 + (i * (in1 - in0 + 20)) / n;
        const k1 = in0 - 10 + ((i + 1) * (in1 - in0 + 20)) / n;
        return <Part key={i} d={`M ${k0} 226 H ${k1} L ${x0 + aw} 318 Q ${x0 + aw / 2} 352 ${x0} 318 Z`} c={i % 2 ? Q.awnAlt : Q.awn} w={3.4} />;
      })}
      {/* مصباح الدعامة وأصيص عند القدم */}
      <Sign C={C} v={values.sign ?? 0} frame={frame} />
      <g transform="translate(120 1262)">
        {[-34, 0, 34].map((d, i) => <g key={d}><path d={`M ${d * 0.4} -96 Q ${d} -140 ${d * 1.5} ${-190 - (i % 2) * 26}`} stroke={S.leaf.base} strokeWidth={8} fill="none" strokeLinecap="round" /><Part d={el(d * 1.5, -196 - (i % 2) * 26, 25, 23)} c={{base: Q.flower[i], shade: Q.flower[i], light: Q.flower[2], line: S.houseLine}} g={false} w={3} /></g>)}
        <Part d="M -66 -104 H 66 L 48 0 H -48 Z" c={S.clay} w={3.8} /><Part d={rr(-74, -122, 148, 26, 8)} c={S.clay} w={3.6} />
      </g>
    </g>
  );
};

/** أماكن الأرغفة على الطاولة. وسطها ويمينها فارغان للبصلة والأدوات. */
const LOAVES: [number, number][] = [[470, 0], [650, 0], [560, 1], [480, 1], [640, 1], [562, 2]];
export const CounterLayer: FC<LayerProps> = ({frame, time, values = {}}) => {
  const {S, Q} = squareColors(time);
  const {x0, x1, top, base} = COUNTER;
  const n = Math.round(stock(values) * LOAVES.length);
  return (
    <g>
      <ellipse cx={(x0 + x1) / 2} cy={base + 2} rx={(x1 - x0) / 2 + 40} ry={20} fill="#3A2230" opacity={0.15} />
      <Part d={`M ${x0 + 14} ${top + 30} H ${x1 - 14} V ${base} H ${x0 + 14} Z`} c={S.wood} w={4.2}>
        {[1, 2, 3].map((i) => <path key={i} d={`M ${x0 + (i * (x1 - x0)) / 4} ${top + 60} V ${base}`} stroke={S.wood.line} strokeWidth={3} opacity={0.6} />)}
        <path d={`M ${x0} ${base - 26} H ${x1} V ${base} H ${x0} Z`} fill={S.wood.shade} />
      </Part>
      <Part d={`M ${x0 + 30} ${top + 24} H ${x1 - 30} V ${top + 120} ${Array.from({length: 6}, (_, i) => `q ${-(x1 - x0 - 60) / 12} 40 ${-(x1 - x0 - 60) / 6} 0`).join(' ')} Z`} c={Q.awnAlt} w={3.6}>
        <path d={`M ${x0} ${top + 92} H ${x1}`} stroke={Q.awn.base} strokeWidth={14} />
      </Part>
      <Part d={rr(x0, top, x1 - x0, 36, 9)} c={S.woodTop} w={4.4} />
      {n > 0 ? (
        <g>
          {LOAVES.slice(0, n).map(([x, r], i) => <g key={i} transform={`translate(${x} ${top - 12 - r * 46})`}><Bread frame={frame} /></g>)}
          <Part d={`M ${x0 + 10} ${top - 34} H ${x0 + 384} L ${x0 + 366} ${top + 4} H ${x0 + 28} Z`} c={S.woodTop} w={3.8} />
        </g>
      ) : null}
    </g>
  );
};

const LEAVES: [number, number, number, number][] = [[2905, 30, 100, 1.4], [2850, 60, 70, 1.4], [2800, 40, 120, 1.3], [2760, 74, 90, 1.2], [2712, 50, 60, 1.1], [2680, 66, 100, 1], [2880, 110, 85, 1.3], [2830, 100, 110, 1.2]];
export const FrontLayer: FC<LayerProps> = ({frame, time}) => {
  const {S, Q} = squareColors(time);
  return (
    <g transform={`rotate(${wave(frame, 7) * 0.7} 3100 0)`}>
      <path d="M 3150 -20 C 2980 30 2820 40 2670 50 M 3100 40 C 2980 60 2920 70 2860 100" fill="none" stroke={S.woodDark.base} strokeWidth={11} strokeLinecap="round" />
      {LEAVES.map(([x, y, a, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a - 90 + wave(frame, 5, i * 0.13) * 2}) scale(${s})`}>
          <Part d="M 0 0 C -24 10 -30 44 0 78 C 30 44 24 10 0 0 Z" c={S.leaf} w={3.4} />
          {i % 2 ? <g>{[-13, 13].map((d) => <circle key={d} cx={d} cy={16} r={13} fill={Q.flower[(i + (d > 0 ? 1 : 0)) % 3]} />)}<circle cx={0} cy={4} r={13} fill={Q.flower[1]} /></g> : null}
        </g>
      ))}
    </g>
  );
};
