/**
 * فُتات. الأصل (0,0) بين القدمين على الأرض.
 * يُرسم بارتفاع 550 وحدة لتبقى خطوطه واضحة، وworldScale = 0.25 يعطيه 0.55 رأس تالة.
 * viewBox المقترح: "-340 -590 680 630". رأسه هو جسمه: مفصل head يميل الوجه والقرن فقط.
 */
import type {FC} from 'react';
import {ang, Joint, Limb, Line, Root, Shape, Turn} from '../_rig/core';
import {Face} from '../_rig/face';
import type {FaceLayout} from '../_rig/face';
import {Hand} from '../_rig/hand';
import {palette} from '../palette';
import type {CharacterDef, Pivots, Pose, PuppetProps, View} from '../types';

const P = palette.futat;
const SW = 11;
const bones = {upperArm: 38, lowerArm: 36, upperLeg: 34, lowerLeg: 30};

const PIVOTS: Record<View, Pivots> = {
  front: {hips: [0, -96], neck: [0, -250], shoulderL: [150, -196], shoulderR: [-148, -196], hipL: [66, -92], hipR: [-62, -92], bones},
  three_quarter: {hips: [0, -96], neck: [0, -250], shoulderL: [146, -196], shoulderR: [-104, -190], hipL: [70, -92], hipR: [-48, -92], bones},
  side: {hips: [0, -96], neck: [0, -250], shoulderL: [54, -188], shoulderR: [-30, -186], hipL: [36, -92], hipR: [-34, -92], bones},
};

const REST: Record<View, {armR: [number, number]; armL: [number, number]}> = {
  front: {armR: [38, -20], armL: [-38, 20]},
  three_quarter: {armR: [22, -24], armL: [-44, 12]},
  side: {armR: [10, -34], armL: [-50, -14]},
};

const FACE: Record<View, FaceLayout> = {
  front: {
    lw: 1.7,
    eyes: [{x: -66, y: -298, rx: 46, ry: 53, s: -1}, {x: 70, y: -292, rx: 38, ry: 44, s: 1}],
    brow: {up: 67, len: 84, w: 18, tilt: -0.12},
    mouth: {x: 4, y: -220, hw: 70, sx: 1, open: 0.82},
  },
  three_quarter: {
    lw: 1.7,
    eyes: [{x: -8, y: -298, rx: 46, ry: 53, s: -1}, {x: 108, y: -292, rx: 29, ry: 43, s: 1}],
    brow: {up: 67, len: 84, w: 18, tilt: -0.12},
    mouth: {x: 58, y: -220, hw: 70, open: 0.82, sx: 0.88, rot: -2},
  },
  side: {
    lw: 1.7,
    eyes: [{x: 82, y: -298, rx: 34, ry: 51, s: -1}],
    brow: {up: 46, len: 60, w: 18, tilt: -0.12},
    mouth: {x: 152, y: -214, hw: 72, open: 0.86, sx: 1, rot: 2, profile: true},
  },
};

/** حصاة غير منتظمة: أوجه عريضة وزوايا ملساء. */
const BODY: Record<View, string> = {
  front: 'M -34 -424 C 20 -440 84 -430 122 -392 C 150 -362 166 -318 174 -268 C 182 -214 184 -158 156 -112 C 126 -68 72 -54 14 -52 C -50 -50 -114 -58 -146 -98 C -180 -142 -184 -196 -172 -250 C -162 -300 -150 -340 -122 -376 C -100 -402 -72 -416 -34 -424 Z',
  three_quarter: 'M -40 -422 C 16 -440 84 -432 124 -394 C 154 -362 164 -316 170 -266 C 178 -214 178 -156 152 -112 C 124 -68 70 -54 12 -52 C -52 -50 -116 -60 -146 -102 C -178 -148 -176 -202 -164 -252 C -152 -304 -140 -342 -114 -376 C -94 -402 -74 -414 -40 -422 Z',
  side: 'M -34 -424 C 22 -440 84 -426 116 -386 C 136 -358 142 -320 142 -286 C 142 -262 146 -246 156 -226 C 160 -212 156 -206 154 -196 C 158 -176 160 -148 142 -112 C 118 -66 66 -52 14 -52 C -44 -50 -98 -60 -126 -102 C -154 -148 -152 -204 -142 -254 C -132 -306 -122 -344 -98 -378 C -80 -404 -62 -416 -34 -424 Z',
};
const BELLY: Record<View, string> = {
  front: 'M -96 -128 C -84 -168 -40 -176 6 -176 C 54 -176 96 -164 106 -126 C 112 -84 66 -50 6 -44 C -56 -46 -106 -78 -96 -128 Z',
  three_quarter: 'M -46 -128 C -34 -168 6 -176 52 -176 C 100 -176 138 -164 148 -126 C 154 -84 108 -50 48 -44 C -14 -46 -56 -78 -46 -128 Z',
  side: 'M 34 -128 C 46 -168 86 -178 128 -176 C 170 -176 190 -164 190 -126 C 184 -84 148 -50 88 -44 C 44 -46 24 -78 34 -128 Z',
};
const HORN: Record<View, string> = {
  front: 'M 6 -416 C 0 -478 36 -538 92 -543 C 142 -547 170 -510 160 -466 C 150 -492 126 -500 108 -484 C 92 -468 90 -436 98 -398 C 70 -420 38 -424 6 -416 Z',
  three_quarter: 'M 16 -418 C 10 -480 48 -538 104 -543 C 154 -547 180 -508 170 -464 C 160 -492 136 -500 118 -484 C 102 -468 98 -436 104 -400 C 78 -420 48 -426 16 -418 Z',
  side: 'M 0 -422 C -4 -484 38 -540 94 -543 C 146 -546 172 -506 160 -462 C 150 -490 126 -498 108 -482 C 92 -466 86 -436 90 -404 C 64 -424 32 -428 0 -422 Z',
};
const HORN_RINGS: Record<View, string[]> = {
  front: ['M 8 -446 C 36 -458 66 -454 92 -440', 'M 22 -490 C 50 -496 78 -488 100 -474'],
  three_quarter: ['M 18 -448 C 46 -460 74 -456 100 -442', 'M 32 -492 C 60 -498 88 -490 110 -476'],
  side: ['M 0 -450 C 30 -462 60 -458 88 -444', 'M 14 -494 C 44 -500 74 -490 98 -474'],
};
const SPECKS: Record<View, string[]> = {
  front: ['M -132 -210 L -110 -222 L -98 -204 L -116 -190 Z', 'M -152 -170 L -138 -176 L -132 -162 L -146 -156 Z', 'M 126 -196 L 146 -208 L 156 -188 L 138 -178 Z', 'M -58 -400 L -36 -410 L -22 -394 L -42 -384 Z', 'M 2 -384 L 14 -390 L 20 -378 L 8 -372 Z', 'M 140 -240 L 152 -246 L 156 -232 L 146 -228 Z'],
  three_quarter: ['M -126 -230 L -104 -242 L -90 -222 L -110 -208 Z', 'M -96 -282 L -80 -290 L -72 -274 L -88 -266 Z', 'M -142 -180 L -128 -186 L -122 -172 L -136 -166 Z', 'M -58 -396 L -36 -406 L -22 -390 L -42 -380 Z', 'M 4 -388 L 16 -394 L 22 -382 L 10 -376 Z'],
  side: ['M -108 -250 L -84 -262 L -70 -240 L -92 -226 Z', 'M -66 -300 L -48 -310 L -38 -292 L -56 -282 Z', 'M -40 -238 L -28 -244 L -22 -230 L -34 -226 Z', 'M -54 -396 L -32 -406 L -18 -390 L -38 -380 Z', 'M -118 -190 L -104 -196 L -98 -182 L -112 -176 Z'],
};
const CRACKS: Record<View, string[]> = {
  front: ['M -160 -286 L -138 -276 L -142 -258', 'M 98 -374 L 108 -354 L 126 -350'],
  three_quarter: ['M -150 -300 L -126 -300 L -116 -318', 'M -52 -350 L -66 -334 L -58 -318'],
  side: ['M -126 -310 L -102 -306 L -90 -326', 'M -4 -348 L -20 -330 L -12 -312'],
};

/** الرداء: قصاصة ورق مجعدة بحواف مثنية وممزقة، خلف الجسم. */
const CAPE: Record<View, string> = {
  front: 'M -100 -322 L -158 -350 L -222 -338 L -196 -262 L -204 -190 L -198 -148 L -228 -84 L -196 -72 L -186 -36 L -140 -54 L -108 -26 L -60 -48 L -14 -24 L 34 -46 L 84 -22 L 122 -52 L 174 -34 L 190 -78 L 222 -96 L 200 -156 L 206 -204 L 200 -262 L 226 -334 L 164 -348 L 110 -320 Z',
  three_quarter: 'M -80 -322 L -140 -356 L -206 -350 L -186 -274 L -206 -198 L -204 -154 L -242 -88 L -214 -70 L -208 -34 L -160 -54 L -126 -24 L -76 -46 L -28 -24 L 24 -48 L 80 -30 L 128 -60 L 172 -52 L 176 -104 L 186 -160 L 180 -250 L 204 -318 L 156 -334 L 110 -310 Z',
  side: 'M -40 -330 L -104 -372 L -176 -364 L -164 -284 L -184 -212 L -190 -160 L -234 -92 L -212 -70 L -216 -32 L -164 -50 L -132 -20 L -84 -44 L -40 -22 L 2 -50 L 30 -130 L 10 -240 Z',
};
const CAPE_FOLDS: Record<View, string[]> = {
  front: ['M -196 -150 L -160 -120 L -186 -40', 'M 198 -158 L 166 -126 L 178 -40', 'M -108 -26 L -116 -60', 'M 84 -22 L 96 -60'],
  three_quarter: ['M -202 -156 L -164 -124 L -206 -40', 'M -168 -270 L -150 -190 L -164 -124', 'M -126 -24 L -132 -66', 'M 80 -30 L 92 -64'],
  side: ['M -188 -162 L -150 -130 L -212 -40', 'M -138 -282 L -128 -190 L -150 -130 L -130 -24', 'M -128 -190 L -60 -160 L -40 -26', 'M -60 -160 L 10 -230'],
};
/** ياقة الورق أمام الجسم: طيتان تلتقيان عند مشبك. */
const COLLAR: Record<View, string> = {
  front: 'M -150 -266 L -182 -228 L -150 -196 L -92 -150 L -36 -118 L 2 -104 L 42 -116 L 100 -148 L 154 -196 L 184 -230 L 152 -268 L 128 -212 L 76 -166 L 4 -144 L -72 -168 L -126 -214 Z',
  three_quarter: 'M -120 -290 L -160 -250 L -136 -208 L -78 -156 L -10 -118 L 50 -106 L 92 -116 L 134 -146 L 170 -194 L 166 -244 L 140 -196 L 100 -162 L 52 -146 L -30 -172 L -92 -222 Z',
  side: 'M -72 -312 L -112 -270 L -92 -218 L -38 -160 L 32 -118 L 96 -106 L 148 -118 L 158 -152 L 100 -146 L 30 -170 L -36 -232 Z',
};
/** مشبك ورق يجمع طرفي الياقة. */
const CLIP = 'M -10 14 L -10 -22 C -10 -38 14 -38 14 -22 L 14 20 C 14 40 -22 40 -22 20 L -22 -14';
const PIN: Record<View, [number, number, number]> = {front: [4, -96, 14], three_quarter: [54, -97, 14], side: [112, -98, 10]};

const TIP_W = SW * 1.7;

const Foot: FC<{view: View; m: 1 | -1; pass: 'line' | 'fill'}> = ({view, m, pass}) => {
  const d =
    view === 'front'
      ? 'M -26 -12 C -42 -6 -56 6 -54 18 C -52 28 -40 28 -10 28 C 20 28 34 28 34 17 C 34 4 30 -6 25 -12 Z'
      : 'M -26 -12 C -34 -2 -38 10 -34 19 C -30 28 -20 28 10 28 C 44 28 60 28 60 17 C 58 2 40 -6 25 -12 Z';
  return (
    <g transform={`scale(${m} 1)`}>
      {pass === 'line' ? (
        <path d={d} fill="none" stroke={P.body.line} strokeWidth={TIP_W} strokeLinejoin="round" />
      ) : (
        <>
          <path d={d} fill={P.body.base} />
          <Line d={view === 'front' ? 'M -32 27 L -31 18 M -10 27 L -10 18' : 'M 26 27 L 26 18 M 44 26 L 43 18'} stroke={P.body.line} w={6} />
        </>
      )}
    </g>
  );
};

const Leg: FC<{side: 'L' | 'R'; view: View; pose: Pose}> = ({side, view, pose}) => {
  const pv = PIVOTS[view];
  const m = view === 'front' && side === 'L' ? -1 : 1;
  return (
    <Limb
      at={side === 'L' ? pv.hipL : pv.hipR}
      a={[ang(pose, `upperLeg${side}`), ang(pose, `lowerLeg${side}`), ang(pose, `foot${side}`)]}
      len={[bones.upperLeg, bones.lowerLeg]}
      r={[34, 29, 26]}
      c={P.body}
      sw={SW}
      shade={0}
      tip={{line: <Foot view={view} m={m} pass="line" />, fill: <Foot view={view} m={m} pass="fill" />}}
    />
  );
};

/** ذراع أنبوبية واحدة تستدق نحو كف صغيرة، بلا ظل داخلي ولا حد عند الرسغ. */
const Arm: FC<{side: 'L' | 'R'; view: View; pose: Pose}> = ({side, view, pose}) => {
  const pv = PIVOTS[view];
  const isR = side === 'R';
  const rest = isR ? REST[view].armR : REST[view].armL;
  const hand = (pass: 'line' | 'fill') => (
    <Hand c={P.body} shape={isR ? pose.handShapeR : pose.handShapeL} thumb={view === 'front' && !isR ? -1 : 1} scale={0.88} sw={(SW * 0.85) / 0.88} pass={pass} />
  );
  return (
    <Limb
      at={isR ? pv.shoulderR : pv.shoulderL}
      a={[rest[0] + ang(pose, `upperArm${side}`), rest[1] + ang(pose, `lowerArm${side}`), ang(pose, `hand${side}`)]}
      len={[bones.upperArm, bones.lowerArm]}
      r={[22, 18, 14.5]}
      c={P.body}
      sw={SW}
      shade={0}
      tip={{line: hand('line'), fill: hand('fill')}}
    />
  );
};

export const Futat: FC<PuppetProps> = (props) => {
  const {view = 'front', pose = {}, flip} = props;
  const pv = PIVOTS[view];
  const torso = ang(pose, 'torso');
  const head = ang(pose, 'head');
  const sway = ang(pose, 'secondary');
  const front = view === 'front';
  const pin = PIN[view];
  return (
    <Root pose={pose} flip={flip}>
      <Turn at={pv.hips} a={torso}>
        <Turn at={[0, -280]} a={sway}>
          <Shape d={CAPE[view]} c={P.paper} sx={-14} sy={-10} sw={SW}>
            {CAPE_FOLDS[view].map((d) => (
              <Line key={d} d={d} stroke={P.paperFold} w={7} />
            ))}
          </Shape>
        </Turn>
        {front ? null : <Arm side="L" view={view} pose={pose} />}
      </Turn>
      <Leg side="L" view={view} pose={pose} />
      <Leg side="R" view={view} pose={pose} />
      <Turn at={pv.hips} a={torso}>
        <Turn at={pv.neck} a={head}>
          <Shape d={HORN[view]} c={P.horn} sx={-12} sy={-6} sw={SW}>
            {HORN_RINGS[view].map((d) => (
              <Line key={d} d={d} stroke={P.horn.line} w={7} />
            ))}
          </Shape>
        </Turn>
        <Shape d={BODY[view]} c={P.body} sx={-20} sy={-14} sw={SW}>
          <path d={BELLY[view]} fill={P.belly.base} />
          {SPECKS[view].map((d, i) => (
            <path key={d} d={d} fill={i % 2 ? P.speckLight : P.speck} stroke={i % 2 ? P.speckLight : P.speck} strokeWidth={6} strokeLinejoin="round" />
          ))}
          {CRACKS[view].map((d) => (
            <Line key={d} d={d} stroke={P.body.line} w={6} />
          ))}
        </Shape>
        <g transform="translate(0 24)">
          <Shape d={COLLAR[view]} c={P.paper} sx={-8} sy={-10} sw={SW * 0.85} />
        </g>
        <Joint x={pin[0]} y={pin[1]} a={pin[2]}>
          <g transform="scale(0.88)">
            <Line d={CLIP} stroke={P.horn.line} w={15} />
            <Line d={CLIP} stroke={P.speckLight} w={6} />
          </g>
        </Joint>
        <Turn at={pv.neck} a={head}>
          <Face
            layout={FACE[view]}
            c={{skin: P.body, brow: P.horn.shade, lip: P.lip, lash: P.horn.line}}
            sweatAt={view === 'side' ? [22, -352] : view === 'front' ? [136, -356] : [-72, -352]}
            {...props}
          />
        </Turn>
        {front ? <Arm side="L" view={view} pose={pose} /> : null}
        <Arm side="R" view={view} pose={pose} />
      </Turn>
    </Root>
  );
};

export const futat: CharacterDef = {
  id: 'futat',
  nameAr: 'فُتات',
  heads: 0.55,
  height: 550,
  worldScale: 0.25,
  viewBox: '-340 -590 680 630',
  headFrame: {x: 0, y: -300, r: 262},
  mouthFrame: {x: 0, y: -224, r: 175},
  pivots: PIVOTS,
  Component: Futat,
};
