/** رأس هدّار. الأصل نقطة الرقبة: الذقن عند y=+21، وقمة الجمجمة تحت القبعة عند -253، والقبعة إلى -334. */
import type {FC} from 'react';
import {Turn} from '../_rig/core';
import {Face} from '../_rig/face';
import type {FaceLayout} from '../_rig/face';
import {Fold, Part} from '../_rig/paint';
import {palette} from '../palette';
import type {PuppetProps, View} from '../types';
import {Eyes} from './eyes';

const P = palette.haddar;

const BROWS = {up: 38, len: 46, w: 12};
const FACE: Record<View, FaceLayout> = {
  front: {
    eyes: [{x: -43, y: -116, rx: 23, ry: 27, s: -1}, {x: 43, y: -116, rx: 23, ry: 27, s: 1}],
    brow: BROWS,
    mouth: {x: 0, y: -17, hw: 34, sx: 1, open: 0.74},
  },
  three_quarter: {
    eyes: [{x: 4, y: -116, rx: 23, ry: 27, s: -1}, {x: 80, y: -116, rx: 17, ry: 26.5, s: 1}],
    brow: BROWS,
    mouth: {x: 46, y: -17, hw: 33, sx: 0.9, rot: -2, open: 0.74},
  },
  side: {
    eyes: [{x: 62, y: -116, rx: 16, ry: 26, s: -1}],
    brow: {...BROWS, len: 40},
    mouth: {x: 95, y: -17, hw: 35, sx: 1, rot: 2, open: 0.66, profile: true},
  },
};

const SKULL: Record<View, string> = {
  front: 'M 0 21 C 44 21 78 10 95 -18 C 110 -40 113 -72 110 -104 L 106 -214 L -106 -214 L -110 -104 C -113 -72 -110 -40 -95 -18 C -78 10 -44 21 0 21 Z',
  three_quarter: 'M 36 21 C 72 21 97 6 107 -24 C 116 -48 115 -76 110 -100 C 107 -126 109 -160 106 -214 L -104 -214 C -118 -176 -120 -150 -114 -120 C -108 -80 -92 -44 -66 -20 C -40 6 -4 21 36 21 Z',
  side: 'M 52 20 C 78 22 95 14 96 -4 C 96 -12 99 -18 99 -24 C 100 -34 104 -40 103 -50 C 102 -62 98 -74 100 -88 C 104 -104 106 -120 104 -140 L 96 -214 L -96 -214 C -124 -180 -126 -140 -120 -110 C -112 -70 -90 -36 -60 -20 C -26 0 10 16 52 18 Z',
};
const SHADE: Record<View, string> = {
  front: 'M 130 -140 L 98 -130 C 104 -70 92 -10 20 8 L 0 30 L 130 30 Z M -120 -220 L 120 -220 L 104 -158 C 40 -148 -40 -148 -104 -158 Z',
  three_quarter: 'M 126 -80 L 106 -84 C 108 -30 84 4 20 6 C -30 0 -60 -18 -90 -50 L -90 30 L 126 30 Z M -60 -220 L 120 -220 L 108 -154 C 60 -148 0 -150 -40 -164 Z',
  side: 'M -110 -56 C -60 -14 0 4 60 4 C 76 4 86 0 92 -8 L 92 30 L -110 30 Z M -30 -220 L 110 -220 L 104 -158 C 70 -150 30 -152 0 -164 Z',
};
/** الفودان والقفا: شعر قصير شائب يخرج من تحت القبعة. */
const HAIR: Record<View, string[]> = {
  front: [
    'M -112 -214 L -82 -214 C -86 -184 -88 -162 -93 -140 C -96 -122 -100 -110 -110 -100 Z',
    'M 112 -214 L 82 -214 C 86 -184 88 -162 93 -140 C 96 -122 100 -110 110 -100 Z',
  ],
  three_quarter: ['M -104 -214 L -30 -214 C -33 -186 -35 -162 -39 -140 C -42 -120 -47 -106 -57 -98 C -62 -82 -64 -62 -68 -46 C -84 -42 -94 -52 -100 -68 C -134 -108 -140 -160 -112 -220 Z'],
  side: ['M -96 -214 L 28 -214 C 24 -186 22 -162 18 -140 C 15 -120 10 -106 0 -98 L -26 -96 C -34 -76 -42 -56 -50 -42 C -70 -34 -88 -48 -100 -68 C -140 -112 -150 -170 -110 -220 Z'],
};
const HAIR_LINE: Record<View, string> = {
  front: 'M -83 -204 C -86 -184 -88 -162 -93 -140 C -96 -122 -100 -110 -110 -100 M 83 -204 C 86 -184 88 -162 93 -140 C 96 -122 100 -110 110 -100',
  three_quarter: 'M -31 -204 C -33 -186 -35 -162 -39 -140 C -42 -120 -47 -106 -57 -98 M -64 -70 C -65 -62 -66 -54 -68 -46 C -76 -44 -82 -46 -87 -50',
  side: 'M 27 -204 C 24 -186 22 -162 18 -140 C 15 -120 10 -106 0 -98 M -34 -76 C -40 -62 -45 -52 -50 -42 C -60 -38 -70 -40 -78 -45',
};

const Ear: FC<{x: number; y: number; m?: 1 | -1}> = ({x, y, m = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${m} 1)`}>
    <Part d="M 20 -18 C 12 -36 -14 -36 -23 -18 C -30 4 -14 32 5 32 C 15 31 19 24 20 14 Z" lineD="M 20 -18 C 12 -36 -14 -36 -23 -18 C -30 4 -14 32 5 32 C 11 31 14 29 16 25" c={P.skin} g={false}>
      <Fold d="M 11 -17 C 0 -26 -15 -20 -15 -5 M 1 -1 C 8 4 7 13 0 18" c={P.skin.line} w={3} />
    </Part>
  </g>
);

const Blush: FC<{x: number; rx: number}> = ({x, rx}) => (
  <>
    <ellipse cx={x} cy={-74} rx={rx} ry={13} fill={P.blush} opacity={0.24} />
    <ellipse cx={x} cy={-74} rx={rx * 0.66} ry={8} fill={P.blush} opacity={0.24} />
  </>
);

/* ---------- القبعة: مدنية بلا شعار، شريط كريمي وحبل ---------- */

type CapArt = {crown: string; crownShade: string; band: string; cord: string; peak: string; knob: [number, number][]};
const CAP: Record<View, CapArt> = {
  front: {
    crown: 'M -112 -214 C -152 -226 -162 -262 -142 -290 C -114 -322 -60 -334 0 -334 C 64 -334 118 -322 142 -290 C 162 -262 152 -226 112 -214 C 60 -230 -60 -230 -112 -214 Z',
    crownShade: 'M 170 -300 L 128 -300 C 134 -264 100 -244 0 -248 C -80 -248 -120 -244 -160 -256 L -160 -200 L 170 -200 Z',
    band: 'M -113 -186 C -60 -204 60 -204 113 -186 L 116 -222 C 60 -240 -60 -240 -116 -222 Z',
    cord: 'M -113 -194 C -60 -212 60 -212 113 -194',
    peak: 'M -106 -190 C -60 -206 60 -206 106 -190 C 104 -166 54 -154 0 -154 C -54 -154 -104 -166 -106 -190 Z',
    knob: [[-109, -197], [109, -197]],
  },
  three_quarter: {
    crown: 'M -114 -210 C -154 -222 -164 -258 -146 -286 C -118 -320 -52 -336 10 -334 C 76 -332 130 -320 150 -290 C 166 -262 154 -232 114 -220 C 50 -238 -60 -230 -114 -210 Z',
    crownShade: 'M 180 -300 L 136 -300 C 140 -266 104 -250 14 -252 C -70 -252 -120 -244 -160 -252 L -160 -196 L 180 -200 Z',
    band: 'M -114 -180 C -70 -200 40 -210 113 -192 L 116 -226 C 50 -244 -60 -236 -117 -216 Z',
    cord: 'M -114 -188 C -70 -208 40 -218 113 -200',
    peak: 'M -24 -200 C 24 -208 80 -206 112 -194 C 138 -184 150 -170 142 -160 C 110 -150 38 -150 2 -162 C -14 -170 -26 -186 -24 -200 Z',
    knob: [[-20, -202]],
  },
  side: {
    crown: 'M -108 -206 C -154 -214 -166 -250 -148 -280 C -120 -318 -56 -334 0 -334 C 64 -334 114 -322 134 -292 C 146 -264 134 -234 106 -222 C 40 -234 -60 -226 -108 -206 Z',
    crownShade: 'M 160 -300 L 120 -300 C 124 -266 84 -250 0 -250 C -74 -248 -120 -240 -160 -246 L -160 -190 L 160 -200 Z',
    band: 'M -110 -176 C -60 -194 40 -204 104 -194 L 107 -228 C 40 -240 -60 -232 -113 -210 Z',
    cord: 'M -110 -184 C -60 -202 40 -212 104 -202',
    peak: 'M 36 -200 C 66 -206 96 -204 110 -196 C 146 -186 172 -170 176 -156 C 152 -150 100 -154 64 -164 C 46 -170 36 -186 36 -200 Z',
    knob: [[40, -203]],
  },
};
const Cap: FC<{view: View}> = ({view}) => {
  const c = CAP[view];
  return (
    <g>
      <Part d={c.crown} c={P.coat} g={false} shade={c.crownShade} />
      <Part d={c.band} c={P.cream} g={false} />
      <Part d={c.peak} c={P.coatDark} g={false} />
      <g fill="none" strokeLinecap="round">
        <path d={c.cord} stroke={P.cord.line} strokeWidth={11} />
        <path d={c.cord} stroke={P.cord.base} strokeWidth={6} />
      </g>
      {c.knob.map(([x, y]) => <circle key={x} cx={x} cy={y} r={8} fill={P.wood.base} stroke={P.wood.line} strokeWidth={3} />)}
    </g>
  );
};

/* ---------- الشارب: نصفان يدوران حول الأنف مع secondary، وحافته السفلى فوق فتحة الفم ---------- */

const HALF = 'M -5 -72 C 14 -82 40 -76 58 -62 C 74 -50 94 -50 107 -62 C 117 -71 122 -83 120 -97 C 138 -80 138 -52 118 -36 C 96 -20 64 -24 43 -36 C 27 -45 12 -48 -5 -46 Z';
const STRANDS = 'M 20 -62 C 44 -60 60 -42 84 -40';
/** طرف النصف البعيد في الجانبي. */
const NUB = 'M 92 -72 C 108 -76 120 -64 117 -46 C 112 -36 100 -40 92 -46 Z';
const Whiskers: FC<{view: View; sway: number}> = ({view, sway}) => {
  const half = (key: string, x: number, sx: number) => (
    <g key={key} transform={`translate(${x} 0) scale(${sx} 1)`}>
      <Turn at={[0, -62]} a={-sway * 0.9}>
        <Part d={HALF} c={P.hair} g={false}>
          <Fold d={STRANDS} c={P.hair.shade} w={5} />
        </Part>
      </Turn>
    </g>
  );
  if (view === 'front') return <>{half('r', 0, -1)}{half('l', 0, 1)}</>;
  if (view === 'three_quarter') return <>{half('l', 48, 0.62)}{half('r', 48, -0.94)}</>;
  return <><Part d={NUB} c={P.hair} g={false} />{half('r', 100, -0.88)}</>;
};

const NOSE: Record<View, [number, number, number]> = {front: [0, -84, 23], three_quarter: [54, -84, 22], side: [106, -86, 21]};
const Nose: FC<{view: View}> = ({view}) => {
  const [x, y, r] = NOSE[view];
  return (
    <g transform={`translate(${x} ${y})`}>
      <Part d={`M ${-r} 2 C ${-r} -12 ${-r * 0.5} -18 0 -18 C ${r * 0.5} -18 ${r} -12 ${r} 2 C ${r} 13 ${r * 0.5} 17 0 17 C ${-r * 0.5} 17 ${-r} 13 ${-r} 2 Z`} c={P.skin} g={false} shade={`M ${-r} 8 C 0 12 ${r * 0.7} 6 ${r * 0.8} -10 L 40 0 L 30 30 L ${-r} 30 Z`}
        lineD={view === 'side' ? `M ${-r * 0.55} -10 M -4 -17 C ${r * 0.6} -18 ${r} -10 ${r} 2 C ${r} 13 ${r * 0.5} 17 0 17 C ${-r * 0.6} 17 ${-r} 12 ${-r} 3` : `M ${-r * 0.9} -8 C ${-r * 1.1} 6 ${-r * 0.8} 17 0 17 C ${r * 0.8} 17 ${r * 1.1} 6 ${r * 0.9} -8`} />
      <ellipse cx={-r * 0.25} cy={-6} rx={7} ry={4.4} fill={P.skin.light} />
    </g>
  );
};

export const Head: FC<{view: View; sway: number} & PuppetProps> = ({view, sway, ...p}) => {
  const layout = FACE[view];
  return (
    <g>
      {view === 'front' ? <><Ear x={-116} y={-116} /><Ear x={116} y={-116} m={-1} /></> : null}
      <Part d={SKULL[view]} c={P.skin} g={false} shade={SHADE[view]}>
        {view === 'front' ? <><Blush x={-78} rx={22} /><Blush x={78} rx={22} /></> : <Blush x={view === 'side' ? 36 : -26} rx={22} />}
        {HAIR[view].map((d) => <path key={d} d={d} fill={P.hair.base} />)}
        <Fold d={HAIR_LINE[view]} c={P.hair.line} w={4} />
      </Part>
      {view === 'front' ? null : <Ear x={view === 'side' ? -12 : -70} y={-112} />}
      <Cap view={view} />
      <Face layout={{...layout, eyes: []}} c={{skin: P.skin, brow: P.brow, lip: P.lip, lash: P.lash}} sweatAt={view === 'side' ? [4, -128] : view === 'front' ? [92, -136] : [-48, -140]} {...p} />
      <Whiskers view={view} sway={sway} />
      <Nose view={view} />
      <Eyes layout={layout} {...p} />
    </g>
  );
};
