/**
 * تالة. الأصل (0,0) بين القدمين على الأرض، والطول 900 وحدة = 3.6 رأس (الرأس 250).
 * viewBox المقترح: "-320 -960 640 1000". الزاويتان three_quarter وside تنظران يميناً.
 */
import type {FC} from 'react';
import {Face} from '../_rig/face';
import type {FaceLayout} from '../_rig/face';
import {Hand} from '../_rig/hand';
import {ang, Clip, isRaised, Joint, Limb, Line, Root, Shape, ShoulderPatch, Turn} from '../_rig/core';
import {palette} from '../palette';
import type {CharacterDef, Pivots, Pose, PuppetProps, View} from '../types';

const P = palette.tala;
const SOLE = palette.common.sole;
const bones = {upperArm: 104, lowerArm: 92, upperLeg: 158, lowerLeg: 145};

const PIVOTS: Record<View, Pivots> = {
  front: {hips: [0, -372], neck: [0, -632], shoulderL: [72, -582], shoulderR: [-72, -582], hipL: [45, -352], hipR: [-45, -352], bones},
  three_quarter: {hips: [0, -372], neck: [4, -632], shoulderL: [64, -582], shoulderR: [-56, -580], hipL: [40, -352], hipR: [-38, -352], bones},
  side: {hips: [0, -372], neck: [-2, -632], shoulderL: [12, -574], shoulderR: [-10, -578], hipL: [6, -352], hipR: [-10, -352], bones},
};

type Rest = {torso: number; head: number; armR: [number, number]; armL: [number, number]; legR: [number, number]; legL: [number, number]};
const REST: Record<View, Rest> = {
  front: {torso: 0, head: 0, armR: [13, -9], armL: [-13, 9], legR: [3, -3], legL: [-3, 3]},
  three_quarter: {torso: 5, head: -3, armR: [9, -14], armL: [-15, -2], legR: [4, -3], legL: [-4, 2]},
  side: {torso: 8, head: -5, armR: [4, -20], armL: [-14, -16], legR: [5, 0], legL: [-7, 4]},
};

const FACE: Record<View, FaceLayout> = {
  front: {
    eyes: [{x: -46, y: -90, rx: 25, ry: 33, s: -1}, {x: 46, y: -90, rx: 25, ry: 33, s: 1}],
    brow: {up: 46, len: 48, w: 9},
    mouth: {x: 0, y: -36, hw: 37, sx: 1, open: 0.82},
  },
  three_quarter: {
    eyes: [{x: 2, y: -90, rx: 25, ry: 33, s: -1}, {x: 76, y: -90, rx: 18.5, ry: 32, s: 1}],
    brow: {up: 46, len: 48, w: 9},
    mouth: {x: 42, y: -36, hw: 37, open: 0.82, sx: 0.88, rot: -2},
  },
  side: {
    eyes: [{x: 55, y: -90, rx: 19, ry: 32, s: -1}],
    brow: {up: 46, len: 42, w: 9},
    mouth: {x: 87, y: -31, hw: 40, sx: 1, rot: 2, profile: true},
  },
};

const SKULL: Record<View, string> = {
  front: 'M 0 10 C 32 10 66 -8 88 -40 C 104 -64 110 -96 108 -130 C 104 -190 62 -226 0 -226 C -62 -226 -104 -190 -108 -130 C -110 -96 -104 -64 -88 -40 C -66 -8 -32 10 0 10 Z',
  three_quarter: 'M 26 10 C 54 8 82 -10 95 -38 C 101 -52 101 -64 105 -78 C 109 -94 103 -112 104 -132 C 102 -192 60 -226 2 -226 C -64 -226 -110 -186 -112 -130 C -112 -90 -96 -54 -62 -28 C -36 -8 -4 11 26 10 Z',
  side: 'M 50 10 C 72 11 86 2 86 -13 C 86 -20 90 -23 90 -30 C 91 -37 87 -42 89 -48 C 94 -52 107 -53 108 -63 C 108 -74 94 -80 91 -97 C 89 -118 94 -138 90 -156 C 78 -202 40 -226 -8 -226 C -70 -226 -112 -188 -112 -130 C -112 -80 -88 -36 -48 -14 C -18 2 20 10 50 10 Z',
};

/** الشعر الخلفي: موجة تندفع إلى الخلف بثلاث قمم. */
const HAIR_BACK: Record<View, string> = {
  front: 'M 70 -236 C 40 -280 -40 -292 -96 -262 C -126 -262 -156 -272 -178 -292 C -186 -256 -176 -226 -152 -208 C -172 -194 -200 -190 -222 -198 C -216 -162 -192 -138 -164 -134 C -172 -114 -190 -102 -210 -102 C -198 -66 -166 -48 -138 -50 C -138 -30 -146 -14 -160 -4 C -136 14 -104 14 -80 0 L 84 0 C 112 14 144 4 156 -22 C 142 -22 134 -30 134 -42 C 152 -60 164 -86 162 -114 C 152 -108 144 -110 140 -118 C 152 -166 124 -224 70 -236 Z',
  three_quarter: 'M 74 -232 C 40 -282 -48 -296 -108 -264 C -142 -262 -176 -276 -200 -302 C -212 -260 -198 -224 -170 -204 C -196 -190 -228 -190 -254 -204 C -250 -162 -220 -132 -184 -128 C -196 -108 -220 -100 -244 -104 C -228 -64 -186 -46 -148 -52 C -148 -32 -158 -16 -174 -8 C -142 12 -100 8 -74 -12 L 60 -40 Z',
  side: 'M 66 -216 C 34 -276 -56 -296 -118 -264 C -154 -262 -192 -278 -218 -308 C -234 -262 -218 -222 -186 -202 C -214 -186 -250 -188 -280 -206 C -278 -160 -244 -128 -202 -124 C -216 -102 -244 -94 -272 -100 C -254 -56 -206 -38 -162 -46 C -162 -26 -172 -10 -190 -2 C -152 18 -100 10 -72 -16 L 0 -80 Z',
};
const HAIR_STRANDS: Record<View, string[]> = {
  front: ['M -84 -240 C -112 -232 -140 -240 -160 -256', 'M -112 -170 C -136 -164 -170 -166 -192 -176', 'M -110 -84 C -130 -76 -160 -78 -180 -86', 'M 124 -88 C 136 -84 146 -90 150 -98', 'M -40 -266 C 0 -272 36 -262 62 -240'],
  three_quarter: ['M -92 -240 C -124 -232 -156 -242 -180 -264', 'M -124 -166 C -152 -160 -194 -166 -222 -180', 'M -112 -82 C -146 -74 -184 -78 -212 -88', 'M -50 -272 C -8 -278 30 -264 60 -238'],
  side: ['M -104 -238 C -140 -230 -172 -244 -198 -270', 'M -134 -164 C -170 -158 -216 -164 -248 -182', 'M -118 -80 C -160 -70 -206 -72 -238 -84', 'M -60 -272 C -18 -278 24 -262 52 -232'],
};

/** غطاء الشعر فوق الجمجمة مع خط المنبت وخصلة جانبية. */
const HAIR_CAP: Record<View, string> = {
  front: 'M -116 -84 C -126 -140 -118 -206 -66 -240 C -22 -264 52 -258 88 -228 C 122 -200 126 -140 114 -88 C 108 -100 104 -118 102 -134 C 98 -166 80 -186 52 -194 C 14 -194 -20 -182 -48 -166 C -68 -154 -84 -150 -98 -152 C -100 -128 -106 -104 -114 -88 Z',
  three_quarter: 'M -70 -66 C -96 -64 -118 -84 -122 -120 C -128 -180 -92 -238 -30 -250 C 30 -262 84 -238 104 -196 C 114 -172 112 -150 106 -134 C 104 -160 96 -180 82 -192 C 50 -194 16 -184 -10 -168 C -26 -158 -38 -152 -50 -150 C -46 -118 -52 -86 -70 -66 Z',
  side: 'M -44 -50 C -88 -54 -122 -90 -122 -136 C -122 -200 -72 -252 -4 -248 C 46 -244 82 -218 92 -174 C 78 -190 60 -194 42 -186 C 20 -176 6 -160 -6 -146 C -14 -134 -16 -120 -18 -104 C -26 -86 -34 -68 -44 -50 Z',
};
const BAND: Record<View, string> = {
  front: 'M -121 -94 C -132 -190 -84 -262 0 -264 C 84 -262 132 -190 121 -94 L 106 -94 C 114 -170 74 -226 0 -228 C -74 -226 -114 -170 -106 -94 Z',
  three_quarter: 'M -74 -78 C -100 -156 -70 -244 8 -264 C 58 -262 96 -236 110 -190 C 112 -182 111 -174 109 -170 C 94 -206 60 -230 18 -230 C -40 -214 -62 -148 -44 -80 Z',
  side: 'M -48 -72 C -70 -146 -40 -232 14 -258 C 26 -260 40 -254 48 -243 C 0 -216 -26 -150 -12 -80 Z',
};

const Ear: FC<{x: number; y: number; m?: 1 | -1}> = ({x, y, m = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${m} 1)`}>
    <Shape d="M 10 -22 C -6 -30 -20 -18 -19 0 C -18 16 -6 26 10 20 Z" c={P.skin} sx={-4} sy={-3} sw={5} />
    <Line d="M 2 -10 C -8 -10 -10 0 -4 8" stroke={P.skin.line} w={3} />
  </g>
);

const HeadBack: FC<{view: View; sway: number}> = ({view, sway}) => (
  <Turn at={[0, -130]} a={sway}>
    <Shape d={HAIR_BACK[view]} c={P.hair} sx={-4} sy={-14}>
      {HAIR_STRANDS[view].map((d) => (
        <Line key={d} d={d} stroke={P.hairLight} w={6} />
      ))}
    </Shape>
  </Turn>
);

const HeadFront: FC<{view: View} & PuppetProps> = ({view, ...p}) => (
  <g>
    <Shape d={SKULL[view]} c={P.skin} sx={-9} sy={-9} />
    {view === 'front' ? (
      <>
        <ellipse cx={-70} cy={-52} rx={17} ry={10} fill={P.blush} opacity={0.55} />
        <ellipse cx={70} cy={-52} rx={17} ry={10} fill={P.blush} opacity={0.55} />
      </>
    ) : view === 'three_quarter' ? (
      <>
        <ellipse cx={-22} cy={-52} rx={17} ry={10} fill={P.blush} opacity={0.55} />
        <ellipse cx={86} cy={-54} rx={9} ry={9} fill={P.blush} opacity={0.55} />
      </>
    ) : (
      <ellipse cx={40} cy={-50} rx={15} ry={10} fill={P.blush} opacity={0.55} />
    )}
    <Shape d={HAIR_CAP[view]} c={P.hair} sx={-4} sy={-8} sw={5}>
      {view === 'side' ? (
        <Line d="M 70 -210 C 44 -216 14 -198 -2 -170" stroke={P.hairLight} w={5} />
      ) : (
        <Line d="M 66 -210 C 24 -214 -26 -200 -66 -170" stroke={P.hairLight} w={5} />
      )}
    </Shape>
    <Shape d={BAND[view]} c={P.band} sx={-3} sy={-7} sw={5} />
    {view === 'front' ? (
      <>
        <Ear x={-110} y={-78} />
        <Ear x={110} y={-78} m={-1} />
      </>
    ) : null}
    {view === 'three_quarter' ? <Ear x={-58} y={-82} /> : null}
    {view === 'side' ? <Ear x={-24} y={-82} /> : null}
    {view === 'front' ? <Line d="M -7 -58 C -3 -51 6 -51 9 -58" stroke={P.skin.line} w={5} /> : null}
    {view === 'three_quarter' ? <Line d="M 47 -76 C 58 -68 62 -58 48 -55" stroke={P.skin.line} w={5} /> : null}
    <Face
      layout={FACE[view]}
      c={{skin: P.skin, brow: P.hair.base, lip: P.lip, lash: P.hair.line}}
      flick
      sweatAt={view === 'side' ? [16, -128] : view === 'front' ? [88, -138] : [-34, -122]}
      {...p}
    />
  </g>
);

const Shoe: FC<{view: View; m: 1 | -1}> = ({view, m}) => {
  const d =
    view === 'front'
      ? 'M -25 -20 C -28 0 -45 14 -46 34 C -46 46 -40 49 -28 49 L 24 49 C 34 49 37 44 36 34 C 34 14 27 0 25 -20 Z'
      : view === 'three_quarter'
        ? 'M -26 -20 C -28 2 -33 16 -33 34 C -33 46 -28 49 -18 49 L 44 49 C 56 49 60 42 58 32 C 54 14 36 8 28 -2 C 26 -8 26 -12 26 -20 Z'
        : 'M -26 -20 C -28 2 -35 16 -35 34 C -35 46 -30 49 -20 49 L 60 49 C 72 49 76 42 74 32 C 70 14 48 10 34 0 C 28 -6 26 -12 26 -20 Z';
  return (
    <g transform={view === 'front' ? `translate(0 49) scale(${m * 1.14} 1.14) translate(0 -49)` : 'translate(0 49) scale(1.14) translate(0 -49)'}>
      <Shape d={d} c={P.shoe} sx={-6} sy={-6}>
        <rect x={-60} y={37} width={150} height={20} fill={SOLE.base} />
        <Line d="M -60 37 L 90 37" stroke={P.shoe.line} w={4} />
      </Shape>
      {view === 'front' ? (
        <>
          <Line d="M -20 8 L 8 8" stroke={SOLE.base} w={6} />
          <Line d="M -26 20 L 6 20" stroke={SOLE.base} w={6} />
        </>
      ) : (
        <>
          <Line d="M 14 2 L 30 8" stroke={SOLE.base} w={6} />
          <Line d="M 26 14 L 42 18" stroke={SOLE.base} w={6} />
        </>
      )}
    </g>
  );
};

const Leg: FC<{side: 'L' | 'R'; view: View; pose: Pose}> = ({side, view, pose}) => {
  const pv = PIVOTS[view];
  const rest = side === 'L' ? REST[view].legL : REST[view].legR;
  const a1 = rest[0] + ang(pose, `upperLeg${side}`);
  const a2 = rest[1] + ang(pose, `lowerLeg${side}`);
  const settle = -(rest[0] + rest[1]);
  return (
    <Limb
      at={side === 'L' ? pv.hipL : pv.hipR}
      a={[a1, a2, settle + ang(pose, `foot${side}`)]}
      len={[bones.upperLeg, bones.lowerLeg]}
      r={[40, 30, 28]}
      c={P.pants}
      under={<Shoe view={view} m={side === 'L' ? -1 : 1} />}
      cuff={<Line d="M -28 -13 C -14 -6 14 -6 28 -13" stroke={P.pants.line} w={4} />}
    />
  );
};

const raised = (side: 'L' | 'R', view: View, pose: Pose): boolean =>
  view !== 'side' && isRaised((side === 'L' ? REST[view].armL : REST[view].armR)[0] + ang(pose, `upperArm${side}`), side === 'L' ? 1 : -1);

const Arm: FC<{side: 'L' | 'R'; view: View; pose: Pose; skipTop?: number}> = ({side, view, pose, skipTop}) => {
  const pv = PIVOTS[view];
  const rest = side === 'L' ? REST[view].armL : REST[view].armR;
  const isR = side === 'R';
  return (
    <Limb
      at={isR ? pv.shoulderR : pv.shoulderL}
      a={[rest[0] + ang(pose, `upperArm${side}`), rest[1] + ang(pose, `lowerArm${side}`), ang(pose, `hand${side}`)]}
      len={[bones.upperArm, bones.lowerArm]}
      skipTop={skipTop}
      r={[30, 25, 27]}
      c={P.jacket}
      inner={raised(side, view, pose) ? undefined : view === 'front' ? (isR ? 1 : -1) : isR ? 0 : undefined}
      under={<Hand c={P.skin} shape={isR ? pose.handShapeR : pose.handShapeL} thumb={view === 'front' && !isR ? -1 : 1} />}
      cuff={<Shape d="M -28 -16 C -14 -9 14 -9 28 -16 L 29 2 C 14 9 -14 9 -29 2 Z" c={P.jacketTrim} sx={-6} sy={-1} sw={5} />}
    />
  );
};

const Recorder: FC = () => (
  <g>
    <Shape d="M -20 -44 C -30 -44 -34 -40 -34 -30 L -34 32 C -34 42 -30 46 -20 46 L 20 46 C 30 46 34 42 34 32 L 34 -30 C 34 -40 30 -44 20 -44 Z" c={P.recorder} sx={-7} sy={-6} />
    <circle cx={0} cy={-13} r={19} fill={P.recorderDark} />
    <circle cx={0} cy={-13} r={7} fill={P.recorder.base} />
    <Line d="M -18 18 L 18 18" stroke={P.recorderDark} w={5} />
    <Line d="M -18 30 L 2 30" stroke={P.recorderDark} w={5} />
    <circle cx={16} cy={31} r={6.5} fill={P.shoe.base} stroke={P.recorder.line} strokeWidth={3} />
  </g>
);

const JACKET: Record<View, string> = {
  front: 'M -40 -626 C -64 -620 -86 -608 -92 -582 C -94 -530 -98 -450 -110 -372 C -70 -354 70 -354 110 -372 C 98 -450 94 -530 92 -582 C 86 -608 64 -620 40 -626 Z',
  three_quarter: 'M -40 -626 C -68 -618 -84 -602 -86 -574 C -88 -520 -96 -444 -108 -368 C -66 -350 62 -350 106 -372 C 98 -450 96 -530 88 -580 C 82 -608 62 -622 38 -626 Z',
  side: 'M -34 -626 C -58 -616 -68 -592 -70 -562 C -72 -500 -86 -434 -96 -366 C -56 -350 46 -350 84 -370 C 82 -440 78 -510 66 -562 C 60 -598 46 -620 26 -626 Z',
};
const SKIRT: Record<View, string> = {
  front: 'M -98 -390 C -114 -350 -132 -306 -140 -274 C -118 -260 -92 -258 -70 -266 C -48 -254 -22 -254 0 -264 C 22 -254 48 -254 70 -266 C 92 -258 118 -260 140 -274 C 132 -306 114 -350 98 -390 Z',
  three_quarter: 'M -98 -390 C -114 -350 -130 -306 -138 -272 C -112 -258 -82 -256 -56 -264 C -34 -254 -4 -254 18 -264 C 40 -256 62 -258 82 -268 C 102 -262 118 -266 134 -278 C 126 -310 110 -350 96 -390 Z',
  side: 'M -88 -390 C -104 -350 -122 -308 -132 -272 C -104 -258 -74 -256 -48 -264 C -22 -254 12 -254 36 -264 C 62 -258 92 -262 116 -276 C 110 -310 92 -350 78 -390 Z',
};
const PLEATS: Record<View, string[]> = {
  front: ['M -52 -372 C -60 -336 -66 -300 -70 -266', 'M 0 -366 L 0 -264', 'M 52 -372 C 60 -336 66 -300 70 -266'],
  three_quarter: ['M -42 -366 C -50 -330 -54 -300 -56 -264', 'M 14 -364 L 18 -264', 'M 62 -372 C 72 -336 78 -300 82 -268'],
  side: ['M -36 -364 C -42 -330 -46 -300 -48 -264', 'M 26 -366 C 30 -330 34 -300 36 -264'],
};
const COLLAR: Record<View, string> = {
  front: 'M -56 -654 C -30 -640 30 -640 56 -654 L 62 -606 C 32 -584 -32 -584 -62 -606 Z',
  three_quarter: 'M -56 -650 C -26 -638 34 -638 60 -656 L 68 -608 C 44 -584 -28 -584 -62 -602 Z',
  side: 'M -48 -650 C -22 -638 24 -638 48 -656 L 56 -608 C 32 -586 -26 -586 -54 -602 Z',
};

const Body: FC<{view: View; pose: Pose}> = ({view, pose}) => {
  const pv = PIVOTS[view];
  const zip = view === 'front' ? 'M 0 -594 L 0 -360' : view === 'three_quarter' ? 'M 44 -592 C 50 -520 52 -440 54 -358' : '';
  const strap =
    view === 'front' ? 'M 62 -612 C 30 -540 -20 -450 -62 -384' : view === 'three_quarter' ? 'M 66 -610 C 44 -540 -6 -450 -48 -384' : 'M 12 -622 C -14 -560 -26 -470 -28 -384';
  const rec: [number, number, number] = view === 'front' ? [-64, -346, 6] : view === 'three_quarter' ? [-46, -344, 5] : [-28, -344, 4];
  return (
    <g>
      <Shape d={JACKET[view]} c={P.jacket} sx={-15} sy={-4}>
        <path
          d={view === 'side' ? 'M -120 -392 C -60 -374 50 -374 110 -394 L 110 -330 L -120 -330 Z' : 'M -130 -396 C -70 -376 70 -376 130 -396 L 130 -330 L -130 -330 Z'}
          fill={P.jacket.shade}
        />
        <Line d={view === 'side' ? 'M -120 -392 C -60 -374 50 -374 110 -394' : 'M -130 -396 C -70 -376 70 -376 130 -396'} stroke={P.jacket.line} w={4} />
        {zip ? <Line d={zip} stroke={P.jacket.line} w={5} /> : null}
      </Shape>
      {raised('L', view, pose) ? <ShoulderPatch at={pv.shoulderL} r={30} c={P.jacket} /> : null}
      {raised('R', view, pose) ? <ShoulderPatch at={pv.shoulderR} r={30} c={P.jacket} /> : null}
      <Clip d={JACKET[view]}>
        <Line d={strap} stroke={P.strap.line} w={23} />
        <Line d={strap} stroke={P.strap.base} w={14} />
      </Clip>
      <Shape d={COLLAR[view]} c={P.jacket} sx={-10} sy={-3}>
        {view === 'side' ? null : <Line d={view === 'front' ? 'M 0 -650 L 0 -580' : 'M 42 -654 L 44 -582'} stroke={P.jacket.line} w={5} />}
      </Shape>
      {view === 'side' ? null : (
        <rect x={view === 'front' ? -6 : 38} y={-600} width={12} height={22} rx={5} fill={P.band.base} stroke={P.band.line} strokeWidth={3.5} />
      )}
      <Joint x={rec[0]} y={rec[1]} a={rec[2]}>
        <Recorder />
      </Joint>
    </g>
  );
};

export const Tala: FC<PuppetProps> = (props) => {
  const {view = 'front', pose = {}, flip} = props;
  const pv = PIVOTS[view];
  const rest = REST[view];
  const torso = rest.torso + ang(pose, 'torso');
  const head = rest.head + ang(pose, 'head');
  const front = view === 'front';
  return (
    <Root pose={pose} flip={flip}>
      <Turn at={pv.hips} a={torso}>
        <Joint x={pv.neck[0]} y={pv.neck[1]} a={head}>
          <HeadBack view={view} sway={ang(pose, 'secondary')} />
        </Joint>
        {!front || raised('L', view, pose) ? <Arm side="L" view={view} pose={pose} /> : null}
        {raised('R', view, pose) ? <Arm side="R" view={view} pose={pose} /> : null}
      </Turn>
      <Leg side="L" view={view} pose={pose} />
      <Leg side="R" view={view} pose={pose} />
      <Turn at={pv.hips} a={torso * 0.4}>
        <Shape d={SKIRT[view]} c={P.skirt} sx={-12} sy={-8}>
          {PLEATS[view].map((d) => (
            <Line key={d} d={d} stroke={P.skirt.line} w={5} />
          ))}
        </Shape>
      </Turn>
      <Turn at={pv.hips} a={torso}>
        <Body view={view} pose={pose} />
        <Joint x={pv.neck[0]} y={pv.neck[1]} a={head}>
          <HeadFront {...props} view={view} />
        </Joint>
        {front ? <Arm side="L" view={view} pose={pose} skipTop={raised('L', view, pose) ? 46 : 0} /> : null}
        <Arm side="R" view={view} pose={pose} skipTop={raised('R', view, pose) ? 46 : 0} />
      </Turn>
    </Root>
  );
};

export const tala: CharacterDef = {
  id: 'tala',
  nameAr: 'تالة',
  heads: 3.6,
  height: 900,
  worldScale: 1,
  viewBox: '-320 -960 640 1000',
  headFrame: {x: -16, y: -762, r: 212},
  mouthFrame: {x: 0, y: -682, r: 100},
  pivots: PIVOTS,
  Component: Tala,
};
