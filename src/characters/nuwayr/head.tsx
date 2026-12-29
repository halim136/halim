/**
 * رأس نوير. الأصل نقطة الرقبة. يُرسم بذقن عند +12 وقمة شعر عند -257،
 * ثم يصغّره FIT قليلاً نحو القمة: الذقن عند 0، فتظهر الرقبة ويبقى الارتفاع 912.
 */
import type {FC} from 'react';
import {Face} from '../_rig/face';
import type {FaceLayout} from '../_rig/face';
import {Fold, Ink, Part} from '../_rig/paint';
import {Clip} from '../_rig/core';
import {palette} from '../palette';
import type {PuppetProps, View} from '../types';
import {Eyes} from './eyes';

const P = palette.nuwayr;
const FIT = 'translate(0 -11) scale(0.97 0.955)';

const BROWS = {up: 47, len: 46, w: 8};
const FACE: Record<View, FaceLayout> = {
  front: {
    eyes: [{x: -47, y: -100, rx: 28, ry: 35, s: -1}, {x: 47, y: -100, rx: 28, ry: 35, s: 1}],
    brow: BROWS,
    mouth: {x: 0, y: -36, hw: 38, sx: 1, open: 0.86},
  },
  three_quarter: {
    eyes: [{x: -2, y: -100, rx: 28, ry: 35, s: -1}, {x: 78, y: -100, rx: 20, ry: 34, s: 1}],
    brow: BROWS,
    mouth: {x: 44, y: -36, hw: 37, sx: 0.9, rot: -2, open: 0.86},
  },
  side: {
    eyes: [{x: 62, y: -100, rx: 19, ry: 33, s: -1}],
    brow: {...BROWS, len: 40},
    mouth: {x: 97, y: -31, hw: 38, sx: 1, rot: 2, open: 0.9, profile: true},
  },
};

const SKULL: Record<View, string> = {
  front: 'M 0 12 C 32 12 60 2 82 -20 C 101 -40 111 -64 110 -90 C 109 -112 106 -130 106 -150 L 104 -222 L -104 -222 L -106 -150 C -106 -130 -109 -112 -110 -90 C -111 -64 -101 -40 -82 -20 C -60 2 -32 12 0 12 Z',
  three_quarter: 'M 36 12 C 66 12 91 -3 104 -30 C 113 -48 115 -66 111 -84 C 107 -100 106 -116 109 -134 L 108 -222 L -100 -222 C -116 -190 -121 -160 -117 -130 C -112 -90 -96 -52 -70 -28 C -44 -4 -4 12 36 12 Z',
  side: 'M 54 12 C 78 14 92 5 92 -9 C 92 -16 97 -19 96 -26 C 95 -30 104 -34 103 -42 C 102 -48 98 -50 100 -56 C 111 -57 120 -63 118 -74 C 116 -84 103 -88 101 -100 C 98 -116 105 -130 105 -150 C 105 -176 100 -196 92 -222 L -60 -235 C -104 -225 -124 -185 -124 -142 C -124 -90 -106 -44 -68 -26 C -30 -10 10 12 54 12 Z',
};
/** ظل تحت حافة الشعر وعلى الخد البعيد عن الضوء. */
const SKULL_SHADE: Record<View, string> = {
  front: 'M 114 -130 L 114 20 L 0 20 L 0 7 C 46 6 88 -28 98 -84 Z M -108 -230 L 108 -230 L 104 -126 C 98 -146 96 -168 90 -194 C 40 -201 -40 -201 -88 -192 C -90 -170 -92 -148 -104 -126 Z',
  three_quarter: 'M -110 -46 C -80 -24 -40 -4 20 2 C 56 7 88 -10 106 -46 L 110 20 L -110 20 Z M -100 -230 L 112 -230 L 109 -140 C 106 -168 102 -186 96 -196 C 56 -202 0 -202 -34 -193 C -38 -176 -34 -164 -32 -156 C -44 -146 -46 -130 -50 -112 L -100 -112 Z',
  side: 'M -110 -26 C -70 -16 -20 -4 40 -4 C 62 -4 80 -8 94 -14 L 94 20 L -110 20 Z M -110 -240 L 110 -240 L 102 -194 C 72 -201 50 -200 32 -195 C 24 -182 22 -170 26 -160 C 14 -148 10 -132 5 -112 L -20 -112 Z',
};

/** شعر قصير مربع الحواف: سطح مستوٍ، ومنبت مرسوم بزاوية عند الصدغ، وتدريج خفيف إلى أسفل. */
const HAIR: Record<View, string> = {
  front: 'M -110 -120 C -115 -150 -117 -190 -115 -236 C -114 -250 -108 -255 -96 -256 C -40 -261 40 -261 96 -256 C 108 -255 114 -250 115 -236 C 117 -190 115 -150 110 -120 L 101 -122 C 103 -140 100 -150 93 -160 C 95 -178 93 -194 89 -206 C 40 -213 -40 -213 -89 -206 C -93 -194 -95 -178 -93 -160 C -100 -150 -103 -140 -101 -122 Z',
  three_quarter: 'M -92 -50 C -110 -74 -120 -106 -121 -146 C -124 -180 -124 -210 -121 -236 C -119 -250 -112 -255 -100 -256 C -40 -262 50 -262 100 -256 C 111 -254 115 -248 115 -236 C 117 -200 115 -170 109 -146 C 109 -174 105 -194 99 -207 C 60 -214 0 -214 -38 -206 C -44 -190 -45 -176 -40 -163 C -50 -152 -53 -136 -50 -116 L -64 -112 C -62 -90 -62 -76 -66 -62 C -74 -56 -84 -52 -92 -50 Z',
  side: 'M -92 -42 C -114 -64 -128 -102 -128 -146 C -131 -180 -131 -210 -128 -236 C -126 -250 -119 -255 -107 -256 C -50 -262 40 -262 88 -256 C 100 -254 105 -247 104 -236 C 104 -225 102 -216 99 -207 C 70 -214 46 -213 26 -207 C 18 -192 15 -178 19 -165 C 7 -154 3 -138 4 -116 L -12 -110 C -24 -92 -32 -78 -34 -60 C -50 -52 -72 -46 -92 -42 Z',
};
/** خط الشعر: الحد العلوي والمنبت الأمامي. القفا يتدرج إلى البشرة بلا خط. */
const HAIR_LINE: Record<View, string> = {
  front: HAIR.front,
  three_quarter: `M -108 -80 ${HAIR.three_quarter.replace(/^M [^C]*C -110 -74 -120 -106/, 'C -116 -98 -121 -120').replace(/L -64 -112.*$/, 'L -64 -112')}`,
  side: `M -113 -76 ${HAIR.side.replace(/^M [^C]*C -114 -64 -128 -102/, 'C -122 -96 -128 -118').replace(/L -12 -110.*$/, 'L -12 -110')}`,
};
/** مدى التدريج عمودياً: من لون الشعر إلى لون الصدغ. */
const FADE: Record<View, [number, number]> = {front: [-186, -124], three_quarter: [-182, -58], side: [-186, -48]};

/** تجعّد قصير: أقواس صغيرة متبادلة الصفوف، أكثف قرب القمة. */
const curls = (x0: number, x1: number, rows: number): string[] => {
  const out: string[] = [];
  for (let r = 0; r < rows; r++) {
    const y = -243 + r * 13;
    for (let x = x0 + (r % 2) * 8; x < x1; x += 16) {
      const j = ((x * 7 + r * 13) % 5) - 2;
      out.push(`M ${x} ${y + j * 0.8} c 1 -7 10 -7 10 -1 c 0 4 -5 5 -6 2`);
    }
  }
  return out;
};
const CURLS: Record<View, string> = {
  front: curls(-110, 112, 7).join(' '), three_quarter: curls(-118, 112, 11).join(' '), side: curls(-126, 102, 13).join(' '),
};

const Hair: FC<{view: View}> = ({view}) => {
  const id = `nuwayr-fade-${view}`;
  const axis = {gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: FADE[view][0], y2: FADE[view][1]} as const;
  return (
    <g>
      <linearGradient id={id} {...axis}>
        <stop offset="0" stopColor={P.hair.base} />
        <stop offset="0.6" stopColor={P.fade} />
        <stop offset="1" stopColor={view === 'front' ? P.fade : P.skin.base} />
      </linearGradient>
      <linearGradient id={`${id}-curl`} {...axis}>
        <stop offset="0" stopColor={P.hairLight} />
        <stop offset="0.6" stopColor={P.hairLight} stopOpacity={0} />
      </linearGradient>
      <linearGradient id={`${id}-shade`} {...axis}>
        <stop offset="0" stopColor={P.hair.shade} />
        <stop offset="0.6" stopColor={P.hair.shade} stopOpacity={0} />
      </linearGradient>
      <Clip d={HAIR[view]}>
        <rect x={-150} y={-280} width={300} height={280} fill={`url(#${id})`} />
        <path d="M -130 -270 L 130 -270 L 130 -246 C 40 -252 -40 -252 -130 -244 Z" fill={P.hair.light} />
        <path d={view === 'side' ? '' : 'M 130 -250 L 101 -246 C 104 -200 102 -170 98 -110 L 130 -110 Z'} fill={`url(#${id}-shade)`} />
        <Fold d={CURLS[view]} c={`url(#${id}-curl)`} w={2.1} o={0.62} />
      </Clip>
      {view === 'front' ? null : <Ink d={view === 'side' ? 'M -92 -42 C -112 -62 -123 -88 -127 -116' : 'M -92 -50 C -108 -70 -117 -94 -120 -120'} c={P.skin.line} />}
      <Ink d={HAIR_LINE[view]} c={P.hair.line} />
    </g>
  );
};

/** الأصل مركز الأذن، وحافتها الأمامية نحو +x. */
const Ear: FC<{x: number; y: number; m?: 1 | -1}> = ({x, y, m = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${m} 1)`}>
    <Part
      d="M 22 -16 C 14 -36 -14 -37 -24 -18 C -32 4 -14 32 6 32 C 16 31 21 24 22 14 Z"
      lineD="M 22 -16 C 14 -36 -14 -37 -24 -18 C -32 4 -14 32 6 32 C 12 31 16 29 18 25"
      c={P.skin} g={false}
    >
      <path d="M 12 -17 C -2 -27 -18 -19 -17 -4 C -14 9 -6 17 2 19 C 8 12 6 4 0 0 C 2 -8 8 -12 12 -17 Z" fill={P.skin.shade} />
      <Fold d="M 13 -17 C 0 -27 -17 -21 -17 -5 M 1 -1 C 9 4 8 13 1 18" c={P.skin.line} w={2.6} />
    </Part>
  </g>
);

const Blush: FC<{x: number; y: number; rx: number}> = ({x, y, rx}) => (
  <g>
    <ellipse cx={x} cy={y} rx={rx} ry={12} fill={P.blush} opacity={0.24} />
    <ellipse cx={x} cy={y} rx={rx * 0.66} ry={7.5} fill={P.blush} opacity={0.26} />
  </g>
);

const NOSE: Record<View, {d: string; hi: [number, number]}> = {
  front: {d: 'M -14 -64 C -19 -60 -17 -52 -10 -53 C -6 -48 6 -48 10 -53 C 17 -52 19 -60 14 -64', hi: [-2, -68]},
  three_quarter: {d: 'M 52 -84 C 58 -76 66 -68 62 -59 C 59 -53 52 -51 46 -54 C 40 -52 35 -56 37 -63', hi: [53, -68]},
  side: {d: 'M 90 -68 C 84 -66 84 -58 91 -57', hi: [107, -74]},
};

export const Head: FC<{view: View} & PuppetProps> = ({view, ...p}) => {
  const layout = FACE[view];
  const nose = NOSE[view];
  return (
    <g transform={FIT}>
      <Part d={SKULL[view]} c={P.skin} g={false} shade={SKULL_SHADE[view]}>
        {view === 'front' ? <><Blush x={-74} y={-54} rx={20} /><Blush x={74} y={-54} rx={20} /></> : null}
        {view === 'three_quarter' ? <><Blush x={-26} y={-52} rx={20} /><Blush x={96} y={-54} rx={13} /></> : null}
        {view === 'side' ? <Blush x={42} y={-52} rx={19} /> : null}
      </Part>
      <Hair view={view} />
      {view === 'front' ? <><Ear x={-120} y={-94} /><Ear x={120} y={-94} m={-1} /></> : <Ear x={view === 'side' ? -26 : -68} y={-92} />}
      <ellipse cx={nose.hi[0]} cy={nose.hi[1]} rx={7} ry={4.6} fill={P.skin.light} opacity={0.75} />
      <Fold d={nose.d} c={P.skin.line} w={3.8} />
      <Face
        layout={{...layout, eyes: []}}
        c={{skin: P.skin, brow: P.hair.base, lip: P.lip, lash: P.hair.line}}
        sweatAt={view === 'side' ? [2, -152] : view === 'front' ? [88, -166] : [-60, -150]}
        {...p}
      />
      <Eyes layout={layout} {...p} />
    </g>
  );
};
