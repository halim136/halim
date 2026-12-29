/**
 * نُوَيْر. الأصل (0,0) بين القدمين على الأرض، والطول 912 وحدة = 3.65 رأس تالة.
 * viewBox المقترح: "-320 -960 640 1000". الزاويتان three_quarter وside تنظران يميناً.
 */
import type {FC, ReactNode} from 'react';
import {ang, isRaised, Joint, Limb, Line, reach, Root, Shape, ShoulderPatch, Turn} from '../_rig/core';
import {Face} from '../_rig/face';
import type {FaceLayout} from '../_rig/face';
import {Hand} from '../_rig/hand';
import {palette} from '../palette';
import type {CharacterDef, Pivots, Pose, PuppetProps, View} from '../types';

const P = palette.nuwayr;
const SOLE = palette.common.sole;
const bones = {upperArm: 110, lowerArm: 98, upperLeg: 164, lowerLeg: 155};

const PIVOTS: Record<View, Pivots> = {
  front: {hips: [0, -371], neck: [0, -650], shoulderL: [59, -600], shoulderR: [-59, -600], hipL: [32, -371], hipR: [-32, -371], bones},
  three_quarter: {hips: [0, -371], neck: [4, -650], shoulderL: [53, -600], shoulderR: [-50, -599], hipL: [31, -371], hipR: [-28, -371], bones},
  side: {hips: [0, -371], neck: [0, -650], shoulderL: [8, -598], shoulderR: [-6, -598], hipL: [6, -371], hipR: [-8, -371], bones},
};

type Rest = {torso: number; head: number; armR: [number, number]; armL: [number, number]; legR: [number, number]; legL: [number, number]};
const REST: Record<View, Rest> = {
  front: {torso: 0, head: 0, armR: [15, -12], armL: [-15, 12], legR: [3, -3], legL: [-3, 3]},
  three_quarter: {torso: 0, head: 1, armR: [6, -10], armL: [-9, -4], legR: [3, -2], legL: [-3, 1]},
  side: {torso: 1, head: 2, armR: [5, -16], armL: [-10, -14], legR: [3, 1], legL: [-5, 4]},
};

const FACE: Record<View, FaceLayout> = {
  front: {
    eyes: [{x: -41, y: -82, rx: 24, ry: 32, s: -1}, {x: 41, y: -82, rx: 24, ry: 32, s: 1}],
    brow: {up: 43, len: 42, w: 7, tilt: 0.16},
    mouth: {x: 0, y: -29, hw: 33, sx: 1, open: 0.88},
  },
  three_quarter: {
    eyes: [{x: 0, y: -82, rx: 24, ry: 32, s: -1}, {x: 68, y: -82, rx: 16, ry: 31, s: 1}],
    brow: {up: 43, len: 42, w: 7, tilt: 0.16},
    mouth: {x: 40, y: -29, hw: 33, open: 0.88, sx: 0.88, rot: -1},
  },
  side: {
    eyes: [{x: 49, y: -82, rx: 18, ry: 31, s: -1}],
    brow: {up: 43, len: 36, w: 7, tilt: 0.16},
    mouth: {x: 78, y: -26, hw: 34, sx: 1, rot: 2, profile: true},
  },
};

const SKULL: Record<View, string> = {
  front: 'M 0 10 C 28 10 60 -4 81 -32 C 98 -56 100 -84 97 -116 C 98 -176 78 -200 0 -200 C -78 -200 -98 -176 -97 -116 C -100 -84 -98 -56 -81 -32 C -60 -4 -28 10 0 10 Z',
  three_quarter: 'M 28 10 C 54 10 79 -6 89 -32 C 94 -46 94 -60 97 -74 C 99 -88 94 -102 94 -118 C 97 -176 80 -200 2 -200 C -62 -198 -101 -172 -101 -118 C -101 -80 -88 -42 -62 -20 C -38 -2 -4 10 28 10 Z',
  side: 'M 44 10 C 64 11 78 3 79 -9 C 79 -16 83 -20 83 -27 C 84 -33 80 -38 82 -43 C 87 -46 97 -47 98 -56 C 98 -66 89 -72 87 -89 C 86 -112 90 -128 86 -146 C 72 -184 36 -198 -8 -198 C -70 -198 -106 -170 -106 -118 C -106 -72 -86 -26 -48 -8 C -20 5 14 10 44 10 Z',
};

/** شعر قصير جداً: طبقة رقيقة بحواف مربعة، ومنبت حاد. */
const HAIR: Record<View, string> = {
  front: 'M -101 -100 C -104 -136 -105 -166 -103 -188 C -102 -200 -96 -206 -86 -207 C -30 -211 30 -211 86 -207 C 96 -206 102 -200 103 -188 C 105 -166 104 -136 101 -100 L 91 -102 C 92 -134 90 -154 83 -170 C 40 -176 -40 -176 -83 -170 C -90 -154 -92 -134 -91 -102 Z',
  three_quarter: 'M -60 -70 C -94 -68 -108 -96 -109 -126 C -110 -150 -110 -170 -107 -188 C -105 -200 -98 -206 -86 -207 C -30 -212 40 -211 84 -206 C 95 -204 101 -198 101 -187 C 102 -164 101 -140 97 -114 C 96 -138 92 -158 85 -171 C 46 -177 -6 -176 -44 -170 C -50 -152 -51 -132 -50 -114 C -49 -98 -52 -84 -60 -70 Z',
  side: 'M -34 -62 C -86 -58 -112 -92 -113 -130 C -114 -152 -113 -170 -110 -188 C -108 -200 -102 -206 -90 -207 C -36 -212 30 -211 80 -205 C 91 -203 95 -197 94 -187 C 94 -178 93 -172 90 -165 C 62 -175 32 -176 8 -170 C 2 -154 -1 -136 -3 -118 C -6 -94 -20 -76 -34 -62 Z',
};

const Ear: FC<{x: number; y: number; m?: 1 | -1}> = ({x, y, m = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${m} 1)`}>
    <Shape d="M 12 -26 C -6 -38 -27 -24 -26 -1 C -25 20 -8 32 12 24 Z" c={P.skin} sx={-5} sy={-3} sw={5} />
    <Line d="M 2 -14 C -14 -14 -16 2 -6 10" stroke={P.skin.line} w={3.5} />
  </g>
);

const Head: FC<{view: View} & PuppetProps> = ({view, ...p}) => (
  <g>
    <Shape d={SKULL[view]} c={P.skin} sx={-9} sy={-8} />
    <Shape d={HAIR[view]} c={P.hair} sx={-7} sy={-7} sw={5}>
      <Line
        d={view === 'front' ? 'M -76 -194 C -40 -198 0 -199 30 -198' : 'M -80 -194 C -40 -198 0 -199 36 -197'}
        stroke={P.hairLight}
        w={5}
      />
    </Shape>
    {view === 'front' ? (
      <>
        <Ear x={-98} y={-74} />
        <Ear x={98} y={-74} m={-1} />
        <Line d="M -9 -56 C -7 -47 7 -47 9 -56" stroke={P.skin.line} w={5} />
      </>
    ) : null}
    {view === 'three_quarter' ? (
      <>
        <Ear x={-54} y={-74} />
        <Line d="M 41 -68 C 50 -63 54 -54 45 -49 C 41 -48 37 -49 34 -51" stroke={P.skin.line} w={5} />
      </>
    ) : null}
    {view === 'side' ? <Ear x={-18} y={-74} /> : null}
    <Face
      layout={FACE[view]}
      c={{skin: P.skin, brow: P.hair.base, lip: P.lip, lash: P.hair.line}}
      sweatAt={view === 'side' ? [14, -142] : view === 'front' ? [74, -142] : [-32, -142]}
      {...p}
    />
  </g>
);

const Shoe: FC<{view: View; m: 1 | -1}> = ({view, m}) => {
  const d =
    view === 'front'
      ? 'M -26 -22 C -28 2 -48 16 -48 38 C -48 50 -42 52 -30 52 L 26 52 C 36 52 39 47 38 38 C 36 16 28 2 26 -22 Z'
      : view === 'three_quarter'
        ? 'M -28 -22 C -29 4 -34 18 -34 38 C -34 50 -30 52 -20 52 L 52 52 C 66 52 70 46 68 36 C 64 18 42 12 30 0 C 27 -6 27 -12 27 -22 Z'
        : 'M -28 -22 C -29 4 -36 18 -36 38 C -36 50 -32 52 -22 52 L 70 52 C 84 52 88 46 86 36 C 82 18 54 12 36 0 C 28 -6 27 -12 27 -22 Z';
  return (
    <g transform={view === 'front' ? `scale(${m} 1)` : undefined}>
      <Shape d={d} c={P.shoe} sx={-7} sy={-6}>
        <rect x={-60} y={41} width={160} height={20} fill={SOLE.shade} />
        <Line d="M -60 41 L 100 41" stroke={P.shoe.line} w={4} />
        <Line d={view === 'front' ? 'M -60 22 C -30 12 6 12 50 22' : 'M 36 44 C 34 30 42 20 52 16'} stroke={P.shoe.line} w={4} />
      </Shape>
      <Line d={view === 'front' ? 'M -14 4 L 10 4' : 'M 18 2 L 32 10'} stroke={P.tape.base} w={6} />
    </g>
  );
};

const Leg: FC<{side: 'L' | 'R'; view: View; pose: Pose}> = ({side, view, pose}) => {
  const pv = PIVOTS[view];
  const rest = side === 'L' ? REST[view].legL : REST[view].legR;
  return (
    <Limb
      at={side === 'L' ? pv.hipL : pv.hipR}
      a={[rest[0] + ang(pose, `upperLeg${side}`), rest[1] + ang(pose, `lowerLeg${side}`), -(rest[0] + rest[1]) + ang(pose, `foot${side}`)]}
      len={[bones.upperLeg, bones.lowerLeg]}
      r={[32, 26, 26]}
      c={P.pants}
      under={<Shoe view={view} m={side === 'L' ? -1 : 1} />}
      cuff={<Shape d="M -28 -20 C -14 -12 14 -12 28 -20 L 30 2 C 15 11 -15 11 -30 2 Z" c={P.pants} sx={-9} sy={-2} sw={5} />}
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
      r={[23, 19, 20]}
      c={P.shirt}
      under={<Hand c={P.skin} shape={isR ? pose.handShapeR : pose.handShapeL} thumb={view === 'front' && !isR ? -1 : 1} scale={1.02} />}
      cuff={<Shape d="M -22 -20 C -11 -13 11 -13 22 -20 L 24 1 C 12 8 -12 8 -24 1 Z" c={P.shirt} sx={-7} sy={-1} sw={5} />}
    />
  );
};

/** جيب ممتلئ بغطاء. العرض w والارتفاع h، والأصل أعلى المنتصف. */
const Pocket: FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => {
  const k = w / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <Shape
        d={`M ${-k + 3} 4 C ${-k - 5} ${h * 0.4} ${-k - 7} ${h * 0.75} ${-k + 1} ${h} C ${-k * 0.4} ${h + 9} ${k * 0.4} ${h + 9} ${k - 1} ${h} C ${k + 7} ${h * 0.75} ${k + 5} ${h * 0.4} ${k - 3} 4 Z`}
        c={P.vest}
        sx={-8}
        sy={-7}
        sw={5}
      />
      <Shape d={`M ${-k} -6 L ${k} -6 L ${k + 1} ${h * 0.26} Q 0 ${h * 0.56} ${-k - 1} ${h * 0.26} Z`} c={P.vest} sx={-4} sy={-5} sw={5} />
      <circle cx={0} cy={h * 0.24} r={4.5} fill={P.tape.base} stroke={P.vest.line} strokeWidth={2.5} />
    </g>
  );
};

const Pencil: FC<{x: number; y: number; a: number}> = ({x, y, a}) => (
  <Joint x={x} y={y} a={a}>
    <Shape d="M -7 30 L -7 -22 L 0 -40 L 7 -22 L 7 30 Z" c={P.pencil} sx={-4} sy={0} sw={4}>
      <path d="M -9 -22 L 9 -22 L 0 -42 Z" fill={SOLE.base} />
      <path d="M -4 -31 L 4 -31 L 0 -42 Z" fill={P.hair.base} />
    </Shape>
  </Joint>
);

const Wrench: FC<{x: number; y: number; a: number}> = ({x, y, a}) => (
  <Joint x={x} y={y} a={a}>
    <Shape d="M -6 30 L -6 -12 C -18 -18 -18 -34 -8 -42 L -6 -28 L 6 -28 L 8 -42 C 18 -34 18 -18 6 -12 L 6 30 Z" c={P.metal} sx={-4} sy={-2} sw={4} />
  </Joint>
);

const SHIRT: Record<View, string> = {
  front: 'M -34 -750 C -60 -742 -84 -732 -86 -700 C -84 -620 -80 -520 -78 -430 L 78 -430 C 80 -520 84 -620 86 -700 C 84 -732 60 -742 34 -750 Z',
  three_quarter: 'M -34 -750 C -60 -742 -78 -730 -80 -698 C -80 -620 -76 -520 -76 -430 L 74 -430 C 76 -520 80 -620 78 -700 C 76 -732 58 -742 38 -750 Z',
  side: 'M -30 -750 C -50 -740 -60 -722 -60 -696 C -60 -620 -56 -520 -58 -430 L 54 -430 C 56 -520 60 -620 56 -690 C 52 -722 44 -740 28 -750 Z',
};
const VEST: Record<View, string> = {
  front: 'M -36 -752 C -50 -748 -58 -738 -60 -722 C -60 -688 -66 -652 -82 -632 C -84 -560 -86 -470 -88 -398 C -54 -386 54 -386 88 -398 C 86 -470 84 -560 82 -632 C 66 -652 60 -688 60 -722 C 58 -738 50 -748 36 -752 L 2 -640 Z',
  three_quarter: 'M -36 -752 C -50 -748 -56 -738 -56 -722 C -54 -688 -60 -652 -76 -632 C -80 -560 -82 -470 -86 -398 C -50 -384 50 -386 86 -400 C 84 -470 82 -560 78 -636 C 66 -656 62 -690 62 -722 C 60 -738 54 -748 44 -752 L 36 -640 Z',
  side: 'M -32 -754 C -56 -742 -66 -722 -66 -690 C -66 -600 -66 -490 -70 -398 C -40 -386 36 -386 66 -400 C 66 -490 68 -600 62 -688 C 58 -720 50 -742 34 -754 Z',
};

const Torso: FC<{view: View; patch: ReactNode}> = ({view, patch}) => (
  <g>
    <Shape d={SHIRT[view]} c={P.shirt} sx={-10} sy={-4} />
    {patch}
    <Shape d={VEST[view]} c={P.vest} sx={-11} sy={-6}>
      {view === 'side' ? (
        <Line d="M -36 -736 C -44 -690 -36 -640 -4 -632 C 22 -640 26 -690 20 -736" stroke={P.vest.line} w={5} />
      ) : (
        <Line d={view === 'front' ? 'M 2 -640 L 2 -380' : 'M 36 -640 C 40 -560 42 -470 42 -380'} stroke={P.vest.line} w={5} />
      )}
    </Shape>
    {view === 'front' ? (
      <>
        <Pencil x={36} y={-604} a={-6} />
        <Pocket x={-42} y={-592} w={50} h={48} />
        <Pocket x={45} y={-592} w={50} h={48} />
        <Wrench x={56} y={-512} a={12} />
        <Pocket x={-46} y={-498} w={60} h={74} />
        <Pocket x={49} y={-498} w={60} h={74} />
      </>
    ) : view === 'three_quarter' ? (
      <>
        <Pencil x={58} y={-606} a={4} />
        <Pocket x={-18} y={-592} w={54} h={48} />
        <Pocket x={61} y={-594} w={24} h={48} />
        <Wrench x={65} y={-512} a={10} />
        <Pocket x={-20} y={-498} w={66} h={74} />
        <Pocket x={64} y={-500} w={28} h={72} />
      </>
    ) : (
      <>
        <Pencil x={42} y={-604} a={6} />
        <Pocket x={44} y={-592} w={34} h={48} />
        <Pocket x={16} y={-498} w={64} h={74} />
      </>
    )}
  </g>
);

/** طرف شريط القياس: شريط مستقيم مدرّج بمشبك معدني. */
const TapeEnd: FC<{len: number}> = ({len}) => {
  const ticks: number[] = [];
  for (let y = 18; y < len - 12; y += 12) ticks.push(y);
  return (
    <g>
      <Shape d={`M -14 -8 L 14 -8 C 17 ${len * 0.4} 12 ${len * 0.7} 15 ${len} L -13 ${len} C -16 ${len * 0.7} -11 ${len * 0.4} -14 -8 Z`} c={P.tape} sx={-7} sy={0} sw={5}>
        {ticks.map((y, i) => (
          <Line key={y} d={`M -18 ${y} L ${i % 3 === 2 ? 2 : -5} ${y}`} stroke={P.tapeInk} w={3} />
        ))}
      </Shape>
      <Shape d={`M -16 ${len - 6} L 18 ${len - 6} L 18 ${len + 10} L -16 ${len + 10} Z`} c={P.metal} sx={-5} sy={-3} sw={5} />
    </g>
  );
};

/** الطرف الحر: شريط نابض يطير خلف الكتف خارج حد الجسم، فيُقرأ في الظل. */
const TapeFly: FC<{sway: number}> = ({sway}) => {
  const d = 'M -20 -736 C -84 -760 -132 -742 -150 -704 C -162 -676 -190 -664 -214 -682';
  const cap = {fill: 'none', strokeLinejoin: 'round'} as const;
  return (
    <Turn at={[-20, -736]} a={sway}>
      <path d={d} stroke={P.tape.line} strokeWidth={36} {...cap} />
      <path d={d} stroke={P.tape.shade} strokeWidth={26} {...cap} />
      <path d={d} stroke={P.tape.base} strokeWidth={18} transform="translate(-3 -4)" {...cap} />
      <path d={d} stroke={P.tapeInk} strokeWidth={13} strokeDasharray="3 10" {...cap} />
      <Joint x={-214} y={-682} a={36}>
        <Shape d="M -14 -19 L 4 -19 L 4 19 L -14 19 Z" c={P.metal} sx={-4} sy={-4} sw={5} />
      </Joint>
    </Turn>
  );
};

/** لفة الشريط حول الرقبة كوشاح: طيّتان متراكبتان وطرف أمامي. */
const TapeScarf: FC<{view: View; sway: number}> = ({view, sway}) => {
  const w = view === 'side' ? 0.8 : 1;
  const tick = (n: number, r0: number, r1: number, cy: number, ry: number) =>
    Array.from({length: n}, (_, i) => {
      const t = Math.PI * (0.1 + (0.8 * i) / (n - 1));
      const c = Math.cos(t);
      const s = Math.sin(t);
      const k = i % 3 === 1 ? 0.55 : 0.35;
      return `M ${c * r1} ${cy + s * ry} L ${c * (r1 - (r1 - r0) * k)} ${cy + s * (ry - 26 * k)}`;
    });
  return (
    <g>
      {view === 'side' ? null : (
        <Joint x={view === 'front' ? -30 : -18} y={-722} a={2 + sway * 0.5}>
          <TapeEnd len={150} />
        </Joint>
      )}
      <g transform={`translate(${view === 'three_quarter' ? 4 : 0} 0) scale(${w} 1)`}>
        <Shape d="M -66 -752 C -76 -716 -36 -694 0 -694 C 36 -694 76 -716 66 -752 C 60 -776 -60 -776 -66 -752 Z" c={P.tape} sx={-6} sy={-6} sw={5}>
          {tick(17, 40, 72, -752, 58).map((d) => (
            <Line key={d} d={d} stroke={P.tapeInk} w={3} />
          ))}
        </Shape>
        <Shape d="M -58 -774 C -70 -738 -34 -720 2 -720 C 40 -720 68 -742 58 -776 C 50 -790 -50 -790 -58 -774 Z" c={P.tape} sx={-6} sy={-6} sw={5}>
          {tick(15, 36, 64, -774, 54).map((d) => (
            <Line key={d} d={d} stroke={P.tapeInk} w={3} />
          ))}
        </Shape>
      </g>
    </g>
  );
};

/** الحوض: قطعة سروال تصل باطن الفخذين بقوس مفتوح إلى أسفل، تتبع زاويتي الفخذين. */
const Pelvis: FC<{view: View; pose: Pose}> = ({view, pose}) => {
  const {hipL, hipR} = PIVOTS[view];
  const l = reach(hipL, [92, 0], REST[view].legL[0] + ang(pose, 'upperLegL'), 0);
  const r = reach(hipR, [92, 0], REST[view].legR[0] + ang(pose, 'upperLegR'), 0);
  const arch = `C ${(r[0] * 2 + hipR[0]) / 3 + 12} ${hipR[1] + 44} ${(l[0] * 2 + hipL[0]) / 3 - 12} ${hipL[1] + 44} ${l[0]} ${l[1]}`;
  return (
    <g>
      <path d={`M ${hipR[0]} ${hipR[1]} L ${r[0]} ${r[1]} ${arch} L ${hipL[0]} ${hipL[1]} Z`} fill={P.pants.shade} />
      <Line d={`M ${r[0]} ${r[1]} ${arch}`} stroke={P.pants.line} w={5} />
    </g>
  );
};

const FIT = 'translate(0 3) scale(0.9 0.874)';

export const Nuwayr: FC<PuppetProps> = (props) => {
  const {view = 'front', pose = {}, flip} = props;
  const pv = PIVOTS[view];
  const rest = REST[view];
  const torso = rest.torso + ang(pose, 'torso');
  const head = rest.head + ang(pose, 'head');
  const front = view === 'front';
  return (
    <Root pose={pose} flip={flip}>
      <Turn at={pv.hips} a={torso}>
        <g transform={FIT}>
          <TapeFly sway={ang(pose, 'secondary')} />
        </g>
        {!front || raised('L', view, pose) ? <Arm side="L" view={view} pose={pose} /> : null}
        {raised('R', view, pose) ? <Arm side="R" view={view} pose={pose} /> : null}
      </Turn>
      <Pelvis view={view} pose={pose} />
      <Leg side="L" view={view} pose={pose} />
      <Leg side="R" view={view} pose={pose} />
      <Turn at={pv.hips} a={torso}>
        <g transform={FIT}>
          <Torso
            view={view}
            patch={(['L', 'R'] as const).map((s) => {
              const p = s === 'L' ? pv.shoulderL : pv.shoulderR;
              return raised(s, view, pose) ? <ShoulderPatch key={s} at={[p[0] / 0.9, (p[1] - 3) / 0.874]} r={26} c={P.shirt} /> : null;
            })}
          />
          <TapeScarf view={view} sway={ang(pose, 'secondary')} />
        </g>
        <Joint x={pv.neck[0]} y={pv.neck[1]} a={head}>
          <g transform="scale(1.18 1.24)">
            <Head {...props} view={view} />
          </g>
        </Joint>
        {front ? <Arm side="L" view={view} pose={pose} skipTop={raised('L', view, pose) ? 38 : 0} /> : null}
        <Arm side="R" view={view} pose={pose} skipTop={raised('R', view, pose) ? 38 : 0} />
      </Turn>
    </Root>
  );
};

export const nuwayr: CharacterDef = {
  id: 'nuwayr',
  nameAr: 'نُوَيْر',
  heads: 3.65,
  height: 912,
  worldScale: 1,
  viewBox: '-320 -960 640 1000',
  headFrame: {x: 0, y: -770, r: 180},
  mouthFrame: {x: 0, y: -704, r: 112},
  pivots: PIVOTS,
  Component: Nuwayr,
};
