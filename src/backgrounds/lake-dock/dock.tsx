/** الرصيف الحجري والسور والبوابة وحبل الإرساء. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Part} from '../../characters/_rig/paint';
import {Crate} from '../props/crate';
import {FlourSack} from '../props/flour_sack';
import {TestTable} from '../props/test_table';
import {Glow, rr} from '../radio-studio/kit';
import type {LayerProps} from '../types';
import {dockColors} from './colors';
import {EDGE, ferryAt, HORIZON, lineAbove} from './geom';
import {clamp01} from './math';

export const GATE = {x0: 1560, x1: 1830} as const;
export const TABLE = {x: 1010, y: 1530} as const;
/** البوابة منزلقة: تتحرك يميناً خلف العمود والسور، فلا تدور نحو الواقفين ولا فوق الماء. هذه مسافة الفتح الكامل. */
const GATE_SLIDE = GATE.x1 - GATE.x0 + 28;
const TOP = EDGE - 250;
const ROWS = [EDGE + 34, EDGE + 104, EDGE + 206, EDGE + 356, 1800];

const Paving: FC<{time: LayerProps['time']}> = ({time}) => {
  const C = dockColors(time);
  /** نقطة على الأرض: u عرضي عند y=1480، وتتجه الخطوط إلى نقطة التلاشي. */
  const px = (u: number, y: number): number => 1440 + ((u - 1440) * (y - HORIZON)) / (1480 - HORIZON);
  return (
    <g>
      <rect x={-320} y={EDGE} width={3520} height={760} fill={C.joint} />
      {ROWS.slice(0, -1).flatMap((y0, r) => {
        const y1 = ROWS[r + 1];
        return Array.from({length: 26}, (_, i) => {
          const u0 = -2400 + i * 300 + (r % 2) * 150;
          const g = 5;
          return <path key={`${r}-${i}`} d={`M ${px(u0 + g, y0)} ${y0 + 3} L ${px(u0 + 300 - g, y0)} ${y0 + 3} L ${px(u0 + 300 - g, y1)} ${y1 - 3} L ${px(u0 + g, y1)} ${y1 - 3} Z`} fill={C.pave[Math.floor(random(`p${r}/${i}`) * 4)]} />;
        });
      })}
      {/* حجر الحافة */}
      {Array.from({length: 13}, (_, i) => <Part key={i} d={rr(-320 + i * 272, EDGE - 6, 268, 40, 7)} c={i % 4 === 2 ? C.S.stoneRose : C.S.stone} w={3} />)}
    </g>
  );
};

const Railing: FC<{time: LayerProps['time']; gate: number}> = ({time, gate}) => {
  const C = dockColors(time);
  const R = C.gateRail;
  const run = (x0: number, x1: number, key: string) => {
    const n = Math.round((x1 - x0) / 250);
    const d = `M ${x0} ${TOP + 92} H ${x1} M ${x0} ${TOP + 172} H ${x1}`;
    return (
      <g key={key}>
        <path d={d} stroke={R.line} strokeWidth={9} /><path d={d} stroke={R.light} strokeWidth={5} />
        {Array.from({length: n + 1}, (_, i) => <Part key={i} d={rr(x0 + ((x1 - x0) * i) / n - 9, TOP, 18, 250, 5)} c={R} w={3.2} g="right" />)}
        <Part d={rr(x0 - 10, TOP - 10, x1 - x0 + 20, 22, 10)} c={R} w={3.4} />
      </g>
    );
  };
  const mid = (GATE.x0 + GATE.x1) / 2;
  return (
    <g>
      {/* البوابة: قضبان رأسية وقفل، تُرسم قبل السور فتنزلق خلفه */}
      <g transform={gate > 0 ? `translate(${gate * GATE_SLIDE} 0)` : undefined}>
        {Array.from({length: 7}, (_, i) => {
          const x = GATE.x0 + 30 + (i * (GATE.x1 - GATE.x0 - 60)) / 6;
          return <g key={i}><path d={`M ${x} ${TOP + 18} V ${EDGE - 22}`} stroke={R.line} strokeWidth={9} /><path d={`M ${x} ${TOP + 18} V ${EDGE - 22}`} stroke={C.S.brass.base} strokeWidth={5} /></g>;
        })}
        {[TOP + 8, EDGE - 32].map((y) => <Part key={y} d={rr(GATE.x0 + 4, y, GATE.x1 - GATE.x0 - 8, 18, 6)} c={C.S.brass} w={3.4} />)}
        <Part d={rr(mid - 24, TOP + 96, 48, 46, 8)} c={C.S.brass} w={3.6} />
        <path d={`M ${mid} ${TOP + 112} v 14`} stroke={C.S.brass.line} strokeWidth={7} strokeLinecap="round" />
      </g>
      {run(-320, GATE.x0 - 22, 'l')}
      {run(GATE.x1 + 22, 3200, 'r')}
      {[GATE.x0 - 12, GATE.x1 + 12].map((x) => (
        <g key={x}>
          <Part d={rr(x - 22, TOP + 6, 44, 252, 7)} c={C.S.stone} w={3.6} g="right" />
          <Part d={rr(x - 30, TOP - 10, 60, 22, 7)} c={C.S.stoneRose} w={3.4} />
        </g>
      ))}
    </g>
  );
};

const Lamp: FC<{x: number; time: LayerProps['time']}> = ({x, time}) => {
  const C = dockColors(time);
  const lit = time === 'evening';
  return (
    <g>
      <Part d={rr(x - 11, 470, 22, 740, 6)} c={C.gateRail} w={3.4} g="right" />
      <Part d={`M ${x - 40} 1214 C ${x - 34} 1170 ${x - 18} 1160 ${x - 14} 1130 H ${x + 14} C ${x + 18} 1160 ${x + 34} 1170 ${x + 40} 1214 Z`} c={C.gateRail} w={3.4} />
      <path d={`M ${x - 28} 392 H ${x + 28} L ${x + 20} 470 H ${x - 20} Z`} fill={C.lamp} stroke={C.gateRail.line} strokeWidth={4} strokeLinejoin="round" />
      <Part d={`M ${x - 40} 394 C ${x - 26} 372 ${x - 10} 366 ${x} 346 C ${x + 10} 366 ${x + 26} 372 ${x + 40} 394 Z`} c={C.gateRail} w={3.4} />
      {lit ? <Glow id={`dock-lamp-${x}`} x={x} y={430} r={250} c={C.lamp} o={0.55} /> : null}
    </g>
  );
};

/** أحمال أُنزلت إلى الرصيف: كومة تنمو حتى 8. */
const PILE: [number, number][] = [[2330, 0], [2470, 0], [2400, 1], [2260, 1], [2540, 1], [2330, 2], [2470, 2], [2400, 3]];
const Pile: FC<{n: number; frame: number}> = ({n, frame}) => {
  // المكدّس فوق غيره يُرسم آخراً. الصف 0 أرضي خلفي، و1 أرضي أمامي، و2 و3 فوقهما.
  const y = [1284, 1318, 1180, 1058];
  return (
    <g>
      {n > 0 ? <ellipse cx={2400} cy={1318} rx={90 + Math.min(n, 5) * 34} ry={20} fill="#3A2230" opacity={0.13} /> : null}
      {PILE.slice(0, n).map(([x, lv], i) => ({x, lv, i})).sort((a, b) => a.lv - b.lv).map(({x, lv, i}) => {
        const Item = lv >= 2 || i === 2 ? FlourSack : i % 2 ? Crate : FlourSack;
        return <g key={i} transform={`translate(${x} ${y[lv]}) scale(0.64)`}><Item frame={frame} /></g>;
      })}
    </g>
  );
};

export const DockLayer: FC<LayerProps> = ({frame, time, values = {}}) => {
  const C = dockColors(time);
  const x = values.ferry_x ?? 0;
  const moored = x < 0.004;
  const {x: fx, water} = ferryAt(0);
  const bow = {x: fx - 800, y: water - lineAbove(values.ferry_load ?? 0) - 172};
  const rope = `M ${bow.x} ${bow.y} C ${bow.x - 20} ${bow.y + 130} 1000 1170 960 1170`;
  return (
    <g>
      {moored ? <g fill="none" strokeLinecap="round"><path d={rope} stroke={C.S.wood.line} strokeWidth={12} /><path d={rope} stroke={C.S.woodTop.light} strokeWidth={7} /></g> : null}
      <Paving time={time} />
      {/* وتد الإرساء */}
      <Part d="M 926 1212 C 932 1180 934 1170 930 1152 H 990 C 986 1170 988 1180 994 1212 Z" c={C.S.dark} w={3.6} g="right" /><Part d={rr(914, 1134, 92, 24, 11)} c={C.S.dark} w={3.6} />
      {moored ? <path d="M 932 1172 C 946 1182 974 1182 988 1172" fill="none" stroke={C.S.woodTop.light} strokeWidth={9} strokeLinecap="round" /> : null}
      <Railing time={time} gate={clamp01(values.gate ?? 0)} />
      <Lamp x={34} time={time} />
      <Lamp x={2846} time={time} />
      <Pile n={Math.round(Math.max(0, Math.min(8, values.dock_cargo ?? 0)))} frame={frame} />
    </g>
  );
};

/** طاولة التجارب بين شخصيات back وfront، فيقف المجرّبون خلفها. */
export const TableLayer: FC<LayerProps> = ({frame, flags}) =>
  flags?.test_table && !flags.aboard ? <g transform={`translate(${TABLE.x} ${TABLE.y})`}><TestTable frame={frame} /></g> : null;
