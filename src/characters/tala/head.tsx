/** رأس تالة. الأصل نقطة الرقبة: الذقن عند y=+10 وقمة الشعر عند y=-240 (الرأس 250 وحدة). */
import type {FC} from 'react';
import {Face} from '../_rig/face';
import type {FaceLayout} from '../_rig/face';
import {Turn} from '../_rig/core';
import {palette} from '../palette';
import type {Pt, PuppetProps, View} from '../types';
import {Fold, Part} from '../_rig/paint';

const P = palette.tala;

const FACE: Record<View, FaceLayout> = {
  front: {
    widen: 0.4,
    eyes: [{x: -46, y: -101, rx: 26, ry: 30, s: -1}, {x: 46, y: -101, rx: 26, ry: 30, s: 1}],
    brow: {up: 47, len: 48, w: 11.5, arch: 0.14, rise: 0.35},
    mouth: {x: 0, y: -45, hw: 41, sx: 1, open: 0.78, gap: true},
  },
  three_quarter: {
    widen: 0.4,
    eyes: [{x: -12, y: -99, rx: 26, ry: 30, s: -1}, {x: 68, y: -99, rx: 21, ry: 29.5, s: 1}],
    brow: {up: 47, len: 48, w: 11.5, arch: 0.14, rise: 0.35},
    mouth: {x: 36, y: -44, hw: 40, sx: 0.92, rot: -2, open: 0.78, gap: true},
  },
  side: {
    widen: 0.4,
    eyes: [{x: 60, y: -99, rx: 17, ry: 28, s: -1}],
    brow: {up: 47, len: 44, w: 11.5, arch: 0.14, rise: 0.35},
    mouth: {x: 98, y: -30, hw: 38, sx: 1, rot: 2, open: 0.85, profile: true},
  },
};

const SKULL: Record<View, string> = {
  front: 'M 0 10 C 25 10 47 -1 64 -23 C 79 -43 86 -66 86 -92 L 87 -140 C 84 -190 50 -215 0 -215 C -50 -215 -84 -190 -87 -140 L -86 -92 C -86 -66 -79 -43 -64 -23 C -47 -1 -25 10 0 10 Z',
  three_quarter: 'M 32 10 C 56 9 78 -7 91 -32 C 101 -53 99 -72 96 -90 C 93 -108 97 -126 96 -146 C 92 -192 56 -216 8 -216 C -48 -216 -86 -186 -88 -136 L -84 -80 C -78 -50 -62 -28 -40 -13 C -18 1 6 11 32 10 Z',
  side: 'M 68 10 C 81 9 89 0 88 -11 C 94 -13 99 -17 97 -23 C 95 -27 104 -31 103 -37 C 102 -42 98 -44 99 -48 C 107 -50 114 -55 112 -63 C 110 -71 100 -74 97 -84 C 92 -98 89 -112 91 -130 L 92 -170 C 88 -204 50 -222 10 -222 L -30 -200 L -40 -60 C -30 -28 -8 -10 19 -1 C 36 6 52 12 68 10 Z',
};

/** ظل تحت الغرّة وعلى الخد البعيد عن الضوء. */
const SKULL_SHADE: Record<View, string> = {
  front: 'M 90 -120 L 90 20 L 0 20 L 0 6 C 40 4 74 -36 77 -96 Z M -90 -190 L 90 -190 L 86 -120 C 78 -146 72 -160 58 -168 C 40 -156 -26 -148 -52 -168 C -70 -160 -78 -142 -86 -112 Z',
  three_quarter: 'M -90 -60 C -66 -44 -44 -10 6 0 C 40 6 70 -4 92 -36 L 92 20 L -90 20 Z M -90 -190 L 100 -190 L 96 -122 C 90 -146 84 -158 76 -166 C 50 -152 -8 -148 -36 -158 C -48 -148 -50 -120 -46 -74 L -90 -60 Z',
  side: 'M -40 -60 C -14 -34 14 -14 44 -8 C 62 -4 78 -8 90 -14 L 90 20 L -40 20 Z M -40 -200 L 96 -200 L 92 -146 C 70 -156 48 -160 32 -158 C 14 -146 8 -110 2 -60 L -40 -40 Z',
};

/** الكتلة الخلفية من الشعر، خلف الوجه والرقبة. */
const MASS: Record<'front' | 'three_quarter', string> = {
  front: 'M 0 -240 C 62 -240 104 -206 108 -150 C 110 -114 103 -86 86 -58 L -86 -58 C -103 -86 -110 -114 -108 -150 C -104 -206 -62 -240 0 -240 Z',
  three_quarter: 'M 10 -240 C 68 -240 100 -208 101 -162 L 60 -110 L -34 -44 C -62 -38 -90 -52 -102 -84 C -112 -110 -116 -140 -108 -168 C -98 -214 -50 -240 10 -240 Z',
};

/** غطاء الشعر والغرّة فوق الجبهة. */
const CAP: Record<View, string> = {
  front:
    'M -86 -66 C -103 -90 -110 -116 -108 -150 C -104 -206 -62 -240 0 -240 C 62 -240 104 -206 108 -150 C 110 -116 103 -90 86 -66 C 84 -88 85 -102 81 -114 C 82 -122 77 -128 78 -136 C 74 -142 74 -150 69 -154 C 68 -164 62 -172 55 -178 C 53 -169 47 -165 40 -167 C 33 -161 24 -162 19 -168 L 16 -161 C 8 -158 0 -159 -5 -165 L -9 -160 C -18 -158 -28 -163 -32 -171 C -38 -170 -48 -173 -54 -181 C -60 -170 -67 -164 -69 -154 C -75 -148 -74 -141 -78 -134 C -78 -126 -82 -120 -81 -112 C -85 -100 -84 -86 -86 -66 Z',
  three_quarter:
    'M -50 -58 C -58 -50 -70 -48 -80 -56 C -94 -66 -102 -78 -105 -92 C -113 -116 -116 -142 -108 -168 C -98 -214 -50 -240 10 -240 C 68 -240 103 -210 103 -166 C 103 -152 100 -142 96 -134 C 95 -150 90 -166 78 -178 C 74 -169 64 -165 56 -170 C 50 -161 38 -160 30 -167 L 26 -160 C 16 -156 4 -157 -2 -164 L -6 -158 C -16 -156 -28 -159 -34 -167 C -42 -164 -44 -156 -46 -150 C -52 -145 -49 -138 -53 -132 C -52 -124 -57 -118 -54 -110 C -57 -100 -52 -84 -50 -58 Z',
  side:
    'M -6 -58 C -8 -46 -14 -38 -24 -30 C -34 -22 -40 -14 -36 -8 C -44 -6 -54 -8 -58 -14 C -62 -20 -64 -24 -72 -28 C -104 -40 -130 -56 -140 -82 C -156 -124 -152 -166 -128 -192 C -92 -230 -34 -244 32 -239 C 62 -238 84 -230 96 -214 C 106 -200 108 -176 98 -160 C 94 -154 88 -156 86 -162 C 80 -156 74 -158 70 -164 C 64 -160 58 -162 54 -168 C 48 -164 42 -167 40 -172 C 34 -169 26 -171 22 -176 C 16 -170 18 -162 12 -158 C 12 -148 4 -146 6 -136 C 0 -130 4 -122 -2 -116 C 2 -106 -4 -98 -2 -88 C -6 -78 -4 -68 -6 -58 Z',
};
const CAP_LIGHT: Record<View, string[]> = {
  front: ['M -6 -206 L -5 -190', 'M 6 -209 L 7 -188', 'M 17 -209 L 18 -190', 'M 28 -207 L 31 -188', 'M 40 -203 L 44 -186', 'M 52 -197 L 57 -183', 'M 76 -176 C 84 -164 90 -150 92 -136', 'M -72 -196 C -82 -182 -90 -166 -93 -148'],
  three_quarter: ['M 6 -208 L 7 -188', 'M 18 -210 L 19 -189', 'M 30 -209 L 32 -189', 'M 42 -206 L 46 -188', 'M 54 -202 L 59 -186', 'M -74 -190 C -84 -174 -90 -156 -90 -138', 'M -66 -178 C -74 -164 -78 -150 -78 -136'],
  side: ['M 46 -214 L 48 -194', 'M 58 -214 L 61 -193', 'M 70 -211 L 74 -190', 'M 82 -205 L 86 -188', 'M 34 -212 L 34 -196', 'M -62 -90 C -76 -100 -84 -112 -88 -126', 'M -78 -60 C -98 -72 -112 -90 -118 -110'],
};
const CAP_DARK: Record<View, string[]> = {
  front: ['M 18 -168 C 20 -178 20 -188 18 -196', 'M -6 -165 C -7 -174 -7 -184 -5 -192', 'M 56 -178 C 56 -188 52 -196 48 -202', 'M 41 -167 C 42 -174 40 -182 38 -188', 'M 78 -136 C 86 -138 94 -144 100 -152', 'M 81 -114 C 90 -116 98 -122 104 -128', 'M 70 -156 C 78 -160 84 -168 88 -176', 'M 85 -92 C 92 -94 98 -100 102 -106', 'M -78 -134 C -86 -136 -94 -142 -100 -150', 'M -81 -112 C -90 -114 -98 -120 -104 -126', 'M -70 -156 C -78 -160 -82 -166 -86 -172', 'M -85 -90 C -92 -92 -98 -98 -102 -104'],
  three_quarter: ['M 30 -167 C 32 -178 32 -188 30 -196', 'M -2 -164 C -2 -174 -2 -184 0 -192', 'M 56 -170 C 58 -180 54 -190 52 -196', 'M 78 -178 C 78 -186 74 -194 70 -200', 'M -53 -132 C -62 -134 -72 -142 -78 -152', 'M -54 -110 C -66 -112 -76 -118 -82 -126', 'M -47 -150 C -56 -156 -62 -164 -66 -172', 'M -54 -90 C -64 -90 -74 -96 -80 -104', 'M -100 -90 C -90 -72 -78 -62 -62 -56'],
  side: ['M 40 -172 C 42 -182 40 -192 38 -198', 'M 54 -168 C 57 -178 55 -188 52 -196', 'M 70 -164 C 74 -174 72 -186 68 -194', 'M 86 -162 C 90 -172 88 -184 84 -194', 'M 6 -136 C -6 -138 -18 -146 -26 -156', 'M -2 -116 C -14 -116 -28 -124 -36 -134', 'M 12 -158 C 0 -162 -8 -172 -14 -182', 'M -2 -90 C -14 -90 -28 -96 -38 -106', 'M 22 -176 C 14 -184 10 -194 10 -204', 'M -56 -104 C -72 -112 -86 -126 -92 -146', 'M -52 -84 C -76 -92 -102 -112 -112 -140', 'M -64 -52 C -94 -66 -120 -90 -130 -124', 'M -58 -14 C -56 -30 -52 -44 -44 -56'],
};
/** خصلة نعناعية على يمين الشخصية. */
const MINT: Record<View, string> = {
  front: 'M -14 -230 C -38 -230 -56 -214 -57 -194 C -57 -176 -42 -160 -17 -151 C -27 -166 -31 -180 -27 -196 C -25 -210 -18 -222 -4 -229 Z',
  three_quarter: 'M 0 -232 C -24 -232 -43 -216 -44 -195 C -44 -177 -29 -160 -3 -151 C -13 -166 -17 -180 -13 -196 C -11 -211 -4 -223 10 -230 Z',
  side: 'M 62 -238 C 96 -240 122 -216 124 -186 C 125 -164 116 -148 100 -138 C 106 -156 106 -174 100 -190 C 94 -210 80 -224 58 -232 Z',
};
const MINT_LINES: Record<View, string[]> = {
  front: ['M -28 -224 C -46 -208 -48 -188 -34 -170', 'M -18 -222 C -36 -206 -38 -190 -32 -174'],
  three_quarter: ['M -14 -226 C -33 -210 -35 -190 -21 -170', 'M -4 -224 C -22 -208 -25 -190 -19 -174'],
  side: ['M 78 -232 C 106 -222 116 -190 110 -160', 'M 74 -226 C 98 -216 108 -194 107 -174'],
};
const BAND: Record<View, string> = {
  front: 'M -105 -112 C -116 -188 -72 -238 0 -238 C 72 -238 116 -188 105 -112 L 94 -108 C 103 -180 62 -226 0 -226 C -62 -226 -103 -180 -94 -108 Z',
  three_quarter: 'M -88 -76 C -112 -146 -82 -234 6 -239 C 54 -239 90 -218 101 -182 L 99 -166 C 86 -204 50 -227 10 -227 C -58 -223 -90 -152 -73 -80 Z',
  side: 'M 22 -242 C -14 -230 -46 -196 -56 -150 C -60 -128 -60 -112 -56 -94 L -41 -94 C -44 -116 -43 -134 -38 -152 C -28 -188 2 -222 42 -241 Z',
};
const BAND_GLINT: Record<View, string> = {
  front: 'M -30 -240 L -12 -240 L -14 -222 L -30 -222 Z M 84 -190 L 92 -178 L 82 -170 L 74 -184 Z',
  three_quarter: 'M 24 -242 L 40 -240 L 38 -222 L 24 -224 Z M -92 -174 L -82 -192 L -70 -186 L -80 -166 Z',
  side: 'M -46 -182 L -36 -198 L -20 -190 L -30 -172 Z',
};

const f = (n: number): string => n.toFixed(1);

/** حلزون سلس من الخارج إلى المركز. */
const spiral = (r: number, turns: number, start: number): string => {
  const n = Math.round(turns * 14);
  const at = (i: number): [number, number] => {
    const t = i / n;
    const q = start + t * turns * Math.PI * 2;
    const k = r * (1 - t * 0.95);
    return [Math.cos(q) * k, Math.sin(q) * k];
  };
  let d = `M ${f(at(0)[0])} ${f(at(0)[1])}`;
  for (let i = 1; i < n; i++) {
    const [x, y] = at(i);
    const [nx, ny] = at(i + 1);
    d += ` Q ${f(x)} ${f(y)} ${f((x + nx) / 2)} ${f((y + ny) / 2)}`;
  }
  return d;
};

/**
 * كعكة حلزونية: لفّات سفلية متدرجة تتجه إلى الداخل ثم قرص أمامي ملفوف كالحبل.
 * m موجب = الداخل (نحو الرأس) على يمين الكعكة.
 */
const Bun: FC<{x: number; y: number; r: number; m: 1 | -1; tail?: number}> = ({x, y, r, m, tail = 1}) => {
  // [إزاحة أفقية، إزاحة رأسية، نصف القطر] بوحدة r، من الأبعد إلى الأقرب.
  const rolls: [number, number, number][] = [
    [0.66, 0.9 * tail, 0.6], [0.4, 0.74 * tail, 0.78], [0.56, 0.12, 0.84], [0.17, 0.4 * tail, 0.94],
  ];
  const turns = 2.3;
  const gap = spiral(r, turns, 0.75);
  const mid = spiral(r * 0.8, turns * 0.84, 0.75);
  const disc = (dx: number, dy: number, k: number): string =>
    `M ${f(dx - k)} ${f(dy)} a ${f(k)} ${f(k * 0.97)} 0 1 1 ${f(2 * k)} 0 a ${f(k)} ${f(k * 0.97)} 0 1 1 ${f(-2 * k)} 0 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${m} 1)`}>
      {rolls.map(([dx, dy, k], i) => (
        <Part key={i} d={disc(dx * r, dy * r, k * r)} c={P.hair} w={4}>
          <Fold d={`M ${f((dx - k * 0.86) * r)} ${f((dy + k * 0.2) * r)} A ${f(k * r * 0.88)} ${f(k * r * 0.86)} 0 0 0 ${f((dx + k * 0.5) * r)} ${f((dy + k * 0.74) * r)}`} c={P.hairLight} w={2.2} o={0.55} dash="17 6 7 40" />
        </Part>
      ))}
      <Part d={disc(0, 0, r)} c={P.hair} w={4}>
        <g transform="translate(-2.4 -2.8)"><Fold d={gap} c={P.hair.shade} w={r * 0.13} o={0.8} /></g>
        <Fold d={gap} c={P.hair.line} w={r * 0.062} />
        <Fold d={mid} c={P.hair.light} w={r * 0.1} o={0.5} />
        <g transform="translate(-1 -1.6)"><Fold d={mid} c={P.hairLight} w={1.8} o={0.75} dash="19 7 6 30 26 9 5 24" /></g>
      </Part>
    </g>
  );
};

/** موضع الكعكتين والهوائي والمصباح لكل زاوية. */
type BunSpec = {x: number; y: number; r: number; m: 1 | -1; tail?: number; root: Pt};
const BUNS: Record<View, {back: BunSpec[]; near: BunSpec[]}> = {
  front: {
    back: [{x: -122, y: -214, r: 52, m: 1, root: [-84, -190]}, {x: 122, y: -214, r: 52, m: -1, root: [84, -190]}],
    near: [],
  },
  three_quarter: {
    back: [{x: 104, y: -226, r: 44, m: -1, root: [70, -200]}],
    near: [{x: -130, y: -204, r: 53, m: 1, tail: 0.85, root: [-84, -180]}],
  },
  side: {
    back: [{x: -58, y: -256, r: 32, m: 1, tail: 0.5, root: [-60, -220]}],
    near: [{x: -134, y: -212, r: 62, m: 1, tail: 0.7, root: [-90, -190]}],
  },
};
const ANTENNA: Record<View, {at: Pt; a: number}> = {
  front: {at: [-32, -232], a: -10}, three_quarter: {at: [-12, -234], a: -6}, side: {at: [12, -238], a: 12},
};
const LAMP: Record<View, {at: Pt; a: number}> = {
  front: {at: [58, -236], a: 17}, three_quarter: {at: [64, -231], a: 20}, side: {at: [-14, -246], a: -12},
};

const Antenna: FC<{view: View; sway: number}> = ({view, sway}) => {
  const {at, a} = ANTENNA[view];
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${a + sway * 1.3})`}>
      <path d="M 0 4 C 0 -10 2 -22 0 -40" fill="none" stroke={P.metal.line} strokeWidth={9} strokeLinecap="round" />
      <path d="M 0 4 C 0 -10 2 -18 1 -26" fill="none" stroke={P.metal.light} strokeWidth={4.4} />
      <path d="M 1 -26 L 0 -40" fill="none" stroke={P.copper.base} strokeWidth={5} />
      <g transform={`translate(0 -57) rotate(${sway * 0.8 + 6})`}>
        <Part
          d="M 0 -23 L 6.5 -8 L 22 -7 L 10.5 3.5 L 14 19 L 0 10.5 L -14 19 L -10.5 3.5 L -22 -7 L -6.5 -8 Z"
          c={P.star}
          w={3.8}
          gloss="M 0 -20 L 5 -6 L -2 2 L -18 -6 L -6 -7 Z"
        />
      </g>
    </g>
  );
};

const Lamp: FC<{view: View}> = ({view}) => {
  const {at, a} = LAMP[view];
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${a})`}>
      <radialGradient id="tala-lamp-glow">
        <stop offset="0.4" stopColor={P.glow} stopOpacity={0.5} />
        <stop offset="1" stopColor={P.glow} stopOpacity={0} />
      </radialGradient>
      <circle cy={-2} r={52} fill="url(#tala-lamp-glow)" />
      <Part d="M -13 14 L 13 14 L 15 27 L -15 27 Z" c={P.copper} w={3.6} />
      {view === 'side' ? (
        <>
          <Part d="M -20 -19 C -14 -24 12 -25 20 -22 L 21 20 C 10 23 -12 22 -20 17 C -25 8 -25 -10 -20 -19 Z" c={P.lampCase} g="right" w={4}>
            <path d="M -8 -26 L 0 -26 L 0 26 L -8 26 Z" fill={P.lampCase.light} opacity={0.8} />
          </Part>
          <ellipse cx={19} cy={-1} rx={8.5} ry={20.5} fill={P.lampCase.line} />
          <ellipse cx={20} cy={-1} rx={6} ry={16.5} fill={P.glow} />
          <ellipse cx={21} cy={-1} rx={3.2} ry={9} fill={P.glowCore} />
        </>
      ) : (
        <>
          <Part d="M -17 -22 C -8 -25 10 -25 18 -21 C 26 -16 27 10 21 17 C 12 22 -12 22 -20 17 C -27 9 -26 -15 -17 -22 Z" c={P.lampCase} w={4} />
          <path d="M -13 -16 C -6 -18 7 -18 13 -15 C 19 -11 19 6 15 11 C 8 14 -9 14 -15 11 C -20 5 -20 -11 -13 -16 Z" fill={P.glow} stroke={P.lampCase.shade} strokeWidth={2.6} />
          <circle cx={-1} cy={-3} r={11} fill={P.glowCore} opacity={0.6} />
          <circle cx={-1} cy={-3} r={6.5} fill={P.glowCore} />
        </>
      )}
    </g>
  );
};

/** أذن كبيرة. الأصل مركزها، وحافتها الأمامية نحو +x. */
const Ear: FC<{x: number; y: number; m?: 1 | -1; k?: number}> = ({x, y, m = 1, k = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${m * k} ${k})`}>
    <Part
      d="M 24 -14 C 14 -34 -14 -36 -24 -18 C -32 2 -14 30 6 31 C 16 31 22 24 23 14 Z"
      lineD="M 24 -14 C 14 -34 -14 -36 -24 -18 C -32 2 -14 30 6 31 C 12 31 16 29 19 25"
      c={P.skin}
      g={false}
    >
      <path d="M 12 -16 C -2 -26 -18 -18 -17 -4 C -14 8 -6 16 2 18 C 8 12 6 4 0 0 C 2 -8 8 -12 12 -16 Z" fill={P.skin.shade} opacity={0.75} />
      <Fold d="M 13 -16 C 0 -26 -17 -20 -17 -5 M 1 -1 C 9 4 8 13 1 17" c={P.skin.line} w={2.6} />
    </Part>
  </g>
);

const Lens: FC<{x: number; y: number; rx: number; ry: number}> = ({x, y, rx, ry}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx={rx} ry={ry} fill={P.lens} opacity={0.07} />
    <path d={`M ${f(-rx * 0.86)} ${f(-ry * 0.24)} C ${f(-rx * 0.74)} ${f(-ry * 0.7)} ${f(-rx * 0.4)} ${f(-ry * 0.88)} ${f(-rx * 0.1)} ${f(-ry * 0.9)} C ${f(-rx * 0.44)} ${f(-ry * 0.72)} ${f(-rx * 0.68)} ${f(-ry * 0.46)} ${f(-rx * 0.86)} ${f(-ry * 0.24)} Z`} fill={P.lens} opacity={0.75} />
    <path d={`M ${f(rx * 0.3)} ${f(ry * 0.84)} L ${f(rx * 0.76)} ${f(ry * 0.42)} L ${f(rx * 0.84)} ${f(ry * 0.26)} L ${f(rx * 0.12)} ${f(ry * 0.9)} Z`} fill={P.lens} opacity={0.42} />
    <ellipse rx={rx} ry={ry} fill="none" stroke={P.glasses.line} strokeWidth={8.4} />
    <ellipse rx={rx} ry={ry} fill="none" stroke={P.glasses.base} strokeWidth={5.2} />
    <path d={`M ${f(-rx * 0.8)} ${f(-ry * 0.6)} A ${rx} ${ry} 0 0 1 ${f(rx * 0.3)} ${f(-ry * 0.954)}`} fill="none" stroke={P.glasses.light} strokeWidth={1.8} strokeLinecap="round" />
  </g>
);

const Bar: FC<{d: string; w?: number}> = ({d, w = 5.4}) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke={P.glasses.line} strokeWidth={w + 3.4} />
    <path d={d} stroke={P.glasses.base} strokeWidth={w} />
  </g>
);

const Glasses: FC<{view: View}> = ({view}) =>
  view === 'front' ? (
    <g>
      <Bar d="M -83 -104 L -91 -106" w={8} />
      <Bar d="M 83 -104 L 91 -106" w={8} />
      <Bar d="M -10 -100 C -6 -107 6 -107 10 -100" />
      <Lens x={-47} y={-100} rx={36.5} ry={37} />
      <Lens x={47} y={-100} rx={36.5} ry={37} />
    </g>
  ) : view === 'three_quarter' ? (
    <g>
      <Bar d="M -48 -100 L -74 -92" w={6} />
      <Bar d="M 23 -98 C 27 -105 34 -105 38 -99" />
      <Lens x={70} y={-98} rx={31} ry={36} />
      <Lens x={-13} y={-98} rx={36.5} ry={37} />
    </g>
  ) : (
    <g>
      <Bar d="M 72 -108 L -34 -96" w={5} />
      <Lens x={104} y={-98} rx={6} ry={28} />
      <Bar d="M 95 -98 L 100 -99" />
      <Lens x={83} y={-96} rx={13.5} ry={37} />
    </g>
  );

const FRECKLES: Record<View, [number, number, number][]> = {
  front: [[-9, -88, 1.7], [-3, -92, 1.3], [4, -90, 1.8], [10, -86, 1.5], [0, -85, 1.3], [-60, -60, 1.6], [-68, -65, 1.4], [60, -60, 1.6], [68, -65, 1.4]],
  three_quarter: [[24, -87, 1.7], [31, -91, 1.4], [37, -87, 1.7], [29, -83, 1.3], [-28, -58, 1.7], [-37, -62, 1.4], [-32, -52, 1.3], [80, -58, 1.5], [86, -62, 1.3]],
  side: [[66, -66, 1.7], [58, -61, 2], [50, -66, 1.6], [44, -60, 1.8], [52, -55, 1.5], [62, -54, 1.4], [38, -66, 1.3]],
};

const Nose: FC<{view: View}> = ({view}) => {
  if (view === 'side') return <Fold d="M 97 -50 C 92 -47 87 -51 90 -57" c={P.skin.line} w={2.8} />;
  const x = view === 'front' ? 0 : 38;
  return (
    <g transform={`translate(${x} -73)`}>
      <ellipse rx={14} ry={10} fill={P.skin.shade} opacity={0.6} cy={1.5} />
      <ellipse rx={12} ry={7.4} cy={-1.6} fill={P.skin.base} />
      <ellipse cx={-3} cy={-3.4} rx={4} ry={2.2} fill={P.skin.light} />
      <Fold d={view === 'front' ? 'M -12 -5 C -17 0 -14 9 -6 8 C -3 10 3 10 6 8 C 14 9 17 0 12 -5' : 'M -7 8 C -2 8 2 10 7 8 C 14 6 14 -3 8 -7'} c={P.skin.line} w={2.8} />
    </g>
  );
};

export const HeadBack: FC<{view: View; sway: number}> = ({view, sway}) => (
  <g>
    {BUNS[view].back.map((b) => (
      <Turn key={b.x} at={b.root} a={sway * 0.6}>
        <Bun {...b} />
      </Turn>
    ))}
    {view === 'side' ? null : <Part d={MASS[view]} c={{...P.hair, light: P.hair.base}} />}
  </g>
);

export const HeadFront: FC<{view: View; sway: number} & PuppetProps> = ({view, sway, ...p}) => (
  <g>
    {view === 'front' ? (
      <>
        <Ear x={-97} y={-68} />
        <Ear x={97} y={-68} m={-1} />
      </>
    ) : null}
    {view === 'three_quarter' ? <Ear x={98} y={-80} m={-1} k={0.72} /> : null}
    <Part d={SKULL[view]} c={P.skin} g={false} shade={SKULL_SHADE[view]}>
      {view === 'side' ? (
        <ellipse cx={52} cy={-58} rx={20} ry={11} fill={P.blush} opacity={0.35} />
      ) : (
        <>
          <ellipse cx={view === 'front' ? -62 : -30} cy={-56} rx={17} ry={10} fill={P.blush} opacity={0.35} />
          <ellipse cx={view === 'front' ? 62 : 82} cy={-56} rx={view === 'front' ? 17 : 11} ry={10} fill={P.blush} opacity={0.35} />
        </>
      )}
    </Part>
    <Antenna view={view} sway={sway} />
    <Part d={CAP[view]} c={P.hair} w={4.2}>
      {CAP_DARK[view].map((d) => (
        <Fold key={d} d={d} c={P.hair.line} w={2.6} o={0.75} />
      ))}
      {CAP_LIGHT[view].map((d) => (
        <Fold key={d} d={d} c={P.hairLight} w={2.2} o={0.6} />
      ))}
    </Part>
    <Part d={MINT[view]} c={P.mint} g="right" w={3.4}>
      {MINT_LINES[view].map((d, i) => (
        <Fold key={d} d={d} c={i ? P.mint.light : P.mint.shade} w={2.4} />
      ))}
    </Part>
    <Part d={BAND[view]} c={P.copper} g={false} w={3.6} gloss={BAND_GLINT[view]} />
    {BUNS[view].near.map((b) => (
      <Turn key={b.x} at={b.root} a={sway * 0.6}>
        <Bun {...b} />
      </Turn>
    ))}
    <Lamp view={view} />
    {FRECKLES[view].map(([x, y, r]) => (
      <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={P.freckle} opacity={0.75} />
    ))}
    <Nose view={view} />
    <Face
      layout={FACE[view]}
      c={{skin: P.skin, lid: {...P.skin, shade: P.lidShade}, brow: P.brow, lip: P.lip, lash: P.hair.line, iris: P.iris}}
      flick
      sweatAt={view === 'side' ? [24, -140] : view === 'front' ? [74, -152] : [-40, -148]}
      glasses={<Glasses view={view} />}
      {...p}
    />
    {view === 'three_quarter' ? <Ear x={-70} y={-68} /> : null}
    {view === 'side' ? <Ear x={-38} y={-68} k={1.04} /> : null}
  </g>
);
