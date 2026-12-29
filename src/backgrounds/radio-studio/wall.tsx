/** الجدار الحجري: فتحة النافذة شفافة، والقوس المبطّن بالقماش خلف الرؤوس هادئ عمداً. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Clip} from '../../characters/_rig/core';
import {Fold, Ink, Part, Ribbon} from '../../characters/_rig/paint';
import {LIGHT, studioColors} from '../colors';
import type {StudioColors} from '../colors';
import type {LayerProps} from '../types';
import {ARCH, archD, BOX, el, FONT, Glow, Grain, rr, WALL_BASE, wave, WIN} from './kit';

const OPENING = archD(WIN.x0, WIN.x1, WIN.spring, WIN.ry, WIN.bottom);
const OUTER = `M ${BOX.x} ${BOX.y} H ${BOX.x + BOX.w} V ${BOX.y + BOX.h} H ${BOX.x} Z`;
const NICHE = archD(ARCH.cx - ARCH.rx, ARCH.cx + ARCH.rx, ARCH.cy, ARCH.ry, WALL_BASE + 60);
const DOOR = {x0: 2610, x1: 2970, spring: 520, ry: 170} as const;

/** حجر بزوايا لينة غير منتظمة. */
const block = (x: number, y: number, w: number, h: number, s: string): string => {
  const j = (k: string, a = 7) => (random(s + k) - 0.5) * a;
  const r = 13;
  const [ax, ay, bx, by, cx, cy, dx, dy] = [x + j('a'), y + j('b'), x + w + j('c'), y + j('d'), x + w + j('e'), y + h + j('f'), x + j('g'), y + h + j('h')];
  return `M ${ax + r} ${ay} L ${bx - r} ${by} Q ${bx} ${by} ${bx} ${by + r} L ${cx} ${cy - r} Q ${cx} ${cy} ${cx - r} ${cy} L ${dx + r} ${dy} Q ${dx} ${dy} ${dx} ${dy - r} L ${ax} ${ay + r} Q ${ax} ${ay} ${ax + r} ${ay} Z`;
};

const Masonry: FC<{C: StudioColors}> = ({C}) => {
  const out = [];
  let y: number = BOX.y;
  for (let r = 0; y < WALL_BASE + 60; r++) {
    const h = 78 + random(`rh${r}`) * 30;
    let x: number = BOX.x - random(`rx${r}`) * 90;
    for (let i = 0; x < BOX.x + BOX.w; i++) {
      const w = 110 + random(`bw${r}-${i}`) * 120;
      const mx = x + w / 2;
      const hidden =
        (Math.abs(mx - ARCH.cx) < 500 && y > 260) ||
        (Math.abs(mx - WIN.cx) < 240 && y > 300 && y < 760) ||
        (mx > DOOR.x0 + 90 && mx < DOOR.x1 - 90 && y > 460);
      if (!hidden) {
        const s = `b${r}-${i}`;
        const d = block(x + 4, y + 4, w - 8, h - 8, s);
        out.push(
          <g key={s}>
            <path d={d} fill={C.blockShade} transform="translate(2 4)" />
            <path d={d} fill={C.blocks[Math.floor(random(`${s}t`) * C.blocks.length)]} />
            <path d={`M ${x + 20} ${y + 13} h ${w * (0.3 + random(`${s}l`) * 0.35)}`} stroke={C.blockLight} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
            {random(`${s}c`) > 0.8 ? <path d={`M ${mx} ${y + h * 0.6} l 14 9 l 5 13`} stroke={C.blockShade} strokeWidth={3} fill="none" strokeLinecap="round" /> : null}
          </g>,
        );
      }
      x += w;
    }
    y += h;
  }
  return <g>{out}</g>;
};

/** أحجار قوس متتابعة بين قطعين ناقصين، بلونين هادئين. */
const Voussoirs: FC<{C: StudioColors; cx: number; cy: number; rx: number; ry: number; t: number; n: number; skipKey?: boolean}> = ({C, cx, cy, rx, ry, t, n, skipKey}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      if (skipKey && i === (n - 1) / 2) return null;
      const g = 0.004;
      const a0 = Math.PI * (1 + i / n + g);
      const a1 = Math.PI * (1 + (i + 1) / n - g);
      const p = (a: number, e: number) => `${(cx + Math.cos(a) * (rx + e)).toFixed(1)} ${(cy + Math.sin(a) * (ry + e)).toFixed(1)}`;
      return (
        <Part key={i} w={3.4} c={i % 2 ? C.stoneRose : C.stone}
          d={`M ${p(a0, 0)} L ${p(a0, t)} A ${rx + t} ${ry + t} 0 0 1 ${p(a1, t)} L ${p(a1, 0)} A ${rx} ${ry} 0 0 0 ${p(a0, 0)} Z`} />
      );
    })}
  </g>
);

const Pier: FC<{C: StudioColors; x: number; y: number; w: number; bottom: number; n: number; flip?: number}> = ({C, x, y, w, bottom, n, flip = 0}) => {
  const h = (bottom - y) / n;
  return (
    <g>
      {Array.from({length: n}, (_, i) => (
        <Part key={i} d={block(x + 1, y + i * h + 1, w - 2, h - 2, `p${x}${i}`)} c={(i + flip) % 2 ? C.stoneRose : C.stone} w={3.4} />
      ))}
    </g>
  );
};

const FeltNiche: FC<{C: StudioColors}> = ({C}) => {
  const {cx, cy, rx, ry} = ARCH;
  const L = cx - rx;
  const R = cx + rx;
  const n = 14;
  return (
    <g>
      <Clip d={NICHE}>
        <rect x={L} y={cy - ry} width={rx * 2} height={1400} fill={C.felt.base} />
        {/* طيات عازلة ناعمة، بتباين منخفض */}
        {Array.from({length: n}, (_, i) => {
          const x = L + (i / n) * rx * 2;
          const w = (rx * 2) / n;
          return (
            <g key={i}>
              <path d={`M ${x + w * 0.62} 100 C ${x + w * 0.55} 600 ${x + w * 0.7} 900 ${x + w * 0.6} 1500 H ${x + w} C ${x + w * 1.04} 900 ${x + w * 0.96} 600 ${x + w} 100 Z`} fill={C.felt.shade} opacity={0.42} />
              <path d={`M ${x + w * 0.16} 100 C ${x + w * 0.1} 600 ${x + w * 0.22} 900 ${x + w * 0.16} 1500 h ${w * 0.15} C ${x + w * 0.36} 900 ${x + w * 0.26} 600 ${x + w * 0.3} 100 Z`} fill={C.felt.light} opacity={0.42} />
            </g>
          );
        })}
        <linearGradient id="niche-top" x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0" stopColor={C.felt.line} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.felt.line} stopOpacity={0} />
        </linearGradient>
        <rect x={L} y={cy - ry} width={rx * 2} height={360} fill="url(#niche-top)" />
        {/* ظل سماكة القوس */}
        <path d={`${NICHE} ${archD(L + 26, R + 40, cy + 30, ry - 6, 1500)}`} fillRule="evenodd" fill={C.felt.line} opacity={0.34} />
      </Clip>
      {/* ستارتان جانبيتان مربوطتان */}
      {[1, -1].map((s) => (
        <g key={s} transform={s === 1 ? undefined : `translate(${cx * 2} 0) scale(-1 1)`}>
          <Clip d={NICHE}>
            <Part c={C.feltDeep} g="right" w={4} d={`M ${L - 30} 200 H ${L + 150} C ${L + 146} 420 ${L + 96} 620 ${L + 46} 800 C ${L + 70} 960 ${L + 84} 1150 ${L + 78} 1420 H ${L - 30} Z`}>
              <Fold d={`M ${L + 104} 250 C ${L + 100} 460 ${L + 64} 640 ${L + 26} 800 M ${L + 58} 300 C ${L + 60} 480 ${L + 36} 660 ${L + 14} 800 M ${L + 26} 820 C ${L + 40} 960 ${L + 50} 1150 ${L + 46} 1400`} c={C.feltDeep.line} w={3} o={0.5} />
              <Fold d={`M ${L + 126} 300 C ${L + 118} 470 ${L + 80} 640 ${L + 38} 790 M ${L + 80} 280 C ${L + 80} 470 ${L + 50} 650 ${L + 20} 790`} c={C.feltDeep.light} w={5} o={0.45} />
            </Part>
            <Ribbon d={`M ${L - 20} 776 Q ${L + 20} 818 ${L + 58} 802`} c={C.brass} w={15} />
          </Clip>
          <Part d={`M ${L + 40} 808 L ${L + 58} 806 L ${L + 66} 862 Q ${L + 50} 872 ${L + 36} 864 Z`} c={C.brass} w={3} />
        </g>
      ))}
      <Ink d={NICHE} c={C.stone.line} w={6} />
      <Voussoirs C={C} cx={cx} cy={cy} rx={rx} ry={ry} t={ARCH.t} n={19} skipKey />
      {[L - ARCH.t, R].map((x, i) => (
        <g key={x}>
          <Pier C={C} x={x} y={cy + 34} w={ARCH.t} bottom={WALL_BASE + 40} n={6} flip={i} />
          <Part d={rr(x - 14, cy - 4, ARCH.t + 28, 38, 9)} c={C.stone} w={4} />
        </g>
      ))}
      {/* حجر المفتاح: دوائر الصدى */}
      <Part d={`M ${cx - 46} ${cy - ry - ARCH.t - 16} H ${cx + 46} L ${cx + 34} ${cy - ry + 14} H ${cx - 34} Z`} c={C.stone} w={4.4}>
        <Fold d={`M ${cx - 9} ${cy - ry - 22} a 9 9 0 0 1 18 0 M ${cx - 20} ${cy - ry - 24} a 20 20 0 0 1 40 0 M ${cx - 31} ${cy - ry - 26} a 31 31 0 0 1 62 0`} c={C.stone.line} w={4} o={0.75} />
      </Part>
    </g>
  );
};

/** لافتة «على الهواء»: نص حقيقي يُقرأ من اليمين. */
const OnAir: FC<{C: StudioColors; on: boolean; frame: number}> = ({C, on, frame}) => {
  const x = ARCH.cx;
  const y = 176;
  const pulse = 0.5 + wave(frame, 4) * 0.06;
  return (
    <g>
      {[-150, 150].map((dx) => (
        <g key={dx}>
          <line x1={x + dx} y1={y - 34} x2={x + dx} y2={y + 14} stroke={C.brass.line} strokeWidth={8} strokeDasharray="10 5" />
          <line x1={x + dx} y1={y - 34} x2={x + dx} y2={y + 14} stroke={C.brass.base} strokeWidth={4} strokeDasharray="8 7" />
        </g>
      ))}
      {on ? <Glow id="onair-glow" x={x} y={y + 62} r={330} ry={170} c={LIGHT.red} o={pulse} /> : null}
      <Part d={rr(x - 206, y, 412, 124, 26)} c={C.brass} w={5} gloss={rr(x - 180, y + 5, 240, 6, 3)} />
      <Part d={rr(x - 188, y + 16, 376, 92, 17)} c={on ? {base: '#C9463A', shade: '#A5342C', line: '#5A1C18', light: '#E06A58'} : C.sign} w={4} />
      <text x={x} y={y + 86} direction="rtl" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={70} fill={on ? LIGHT.signText : C.cream.shade}>على الهواء</text>
      {[-172, 172].map((dx) => <circle key={dx} cx={x + dx} cy={y + 62} r={5} fill={C.brass.light} stroke={C.brass.line} strokeWidth={2.4} />)}
    </g>
  );
};

/** رموز الحصى: علامات منقوشة بسيطة لا تعتمد على اللون. */
const MARKS = {
  echo: 'M -14 9 a 6 6 0 0 1 0 -12 M -6 16 a 15 15 0 0 0 0 -26 M 5 22 a 23 23 0 0 0 0 -38',
  drop: 'M 0 -19 C 10 -5 15 1 15 8 A 15 14 0 0 1 -15 8 C -15 1 -10 -5 0 -19 Z M -6 9 a 7 7 0 0 0 6 6',
  sun: 'M -9 0 a 9 9 0 1 0 18 0 a 9 9 0 1 0 -18 0 M 0 -15 v -6 M 0 15 v 6 M -15 0 h -6 M 15 0 h 6 M -11 -11 l -4 -4 M 11 11 l 4 4 M 11 -11 l 4 -4 M -11 11 l -4 4',
  leaf: 'M -15 14 C -18 -8 0 -18 17 -17 C 18 2 6 17 -15 14 Z M -20 20 L 6 -6 M -4 4 v -10 M -4 4 h 10',
  moon: 'M 7 -18 A 18 18 0 1 0 17 10 A 14 14 0 0 1 7 -18 Z M 15 -8 l 0 0.1',
  magnet: 'M -18 15 V -2 A 18 18 0 0 1 18 -2 V 15 H 7 V -2 A 7 7 0 0 0 -7 -2 V 15 Z M -18 6 H -7 M 7 6 H 18',
} as const;

const Pebble: FC<{C: StudioColors; x: number; y: number; r: number; k: number; mark: keyof typeof MARKS}> = ({C, x, y, r, k, mark}) => {
  const tones = [C.metal, C.stoneRose, C.felt, C.cream, C.feltDeep, C.clay];
  const c = tones[k % tones.length];
  const a = r * (0.94 + (k % 3) * 0.05);
  const h = r * (0.86 - (k % 2) * 0.05);
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={3} cy={0} rx={a * 0.86} ry={6} fill={C.woodDark.line} opacity={0.4} />
      <Part c={c} w={4} d={`M ${-a} ${-h * 0.8} C ${-a * 1.02} ${-h * 1.6} ${-a * 0.4} ${-h * 2} ${a * 0.12} ${-h * 1.96} C ${a * 0.8} ${-h * 1.9} ${a * 1.06} ${-h * 1.3} ${a} ${-h * 0.7} C ${a * 0.94} ${-h * 0.1} ${a * 0.5} 0 0 0 C ${-a * 0.6} 0 ${-a * 0.96} ${-h * 0.2} ${-a} ${-h * 0.8} Z`}
        gloss={el(-a * 0.42, -h * 1.6, a * 0.3, h * 0.13)} />
      <g transform={`translate(0 ${-h * 0.95}) scale(${r / 34})`}>
        <Fold d={MARKS[mark]} c={c.light} w={4} o={0.8} />
        <g transform="translate(-0.8 -1)"><Fold d={MARKS[mark]} c={c.line} w={4} /></g>
      </g>
    </g>
  );
};

const ProofShelf: FC<{C: StudioColors}> = ({C}) => {
  const x = 2256;
  const w = 284;
  const board = (y: number) => (
    <g>
      {[x + 34, x + w - 52].map((bx) => (
        <Part key={bx} d={`M ${bx} ${y + 20} h 18 v 44 q -2 10 -9 10 q -7 0 -9 -10 Z`} c={C.woodDark} w={3.4} />
      ))}
      <Part d={rr(x, y, w, 24, 6)} c={C.wood} w={4.4}><Grain x={x} y={y} w={w} h={22} c={C.wood.line} n={2} /></Part>
      <rect x={x + 6} y={y + 26} width={w - 12} height={9} fill={C.blockShade} opacity={0.6} />
    </g>
  );
  return (
    <g>
      <Part d={rr(x + 22, 356, w - 44, 72, 14)} c={C.wood} w={4.4}>
        <Grain x={x + 22} y={356} w={w - 44} h={72} c={C.wood.line} n={3} o={0.25} />
      </Part>
      <circle cx={x + 36} cy={392} r={4.5} fill={C.brass.light} stroke={C.brass.line} strokeWidth={2} />
      <circle cx={x + w - 36} cy={392} r={4.5} fill={C.brass.light} stroke={C.brass.line} strokeWidth={2} />
      <text x={x + w / 2} y={406} direction="rtl" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={42} fill={LIGHT.signText}>رف البراهين</text>
      {board(560)}
      {board(736)}
      <Pebble C={C} x={x + 52} y={560} r={39} k={0} mark="sun" />
      <Pebble C={C} x={x + 146} y={560} r={41} k={1} mark="drop" />
      <Pebble C={C} x={x + 238} y={560} r={38} k={2} mark="leaf" />
      <Pebble C={C} x={x + 52} y={736} r={40} k={5} mark="magnet" />
      <Pebble C={C} x={x + 146} y={736} r={38} k={4} mark="moon" />
      {/* المكان الأخير فارغ: ينتظر حصاة جديدة */}
    </g>
  );
};

const Window: FC<{C: StudioColors; evening: boolean}> = ({C, evening}) => {
  const {x0, x1, cx, spring, ry, bottom} = WIN;
  const rx = (x1 - x0) / 2;
  const F = 24;
  const frame = `${archD(x0 - 2, x1 + 2, spring, ry + 2, bottom)} ${archD(x0 + F, x1 - F, spring, ry - F, bottom - F)}`;
  return (
    <g>
      <Voussoirs C={C} cx={cx} cy={spring} rx={rx} ry={ry} t={54} n={13} />
      <Pier C={C} x={x0 - 54} y={spring} w={54} bottom={bottom} n={4} />
      <Pier C={C} x={x1} y={spring} w={54} bottom={bottom} n={4} flip={1} />
      <path d={frame} fillRule="evenodd" fill={C.wood.base} />
      <path d={`${archD(x0 + F - 9, x1 - F + 9, spring, ry - F + 9, bottom - F + 9)} ${archD(x0 + F, x1 - F, spring, ry - F, bottom - F)}`} fillRule="evenodd" fill={C.wood.shade} />
      <Ink d={archD(x0 - 2, x1 + 2, spring, ry + 2, bottom)} c={C.wood.line} w={4.6} />
      <Ink d={archD(x0 + F, x1 - F, spring, ry - F, bottom - F)} c={C.wood.line} w={4} />
      {/* لمعة زجاج خفيفة في الزاوية */}
      <Clip d={archD(x0 + F, x1 - F, spring, ry - F, bottom - F)}>
        <path d={`M ${x1} 640 L ${x1 - 150} 900 h 54 L ${x1} 735 Z M ${x1} 580 L ${x1 - 190} 900 h 16 L ${x1} 607 Z`} fill={LIGHT.core} opacity={evening ? 0.12 : 0.3} />
      </Clip>
      {/* عتبة حجرية */}
      <Part d={rr(x0 - 76, bottom - 6, x1 - x0 + 152, 40, 9)} c={C.stone} w={4.6} />
      <rect x={x0 - 62} y={bottom + 36} width={x1 - x0 + 124} height={12} fill={C.blockShade} opacity={0.7} />
      {/* أصيص على العتبة */}
      <g transform={`translate(${x0 + 74} ${bottom - 6})`}>
        {[-34, -12, 14, 36].map((a, i) => (
          <g key={a} transform={`translate(0 -46) rotate(${a})`}>
            <Part d="M 0 4 C -14 -14 -13 -40 0 -58 C 13 -40 14 -14 0 4 Z" c={i % 2 ? C.leaf : {...C.leaf, base: C.leaf.shade}} w={3} g="right" />
          </g>
        ))}
        <Part d="M -30 -48 H 30 L 23 0 H -23 Z" c={C.clay} w={3.6} />
        <Part d={rr(-35, -54, 70, 14, 5)} c={C.clay} w={3.4} />
      </g>
    </g>
  );
};

const Door: FC<{C: StudioColors}> = ({C}) => {
  const {x0, x1, spring, ry} = DOOR;
  const d = archD(x0, x1, spring, ry, WALL_BASE + 40);
  return (
    <g>
      <Voussoirs C={C} cx={(x0 + x1) / 2} cy={spring} rx={(x1 - x0) / 2} ry={ry} t={48} n={9} />
      <Pier C={C} x={x0 - 48} y={spring} w={48} bottom={WALL_BASE + 40} n={7} />
      <Pier C={C} x={x1} y={spring} w={48} bottom={WALL_BASE + 40} n={7} />
      <Part d={d} c={C.woodDark} g="right" w={5}>
        {[1, 2, 3, 4].map((i) => <path key={i} d={`M ${x0 + i * 72} 300 V 1400`} stroke={C.woodDark.line} strokeWidth={4} opacity={0.6} />)}
        <path d={`${d} ${archD(x0 + 16, x1 + 30, spring + 14, ry - 8, 1500)}`} fillRule="evenodd" fill={C.woodDark.line} opacity={0.35} />
        {[620, 1130].map((y) => (
          <g key={y}>
            <path d={`M ${x0} ${y} H ${x1 - 90} q 26 14 0 28 H ${x0} Z`} fill={C.dark.base} stroke={C.dark.line} strokeWidth={3} />
            {[30, 100, 170, 240].map((k) => <circle key={k} cx={x0 + k} cy={y + 14} r={5} fill={C.metal.shade} />)}
          </g>
        ))}
      </Part>
      <Part d={el(x0 + 178, 500, 52)} c={C.brass} w={4.4} />
      <Part d={el(x0 + 178, 500, 38)} c={{...C.lakeTone}} w={3.6} gloss={`M ${x0 + 152} 512 L ${x0 + 184} 466 h 14 L ${x0 + 156} 524 Z`} />
      <Part d={el(x0 + 46, 880, 15)} c={C.brass} w={3.6} />
      <path d={el(x0 + 46, 906, 22, 25)} fill="none" stroke={C.brass.line} strokeWidth={11} />
      <path d={el(x0 + 46, 906, 22, 25)} fill="none" stroke={C.brass.base} strokeWidth={6} />
    </g>
  );
};

const Beams: FC<{C: StudioColors}> = ({C}) => (
  <g>
    <Part d={`M ${BOX.x} ${BOX.y} H ${BOX.x + BOX.w} V 18 H ${BOX.x} Z`} c={C.woodDark} w={5}>
      <Grain x={BOX.x} y={-60} w={BOX.w} h={80} c={C.woodDark.line} n={4} />
    </Part>
    <rect x={BOX.x} y={22} width={BOX.w} height={16} fill={C.mortar} opacity={0.8} />
    {[-110, 940, 2220, 2590].map((x) => (
      <Part key={x} d={`M ${x} -200 H ${x + 66} V 46 q -8 22 -33 22 q -25 0 -33 -22 Z`} c={C.wood} w={4.6} />
    ))}
  </g>
);

/** فانوس نحاسي معلّق. */
const Lantern: FC<{C: StudioColors; x: number; y: number; lit: boolean; id: string}> = ({C, x, y, lit, id}) => (
  <g>
    <line x1={x} y1={50} x2={x} y2={y} stroke={C.brass.line} strokeWidth={7} />
    <line x1={x} y1={50} x2={x} y2={y} stroke={C.brass.base} strokeWidth={3} strokeDasharray="9 6" />
    <Glow id={id} x={x} y={y + 84} r={lit ? 340 : 150} c={LIGHT.warm} o={lit ? 0.62 : 0.3} />
    <Part d={`M ${x - 12} ${y + 14} q 12 -24 24 0 L ${x + 42} ${y + 44} H ${x - 42} Z`} c={C.brass} w={4} />
    <Part d={`M ${x - 36} ${y + 44} H ${x + 36} L ${x + 28} ${y + 124} H ${x - 28} Z`} c={{base: lit ? '#FFDF9A' : '#F3E3B6', shade: lit ? '#F2B560' : '#DDC68E', line: C.brass.line, light: '#FFF6D8'}} w={4}>
      <path d={`M ${x - 17} ${y + 40} L ${x - 13} ${y + 128} M ${x + 17} ${y + 40} L ${x + 13} ${y + 128} M ${x} ${y + 40} V ${y + 128}`} stroke={C.brass.shade} strokeWidth={5} />
      <path d={`M ${x - 40} ${y + 84} H ${x + 40}`} stroke={C.brass.shade} strokeWidth={5} />
    </Part>
    <Part d={`M ${x - 38} ${y + 122} H ${x + 38} L ${x + 18} ${y + 146} H ${x - 18} Z`} c={C.brass} w={4} />
  </g>
);

export const WallLayer: FC<LayerProps> = ({frame, time, flags}) => {
  const C = studioColors(time);
  const evening = time === 'evening';
  return (
    <g>
      <clipPath id="studio-wall-hole">
        <path clipRule="evenodd" d={`${OUTER} ${OPENING}`} />
      </clipPath>
      <g clipPath="url(#studio-wall-hole)">
        <path d={OUTER} fill={C.mortar} />
        <Masonry C={C} />
      </g>
      <FeltNiche C={C} />
      <Window C={C} evening={evening} />
      <Door C={C} />
      <ProofShelf C={C} />
      <Beams C={C} />
      <Lantern C={C} x={978} y={150} lit={evening} id="lantern-l" />
      <Lantern C={C} x={2182} y={150} lit={evening} id="lantern-r" />
      <OnAir C={C} on={flags?.on_air !== false} frame={frame} />
    </g>
  );
};
