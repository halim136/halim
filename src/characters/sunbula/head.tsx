/** رأس سُنبلة. الأصل نقطة الرقبة: الذقن عند y=+14، وقمة غطاء الرأس عند -243، وطاقية الخبز إلى -362. */
import type {FC} from 'react';
import {Turn} from '../_rig/core';
import {Face} from '../_rig/face';
import type {FaceLayout} from '../_rig/face';
import {Fold, Part} from '../_rig/paint';
import {palette} from '../palette';
import type {PuppetProps, View} from '../types';

const P = palette.sunbula;

const BROW = {up: 38, len: 42, w: 8.5, arch: 0.1, rise: 0.7};
const FACE: Record<View, FaceLayout> = {
  front: {
    widen: 0.8,
    eyes: [{x: -42, y: -92, rx: 24, ry: 28, s: -1}, {x: 42, y: -92, rx: 24, ry: 28, s: 1}],
    brow: BROW, mouth: {x: 0, y: -26, hw: 37, sx: 1, open: 0.82},
  },
  three_quarter: {
    widen: 0.8,
    eyes: [{x: 2, y: -92, rx: 24, ry: 28, s: -1}, {x: 74, y: -92, rx: 17.5, ry: 27.5, s: 1}],
    brow: BROW, mouth: {x: 44, y: -26, hw: 36, sx: 0.88, rot: -2, open: 0.82},
  },
  side: {
    widen: 0.8,
    eyes: [{x: 58, y: -92, rx: 16.5, ry: 27, s: -1}],
    brow: {...BROW, len: 37}, mouth: {x: 92, y: -26, hw: 36, sx: 1, rot: 2, profile: true, open: 0.8},
  },
};

const WRAP: Record<View, string> = {
  front: 'M 0 -243 C -74 -243 -118 -204 -123 -138 C -128 -84 -130 -40 -112 0 C -100 28 -56 42 0 42 C 56 42 100 28 112 0 C 130 -40 128 -84 123 -138 C 118 -204 74 -243 0 -243 Z',
  three_quarter: 'M 8 -243 C -76 -245 -128 -204 -132 -132 C -134 -80 -124 -30 -104 2 C -86 32 -40 44 16 42 C 62 41 98 26 110 -4 C 122 -40 122 -82 118 -128 C 114 -200 78 -241 8 -243 Z',
  side: 'M 72 -196 C 50 -236 0 -248 -42 -240 C -106 -226 -140 -182 -139 -122 C -138 -70 -118 -18 -84 22 C -40 48 36 46 74 26 C 84 12 78 4 64 2 L 40 -100 Z',
};
/** وجه مستدير بوجنتين ممتلئتين. */
const SKIN: Record<View, string> = {
  front: 'M 0 -176 C -50 -176 -80 -154 -87 -116 C -90 -96 -103 -78 -103 -52 C -102 -10 -54 14 0 14 C 54 14 102 -10 103 -52 C 103 -78 90 -96 87 -116 C 80 -154 50 -176 0 -176 Z',
  three_quarter: 'M 34 -176 C -16 -176 -44 -152 -50 -112 C -53 -92 -64 -76 -61 -48 C -54 -6 -8 14 38 14 C 76 13 102 -6 107 -38 C 110 -58 106 -74 100 -88 C 97 -98 101 -110 99 -122 C 94 -156 72 -175 34 -176 Z',
  side: 'M 70 -178 C 84 -160 90 -136 88 -114 C 88 -102 91 -92 100 -80 C 108 -70 108 -58 98 -54 C 94 -52 93 -48 93 -44 C 99 -40 100 -34 94 -30 C 98 -26 97 -18 91 -14 C 93 4 78 16 52 14 C 14 12 -16 -14 -20 -52 C -22 -74 -12 -92 -8 -112 C -2 -152 26 -178 70 -178 Z',
};
const SKIN_SHADE: Record<View, string> = {
  front: 'M 120 -120 L 92 -84 C 100 -30 60 0 0 2 L -40 30 L 120 30 Z M -110 -190 L 110 -190 L 94 -124 C 70 -156 40 -164 0 -164 C -40 -164 -70 -156 -94 -124 Z',
  three_quarter: 'M 120 -80 L 100 -70 C 98 -24 64 2 20 0 C -10 0 -36 -12 -52 -34 L -60 30 L 120 30 Z M -70 -190 L 110 -190 L 102 -124 C 86 -158 62 -164 34 -164 C 0 -164 -30 -152 -40 -112 L -70 -70 Z',
  side: 'M -30 -50 C -10 -14 24 2 60 2 C 76 2 88 -6 92 -14 L 96 30 L -30 30 Z M -40 -190 L 90 -190 L 86 -164 C 40 -168 12 -148 4 -106 L -8 -56 L -40 -46 Z',
};
/** حافة الغطاء حول الوجه، وطية واحدة كبيرة. */
const TRIM: Record<View, string> = {front: SKIN.front, three_quarter: SKIN.three_quarter, side: 'M 74 -182 C 24 -182 -2 -152 -8 -112 C -12 -92 -22 -74 -20 -52 C -16 -14 14 12 66 15'};
const WRAP_FOLD: Record<View, string> = {
  front: 'M -106 -20 C -84 24 -30 32 10 32',
  three_quarter: 'M -112 -40 C -88 16 -40 34 10 33 M -118 -130 C -114 -80 -100 -40 -76 -8',
  side: 'M -114 -60 C -88 4 -40 32 20 32 M -124 -130 C -116 -80 -94 -40 -60 -8',
};

/* ---------- طاقية الخبز: شريط عريض فوقه كتلة منفوخة تميل قليلاً مع secondary ---------- */

type HatArt = {puff: string; pleats: string; shade: string; band: string; at: [number, number]};
const HAT: Record<View, HatArt> = {
  front: {
    puff: 'M -112 -214 C -162 -214 -182 -262 -150 -292 C -146 -336 -86 -360 -40 -344 C -6 -372 64 -368 94 -334 C 146 -334 178 -286 150 -246 C 142 -226 128 -216 112 -214 Z',
    pleats: 'M -64 -238 C -74 -266 -72 -290 -60 -308 M 2 -244 C 0 -274 4 -298 14 -316 M 66 -238 C 78 -262 82 -282 78 -302',
    shade: 'M 200 -330 L 132 -318 C 142 -276 118 -250 60 -246 C 0 -242 -80 -240 -170 -256 L -170 -190 L 200 -190 Z',
    band: 'M -118 -168 C -62 -192 62 -192 118 -168 L 122 -226 C 62 -250 -62 -250 -122 -226 Z', at: [0, -224],
  },
  three_quarter: {
    puff: 'M -120 -206 C -172 -210 -188 -260 -156 -290 C -150 -336 -88 -360 -40 -344 C -4 -372 66 -366 96 -332 C 146 -330 176 -284 148 -246 C 140 -230 128 -222 114 -220 Z',
    pleats: 'M -72 -234 C -84 -262 -82 -288 -68 -306 M 10 -246 C 8 -276 14 -298 24 -314 M 76 -242 C 88 -264 90 -284 86 -300',
    shade: 'M 200 -330 L 130 -318 C 140 -276 118 -252 60 -248 C 0 -244 -84 -236 -176 -250 L -176 -180 L 200 -190 Z',
    band: 'M -127 -160 C -70 -192 48 -196 116 -172 L 118 -230 C 50 -252 -70 -246 -130 -218 Z', at: [-4, -224],
  },
  side: {
    puff: 'M -132 -190 C -184 -200 -196 -250 -162 -282 C -154 -330 -92 -358 -46 -342 C -10 -370 58 -364 84 -330 C 128 -326 152 -282 124 -248 C 116 -236 106 -230 94 -228 Z',
    pleats: 'M -84 -226 C -98 -254 -94 -282 -80 -300 M -8 -246 C -10 -274 -4 -296 6 -312 M 56 -246 C 68 -264 72 -282 68 -298',
    shade: 'M 180 -330 L 110 -316 C 118 -278 98 -256 44 -250 C -14 -244 -96 -232 -184 -240 L -184 -160 L 180 -190 Z',
    band: 'M -138 -138 C -90 -178 30 -198 90 -180 L 97 -238 C 30 -254 -90 -238 -144 -196 Z', at: [-20, -220],
  },
};
const Hat: FC<{view: View; sway: number}> = ({view, sway}) => {
  const h = HAT[view];
  return (
    <g>
      <Turn at={h.at} a={sway * 0.45}>
        <Part d={h.puff} c={P.hat} g={false} shade={h.shade}>
          <Fold d={h.pleats} c={P.hat.line} w={3.6} />
        </Part>
      </Turn>
      <Part d={h.band} c={P.hat} g={false} />
    </g>
  );
};

/* ---------- الوجه ---------- */

const CHEEK: Record<View, [number, number, number][]> = {front: [[-68, -48, 24], [68, -48, 24]], three_quarter: [[-24, -48, 24], [92, -48, 12]], side: [[32, -46, 22]]};
/** لطخة طحين على خدها الأيمن. */
const FLOUR: Record<View, [number, number]> = {front: [-74, -40], three_quarter: [-30, -38], side: [24, -36]};

const Nose: FC<{view: View}> = ({view}) =>
  view === 'side' ? (
    <Fold d="M 91 -57 C 84 -54 80 -60 85 -67" c={P.skin.line} w={4} />
  ) : (
    <g transform={`translate(${view === 'front' ? 0 : 44} -62)`}>
      <ellipse cx={-2} cy={-4} rx={6} ry={3.8} fill={P.skin.light} />
      <Fold d={view === 'front' ? 'M -13 -5 C -18 2 -13 9 -6 7 C -3 10 3 10 6 7 C 13 9 18 2 13 -5' : 'M -10 3 C -9 9 -3 9 0 8 C 5 10 17 9 16 -1 C 15 -8 8 -14 5 -22'} c={P.skin.line} w={4} />
    </g>
  );

export const Head: FC<{view: View; sway: number} & PuppetProps> = ({view, sway, ...p}) => {
  const [fx, fy] = FLOUR[view];
  return (
    <g>
      <Part d={WRAP[view]} c={P.scarf} g={false}>
        <Fold d={TRIM[view]} c={P.scarfFold} w={46} />
        <Fold d={WRAP_FOLD[view]} c={P.scarf.line} w={3.6} />
      </Part>
      <Part d={SKIN[view]} c={P.skin} g={false} shade={SKIN_SHADE[view]}>
        {CHEEK[view].map(([x, y, r]) => (
          <g key={x}>
            <ellipse cx={x} cy={y} rx={r} ry={15} fill={P.blush} opacity={0.26} />
            <ellipse cx={x} cy={y} rx={r * 0.66} ry={9} fill={P.blush} opacity={0.24} />
          </g>
        ))}
        <g transform={`translate(${fx} ${fy}) rotate(-18)`} fill={P.flour}>
          <ellipse rx={13} ry={7.5} />
          <ellipse cx={13} cy={8} rx={5} ry={3.6} />
          <ellipse cx={-13} cy={-9} rx={3.6} ry={2.8} />
        </g>
      </Part>
      <Hat view={view} sway={sway} />
      <Nose view={view} />
      <Face
        layout={FACE[view]}
        c={{skin: P.skin, lid: {...P.skin, shade: P.lidShade}, brow: P.brow, lip: P.lip, lash: P.lash, iris: P.iris}}
        flick
        sweatAt={view === 'side' ? [16, -134] : view === 'front' ? [82, -136] : [-42, -134]}
        {...p}
      />
    </g>
  );
};
