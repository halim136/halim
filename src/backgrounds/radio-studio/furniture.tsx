/** الأثاث الخلفي: خزانة وراديو قديم تحت النافذة، وخزانة أسطوانات ومسجل أشرطة تحت رف البراهين. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Fold, Part} from '../../characters/_rig/paint';
import {LIGHT, studioColors} from '../colors';
import type {StudioColors} from '../colors';
import type {LayerProps} from '../types';
import {el, Glow, Grain, Knob, Meter, rr, wave} from './kit';

const Radio: FC<{C: StudioColors; x: number; y: number; frame: number; lit: boolean}> = ({C, x, y, frame, lit}) => (
  <g transform={`translate(${x} ${y})`}>
    <Part d="M -170 0 V -108 C -170 -166 -140 -186 -90 -186 H 90 C 140 -186 170 -166 170 -108 V 0 Z" c={C.wood} w={5} gloss="M -130 -170 C -80 -180 40 -180 90 -176 L 90 -170 C 40 -174 -80 -172 -126 -160 Z">
      <Grain x={-170} y={-186} w={340} h={186} c={C.wood.line} n={6} o={0.22} />
    </Part>
    {/* قماش السماعة */}
    <Part d="M -148 -22 V -104 C -148 -146 -126 -162 -92 -162 H -26 V -22 Z" c={C.cloth} w={4}>
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-150 + i * 16} -170 V -10`} stroke={C.cloth.shade} strokeWidth={5} opacity={0.7} />)}
      <path d={el(-87, -88, 42)} fill={C.cloth.line} opacity={0.18} />
    </Part>
    {/* قرص المحطات */}
    {lit ? <Glow id="radio-dial" x={66} y={-104} r={120} c={LIGHT.warm} o={0.5} /> : null}
    <Part d="M -8 -76 V -112 A 74 62 0 0 1 140 -112 V -76 Z" c={{...C.cream, base: '#F6E3B2', shade: '#E4C47F'}} w={4}>
      {Array.from({length: 13}, (_, i) => (
        <line key={i} x1={66} y1={-158} x2={66} y2={i % 3 ? -150 : -144} stroke={C.cream.line} strokeWidth={3} transform={`rotate(${-72 + i * 12} 66 -84)`} />
      ))}
      <line x1={66} y1={-84} x2={66} y2={-150} stroke={C.sign.base} strokeWidth={4} strokeLinecap="round" transform={`rotate(${wave(frame, 9) * 24 + 8} 66 -84)`} />
      <circle cx={66} cy={-82} r={9} fill={C.brass.shade} />
    </Part>
    <Knob x={14} y={-42} r={20} c={C.brass} a={-30} />
    <Knob x={66} y={-42} r={14} c={C.cream} a={10} />
    <Knob x={118} y={-42} r={20} c={C.brass} a={wave(frame, 9) * 24 + 8} />
    <Part d={rr(-150, -4, 46, 14, 4)} c={C.woodDark} w={3.4} />
    <Part d={rr(104, -4, 46, 14, 4)} c={C.woodDark} w={3.4} />
  </g>
);

const Cabinet: FC<{C: StudioColors; x: number; y: number; w: number; h: number; doors: number; top?: number}> = ({C, x, y, w, h, doors, top = 40}) => (
  <g>
    <rect x={x + 6} y={y + h - 4} width={w} height={26} rx={10} fill={C.floor.line} opacity={0.3} />
    {[x + 18, x + w - 44].map((lx) => <Part key={lx} d={`M ${lx} ${y + h - 20} h 26 l -5 34 h -16 Z`} c={C.woodDark} w={4} />)}
    <Part d={rr(x, y + 14, w, h - 26, 8)} c={C.wood} w={4.8} />
    {Array.from({length: doors}, (_, i) => {
      const dw = (w - 30) / doors;
      const dx = x + 15 + i * dw;
      const mx = dx + dw / 2;
      const my = y + top + (h - top - 30) / 2;
      const k = Math.min(dw * 0.26, (h - top - 40) * 0.4);
      return (
        <g key={i}>
          <Part d={rr(dx + 6, y + top, dw - 12, h - top - 30, 6)} c={{...C.wood, base: C.wood.light, light: C.woodTop.light}} w={3.4}>
            <Fold d={`M ${mx - k} ${my} L ${mx} ${my - k} L ${mx + k} ${my} L ${mx} ${my + k} Z M ${mx - k * 0.5} ${my} L ${mx} ${my - k * 0.5} L ${mx + k * 0.5} ${my} L ${mx} ${my + k * 0.5} Z`} c={C.wood.shade} w={5} />
          </Part>
          <circle cx={i % 2 ? dx + 22 : dx + dw - 22} cy={my} r={7} fill={C.brass.base} stroke={C.brass.line} strokeWidth={3} />
        </g>
      );
    })}
    <Part d={rr(x - 14, y, w + 28, 24, 7)} c={C.woodTop} w={4.6}><Grain x={x} y={y} w={w} h={22} c={C.wood.line} n={2} /></Part>
  </g>
);

/** رفوف أسطوانات وعلب أشرطة، ظهورها بلا كتابة. */
const Records: FC<{C: StudioColors; x: number; y: number; w: number; h: number}> = ({C, x, y, w, h}) => {
  const items = [];
  let cx = x + 6;
  for (let i = 0; cx < x + w - 50; i++) {
    const iw = 10 + random(`rec${i}`) * 13;
    const ih = h * (0.8 + random(`rech${i}`) * 0.14);
    const col = C.sleeves[Math.floor(random(`recc${i}`) * C.sleeves.length)];
    items.push(
      <g key={i}>
        <rect x={cx} y={y + h - ih} width={iw} height={ih} rx={2} fill={col} stroke={C.woodDark.line} strokeWidth={2.4} />
        <rect x={cx + 2.6} y={y + h - ih + 14} width={iw - 5} height={7} fill={C.cream.base} opacity={0.75} />
      </g>,
    );
    cx += iw + 1.5;
  }
  return (
    <Part d={rr(x, y, w, h, 5)} c={{...C.woodDark, base: C.woodDark.shade, light: C.woodDark.shade}} w={4}>
      {items}
      <g transform={`rotate(-13 ${x + w} ${y + h})`}>
        <rect x={x + w - 42} y={y + h * 0.16} width={15} height={h * 0.86} rx={2} fill={C.sleeves[1]} stroke={C.woodDark.line} strokeWidth={2.4} />
      </g>
      <rect x={x} y={y} width={w} height={14} fill={C.woodDark.line} opacity={0.5} />
    </Part>
  );
};

/** مسجل أشرطة ببكرتين تدوران ببطء. */
const TapeDeck: FC<{C: StudioColors; x: number; y: number; frame: number}> = ({C, x, y, frame}) => (
  <g transform={`translate(${x} ${y})`}>
    <Part d={rr(-128, -196, 256, 196, 16)} c={C.woodDark} w={5} />
    <Part d={rr(-114, -182, 228, 168, 10)} c={C.metal} w={4} />
    {[-54, 54].map((dx) => (
      <g key={dx} transform={`translate(${dx} -122)`}>
        <Part d={el(0, 0, 47)} c={C.cream} w={4} />
        <circle r={34} fill={C.woodDark.shade} />
        <g transform={`rotate(${(frame * 2.2) % 360})`}>
          {[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M -7 -10 L -12 -40 H 12 L 7 -10 Z" fill={C.cream.base} stroke={C.cream.line} strokeWidth={2.4} />)}
        </g>
        <circle r={11} fill={C.brass.base} stroke={C.brass.line} strokeWidth={3} />
      </g>
    ))}
    <Fold d="M -76 -78 L -20 -56 H 20 L 76 -78" c={C.woodDark.line} w={4} />
    <Part d={rr(-24, -72, 48, 22, 5)} c={C.dark} w={3} />
    <Meter x={-104} y={-62} w={66} h={42} c={C.cream} needle={C.sign.base} a={wave(frame, 1.9) * 14 + wave(frame, 0.7) * 7 - 8} />
    {[48, 72, 96].map((k, i) => <Part key={k} d={rr(k - 9, -44, 18, 24, 4)} c={i === 0 ? C.sign : C.cream} w={3} />)}
  </g>
);

const Plant: FC<{C: StudioColors; x: number; y: number; frame: number}> = ({C, x, y, frame}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={6} cy={0} rx={96} ry={14} fill={C.floor.line} opacity={0.3} />
    {[[-64, 250], [58, 262], [-38, 330], [36, 344], [-10, 390], [-88, 170], [84, 180]].map(([a, h], i) => (
      <g key={i} transform={`translate(${a * 0.28} -150) rotate(${a * 0.62 + wave(frame, 5, i * 0.13) * 0.9})`}>
        <Part g="right" c={i % 2 ? C.leaf : {...C.leaf, base: C.leaf.shade, light: C.leaf.base}} w={3.8}
          d={`M 0 10 C ${-h * 0.05} ${-h * 0.2} ${-h * 0.2} ${-h * 0.42} ${-h * 0.14} ${-h * 0.72} C ${-h * 0.1} ${-h * 0.88} ${-h * 0.04} ${-h * 0.95} 0 ${-h} C ${h * 0.05} ${-h * 0.94} ${h * 0.12} ${-h * 0.86} ${h * 0.15} ${-h * 0.7} C ${h * 0.2} ${-h * 0.42} ${h * 0.05} ${-h * 0.2} 0 10 Z`}>
          <Fold d={`M 0 0 V ${-h * 0.9} M 0 ${-h * 0.4} L ${-h * 0.12} ${-h * 0.56} M 0 ${-h * 0.4} L ${h * 0.12} ${-h * 0.56} M 0 ${-h * 0.6} L ${-h * 0.1} ${-h * 0.75} M 0 ${-h * 0.6} L ${h * 0.1} ${-h * 0.75}`} c={C.leaf.line} w={2.4} o={0.55} />
        </Part>
      </g>
    ))}
    <Part d="M -78 -160 H 78 C 88 -90 74 -30 50 0 H -50 C -74 -30 -88 -90 -78 -160 Z" c={C.clay} w={5}>
      <Fold d="M -90 -112 L -72 -94 L -54 -112 L -36 -94 L -18 -112 L 0 -94 L 18 -112 L 36 -94 L 54 -112 L 72 -94 L 90 -112" c={C.cream.base} w={6} o={0.75} />
      <Fold d="M -90 -76 H 90" c={C.cream.base} w={4} o={0.6} />
    </Part>
    <Part d={rr(-88, -178, 176, 30, 10)} c={C.clay} w={4.6} />
  </g>
);

export const FurnitureLayer: FC<LayerProps> = ({frame, time}) => {
  const C = studioColors(time);
  const lit = time === 'evening';
  return (
    <g>
      <Cabinet C={C} x={236} y={1126} w={590} h={228} doors={4} />
      <Radio C={C} x={500} y={1120} frame={frame} lit={lit} />
      {/* صندوق أشرطة وكرة صوف */}
      <g transform="translate(742 1126)">
        <Part d={rr(-52, -46, 104, 46, 6)} c={C.sleevesTone} w={4} />
        <Part d={rr(-44, -84, 92, 38, 6)} c={C.cloth} w={4} />
        <Part d={rr(-22, -36, 44, 22, 4)} c={C.cream} w={2.6} />
        <Part d={rr(-14, -74, 40, 18, 4)} c={C.cream} w={2.6} />
      </g>
      <Plant C={C} x={64} y={1392} frame={frame} />
      <Cabinet C={C} x={2262} y={1010} w={296} h={344} doors={2} top={190} />
      <Records C={C} x={2282} y={1052} w={256} h={132} />
      <TapeDeck C={C} x={2410} y={1010} frame={frame} />
      {/* شعاع النافذة وغباره */}
      {lit ? null : (
        <g>
          <linearGradient id="beam" x1={0} y1={0} x2={1} y2={0}>
            <stop offset="0" stopColor={LIGHT.sun} stopOpacity={0} />
            <stop offset="0.3" stopColor={LIGHT.sun} stopOpacity={0.3} />
            <stop offset="0.7" stopColor={LIGHT.sun} stopOpacity={0.3} />
            <stop offset="1" stopColor={LIGHT.sun} stopOpacity={0} />
          </linearGradient>
          <g transform="translate(210 936) skewX(26)">
            <rect x={0} y={0} width={680} height={560} fill="url(#beam)" />
          </g>
          {/* بقعة ضوء مقوّسة على الأرض */}
          <path d="M 470 1400 H 850 C 930 1404 1000 1440 1010 1478 C 1012 1500 960 1512 900 1512 H 560 Z" fill={LIGHT.sun} opacity={0.2} />
          {Array.from({length: 26}, (_, i) => {
            const k = random(`du${i}`);
            const x = 300 + k * 260 + random(`dx${i}`) * 540 + wave(frame, 9 + (i % 4), k) * 16;
            const y = 950 + k * 420 + wave(frame, 7 + (i % 3), k * 3) * 20;
            return <circle key={i} cx={x} cy={y} r={2.4 + random(`dr${i}`) * 3} fill={LIGHT.core} opacity={0.5 + wave(frame, 5, k * 2) * 0.28} />;
          })}
        </g>
      )}
    </g>
  );
};
