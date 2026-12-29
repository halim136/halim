/** حصاة فتات وقرنه ورداؤه الورقي. كل المسارات بإحداثيات الشخصية. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Joint} from '../_rig/core';
import {Fold} from '../_rig/paint';
import {palette} from '../palette';
import type {View} from '../types';
import {Crease, Slab, W} from './paint';

const P = palette.futat;

/* ---------- الحصاة ---------- */

/** حصاة غير منتظمة: أوجه عريضة وزوايا ملساء. مقدمة الجانبي ثابتة لأن الفم يُقص عليها. */
const BODY: Record<View, string> = {
  front: 'M -58 -418 C -14 -434 44 -438 80 -424 C 112 -410 128 -384 142 -352 C 152 -328 168 -306 175 -270 C 183 -222 188 -180 171 -134 C 160 -102 140 -74 106 -62 C 70 -50 -46 -46 -90 -60 C -126 -70 -148 -92 -164 -126 C -184 -168 -188 -210 -177 -252 C -170 -284 -154 -300 -147 -328 C -138 -366 -110 -402 -58 -418 Z',
  three_quarter: 'M -62 -414 C -18 -432 46 -438 84 -422 C 116 -408 134 -384 146 -352 C 154 -328 166 -304 171 -268 C 178 -220 182 -176 166 -132 C 154 -100 134 -74 102 -62 C 64 -50 -50 -46 -94 -62 C -128 -74 -148 -96 -161 -130 C -178 -174 -180 -212 -169 -254 C -161 -284 -148 -302 -141 -328 C -130 -366 -108 -398 -62 -414 Z',
  side: 'M -54 -416 C -12 -434 42 -436 78 -420 C 106 -406 124 -380 134 -350 C 141 -326 143 -306 143 -286 C 143 -262 147 -246 156 -226 C 160 -212 156 -206 154 -196 C 158 -176 160 -148 146 -114 C 130 -78 108 -64 74 -56 C 34 -48 -44 -46 -80 -62 C -112 -74 -130 -98 -141 -130 C -156 -174 -157 -212 -146 -254 C -138 -286 -127 -304 -121 -330 C -112 -368 -94 -400 -54 -416 Z',
};
/** وجها الظل المصقولان والوجه المضيء: ما يجعلها حجراً لا كرة. */
const PLANES: Record<View, {shade: string; deep: string; light: string; rim: string}> = {
  front: {
    shade: 'M 96 -450 L 118 -376 C 132 -340 148 -300 148 -250 C 150 -186 138 -132 94 -98 C 40 -78 -60 -78 -120 -112 L -220 -140 L -160 -20 L 220 -20 L 220 -450 Z',
    deep: 'M 172 -300 L 160 -210 C 160 -150 140 -110 104 -82 L 20 -66 L -100 -74 L -100 -20 L 220 -20 L 220 -300 Z',
    light: 'M -150 -340 C -132 -386 -104 -414 -58 -430 L 70 -440 L 92 -414 C 40 -416 -20 -408 -56 -384 C -92 -360 -110 -334 -128 -290 L -168 -262 Z',
    rim: 'M -167 -236 C -174 -204 -172 -170 -158 -140',
  },
  three_quarter: {
    shade: 'M 104 -450 L 128 -376 C 142 -340 150 -300 148 -250 C 150 -186 136 -132 92 -98 C 40 -78 -60 -78 -120 -112 L -220 -140 L -160 -20 L 220 -20 L 220 -450 Z',
    deep: 'M 170 -300 L 157 -210 C 157 -150 138 -110 100 -82 L 20 -66 L -100 -74 L -100 -20 L 220 -20 L 220 -300 Z',
    light: 'M -146 -340 C -128 -386 -104 -414 -62 -430 L 74 -440 L 96 -412 C 44 -416 -20 -406 -56 -382 C -90 -360 -106 -334 -122 -290 L -162 -262 Z',
    rim: 'M -159 -238 C -166 -206 -164 -172 -152 -144',
  },
  side: {
    shade: 'M 98 -450 L 112 -376 C 124 -340 126 -310 126 -280 C 126 -240 134 -230 132 -206 C 138 -150 124 -112 80 -90 C 30 -76 -50 -78 -104 -112 L -220 -140 L -160 -20 L 220 -20 L 220 -450 Z',
    deep: 'M 152 -190 C 148 -140 128 -96 90 -78 L 10 -64 L -90 -74 L -90 -20 L 220 -20 L 220 -190 Z',
    light: 'M -128 -340 C -112 -386 -90 -416 -54 -430 L 66 -440 L 84 -412 C 40 -416 -14 -406 -46 -382 C -76 -360 -90 -334 -104 -290 L -142 -262 Z',
    rim: 'M -137 -238 C -144 -206 -142 -172 -132 -144',
  },
};
const BELLY: Record<View, string> = {
  front: 'M -112 -104 C -110 -150 -56 -172 6 -172 C 70 -172 118 -150 120 -104 C 118 -70 66 -54 6 -54 C -54 -54 -108 -68 -112 -104 Z',
  three_quarter: 'M -62 -104 C -58 -150 -8 -172 50 -172 C 110 -172 150 -150 152 -106 C 146 -72 100 -56 46 -54 C -8 -54 -58 -68 -62 -104 Z',
  side: 'M 22 -104 C 26 -150 70 -172 120 -172 C 150 -172 172 -160 176 -120 C 150 -70 110 -56 80 -54 C 48 -54 24 -68 22 -104 Z',
};
const CRACKS: Record<View, string[]> = {
  front: ['M 116 -392 L 122 -372 L 142 -364'],
  three_quarter: ['M -104 -346 L -84 -330 L -92 -308 L -76 -292', 'M 72 -424 L 78 -404 L 98 -396'],
  side: ['M -72 -356 L -50 -338 L -58 -314 L -40 -298', 'M 62 -424 L 66 -404 L 86 -396'],
};
const GLOSS: Record<View, [number, number, number]> = {front: [-86, -378, -40], three_quarter: [-80, -378, -40], side: [-68, -378, -42]};

/** مناطق خالية من النقط: العينان والفم. */
const CLEAR: Record<View, [number, number, number][]> = {
  front: [[-68, -308, 72], [70, -302, 63], [4, -216, 74]],
  three_quarter: [[-8, -308, 72], [112, -302, 58], [60, -216, 74]],
  side: [[84, -306, 74], [130, -216, 70]],
};
type Dot = {x: number; y: number; rx: number; ry: number; a: number; light: boolean};
/** نقط الحجر: شبكة مزاحة ببذور ثابتة، فالنتيجة واحدة في كل إطار. */
const dots = (view: View): Dot[] => {
  const out: Dot[] = [];
  for (let r = 0; r < 12; r++) {
    for (let c = 0; c < 11; c++) {
      const q = (k: string): number => random(`futat-${view}-${r}-${c}-${k}`);
      const x = -176 + c * 35 + (q('x') - 0.5) * 32 + (r % 2) * 18;
      const y = -414 + r * 33 + (q('y') - 0.5) * 28;
      if (q('keep') < 0.25 || CLEAR[view].some(([cx, cy, R]) => Math.hypot(x - cx, y - cy) < R)) continue;
      const s = 3.4 + q('s') ** 2 * 7.5;
      out.push({x, y, rx: s * 1.25, ry: s * 0.9, a: q('a') * 180, light: q('l') > 0.62});
    }
  }
  return out;
};
const DOTS: Record<View, Dot[]> = {front: dots('front'), three_quarter: dots('three_quarter'), side: dots('side')};

export const Pebble: FC<{view: View}> = ({view}) => {
  const p = PLANES[view];
  const [gx, gy, ga] = GLOSS[view];
  return (
    <Slab d={BODY[view]} c={P.body} g={false}>
      <path d={p.shade} fill={P.body.shade} opacity={0.6} />
      <path d={p.deep} fill={P.body.shade} opacity={0.75} />
      <path d={p.light} fill={P.body.light} opacity={0.7} />
      {DOTS[view].map((d) => (
        <ellipse key={`${d.x}`} rx={d.rx} ry={d.ry} fill={d.light ? P.speckLight : P.speck} transform={`translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${d.a.toFixed(0)})`} />
      ))}
      <path d={BELLY[view]} fill={P.belly.shade} transform="translate(3 5)" />
      <path d={BELLY[view]} fill={P.belly.base} />
      {CRACKS[view].map((d) => (
        <g key={d}>
          <Fold d={d} c={P.speckLight} w={6} />
          <g transform="translate(-3 -4)"><Fold d={d} c={P.body.line} w={7} /></g>
        </g>
      ))}
      <Fold d={p.rim} c={P.gloss} w={9} o={0.55} />
      <g transform={`translate(${gx} ${gy}) rotate(${ga})`} fill={P.gloss}>
        <rect x={-30} y={-8} width={52} height={16} rx={8} />
        <circle cx={40} r={7} />
      </g>
    </Slab>
  );
};

/** ثنية ضوء على البطن، تحت الياقة. */
export const BellyShine: FC<{view: View}> = ({view}) => (
  <Fold d={view === 'front' ? 'M -84 -92 C -74 -80 -56 -74 -38 -72' : view === 'three_quarter' ? 'M -34 -92 C -26 -80 -10 -74 6 -72' : 'M 44 -90 C 50 -80 62 -74 74 -73'} c={P.belly.light} w={9} />
);

/* ---------- القرن ---------- */

/** قرن معقوف بثلاث حلقات بارزة في الحد نفسه، فتُقرأ في الظل. */
const HORN = 'M -4 -396 C -10 -420 -8 -438 4 -450 C -4 -464 2 -482 16 -490 C 14 -506 26 -520 42 -522 C 56 -538 78 -545 100 -543 C 146 -540 172 -506 162 -460 C 160 -450 149 -450 146 -460 C 142 -482 124 -490 112 -476 C 104 -468 104 -458 104 -452 C 112 -442 112 -430 106 -422 C 112 -412 112 -404 110 -392 Z';
const HORN_X: Record<View, number> = {front: 0, three_quarter: 10, side: -8};
const RINGS = ['M 4 -450 C 34 -466 74 -464 106 -450', 'M 16 -490 C 48 -502 84 -496 114 -476', 'M 42 -522 C 70 -526 100 -516 124 -490'];

export const Horn: FC<{view: View}> = ({view}) => (
  <g transform={`translate(${HORN_X[view]} 0)`}>
    <Slab d={HORN} c={P.horn} g="right">
      <path d="M 170 -540 C 172 -500 150 -500 134 -506 C 104 -512 84 -480 82 -446 C 80 -424 84 -404 88 -390 L 130 -390 L 180 -440 Z" fill={P.horn.shade} opacity={0.75} />
      {RINGS.map((d) => (
        <g key={d}>
          <g transform="translate(0 -9)"><Fold d={d} c={P.horn.light} w={7} o={0.8} /></g>
          <Fold d={d} c={P.horn.line} w={8} />
        </g>
      ))}
      <Fold d="M 82 -530 C 104 -536 130 -528 142 -510" c={P.horn.light} w={9} />
      <Fold d="M -4 -400 C 30 -416 80 -416 110 -400 L 110 -380 L -4 -380 Z" c={P.horn.shade} w={18} />
    </Slab>
  </g>
);

/* ---------- الرداء ---------- */

type Cape = {d: string; /** أوجه التجعد */ dark: string[]; light: string[]; creases: string[]; /** الزاوية المثنية */ ears: string[]};
const CAPE: Record<View, Cape> = {
  front: {
    d: 'M -96 -326 L -152 -364 L -236 -352 L -212 -302 L -222 -262 L -206 -214 L -220 -172 L -208 -136 L -246 -82 L -216 -72 L -208 -44 L -182 -52 L -164 -24 L -114 -44 L -78 -20 L -30 -36 L 8 -14 L 54 -38 L 94 -16 L 130 -42 L 176 -22 L 190 -58 L 238 -88 L 212 -142 L 224 -190 L 208 -236 L 222 -286 L 206 -306 L 238 -350 L 160 -364 L 106 -326 Z',
    dark: ['M -152 -364 L -174 -290 L -130 -260 L -96 -326 Z', 'M -206 -214 L -160 -190 L -150 -120 L -208 -136 L -220 -172 Z', 'M -208 -44 L -178 -112 L -120 -20 L -164 -24 L -182 -52 Z', 'M 206 -306 L 170 -280 L 160 -200 L 260 -190 L 260 -290 Z', 'M 212 -142 L 176 -110 L 150 -20 L 200 -20 L 260 -80 Z'],
    light: ['M -236 -352 L -174 -290 L -190 -230 L -222 -262 L -212 -302 Z', 'M -246 -82 L -178 -112 L -208 -44 Z', 'M 160 -364 L 238 -350 L 206 -306 L 172 -300 Z'],
    creases: ['M -152 -364 L -174 -290 L -190 -230', 'M -206 -214 L -178 -112 L -208 -44', 'M -222 -166 L -160 -188', 'M 160 -364 L 172 -300 L 206 -306', 'M 208 -236 L 176 -200 L 180 -112 L 212 -142', 'M 180 -112 L 176 -22'],
    ears: ['M -246 -82 L -216 -72 L -208 -44 L -186 -92 Z'],
  },
  three_quarter: {
    d: 'M -76 -328 L -136 -372 L -224 -364 L -202 -304 L -218 -256 L -204 -206 L -222 -160 L -212 -132 L -262 -84 L -234 -68 L -230 -36 L -200 -46 L -172 -20 L -122 -42 L -80 -18 L -30 -38 L 22 -18 L 78 -40 L 126 -24 L 178 -48 L 184 -100 L 196 -160 L 186 -236 L 214 -322 L 160 -340 L 110 -312 Z',
    dark: ['M -136 -372 L -160 -290 L -110 -250 L -76 -328 Z', 'M -204 -206 L -164 -176 L -150 -110 L -212 -132 L -222 -160 Z', 'M -230 -36 L -190 -112 L -130 -20 L -172 -20 L -200 -46 Z', 'M 214 -322 L 180 -280 L 160 -200 L 240 -180 Z'],
    light: ['M -224 -364 L -160 -290 L -178 -232 L -218 -256 L -202 -304 Z', 'M -262 -84 L -190 -112 L -230 -36 Z'],
    creases: ['M -136 -372 L -160 -290 L -178 -232', 'M -204 -206 L -190 -112 L -230 -36', 'M -222 -156 L -170 -180', 'M -190 -112 L -140 -30', 'M 160 -340 L 176 -280 L 186 -236'],
    ears: ['M -262 -84 L -234 -68 L -230 -36 L -200 -96 Z'],
  },
  side: {
    d: 'M -40 -334 L -104 -384 L -194 -378 L -176 -314 L -194 -262 L -184 -212 L -206 -164 L -198 -134 L -254 -86 L -226 -68 L -226 -34 L -194 -46 L -168 -18 L -118 -40 L -76 -16 L -36 -36 L 4 -20 L 30 -60 L 30 -130 L 10 -240 Z',
    dark: ['M -104 -384 L -132 -296 L -84 -256 L -40 -334 Z', 'M -184 -212 L -140 -178 L -128 -110 L -198 -134 L -206 -164 Z', 'M -226 -34 L -176 -112 L -112 -20 L -168 -18 L -194 -46 Z'],
    light: ['M -194 -378 L -132 -296 L -152 -232 L -194 -262 L -176 -314 Z', 'M -254 -86 L -176 -112 L -226 -34 Z'],
    creases: ['M -104 -384 L -132 -296 L -152 -232', 'M -184 -212 L -176 -112 L -226 -34', 'M -206 -160 L -146 -182', 'M -176 -112 L -118 -40'],
    ears: ['M -254 -86 L -226 -68 L -226 -34 L -190 -98 Z'],
  },
};

export const CapeBack: FC<{view: View}> = ({view}) => {
  const k = CAPE[view];
  return (
    <g>
      <Slab d={k.d} c={P.paper} g={false} w={W * 0.92}>
        {k.dark.map((d) => <path key={d} d={d} fill={P.paper.shade} opacity={0.8} />)}
        {k.light.map((d) => <path key={d} d={d} fill={P.paper.light} />)}
        <path d={k.d} fill="none" stroke={P.stain} strokeWidth={26} opacity={0.4} strokeLinejoin="round" />
        {k.creases.map((d) => <Crease key={d} d={d} dark={P.paperFold} light={P.paper.light} />)}
      </Slab>
      {k.ears.map((d) => (
        <Slab key={d} d={d} c={P.paperBack} w={W * 0.62} />
      ))}
    </g>
  );
};

/** لوحا الورق أمام الجسم. lineD يترك جهة الظهر بلا خط لتلتحم بالرداء. */
type Panel = {d: string; lineD?: string; /** حافة الظهر: ثنية رفيعة بدل الخط الخارجي */ back?: string; dark: string[]; hem: string; creases: string[]; /** سطور كتابة باهتة */ ink?: string[]};
const WRAP: Record<View, Panel[]> = {
  front: [
    {
      d: 'M 174 -228 L 178 -176 L 146 -138 L 92 -108 L 44 -92 L -4 -96 L -10 -138 L 44 -148 L 96 -170 L 134 -204 L 154 -244 Z',
      dark: ['M 192 -232 L 158 -200 L 146 -138 L 190 -170 Z', 'M 92 -108 L 70 -140 L 20 -120 L 0 -90 Z'],
      hem: 'M -10 -138 L 44 -148 L 96 -170 L 134 -204 L 154 -244 L 166 -232 L 146 -192 L 102 -156 L 48 -133 L -8 -124 Z',
      creases: ['M 158 -198 L 146 -140', 'M 104 -154 L 92 -110', 'M 70 -142 L 40 -94'],
    },
    {
      d: 'M -174 -228 L -180 -176 L -150 -138 L -96 -108 L -44 -90 L 14 -84 L 32 -106 L 18 -140 L -40 -148 L -92 -170 L -132 -204 L -152 -244 Z',
      dark: ['M -150 -138 L -132 -178 L -96 -150 L -96 -100 Z', 'M -44 -90 L -20 -126 L 34 -106 L 14 -80 Z'],
      hem: 'M 18 -140 L -40 -148 L -92 -170 L -132 -204 L -152 -244 L -166 -232 L -144 -192 L -98 -156 L -44 -134 L 24 -126 Z',
      creases: ['M -146 -190 L -150 -140', 'M -98 -154 L -96 -110', 'M -96 -128 L -54 -118 L -44 -92', 'M -20 -128 L 14 -88'],
    },
  ],
  three_quarter: [
    {
      d: 'M 186 -226 L 182 -172 L 150 -134 L 100 -104 L 56 -96 L 44 -136 L 92 -150 L 136 -182 L 158 -236 Z',
      dark: ['M 186 -226 L 158 -190 L 150 -134 L 190 -170 Z'],
      hem: 'M 44 -136 L 92 -150 L 136 -182 L 158 -236 L 168 -222 L 148 -170 L 98 -136 L 48 -122 Z',
      creases: ['M 152 -168 L 148 -136', 'M 104 -138 L 98 -106'],
    },
    {
      d: 'M -184 -304 L -106 -312 L -96 -262 L -58 -212 L -6 -172 L 44 -150 L 66 -140 L 82 -108 L 66 -84 L 8 -88 L -48 -112 L -92 -146 L -102 -92 L -122 -42 L -166 -23 L -178 -60 L -180 -120 L -188 -180 L -176 -240 Z',
      lineD: 'M -184 -304 L -106 -312 L -96 -262 L -58 -212 L -6 -172 L 44 -150 L 66 -140 L 82 -108 L 66 -84 L 8 -88 L -48 -112 L -92 -146 L -102 -92 L -122 -42 L -166 -23',
      back: 'M -184 -304 L -176 -240 L -188 -180 L -180 -120 L -178 -60 L -166 -23',
      dark: ['M -106 -312 L -134 -250 L -96 -180 L -58 -212 L -96 -262 Z', 'M -92 -146 L -136 -180 L -150 -90 L -122 -42 L -100 -90 Z', 'M 8 -88 L 30 -128 L 84 -108 L 66 -80 Z'],
      hem: 'M 66 -140 L 44 -150 L -6 -172 L -58 -212 L -96 -262 L -106 -312 L -122 -308 L -110 -254 L -68 -200 L -12 -158 L 40 -136 L 70 -126 Z',
      creases: ['M -134 -250 L -100 -186 L -92 -148', 'M -168 -236 L -136 -180 L -146 -84', 'M -62 -194 L -48 -114', 'M -14 -156 L -20 -102', 'M 30 -138 L 64 -90'],
      ink: ['M -164 -214 q 6 -8 12 0 t 12 0', 'M -166 -194 q 6 -8 12 0', 'M -164 -128 q 5 -7 10 0', 'M -74 -150 q 5 -8 10 0 t 10 1', 'M -8 -128 q 5 -7 10 1 t 10 2'],
    },
  ],
  side: [
    {
      d: 'M -160 -314 L -78 -324 L -66 -272 L -26 -220 L 28 -178 L 84 -154 L 160 -142 L 166 -98 L 116 -84 L 52 -92 L -6 -116 L -46 -148 L -64 -92 L -118 -40 L -162 -21 L -172 -60 L -160 -120 L -168 -190 L -154 -250 Z',
      lineD: 'M -160 -314 L -78 -324 L -66 -272 L -26 -220 L 28 -178 L 84 -154 L 160 -142 L 166 -98 L 116 -84 L 52 -92 L -6 -116 L -46 -148 L -64 -92 L -118 -40 L -162 -21',
      back: 'M -160 -314 L -154 -250 L -168 -190 L -160 -120 L -172 -60 L -162 -21',
      dark: ['M -78 -324 L -104 -256 L -62 -186 L -26 -220 L -66 -272 Z', 'M -46 -148 L -96 -184 L -112 -90 L -118 -40 L -60 -90 Z', 'M 116 -84 L 130 -124 L 170 -130 L 166 -90 Z'],
      hem: 'M 160 -142 L 84 -154 L 28 -178 L -26 -220 L -66 -272 L -78 -324 L -94 -320 L -80 -264 L -36 -208 L 22 -164 L 80 -140 L 161 -126 Z',
      creases: ['M -104 -256 L -62 -192 L -46 -150', 'M -138 -240 L -96 -184 L -106 -84', 'M -30 -200 L -6 -118', 'M 26 -160 L 20 -106', 'M 78 -138 L 60 -94'],
      ink: ['M -146 -272 q 6 -8 12 0 t 12 0', 'M -144 -250 q 6 -8 12 0', 'M -152 -178 q 6 -8 12 0 t 12 0', 'M -150 -156 q 6 -8 12 0', 'M 36 -132 q 5 -7 10 1 t 10 3'],
    },
  ],
};
const PIN: Record<View, [number, number, number, number]> = {front: [6, -108, 14, 1], three_quarter: [64, -108, 14, 0.94], side: [134, -108, 10, 0.7]};
const CLIP = 'M -10 14 L -10 -22 C -10 -38 14 -38 14 -22 L 14 20 C 14 40 -22 40 -22 20 L -22 -14';

export const Wrap: FC<{view: View}> = ({view}) => {
  const [x, y, a, k] = PIN[view];
  return (
    <g>
      {WRAP[view].map((p) => (
        <g key={p.d}>
          <Slab d={p.d} lineD={p.lineD} c={P.paper} g={false} w={W * 0.8}>
          {p.dark.map((d) => <path key={d} d={d} fill={P.paper.shade} opacity={0.75} />)}
          {p.creases.map((d) => <Crease key={d} d={d} dark={P.paperFold} light={P.paper.light} w={5} />)}
          {(p.ink ?? []).map((d) => <Fold key={d} d={d} c={P.paperInk} w={4.5} />)}
          <path d={p.hem} fill={P.paper.light} />
          <path d={p.hem} fill="none" stroke={P.paperFold} strokeWidth={4} strokeLinejoin="round" />
        </Slab>
        {p.back ? <Fold d={p.back} c={P.paperFold} w={6} /> : null}
        </g>
      ))}
      <Joint x={x} y={y} a={a}>
        <g transform={`scale(${0.95 * k} 0.95)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={CLIP} stroke={P.clip.line} strokeWidth={19} />
          <path d={CLIP} stroke={P.clip.shade} strokeWidth={8.5} />
          <path d={CLIP} stroke={P.clip.base} strokeWidth={5.5} transform="translate(-1 -1)" />
          <path d="M 14 -18 L 14 16" stroke={P.clip.light} strokeWidth={3} transform="translate(-1.5 0)" />
        </g>
      </Joint>
    </g>
  );
};

/** طرف ورق ممزق يتدلى فوق مفصل الكتف ويميل قليلاً مع الذراع. open: ملتحم من أعلى بالرداء تحته. */
export const Epaulette: FC<{m: 1 | -1; open: boolean}> = ({m, open}) => (
  <g transform={`scale(${m} 1)`}>
    <Slab
      d="M -26 -40 L 22 -42 L 36 -14 L 46 14 L 28 14 L 20 34 L 2 22 L -14 40 L -24 24 L -46 24 L -40 -8 Z"
      lineD={open ? 'M -31 -28 L -40 -8 L -46 24 L -24 24 L -14 40 L 2 22 L 20 34 L 28 14 L 46 14 L 36 -14 L 30 -26' : undefined}
      c={P.paper}
      g={false}
      w={W * 0.8}
    >
      <path d="M 22 -42 L 8 -12 L 2 22 L 20 34 L 60 20 L 40 -30 Z" fill={P.paper.shade} opacity={0.75} />
      <path d="M -26 -40 L -14 -10 L -24 24 L -60 30 L -50 -20 Z" fill={P.paper.light} />
      <Crease d="M 18 -34 L 8 -12 L 2 22 M -20 -26 L -14 -10 L -24 24" dark={P.paperFold} light={P.paper.light} w={5} />
    </Slab>
  </g>
);
