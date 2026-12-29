/** رأس سلوان. الأصل نقطة الرقبة: الذقن عند y=+12 وأعلى السماعات عند y=-260. */
import type {FC} from 'react';
import {Clip} from '../_rig/core';
import {Face} from '../_rig/face';
import type {FaceLayout} from '../_rig/face';
import {Fold, Part} from '../_rig/paint';
import {palette} from '../palette';
import type {PuppetProps, View} from '../types';
import {diamond, flatten, motif} from './geom';

const P = palette.salwan;

const FACE: Record<View, FaceLayout> = {
  front: {
    widen: 0.8,
    eyes: [{x: -38, y: -101, rx: 21.5, ry: 25, s: -1}, {x: 38, y: -101, rx: 21.5, ry: 25, s: 1}],
    brow: {up: 39, len: 43, w: 7.5, tilt: 0.06, arch: 0.08, rise: 0.8},
    mouth: {x: 0, y: -31, hw: 34, sx: 1, open: 0.8},
  },
  three_quarter: {
    widen: 0.8,
    eyes: [{x: 4, y: -101, rx: 21.5, ry: 25, s: -1}, {x: 70, y: -101, rx: 16.5, ry: 24.5, s: 1}],
    brow: {up: 39, len: 43, w: 7.5, tilt: 0.06, arch: 0.08, rise: 0.8},
    mouth: {x: 42, y: -31, hw: 34, sx: 0.88, rot: -2, open: 0.8},
  },
  side: {
    widen: 0.8,
    eyes: [{x: 57, y: -101, rx: 15.5, ry: 24.5, s: -1}],
    brow: {up: 39, len: 37, w: 7.5, arch: 0.08, rise: 0.8},
    mouth: {x: 89, y: -31, hw: 34, sx: 1, rot: 2, profile: true, open: 0.85},
  },
};

const WRAP: Record<View, string> = {
  front: 'M 0 -239 C -74 -239 -124 -198 -127 -128 C -130 -78 -128 -36 -114 6 C -110 28 -98 38 -80 42 C -46 53 46 53 80 42 C 98 38 110 28 114 6 C 128 -36 130 -78 127 -128 C 124 -198 74 -239 0 -239 Z',
  three_quarter: 'M 10 -239 C -72 -242 -132 -200 -135 -128 C -137 -74 -124 -22 -110 8 C -106 30 -94 40 -76 43 C -40 53 50 53 78 42 C 94 37 104 26 107 6 C 114 -20 119 -70 117 -122 C 115 -194 80 -237 10 -239 Z',
  side: 'M 74 -188 C 50 -234 0 -246 -42 -238 C -106 -224 -141 -180 -140 -118 C -139 -64 -122 -14 -90 32 C -42 54 40 50 76 25 C 86 10 79 2 66 0 L 40 -100 Z',
};
const FACE_SHAPE: Record<View, string> = {
  front: 'M 0 -192 C -47 -192 -75 -166 -80 -124 C -82 -106 -94 -88 -94 -60 C -94 -18 -48 12 0 12 C 48 12 94 -18 94 -60 C 94 -88 82 -106 80 -124 C 75 -166 47 -192 0 -192 Z',
  three_quarter: 'M 34 -192 C -12 -191 -39 -164 -43 -121 C -46 -100 -56 -84 -53 -56 C -46 -12 -4 12 38 12 C 72 11 96 -10 100 -42 C 102 -58 100 -74 95 -88 C 92 -98 97 -112 95 -126 C 90 -168 70 -191 34 -192 Z',
  side: 'M 70 -186 C 83 -166 87 -140 85 -118 C 85 -104 89 -92 100 -79 C 107 -70 108 -58 98 -54 C 94 -52 92 -49 92 -45 C 97 -42 98 -36 93 -32 C 97 -28 96 -20 90 -17 C 92 0 78 13 54 12 C 18 10 -10 -14 -14 -54 C -16 -76 -8 -96 -4 -118 C 2 -160 28 -186 70 -186 Z',
};
const FACE_SHADE: Record<View, string> = {
  front: 'M 110 -140 L 110 30 L -60 30 L -44 4 C 26 10 78 -14 83 -56 C 85 -86 80 -108 82 -140 Z M -110 -200 L 110 -200 L 92 -120 C 78 -164 48 -180 0 -180 C -48 -180 -72 -166 -82 -108 Z',
  three_quarter: 'M 110 -60 L 110 30 L -40 30 L -22 -2 C 30 12 76 4 90 -46 Z M -70 -200 L 110 -200 L 99 -130 C 88 -168 66 -181 34 -180 C -8 -180 -30 -164 -37 -112 L -70 -60 Z',
  side: 'M -20 -60 C -8 -20 24 0 60 0 C 76 0 88 -8 92 -18 L 100 30 L -20 30 Z M -30 -200 L 90 -200 L 84 -172 C 40 -176 14 -154 8 -112 L -2 -60 L -30 -50 Z',
};
/** حافة الحجاب حول الوجه. مرسومة عكس عقارب الساعة، فالخارج على يمين المسار. */
const TRIM: Record<View, string> = {
  front: FACE_SHAPE.front,
  three_quarter: FACE_SHAPE.three_quarter,
  side: 'M 74 -190 C 24 -188 0 -160 -5 -118 C -9 -96 -17 -76 -15 -54 C -11 -14 18 12 70 14',
};
const TRIM_PTS = {front: flatten(TRIM.front), three_quarter: flatten(TRIM.three_quarter), side: flatten(TRIM.side)};
const TRIM_N: Record<View, number> = {front: 44, three_quarter: 40, side: 25};

/** طيات القماش: مساحة ظل ثم خط حافتها. */
const FOLDS: Record<View, {shade: string[]; line: string[]; light: string[]}> = {
  front: {
    shade: [
      'M -112 -40 C -92 14 -40 42 34 41 C -30 60 -96 44 -122 4 Z',
      'M 118 -150 C 124 -96 118 -30 74 24 C 104 14 130 -40 136 -120 Z',
      'M -122 -92 C -118 -62 -112 -46 -100 -26 L -128 -10 Z',
    ],
    line: ['M -112 -40 C -92 14 -40 42 34 41', 'M 118 -150 C 124 -96 118 -30 74 24', 'M -108 -2 C -78 40 -20 52 40 50', 'M -34 -222 C -56 -216 -74 -204 -86 -188', 'M 34 -222 C 56 -216 74 -204 86 -188'],
    light: ['M -118 -134 C -116 -168 -100 -192 -78 -208', 'M -92 2 C -76 22 -54 32 -28 37'],
  },
  three_quarter: {
    shade: [
      'M -112 -44 C -92 8 -44 40 26 42 C -30 60 -94 46 -120 0 Z',
      'M -126 -96 C -114 -36 -84 4 -44 24 C -90 20 -124 -20 -140 -90 Z',
      'M 112 -40 C 108 -4 96 20 60 36 L 120 40 Z',
    ],
    line: ['M -112 -44 C -92 8 -44 40 26 42', 'M -126 -96 C -114 -36 -84 4 -44 24', 'M -102 6 C -72 44 -20 52 34 50', 'M -40 -224 C -70 -212 -92 -192 -104 -166', 'M -66 -222 C -96 -204 -114 -176 -120 -146'],
    light: ['M -128 -130 C -126 -158 -118 -180 -100 -198', 'M -88 0 C -74 18 -54 28 -30 34'],
  },
  side: {
    shade: [
      'M -124 -60 C -100 4 -46 38 26 40 C -30 60 -90 40 -124 -10 Z',
      'M -134 -128 C -120 -56 -84 -6 -30 18 C -90 14 -140 -40 -148 -120 Z',
    ],
    line: ['M -124 -60 C -100 4 -46 38 26 40', 'M -134 -128 C -120 -56 -84 -6 -30 18', 'M -104 2 C -76 42 -20 52 34 48', 'M -62 -230 C -98 -216 -118 -188 -124 -160', 'M -84 -214 C -108 -196 -120 -172 -122 -146'],
    light: ['M -128 -100 C -132 -140 -122 -172 -104 -194', 'M -92 4 C -76 22 -56 32 -32 37'],
  },
};

const Trim: FC<{view: View}> = ({view}) => (
  <g>
    <g fill="none" strokeLinejoin="round">
      <path d={TRIM[view]} stroke={P.hijab.shade} strokeWidth={48} transform="translate(2 4)" />
      <path d={TRIM[view]} stroke={P.hijab.line} strokeWidth={39} />
      <path d={TRIM[view]} stroke={P.hijab.light} strokeWidth={33} />
    </g>
    <path d={motif(TRIM_PTS[view], TRIM_N[view], -9, diamond(5.2, 5.2))} fill={P.hijabTrim} />
    <path d={motif(TRIM_PTS[view], TRIM_N[view], -9, diamond(1.9, 1.9))} fill={P.embroidery.light} />
  </g>
);

/* ---------- السماعات ---------- */

const BAND: Record<View, string> = {
  front: 'M -143 -118 C -149 -208 -90 -260 0 -260 C 90 -260 149 -208 143 -118 L 124 -118 C 127 -194 78 -238 0 -238 C -78 -238 -127 -194 -124 -118 Z',
  three_quarter: 'M -101 -100 C -112 -188 -62 -254 22 -260 C 90 -259 131 -212 134 -120 L 117 -116 C 114 -192 76 -236 20 -238 C -46 -233 -88 -180 -78 -100 Z',
  side: 'M -50 -100 C -56 -166 -50 -228 -37 -253 C -31 -263 -8 -263 -1 -253 C 1 -249 1 -244 -1 -240 C -15 -214 -21 -160 -18 -100 Z',
};
const BAND_GLINT: Record<View, string> = {
  front: 'M -134 -130 C -136 -202 -86 -249 -10 -252',
  three_quarter: 'M -93 -122 C -100 -186 -54 -243 14 -251',
  side: 'M -42 -120 C -46 -170 -42 -222 -31 -249',
};
const BAND_EDGE: Record<View, string> = {
  front: 'M 134 -130 C 136 -202 86 -249 30 -251',
  three_quarter: 'M 125 -130 C 122 -196 88 -246 40 -251',
  side: 'M -24 -112 C -27 -170 -21 -220 -8 -244',
};

/** سماعة من الأمام: وسادة مبطنة ثم صحن نحاسي. */
const CupFront: FC<{x: number; m: 1 | -1; k?: number}> = ({x, m, k = 1}) => (
  <g transform={`translate(${x} -88) scale(${m * k} ${k})`}>
    <Part d="M -17 -44 C -4 -50 7 -46 7 -34 L 7 34 C 7 46 -4 50 -17 44 C -22 20 -22 -20 -17 -44 Z" c={P.cushion} g="right">
      <Fold d="M -7 -42 C -10 -18 -10 18 -7 42" c={P.cushion.line} w={2.6} />
      <Fold d="M 1 -32 L 1 -8" c={P.cushion.light} w={3.4} />
    </Part>
    <Part d="M 5 -37 C 21 -41 30 -24 30 0 C 30 24 21 41 5 37 Z" c={P.copper} g={false} shade={m > 0 ? 'M 40 -20 L 20 -34 C 26 -10 24 16 4 28 L 4 50 L 40 50 Z' : 'M 4 14 C 16 18 26 12 32 0 L 32 50 L 4 50 Z'}>
      <Fold d="M 13 -40 C 16 -18 16 18 13 40" c={P.copper.line} w={2.6} o={0.8} />
      <Fold d="M 22 -20 C 24 -12 24 -6 24 0" c={P.glint} w={4} />
    </Part>
  </g>
);

/** سماعة من الجانب: وسادة دائرية بدرزات، وصحن بحلقات محفورة وبرغي. */
const CupSide: FC<{x: number; k: number}> = ({x, k}) => (
  <g transform={`translate(${x} -88) scale(${k} 1)`}>
    <Part d="M -46 0 A 46 46 0 0 1 46 0 A 46 46 0 0 1 -46 0 Z" c={P.cushion} g="right">
      <circle r={40.5} fill="none" stroke={P.cushion.light} strokeWidth={2} strokeDasharray="6 5" />
    </Part>
    <Part d="M -34 0 A 34 34 0 0 1 34 0 A 34 34 0 0 1 -34 0 Z" c={P.copper} g="right" shade="M 34 -14 C 26 14 6 26 -20 24 L 0 44 L 44 30 Z">
      <path d="M -22 -22 A 31 31 0 0 1 4 -30 L 2 -24 A 25 25 0 0 0 -17 -18 Z" fill={P.glint} opacity={0.9} />
      <circle r={22.5} fill="none" stroke={P.copper.line} strokeWidth={2.4} opacity={0.75} />
      <path d={RAYS} stroke={P.copper.line} strokeWidth={2.6} opacity={0.6} strokeLinecap="round" />
    </Part>
    <circle r={9.5} fill={P.copper.light} stroke={P.copper.line} strokeWidth={3.6} />
    <path d="M -4.4 2.6 L 4.4 -2.6" stroke={P.copper.line} strokeWidth={2.6} strokeLinecap="round" />
  </g>
);
const RAYS = Array.from({length: 12}, (_, i) => {
  const a = (i * Math.PI) / 6;
  return `M ${(Math.cos(a) * 14).toFixed(1)} ${(Math.sin(a) * 14).toFixed(1)} L ${(Math.cos(a) * 18.5).toFixed(1)} ${(Math.sin(a) * 18.5).toFixed(1)}`;
}).join(' ');

/** قطعة ضبط الطول بين القوس والسماعة. */
const Yoke: FC<{x: number; y: number; a?: number; w?: number}> = ({x, y, a = 0, w = 13}) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <Part d={`M ${-w} -17 C ${-w * 0.4} -20 ${w * 0.4} -20 ${w} -17 L ${w} 17 L ${-w} 17 Z`} c={P.cushion} g="right" w={4}>
      <path d={`M ${-w} 6 L ${w} 6`} stroke={P.copper.base} strokeWidth={3} />
    </Part>
    <circle cy={-6} r={3.4} fill={P.copper.light} />
  </g>
);

const Phones: FC<{view: View}> = ({view}) => (
  <g>
    <Part d={BAND[view]} c={P.copper} g="right">
      <Fold d={BAND_EDGE[view]} c={P.copper.shade} w={7} />
      <Fold d={BAND_GLINT[view]} c={P.glint} w={3.6} />
    </Part>
    {view === 'front' ? (
      <>
        <Yoke x={-134} y={-138} a={3} />
        <Yoke x={134} y={-138} a={-3} />
        <CupFront x={-127} m={-1} />
        <CupFront x={127} m={1} />
      </>
    ) : (
      <>
        <Yoke x={view === 'side' ? -35 : -92} y={-144} a={view === 'side' ? 0 : -1} w={15} />
        <CupSide x={view === 'side' ? -34 : -87} k={view === 'side' ? 1 : 0.86} />
      </>
    )}
  </g>
);

/* ---------- الوجه ---------- */

const CHEEKS: Record<View, [number, number, number, number][]> = {
  front: [[-61, -57, 22, 14], [61, -57, 22, 14]],
  three_quarter: [[-20, -57, 22, 14], [86, -58, 11, 13]],
  side: [[34, -56, 20, 14]],
};
/** تجاعيد الابتسامة: طية الخد، وتحت العين، وزاويتها. */
const WRINKLES: Record<View, string[]> = {
  front: ['M -26 -62 C -43 -56 -51 -44 -49 -27', 'M 26 -62 C 43 -56 51 -44 49 -27', 'M -52 -70 C -44 -65 -34 -65 -26 -70', 'M 52 -70 C 44 -65 34 -65 26 -70', 'M -68 -92 L -77 -90 M -66 -84 L -74 -79', 'M 68 -92 L 77 -90 M 66 -84 L 74 -79'],
  three_quarter: ['M 18 -62 C 1 -56 -7 -44 -4 -27', 'M 66 -62 C 78 -56 84 -46 82 -30', 'M -11 -70 C -3 -65 8 -65 16 -70', 'M -27 -92 L -36 -90 M -25 -84 L -33 -79'],
  side: ['M 74 -62 C 58 -58 50 -46 54 -28', 'M 46 -71 C 52 -66 60 -66 66 -70', 'M 34 -92 L 25 -90 M 35 -84 L 27 -79'],
};

/** خط ما تحت العين محذوف في الأسلوب المبسط، والبقية تحفظ عمرها. */
const UNDER_EYE = /C [-\d]+ -6[56] /;

const Nose: FC<{view: View}> = ({view}) =>
  view === 'side' ? (
    <Fold d="M 91 -57 C 84 -54 80 -60 85 -66" c={P.skin.line} w={2.8} />
  ) : (
    <g transform={`translate(${view === 'front' ? 0 : 42} -69)`}>
      <ellipse rx={15} ry={11} cy={1.4} fill={P.skin.shade} opacity={0.65} />
      <ellipse rx={13} ry={8.4} cy={-1.6} fill={P.skin.base} />
      <ellipse cx={-3} cy={-4} rx={4.6} ry={2.6} fill={P.skin.light} />
      <Fold d={view === 'front' ? 'M -13 -5 C -18 1 -14 9 -6 7.6 C -3 10 3 10 6 7.6 C 14 9 18 1 13 -5' : 'M -10 4 C -9 9 -3 9 0 8 C 4 10 16 9 15 0 C 14 -8 5 -16 3 -28'} c={P.skin.line} w={2.8} />
    </g>
  );

export const Head: FC<{view: View} & PuppetProps> = ({view, ...p}) => (
  <g>
    {view === 'three_quarter' ? <CupFront x={117} m={1} k={0.82} /> : null}
    <Part d={WRAP[view]} c={P.hijab} g={false}>
      {FOLDS[view].shade.map((d) => <path key={d} d={d} fill={P.hijab.shade} opacity={0.72} />)}
      {FOLDS[view].light.map((d) => <Fold key={d} d={d} c={P.hijab.light} w={5} />)}
      {FOLDS[view].line.map((d) => <Fold key={d} d={d} c={P.hijab.line} w={2.7} o={0.75} />)}
      <Trim view={view} />
    </Part>
    <Part d={FACE_SHAPE[view]} c={P.skin} g={false} shade={FACE_SHADE[view]}>
      {CHEEKS[view].map(([x, y, rx, ry]) => (
        <g key={x}>
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={P.blush} opacity={0.3} />
          <ellipse cx={x} cy={y} rx={rx * 0.66} ry={ry * 0.62} fill={P.blush} opacity={0.22} />
        </g>
      ))}
    </Part>
    <Clip d={FACE_SHAPE[view]}>
      {WRINKLES[view].filter((d) => !UNDER_EYE.test(d)).map((d) => <Fold key={d} d={d} c={P.skin.line} w={2.8} o={0.45} keep />)}
    </Clip>
    <Nose view={view} />
    <Face
      layout={FACE[view]}
      c={{skin: P.skin, lid: {...P.skin, shade: P.lidShade}, brow: P.brow, lip: P.lip, lash: P.lash, iris: P.iris}}
      flick
      sweatAt={view === 'side' ? [22, -148] : view === 'front' ? [72, -156] : [-40, -152]}
      {...p}
    />
    <Phones view={view} />
  </g>
);
