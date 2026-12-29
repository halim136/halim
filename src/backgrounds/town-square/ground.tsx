/** الجدار الحجري والدرج والأرض والنافورة والأكشاك وعمود البوق. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Part} from '../../characters/_rig/paint';
import {Birds} from '../props/birds';
import {HornNew} from '../props/horn_new';
import {HornOld} from '../props/horn_old';
import {archD, el, Glow, rr, wave} from '../radio-studio/kit';
import type {LayerProps} from '../types';
import {squareColors} from './colors';
import type {SquareColors} from './colors';
import {FOUNTAIN, HORIZON, POLE, STAIR, WALL} from './geom';

type P = {C: SquareColors; frame: number; time: LayerProps['time']};

const Paving: FC<P> = ({C}) => {
  const px = (u: number, y: number): number => 1440 + ((u - 1440) * (y - HORIZON)) / (1480 - HORIZON);
  const rows = [WALL.base, WALL.base + 52, WALL.base + 128, WALL.base + 236, WALL.base + 390, 1800];
  return (
    <g>
      <rect x={-320} y={WALL.base} width={3520} height={700} fill={C.joint} />
      {rows.slice(0, -1).flatMap((y0, r) => Array.from({length: 32}, (_, i) => {
        const y1 = rows[r + 1];
        const u = -2700 + i * 260 + (r % 2) * 130;
        return <path key={`${r}-${i}`} d={`M ${px(u + 5, y0)} ${y0 + 3} L ${px(u + 255, y0)} ${y0 + 3} L ${px(u + 255, y1)} ${y1 - 3} L ${px(u + 5, y1)} ${y1 - 3} Z`} fill={C.pave[Math.floor(random(`sq${r}/${i}`) * 4)]} />;
      }))}
    </g>
  );
};

/** نبتة متدلية من أعلى الجدار. */
const Vine: FC<{C: SquareColors; x: number; n: number; bloom?: boolean}> = ({C, x, n, bloom}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const a = random(`v${x}${i}`);
      const y = WALL.top + 6 + random(`w${x}${i}`) * 34 * (1 + (i % 3));
      return <Part key={i} d={el(x + (i - n / 2) * 22, y, 24 + a * 12, 18 + a * 10)} c={i % 3 ? C.S.leaf : C.S.tree} w={2.6} />;
    })}
    {bloom ? Array.from({length: n}, (_, i) => <circle key={i} cx={x + (random(`f${x}${i}`) - 0.5) * n * 22} cy={WALL.top + 10 + random(`g${x}${i}`) * 80} r={8} fill={C.Q.flower[i % 3]} />) : null}
  </g>
);

const BackWall: FC<P> = ({C, time}) => {
  const {x0, x1, tx0, tx1, bottom, top, n} = STAIR;
  const niche = (x: number) => (
    <g key={x}>
      <Part d={archD(x - 74, x + 74, 890, 74, WALL.base - 40)} c={C.S.stone} w={3} />
      <path d={archD(x - 54, x + 54, 894, 54, WALL.base - 40)} fill={C.Q.wall.line} opacity={0.28} />
    </g>
  );
  return (
    <g>
      <Part d={`M 900 ${WALL.base + 6} V ${WALL.top} H 3200 V ${WALL.base + 6} Z`} c={C.Q.wall} w={3}>
        {Array.from({length: 46}, (_, i) => {
          const x = 1040 + random(`mx${i}`) * 1900;
          const y = WALL.top + 60 + Math.floor(random(`my${i}`) * 7) * 72;
          return <path key={i} d={rr(x, y, 90 + random(`mw${i}`) * 70, 50, 10)} fill={i % 2 ? C.Q.wall.light : C.Q.wallMark} opacity={0.5} />;
        })}
        <path d={`M 900 ${WALL.top + 26} H 3200 V ${WALL.top + 46} H 900 Z`} fill={C.Q.wall.line} opacity={0.18} />
      </Part>
      {niche(1212)}{niche(2068)}{niche(2560)}
      {/* الدرج: فتحة في الجدار ودرجات تضيق إلى أعلى */}
      <path d={`M ${x0} ${bottom} L ${tx0} ${top} V ${WALL.top - 4} H ${tx1} V ${top} L ${x1} ${bottom} Z`} fill={C.S.hill.base} />
      {Array.from({length: n}, (_, i) => {
        const k0 = i / n;
        const y0 = top + (bottom - top) * Math.pow(k0, 1.12);
        const y1 = top + (bottom - top) * Math.pow((i + 1) / n, 1.12);
        const a = (y: number) => (y - top) / (bottom - top);
        const L = (y: number) => tx0 + (x0 - tx0) * a(y);
        const R = (y: number) => tx1 + (x1 - tx1) * a(y);
        const mid = y0 + (y1 - y0) * 0.42;
        return (
          <g key={i}>
            <path d={`M ${L(y0)} ${y0} H ${R(y0)} L ${R(mid)} ${mid} H ${L(mid)} Z`} fill={C.pave[2]} />
            <path d={`M ${L(mid)} ${mid} H ${R(mid)} L ${R(y1)} ${y1} H ${L(y1)} Z`} fill={C.S.blockShade} />
            <path d={`M ${L(mid)} ${mid} H ${R(mid)}`} stroke={C.S.stone.line} strokeWidth={2.4} opacity={0.7} />
          </g>
        );
      })}
      {([[x0, tx0, -1], [x1, tx1, 1]] as const).map(([b, t, s]) => (
        <g key={s}>
          <Part d={`M ${b} ${bottom + 8} L ${t} ${top} V ${top - 62} L ${b} ${bottom - 96} Z`} c={C.S.stoneRose} w={3} />
          <Part d={`M ${b} ${bottom - 92} L ${t} ${top - 58} H ${t + s * 34} L ${b + s * 46} ${bottom - 92} Z`} c={C.S.stone} w={3} />
          <Part d={rr(s < 0 ? b - 46 : b, bottom - 96, 46, 106, 6)} c={C.S.stone} w={3.2} />
          <Part d={rr(s < 0 ? b - 54 : b - 8, bottom - 112, 62, 24, 6)} c={C.S.stoneRose} w={3.2} />
          <Part d={rr(s < 0 ? t - 44 : t - 4, WALL.top - 74, 48, 100, 6)} c={C.S.stone} w={3} />
        </g>
      ))}
      {/* حافة الجدار */}
      {[[1060, tx0 - 44], [tx1 + 44, 3200]].map(([a, b]) => <Part key={a} d={rr(a, WALL.top - 14, b - a, 34, 8)} c={C.S.stone} w={3.2} />)}
      <Vine C={C} x={1880} n={9} bloom /><Vine C={C} x={2790} n={8} bloom /><Vine C={C} x={1290} n={5} />
      {time === 'evening' ? <Glow id="sq-stair" x={1560} y={760} r={330} c={C.lamp} o={0.3} /> : null}
    </g>
  );
};

const Fountain: FC<P> = ({C, frame}) => {
  const {x, y} = FOUNTAIN;
  const run = -(frame * 5) % 46;
  const jets = [-1, 1].flatMap((s) => [[60, 128], [104, 196]].map(([a, b]) => `M ${x + s * a} ${y - 300} Q ${x + s * (b + 6)} ${y - 280} ${x + s * b} ${y - 108}`)).join(' ');
  const top = [-1, 1].map((s) => `M ${x} ${y - 420} Q ${x + s * 46} ${y - 440} ${x + s * 58} ${y - 318}`).join(' ');
  return (
    <g>
      <ellipse cx={x} cy={y + 4} rx={300} ry={34} fill="#3A2230" opacity={0.13} />
      <Part d={`M ${x - 262} ${y - 116} H ${x + 262} C ${x + 262} ${y - 40} ${x + 246} ${y} ${x + 226} ${y + 8} C ${x + 100} ${y + 30} ${x - 100} ${y + 30} ${x - 226} ${y + 8} C ${x - 246} ${y} ${x - 262} ${y - 40} ${x - 262} ${y - 116} Z`} c={C.S.stone} w={4}>
        <path d={`M ${x - 262} ${y - 40} C ${x - 100} ${y - 10} ${x + 100} ${y - 10} ${x + 262} ${y - 40}`} fill="none" stroke={C.S.stoneRose.shade} strokeWidth={16} opacity={0.8} />
      </Part>
      <Part d={el(x, y - 118, 280, 46)} c={C.S.stoneRose} w={4} />
      <path d={el(x, y - 114, 248, 34)} fill={C.Q.water.base} stroke={C.Q.water.line} strokeWidth={2.6} />
      {[-150, -40, 96].map((d, i) => <path key={d} d={`M ${x + d + wave(frame, 3, i * 0.3) * 8} ${y - 108 + (i % 2) * 12} q 28 -8 56 0`} stroke={C.S.lakeLine} strokeWidth={4} fill="none" strokeLinecap="round" />)}
      <Part d={`M ${x - 34} ${y - 104} C ${x - 40} ${y - 170} ${x - 18} ${y - 220} ${x - 22} ${y - 300} H ${x + 22} C ${x + 18} ${y - 220} ${x + 40} ${y - 170} ${x + 34} ${y - 104} Z`} c={C.S.stone} w={3.8} g="right" />
      <Part d={`M ${x - 132} ${y - 318} H ${x + 132} C ${x + 120} ${y - 268} ${x + 60} ${y - 252} ${x} ${y - 252} C ${x - 60} ${y - 252} ${x - 120} ${y - 268} ${x - 132} ${y - 318} Z`} c={C.S.stone} w={3.8} />
      <Part d={el(x, y - 318, 134, 21)} c={C.S.stoneRose} w={3.6} /><path d={el(x, y - 316, 114, 14)} fill={C.Q.water.base} />
      <Part d={`M ${x - 13} ${y - 316} L ${x - 9} ${y - 392} H ${x + 9} L ${x + 13} ${y - 316} Z`} c={C.S.stone} w={3.4} /><Part d={el(x, y - 402, 20, 18)} c={C.S.stoneRose} w={3.4} />
      <g fill="none" strokeLinecap="round">
        <path d={`${jets} ${top}`} stroke={C.Q.water.light} strokeWidth={11} opacity={0.75} />
        <path d={`${jets} ${top}`} stroke="#FFFFFF" strokeWidth={4} opacity={0.6} strokeDasharray="22 24" strokeDashoffset={run} />
      </g>
    </g>
  );
};

/** كشك سوق: مظلة مخططة وطاولة سلال. x منتصفه. */
const Stall: FC<{C: SquareColors; x: number; y: number; w: number; a: 'awn' | 'teal'; top: number; seed: string}> = ({C, x, y, w, a, top, seed}) => {
  const L = x - w / 2;
  const n = 6;
  const sw = (w + 48) / n;
  return (
    <g>
      <ellipse cx={x} cy={y + 4} rx={w * 0.6} ry={18} fill="#3A2230" opacity={0.12} />
      {[L + 10, L + w - 24].map((px) => <Part key={px} d={rr(px, top + 40, 14, y - top - 40, 4)} c={C.S.wood} w={3} g="right" />)}
      <path d={`M ${L + 20} ${top + 60} H ${L + w - 20} V ${y - 190} H ${L + 20} Z`} fill={C.Q.bakeIn.base} opacity={0.35} />
      {Array.from({length: n}, (_, i) => {
        const x0 = L - 24 + i * sw;
        const k0 = L + 14 + (i * (w - 28)) / n;
        const k1 = L + 14 + ((i + 1) * (w - 28)) / n;
        return <Part key={i} d={`M ${k0} ${top} H ${k1} L ${x0 + sw} ${top + 92} Q ${x0 + sw / 2} ${top + 128} ${x0} ${top + 92} Z`} c={i % 2 ? C.Q.awnAlt : C.Q[a]} w={3} />;
      })}
      {/* سلال */}
      {[0, 1, 2].map((i) => {
        const bx = L + (w * (i + 0.5)) / 3;
        const r = w / 6 - 8;
        return (
          <g key={i}>
            {Array.from({length: 5}, (_, j) => <Part key={j} d={el(bx + (j - 2) * r * 0.42, y - 236 - (j % 2) * 14, r * 0.32)} c={{base: C.Q.fruit[(i + seed.length) % 4], shade: C.Q.fruit[(i + seed.length) % 4], light: C.S.cream.base, line: C.S.houseLine}} g={false} w={2.6} />)}
            <Part d={`M ${bx - r} ${y - 232} H ${bx + r} L ${bx + r * 0.8} ${y - 188} H ${bx - r * 0.8} Z`} c={C.S.woodTop} w={2.8} />
          </g>
        );
      })}
      <Part d={rr(L - 6, y - 192, w + 12, 22, 5)} c={C.S.woodTop} w={3.2} />
      <Part d={`M ${L} ${y - 170} H ${L + w} V ${y - 10} H ${L} Z`} c={C.Q.awnAlt} w={3.2}>
        <path d={`M ${L} ${y - 60} H ${L + w}`} stroke={C.Q[a].base} strokeWidth={18} />
      </Part>
    </g>
  );
};

/** عمود الإذاعة. flags.horn_new يضع البوق الجديد مكان القديم. */
const HornPole: FC<P & {flags: Record<string, boolean>; values: Record<string, number>}> = ({C, frame, flags, values}) => {
  const {x, top, base} = POLE;
  const R = C.gateRail;
  return (
    <g>
      <Part d={rr(x - 12, top, 24, base - top, 5)} c={R} w={3.6} g="right" />
      <Part d={`M ${x - 46} ${base + 4} C ${x - 36} ${base - 44} ${x - 18} ${base - 54} ${x - 14} ${base - 88} H ${x + 14} C ${x + 18} ${base - 54} ${x + 36} ${base - 44} ${x + 46} ${base + 4} Z`} c={R} w={3.6} />
      <path d={`M ${x + 12} ${top + 10} C ${x + 60} ${top + 60} ${x + 18} ${top + 160} ${x + 14} ${top + 260}`} fill="none" stroke={C.S.dark.base} strokeWidth={6} strokeLinecap="round" />
      <Part d={rr(x - 92, top - 8, 184, 20, 7)} c={R} w={3.6} />
      <path d={`M ${x - 76} ${top + 12} Q ${x - 14} ${top + 20} ${x - 10} ${top + 76} M ${x + 76} ${top + 12} Q ${x + 14} ${top + 20} ${x + 10} ${top + 76}`} fill="none" stroke={R.line} strokeWidth={8} strokeLinecap="round" />
      {flags.horn_new ? (
        <g transform={`translate(${x - 14} ${top - 6}) scale(0.72)`}>
          <g transform="scale(-1 1)"><HornNew frame={frame} /></g>
          <g transform="translate(-125 -389)"><Birds id="birds-new" n={values.birds ?? 0} frame={frame} rx={38} ry={174} tilt={20} s={1.16} /></g>
        </g>
      ) : <g transform={`translate(${x} ${top - 6})`}><HornOld frame={frame} values={{birds: values.birds ?? 5}} /></g>}
    </g>
  );
};

export const GroundLayer: FC<LayerProps> = ({frame, time, flags = {}, values = {}}) => {
  const C = squareColors(time);
  const p = {C, frame, time};
  return (
    <g>
      <BackWall {...p} />
      <Paving {...p} />
      <Stall C={C} x={2790} y={1262} w={270} a="teal" top={724} seed="ab" />
      <Stall C={C} x={2492} y={1284} w={250} a="awn" top={760} seed="abc" />
      <HornPole {...p} flags={flags} values={values} />
      <Fountain {...p} />
    </g>
  );
};
