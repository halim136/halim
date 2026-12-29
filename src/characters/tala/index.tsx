/**
 * تالة. الأصل (0,0) بين القدمين على الأرض. الرأس 250 (الذقن إلى قمة الشعر) والطول 875 = 3.5 رأس.
 * الكعكتان والهوائي فوق ذلك: أعلى نقطة نحو -955. الزاويتان three_quarter وside تنظران يميناً.
 *
 * المفاصل: الكم المنفوخ يغطي العضد وينتهي بثنية عند المرفق، والشورت يغطي الفخذ وينتهي عند الركبة،
 * والحذاء يدور حول الكاحل ويغطي أسفل الجورب.
 */
import type {FC, ReactNode} from 'react';
import {ang, Attached, Clip, GRIP, isRaised, Joint, Root, Turn} from '../_rig/core';
import {palette} from '../palette';
import type {Attachment, CharacterDef, Pivots, Pose, PuppetProps, View} from '../types';
import {RichHand} from '../_rig/rich-hand';
import {HeadBack, HeadFront} from './head';
import {Fold, Ink, Part, Ribbon} from '../_rig/paint';
import {Vest} from '../_rig/vest';
import {VEST} from './vest';

const P = palette.tala;
const bones = {upperArm: 116, lowerArm: 104, upperLeg: 132, lowerLeg: 150};

const PIVOTS: Record<View, Pivots> = {
  front: {hips: [0, -392], neck: [0, -635], shoulderL: [62, -562], shoulderR: [-62, -562], hipL: [38, -366], hipR: [-38, -366], bones},
  three_quarter: {hips: [0, -392], neck: [6, -635], shoulderL: [62, -564], shoulderR: [-50, -564], hipL: [38, -366], hipR: [-32, -366], bones},
  side: {hips: [0, -392], neck: [-2, -635], shoulderL: [10, -560], shoulderR: [-18, -560], hipL: [8, -366], hipR: [-4, -366], bones},
};

type Rest = {torso: number; head: number; armR: [number, number]; armL: [number, number]; legR: [number, number]; legL: [number, number]};
export const REST: Record<View, Rest> = {
  front: {torso: 0, head: 0, armR: [23, -11], armL: [-24, 10], legR: [3, 0], legL: [-3, 0]},
  three_quarter: {torso: 2, head: -2, armR: [17, -18], armL: [-20, -4], legR: [4, 0], legL: [-5, 3]},
  side: {torso: 4, head: -3, armR: [3, -18], armL: [-5, -14], legR: [4, 2], legL: [-7, 5]},
};

const mir = (on: boolean, el: ReactNode): ReactNode => (on ? <g transform="scale(-1 1)">{el}</g> : el);

/* ---------- الساق ---------- */

const LACE_FRONT = ['M -13 -29 L 15 -30', 'M -11 -16 L 17 -8', 'M -10 -4 L 16 -17', 'M -8 7 L 20 14', 'M -8 18 L 18 6', 'M -5 28 L 24 26'];
const LACE_SIDE = ['M 6 -30 L 34 -31', 'M 10 -19 L 33 -9', 'M 11 -6 L 36 -19', 'M 13 5 L 40 11', 'M 18 16 L 41 1', 'M 26 24 L 54 19'];

const Boot: FC<{view: View}> = ({view}) => {
  const front = view === 'front';
  return (
    <g transform={view === 'three_quarter' ? 'scale(0.86 1)' : undefined}>
      {front ? (
        <>
          <Part d="M -32 54 C -34 64 -34 74 -30 81 C -10 86 32 86 54 81 C 58 72 57 62 55 53 Z" c={P.sole} w={4.4}>
            {[-14, 8, 38].map((x) => <Fold key={x} d={`M ${x} 75 L ${x} 86`} c={P.sole.line} w={4.4} o={0.7} />)}
          </Part>
          <Part
            d="M -29 -42 C -12 -50 14 -50 31 -42 C 33 -24 30 -4 33 10 C 42 26 55 38 55 58 C 28 67 -10 67 -32 58 C -34 38 -29 22 -30 4 C -32 -12 -33 -28 -29 -42 Z"
            c={P.boot}
            g="right"
          >
            <path d="M -16 -50 L 20 -50 C 20 -20 26 10 32 30 C 14 24 -4 26 -14 34 C -12 8 -14 -20 -16 -50 Z" fill={P.boot.shade} opacity={0.6} />
            <Fold d="M -16 -44 C -13 -16 -12 10 -16 34 C 0 24 18 24 34 32 C 26 10 21 -18 20 -44" c={P.boot.line} w={2.6} />
            <ellipse cx={8} cy={42} rx={17} ry={5} fill={P.boot.light} opacity={0.8} />
            <Fold d="M -31 -24 L -16 -24 M 21 -24 L 33 -24" c={P.boot.line} w={2.6} />
          </Part>
          {LACE_FRONT.map((d) => <Laces key={d} d={d} />)}
        </>
      ) : (
        <>
          <Part d="M -33 53 L 106 56 C 115 60 115 74 110 85 L 26 85 L 20 79 L 0 79 L -6 85 L -32 84 C -35 74 -35 62 -33 53 Z" c={P.sole} w={4.4}>
            {[-20, 40, 60, 80, 98].map((x) => <Fold key={x} d={`M ${x} 75 L ${x} 88`} c={P.sole.line} w={4.4} o={0.7} />)}
          </Part>
          <Part
            d="M -28 -40 C -10 -45 14 -50 35 -46 C 42 -34 35 -14 43 0 C 58 18 92 20 104 40 C 109 48 109 55 107 60 L -31 57 C -34 38 -28 20 -27 2 C -30 -12 -31 -28 -28 -40 Z"
            c={P.boot}
            g="right"
          >
            <path d="M 2 -50 L 40 -50 L 38 -14 L 58 14 L 40 30 C 18 26 8 -10 2 -50 Z" fill={P.boot.shade} opacity={0.6} />
            <Fold d="M 3 -46 C 6 -10 14 18 36 34 C 46 28 54 22 62 16 M 36 34 C 38 42 38 50 36 58" c={P.boot.line} w={2.6} />
            <Fold d="M -30 -24 L 0 -28 M -28 -8 L 4 -10 M -30 26 C -16 28 -8 42 -8 58" c={P.boot.line} w={2.6} />
            <ellipse cx={76} cy={33} rx={18} ry={5} fill={P.boot.light} opacity={0.8} transform="rotate(16 76 33)" />
          </Part>
          {LACE_SIDE.map((d) => <Laces key={d} d={d} />)}
        </>
      )}
    </g>
  );
};

const Laces: FC<{d: string}> = ({d}) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke={P.lace.line} strokeWidth={8.4} />
    <path d={d} stroke={P.lace.base} strokeWidth={5.4} />
    <path d={d} stroke={P.lace.light} strokeWidth={1.6} transform="translate(0 -1.2)" />
  </g>
);

/** الساق من الركبة إلى الكاحل: بشرة ثم جورب مقلم. الربلة إلى الخلف في الزاويتين المائلتين. */
const Shin: FC<{view: View; m: 1 | -1}> = ({view, m}) => {
  const d =
    view === 'front'
      ? 'M -21 -2 A 21 21 0 0 1 21 -2 C 21 14 21 26 21 40 C 21 74 17 104 16 152 L -16 152 C -17 116 -26 84 -25 52 C -24 30 -20 18 -21 -2 Z'
      : 'M -21 -2 A 21 21 0 0 1 21 -2 C 22 16 18 30 19 48 C 20 80 16 112 17 152 L -16 152 C -16 118 -28 86 -27 54 C -26 32 -20 18 -21 -2 Z';
  return (
    <g>
      {mir(
        view === 'front' && m < 0,
        <Part d={d} c={P.skin} g={false} shade="M -40 -30 L 40 -30 L 40 16 C 16 12 -16 12 -40 16 Z">
          <path d="M -40 26 C -14 32 14 32 40 26 L 40 170 L -40 170 Z" fill={P.sock.base} />
          {[26, 62, 98, 134].map((y) => (
            <path key={y} d={`M -40 ${y} C -14 ${y + 6} 14 ${y + 6} 40 ${y} L 40 ${y + 18} C 14 ${y + 24} -14 ${y + 24} -40 ${y + 18} Z`} fill={P.sockTeal} />
          ))}
          <path d="M 40 20 L 13 26 C 14 70 9 110 8 160 L 40 160 Z" fill={P.sock.line} opacity={0.16} />
          <Fold d="M -40 26 C -14 32 14 32 40 26" c={P.sock.line} w={2.6} />
        </Part>,
      )}
    </g>
  );
};

/** فخذ الشورت في إطار الورك، والثنية عند الركبة. الخارج نحو -x. */
const THIGH: Record<View, string> = {
  front: 'M -30 -26 C -20 -44 26 -44 34 -22 C 38 20 36 66 36 112 L -63 109 C -54 60 -38 16 -30 -26 Z',
  three_quarter: 'M -34 -24 C -24 -44 26 -44 36 -22 C 42 20 42 62 44 112 L -59 112 C -52 62 -42 18 -34 -24 Z',
  side: 'M -46 -18 C -42 -46 42 -46 46 -18 C 50 24 54 62 59 108 L -53 115 C -52 64 -50 26 -46 -18 Z',
};
const THIGH_LINE: Record<View, string> = {
  front: 'M 36 106 C 36 66 38 20 34 -22 C 26 -44 -20 -44 -30 -26 C -38 16 -54 60 -62 102',
  three_quarter: 'M 44 104 C 42 62 42 20 36 -22 C 26 -44 -24 -44 -34 -24 C -42 18 -52 62 -58 104',
  side: 'M 58 100 C 54 62 50 24 46 -18 C 42 -46 -42 -46 -46 -18 C -50 26 -52 64 -52 108',
};
const HEM: Record<View, string> = {
  front: 'M -66 97 C -38 109 12 111 38 101 C 41 111 41 121 40 131 C 8 143 -42 140 -70 125 C -71 115 -69 106 -66 97 Z',
  three_quarter: 'M -62 100 C -34 111 18 111 47 99 C 50 109 50 119 49 129 C 16 142 -38 141 -66 128 C -67 118 -65 108 -62 100 Z',
  side: 'M -56 104 C -28 113 30 110 61 95 C 65 105 66 115 66 125 C 34 142 -28 144 -59 133 C -60 123 -59 113 -56 104 Z',
};

const legAngles = (side: 'L' | 'R', view: View, pose: Pose) => {
  const rest = side === 'L' ? REST[view].legL : REST[view].legR;
  return {a1: rest[0] + ang(pose, `upperLeg${side}`), a2: rest[1] + ang(pose, `lowerLeg${side}`), a3: ang(pose, `foot${side}`) - rest[0] - rest[1]};
};

const Leg: FC<{side: 'L' | 'R'; view: View; pose: Pose}> = ({side, view, pose}) => {
  const at = side === 'L' ? PIVOTS[view].hipL : PIVOTS[view].hipR;
  const {a1, a2, a3} = legAngles(side, view, pose);
  const m = side === 'L' ? 1 : -1;
  const out = view === 'front' && side === 'L';
  return (
    <Joint x={at[0]} y={at[1]} a={a1}>
      <Joint x={0} y={bones.upperLeg} a={a2}>
        <Shin view={view} m={side === 'L' ? -1 : 1} />
        <Joint x={0} y={bones.lowerLeg} a={a3}>{mir(view === 'front' && m < 0, <Boot view={view} />)}</Joint>
      </Joint>
      {mir(
        out,
        <>
          <Part d={THIGH[view]} lineD={THIGH_LINE[view]} c={{...P.shorts, light: P.shorts.base}} g={false} shade={view === 'side' ? 'M 70 -40 L 28 -30 C 40 20 36 70 30 120 L 70 120 Z' : 'M 60 -40 L 22 -20 C 26 30 14 70 -6 120 L 60 120 Z'}>
            <Fold d="M -30 14 C -34 44 -40 70 -46 96" c={P.shorts.shade} w={3} />
            <Fold d="M 6 -10 C 0 12 -8 24 -18 34" c={P.shorts.shade} w={3.4} />
          </Part>
          <Part d={HEM[view]} c={P.shorts} g="right">
            <Fold d={view === 'side' ? 'M -56 126 C -26 137 32 134 62 118' : 'M -66 119 C -36 133 10 135 40 124'} c={P.shorts.shade} w={2} dash="7 5" />
          </Part>
        </>,
      )}
    </Joint>
  );
};

/** حوض الشورت: حدّه يُرسم خلف الفخذين وتعبئته فوقهما، فيلتحمان بلا خط عند الورك. */
const PELVIS: Record<View, string> = {
  front: 'M -60 -426 L 60 -426 C 63 -404 69 -384 73 -362 C 54 -342 20 -330 0 -326 C -20 -330 -54 -342 -73 -362 C -69 -384 -63 -404 -60 -426 Z',
  three_quarter: 'M -56 -426 L 62 -426 C 66 -404 71 -384 74 -362 C 56 -342 26 -330 8 -326 C -16 -330 -50 -342 -68 -362 C -64 -384 -59 -404 -56 -426 Z',
  side: 'M -46 -426 L 50 -426 C 53 -404 55 -384 54 -366 C 34 -342 -28 -340 -49 -362 C -52 -384 -49 -404 -46 -426 Z',
};
const FLY: Record<View, string[]> = {
  front: ['M -2 -386 C -3 -360 -2 -342 0 -326', 'M 10 -384 C 10 -366 6 -352 0 -346', 'M -58 -380 C -52 -366 -58 -354 -66 -348', 'M 58 -380 C 52 -366 58 -354 66 -348', 'M -8 -330 C -18 -334 -26 -342 -30 -350', 'M 8 -330 C 18 -334 26 -342 30 -350'],
  three_quarter: ['M 10 -386 C 9 -360 9 -342 9 -326', 'M 22 -384 C 22 -366 17 -352 10 -346', 'M -52 -380 C -44 -366 -48 -352 -58 -346', 'M 0 -330 C -12 -334 -20 -342 -24 -350'],
  side: ['M 30 -384 C 26 -366 30 -352 40 -346', 'M -30 -384 C -28 -368 -32 -356 -40 -350'],
};

const Pelvis: FC<{view: View}> = ({view}) => (
  <g>
    <Part d={PELVIS[view]} c={P.shorts} g={false} w={0}>
      {FLY[view].map((d) => <Fold key={d} d={d} c={P.shorts.line} w={2.4} o={0.7} />)}
    </Part>
    <path d={PELVIS[view]} fill="none" stroke={P.shorts.base} strokeWidth={0} />
  </g>
);

const BELT: Record<View, string> = {
  front: 'M -64 -409 C -30 -400 30 -400 64 -409 L 68 -386 C 32 -376 -32 -376 -68 -386 Z',
  three_quarter: 'M -60 -409 C -26 -400 34 -400 66 -409 L 70 -386 C 36 -376 -28 -376 -64 -386 Z',
  side: 'M -49 -407 C -20 -400 26 -402 54 -411 L 57 -388 C 28 -378 -22 -376 -51 -384 Z',
};
const Belt: FC<{view: View}> = ({view}) => {
  const x = view === 'front' ? -8 : view === 'three_quarter' ? 14 : 48;
  const k = view === 'side' ? 0.45 : 1;
  return (
    <g>
      <Part d={BELT[view]} c={P.belt} g="right" w={4}>
        {[-46, -32, 24, 38].map((q) => <circle key={q} cx={q} cy={-394} r={2.4} fill={P.belt.line} />)}
      </Part>
      <g transform={`translate(${x} -391) scale(${k} 1)`}>
        <rect x={-16} y={-15} width={32} height={30} rx={4} fill="none" stroke={P.leather.line} strokeWidth={10} />
        <rect x={-16} y={-15} width={32} height={30} rx={4} fill="none" stroke={P.leather.base} strokeWidth={5.6} />
        <path d="M -16 -16 L 12 -16" stroke={P.leather.light} strokeWidth={1.8} fill="none" />
        <path d="M -16 0 L 1 -1" stroke={P.leather.line} strokeWidth={6} strokeLinecap="round" />
        <path d="M -16 0 L 1 -1" stroke={P.leather.light} strokeWidth={2.8} strokeLinecap="round" />
      </g>
    </g>
  );
};

/* ---------- الجراب والأدوات ---------- */

/** مفك أحمر في حلقته: زينة ملازمة. رأسه إلى أسفل دائماً. */
const Screwdriver: FC = () => (
  <g>
    <Part d="M -8 14 L 8 14 L 8 60 C 8 66 -8 66 -8 60 Z" c={P.glasses} w={3.6} />
    <Part d="M -3 -16 L 3 -16 L 3 62 L 6 72 L 1.5 88 L -1.5 88 L -6 72 L -3 62 Z" c={P.metal} g="right" w={3} />
    <Part d="M 0 -72 C 10 -72 13 -64 12 -54 L 10 -26 L 13 -17 L -13 -17 L -10 -26 L -12 -54 C -13 -64 -10 -72 0 -72 Z" c={P.glasses} g="right" w={4}>
      <Fold d="M -4 -62 L -3 -30 M 4 -62 L 4 -30" c={P.glasses.shade} w={2.6} />
      <Fold d="M -8 -60 L -7 -34" c={P.glasses.light} w={2.6} />
    </Part>
    <Part d="M -14 -6 C -6 -3 6 -3 14 -6 L 14 10 C 6 14 -6 14 -14 10 Z" c={P.belt} w={3.8} />
  </g>
);

const Flashlight: FC = () => (
  <g transform="rotate(-22)">
    <Part d="M -30 -9 L 2 -11 L 2 11 L -30 9 Z" c={P.glasses} w={3.8} />
    <rect x={-20} y={-5} width={11} height={8} rx={3} fill={P.clasp.base} stroke={P.glasses.line} strokeWidth={2} />
    <Part d="M 0 -13 C 6 -18 12 -20 18 -20 L 18 20 C 12 20 6 18 0 13 Z" c={P.metal} w={3.8} />
    <ellipse cx={19} rx={14} ry={20} fill={P.metal.shade} stroke={P.metal.line} strokeWidth={4} />
    <ellipse cx={20} rx={9.5} ry={14.5} fill={P.glow} stroke={P.lampCase.shade} strokeWidth={2} />
    <ellipse cx={20} cy={-1} rx={4.5} ry={6.5} fill={P.glowCore} />
  </g>
);

const Pouch: FC = () => (
  <g>
    <Part d="M -34 -22 L 36 -24 C 40 -4 41 24 40 42 C 39 50 34 54 26 54 L -22 53 C -30 53 -34 49 -34 41 Z" c={P.belt} g="right" shade="M -40 36 C -10 44 22 44 44 34 L 44 60 L -40 60 Z">
      <Fold d="M -26 -18 L -27 38 C -27 44 -24 46 -18 46" c={P.belt.light} w={2} o={0.7} dash="6 5" />
    </Part>
    <Part d="M -24 -24 L 28 -25 L 24 2 C 14 7 -10 7 -18 2 Z" c={P.leather} w={3.6} />
    <Part d="M -5 -4 L 13 -5 L 13 24 C 10 28 -2 28 -4 24 Z" c={P.leather} g="right" w={3.4}>
      <Fold d="M -4 14 L 12 14" c={P.leather.line} w={2} />
    </Part>
    <g transform="translate(24 -8)">
      <Flashlight />
    </g>
  </g>
);

const Tools: FC<{view: View}> = ({view}) =>
  view === 'side' ? (
    <g>
      <g transform="translate(-32 -356) scale(0.98 1)"><g transform="scale(-1 1)"><Pouch /></g></g>
      <Joint x={29} y={-372} a={-5}><Screwdriver /></Joint>
    </g>
  ) : (
    <g>
      <g transform={view === 'front' ? 'translate(74 -358)' : 'translate(76 -360) scale(0.9 1)'}><Pouch /></g>
      <Joint x={view === 'front' ? 29 : 40} y={-374} a={-3}><Screwdriver /></Joint>
    </g>
  );

/* ---------- الجذع ---------- */

const Backpack: FC<{view: View}> = ({view}) => {
  if (view === 'front') {
    return (
      <g>
        <Ribbon d="M -30 -606 C -34 -638 34 -638 30 -606" c={P.packDark} w={13} />
        <Part d="M -74 -612 L 74 -612 C 88 -611 94 -602 94 -590 L 98 -436 C 98 -420 90 -412 76 -412 L -76 -412 C -90 -412 -98 -420 -98 -436 L -94 -590 C -94 -602 -88 -611 -74 -612 Z" c={P.pack}>
          <Fold d="M -86 -600 L -90 -440 M 86 -600 L 90 -440" c={P.pack.shade} w={5} />
        </Part>
      </g>
    );
  }
  if (view === 'three_quarter') {
    return (
      <g>
        <Ribbon d="M -36 -602 C -34 -634 -84 -642 -88 -604" c={P.packDark} w={13} />
        <Part d="M -140 -520 C -152 -518 -154 -510 -154 -500 L -152 -452 C -152 -444 -146 -440 -138 -440 Z" c={P.packDark} w={4} />
        <Part d="M -30 -606 L -118 -604 C -134 -603 -143 -594 -143 -580 L -139 -432 C -138 -418 -130 -411 -116 -411 L -20 -408 Z" c={P.pack} g="right">
          <path d="M -108 -608 C -120 -604 -124 -592 -123 -580 L -119 -404 L -40 -404 L -40 -608 Z" fill={P.packDark.base} opacity={0.55} />
          <Fold d="M -106 -606 C -120 -602 -124 -592 -123 -580 L -119 -406" c={P.pack.line} w={2.8} />
          <Fold d="M -146 -520 C -138 -514 -130 -514 -122 -518" c={P.pack.line} w={3} />
          <Fold d="M -106 -560 L -104 -470" c={P.clasp.base} w={4} />
          <Fold d="M -138 -586 L -135 -530" c={P.pack.light} w={3} />
        </Part>
        <Part d="M -139 -528 L -127 -529 L -126 -505 L -138 -504 Z" c={P.clasp} w={3} />
      </g>
    );
  }
  return (
    <g>
      <Ribbon d="M -72 -602 C -72 -636 -120 -636 -120 -602" c={P.packDark} w={13} />
      <Part d="M -168 -508 L -176 -506 C -182 -504 -183 -498 -183 -490 L -181 -452 C -181 -444 -176 -440 -168 -440 Z" c={P.packDark} w={4} />
      <Part d="M -40 -596 L -100 -598 L -156 -420 L -152 -406 C -150 -398 -142 -396 -132 -396 L -40 -398 Z" c={P.packDark} g="right" />
      <Part d="M -90 -603 L -154 -603 C -166 -602 -172 -595 -172 -584 L -173 -430 C -173 -419 -166 -413 -156 -413 L -98 -412 C -88 -412 -84 -418 -84 -428 L -82 -592 C -82 -600 -84 -603 -90 -603 Z" c={P.pack} g="right">
        <Fold d="M -92 -508 L -92 -432 C -92 -424 -96 -421 -102 -421 L -154 -422 C -161 -422 -164 -426 -164 -434 L -164 -508" c={P.pack.light} w={2.2} o={0.8} />
      </Part>
      <Part d="M -90 -603 L -154 -603 C -167 -602 -173 -595 -173 -584 L -174 -532 C -174 -523 -168 -519 -160 -519 L -94 -518 C -85 -518 -81 -523 -81 -531 L -80 -592 C -80 -600 -84 -603 -90 -603 Z" c={P.pack} g="right" w={4}>
        <Fold d="M -92 -596 L -150 -596 C -160 -595 -165 -590 -165 -582 L -165 -538" c={P.pack.light} w={2.4} />
      </Part>
      {[-106, -148].map((x) => (
        <Part key={x} d={`M ${x - 10} -531 L ${x + 10} -531 L ${x + 9} -505 L ${x - 9} -505 Z`} c={P.clasp} w={3.6}>
          <Fold d={`M ${x - 4} -524 L ${x + 4} -524 L ${x + 3} -512 L ${x - 3} -512 Z`} c={P.clasp.shade} w={2} />
        </Part>
      ))}
    </g>
  );
};

const GEAR = Array.from({length: 8}, (_, i) => i * 45);
const Gear: FC<{x: number; sx?: number}> = ({x, sx = 1}) => (
  <g transform={`translate(${x} -500) scale(${sx} 1)`} fill={P.gear}>
    <path fillRule="evenodd" d="M 0 -21 A 21 21 0 1 1 0 21 A 21 21 0 1 1 0 -21 Z M 0 -11 A 11 11 0 1 0 0 11 A 11 11 0 1 0 0 -11 Z" />
    {GEAR.map((a) => <path key={a} d="M -6 -19 L -4.6 -28 L 4.6 -28 L 6 -19 Z" transform={`rotate(${a})`} />)}
  </g>
);

const Neck: FC<{view: View}> = ({view}) => {
  const d =
    view === 'front'
      ? 'M -20 -650 L 20 -650 C 19 -620 20 -600 27 -590 C 14 -570 -14 -570 -27 -590 C -20 -600 -19 -620 -20 -650 Z'
      : view === 'three_quarter'
        ? 'M -16 -650 L 26 -650 C 25 -620 27 -600 36 -590 C 24 -570 -4 -570 -20 -588 C -13 -600 -14 -620 -16 -650 Z'
        : 'M -26 -650 L 18 -650 C 16 -622 20 -604 28 -590 C 14 -576 -16 -578 -34 -596 Z';
  return <Part d={d} c={P.skin} g={false} shade="M -50 -660 L 60 -660 L 60 -610 C 30 -596 -10 -598 -50 -616 Z" />;
};

const SHIRT: Record<View, string> = {
  front: 'M -40 -596 L -28 -600 C -20 -576 20 -576 28 -600 L 40 -596 L 58 -424 C 24 -412 -24 -412 -58 -424 Z',
  three_quarter: 'M -30 -596 L -20 -598 C -10 -576 26 -574 36 -600 L 48 -596 L 74 -426 C 44 -412 -6 -412 -34 -422 Z',
  side: 'M 0 -590 L 28 -594 C 44 -548 60 -484 66 -434 C 58 -416 30 -412 4 -416 Z',
};
const RIB: Record<View, string> = {
  front: 'M -28 -601 C -20 -575 20 -575 28 -601 L 35 -596 C 26 -562 -26 -562 -35 -596 Z',
  three_quarter: 'M -20 -599 C -10 -575 26 -573 36 -601 L 43 -596 C 34 -560 -14 -562 -27 -594 Z',
  side: 'M 0 -588 C 10 -584 20 -586 28 -595 L 33 -582 C 22 -570 8 -570 0 -572 Z',
};

/** لوحا السترة المفتوحة. near هو الأيمن للشخصية (يسار الشاشة). */
const PANEL: Record<View, {near: string; far: string}> = {
  front: {
    near: 'M -26 -606 C -46 -602 -62 -592 -70 -572 C -78 -526 -84 -462 -90 -412 C -76 -402 -58 -396 -42 -397 C -40 -448 -36 -520 -24 -584 Z',
    far: 'M 26 -606 C 46 -602 62 -592 70 -572 C 78 -526 84 -462 90 -412 C 76 -402 58 -396 42 -397 C 40 -448 36 -520 24 -584 Z',
  },
  three_quarter: {
    near: 'M -20 -606 C -42 -602 -58 -592 -66 -572 C -76 -524 -82 -462 -88 -410 C -64 -396 -34 -393 -8 -397 C -8 -450 -10 -524 -8 -584 Z',
    far: 'M 34 -604 C 54 -600 68 -590 74 -572 C 82 -526 90 -466 98 -416 C 88 -406 74 -401 62 -403 C 62 -450 54 -520 36 -582 Z',
  },
  side: {
    near: 'M -36 -606 C -50 -596 -56 -572 -55 -536 C -54 -484 -54 -440 -54 -402 C -30 -390 14 -388 40 -395 C 44 -446 38 -524 20 -582 Z',
    far: 'M 24 -588 C 44 -544 70 -474 88 -416 C 80 -406 68 -404 58 -408 C 58 -462 44 -526 22 -574 Z',
  },
};
const POCKET: Record<View, {d: string; flap: string}[]> = {
  front: [
    {d: 'M -80 -452 L -52 -458 L -52 -420 C -56 -414 -76 -412 -84 -416 Z', flap: 'M -82 -458 L -50 -464 L -51 -448 C -58 -440 -74 -438 -82 -443 Z'},
    {d: 'M 80 -452 L 52 -458 L 52 -420 C 56 -414 76 -412 84 -416 Z', flap: 'M 82 -458 L 50 -464 L 51 -448 C 58 -440 74 -438 82 -443 Z'},
  ],
  three_quarter: [
    {d: 'M -66 -454 L -24 -458 L -22 -420 C -30 -412 -60 -411 -70 -416 Z', flap: 'M -68 -460 L -23 -464 L -24 -447 C -32 -438 -58 -436 -68 -442 Z'},
    {d: 'M 68 -456 L 88 -452 L 92 -420 C 86 -414 76 -413 70 -416 Z', flap: 'M 66 -462 L 90 -457 L 91 -443 C 84 -438 74 -440 67 -446 Z'},
  ],
  side: [{d: 'M 8 -454 L 32 -456 L 34 -420 C 28 -411 12 -410 4 -415 Z', flap: 'M 6 -462 L 33 -463 L 33 -447 C 26 -438 12 -438 5 -444 Z'}],
};
const COLLAR: Record<View, {back: string; near: string; far?: string}> = {
  front: {
    back: 'M -50 -608 C -30 -630 30 -630 50 -608 L 36 -578 L -36 -578 Z',
    near: 'M -17 -627 C -32 -628 -46 -620 -54 -607 C -52 -588 -46 -570 -35 -552 C -30 -572 -23 -584 -17 -596 C -20 -606 -20 -616 -17 -627 Z',
    far: 'M 17 -627 C 32 -628 46 -620 54 -607 C 52 -588 46 -570 35 -552 C 30 -572 23 -584 17 -596 C 20 -606 20 -616 17 -627 Z',
  },
  three_quarter: {
    back: 'M -44 -610 C -24 -632 38 -632 58 -608 L 44 -578 L -24 -578 Z',
    near: 'M -10 -628 C -28 -628 -44 -620 -53 -605 C -48 -586 -36 -566 -18 -550 C -16 -570 -12 -584 -8 -596 C -12 -606 -13 -616 -10 -628 Z',
    far: 'M 28 -628 C 44 -628 56 -620 62 -607 C 62 -590 56 -570 46 -554 C 42 -572 36 -584 29 -596 C 31 -606 31 -616 28 -628 Z',
  },
  side: {
    back: 'M 6 -612 C 20 -616 34 -614 46 -606 C 46 -590 42 -576 34 -562 C 28 -576 18 -588 4 -594 Z',
    near: 'M -44 -634 C -22 -630 2 -622 22 -608 C 27 -594 27 -582 22 -566 C 6 -584 -16 -594 -42 -598 C -48 -610 -47 -622 -44 -634 Z',
  },
};
const STRAP: Record<View, {near: string; far?: string; buckle: [number, number, number][]}> = {
  front: {near: 'M -50 -604 C -40 -564 -44 -512 -100 -446', far: 'M 50 -604 C 40 -564 44 -512 100 -446', buckle: [[-45, -552, 4], [45, -552, -4]]},
  three_quarter: {near: 'M -46 -604 C -30 -562 -32 -506 -100 -446', far: 'M 64 -602 C 56 -566 62 -516 100 -474', buckle: [[-36, -552, 6], [61, -554, -6]]},
  side: {near: 'M -46 -596 C -8 -606 18 -586 17 -544 C 15 -500 -14 -470 -72 -452', buckle: [[16, -546, 4]]},
};

const Pocket: FC<{d: string; flap: string}> = ({d, flap}) => (
  <g>
    <Part d={d} c={P.jacket} w={2.8} />
    <Part d={flap} c={P.jacket} w={3} />
  </g>
);

const Buckle: FC<{at: [number, number, number]}> = ({at}) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${at[2]})`}>
    <rect x={-10.5} y={-7} width={21} height={14} rx={3} fill={P.strap.shade} stroke={P.clasp.line} strokeWidth={6.4} />
    <rect x={-10.5} y={-7} width={21} height={14} rx={3} fill="none" stroke={P.clasp.base} strokeWidth={3.4} />
  </g>
);

const raised = (side: 'L' | 'R', view: View, pose: Pose): boolean =>
  view !== 'side' && isRaised((side === 'L' ? REST[view].armL : REST[view].armR)[0] + ang(pose, `upperArm${side}`), side === 'L' ? 1 : -1);

const Body: FC<{view: View; pose: Pose; vest: boolean}> = ({view, pose, vest}) => {
  const pv = PIVOTS[view];
  const panel = PANEL[view];
  const collar = COLLAR[view];
  const strap = STRAP[view];
  const flatJacket = {...P.jacket, light: P.jacket.base};
  return (
    <g>
      <path d={collar.back} fill={P.jacketInside} stroke={P.jacket.line} strokeWidth={5} strokeLinejoin="round" />
      <Neck view={view} />
      {view === 'side' && !vest ? <Part d={panel.far} c={{...P.jacket, base: P.jacket.shade, light: P.jacket.base}} /> : null}
      <Part d={SHIRT[view]} c={P.shirt} g="right" shade={view === 'front' ? 'M -60 -440 L -30 -560 C -30 -500 -36 -440 -40 -410 L -60 -410 Z' : undefined}>
        <Gear x={view === 'front' ? 0 : view === 'three_quarter' ? 24 : 46} sx={view === 'side' ? 0.45 : view === 'front' ? 1 : 0.94} />
        <Fold d={view === 'side' ? 'M 62 -436 C 54 -428 46 -426 40 -426' : 'M -36 -428 C -20 -424 -8 -426 0 -432 M 20 -420 C 32 -424 40 -430 44 -438'} c={P.shirt.shade} w={3} />
      </Part>
      <Part d={RIB[view]} c={P.rib} w={3} />
      {vest ? <Vest a={VEST[view]} u={15} /> : <>
      {view === 'side' ? null : (
        <Part d={panel.far} c={flatJacket}>
          <Fold d={view === 'front' ? 'M 32 -570 C 42 -520 47 -450 48 -400' : 'M 46 -570 C 60 -520 68 -450 69 -402'} c={P.jacket.shade} w={2.2} dash="8 5" />
        </Part>
      )}
      <Part d={panel.near} c={flatJacket}>
        <Fold d={view === 'front' ? 'M -32 -570 C -42 -520 -47 -450 -48 -400' : view === 'side' ? 'M 24 -560 C 34 -510 36 -450 33 -396' : 'M -15 -570 C -16 -520 -14 -450 -14 -398'} c={P.jacket.shade} w={2.2} dash="8 5" />
        <Fold d={view === 'side' ? 'M -60 -412 C -30 -400 14 -398 44 -406' : 'M -94 -422 C -70 -408 -40 -404 -4 -408'} c={P.jacket.shade} w={2.4} />
      </Part>
      {POCKET[view].map((p) => <Pocket key={p.d} {...p} />)}
      {raised('L', view, pose) ? <circle cx={pv.shoulderL[0]} cy={pv.shoulderL[1]} r={18} fill={P.jacket.base} /> : null}
      {raised('R', view, pose) ? <circle cx={pv.shoulderR[0]} cy={pv.shoulderR[1]} r={18} fill={P.jacket.base} /> : null}
      <Clip d={panel.near}><Ribbon d={strap.near} c={P.strap} w={19} /></Clip>
      {strap.far ? <Clip d={panel.far}><Ribbon d={strap.far} c={P.strap} w={19} /></Clip> : null}
      {strap.buckle.map((b) => <Buckle key={b[0]} at={b} />)}
      </>}
      {collar.far ? <Part d={collar.far} c={P.jacket} /> : null}
      <Part d={collar.near} c={P.jacket}>
        {view === 'side' ? <Fold d="M -40 -627 C -20 -623 0 -616 16 -604" c={P.jacket.shade} w={2} dash="7 5" /> : null}
      </Part>
    </g>
  );
};

/* ---------- الذراع ---------- */

/** كم منفوخ في إطار الكتف. الخارج نحو -x. */
const SLEEVE = 'M 18 -6 C 16 -27 -12 -31 -22 -12 C -32 12 -48 48 -48 80 C -48 98 -40 110 -29 118 L 25 118 C 32 108 35 92 30 74 C 24 46 21 18 18 -6 Z';
const SLEEVE_OPEN = 'M 4 -25 C -6 -28 -17 -22 -22 -12 C -32 12 -48 48 -48 80 C -48 98 -40 110 -29 118 L 25 118 C 32 108 35 92 30 74 C 26 54 23 40 21 26';
const CUFF = 'M -32 -15 C -14 -8 12 -8 29 -15 C 33 -6 33 6 30 14 C 12 22 -14 22 -33 14 C -36 6 -36 -6 -32 -15 Z';
const FOREARM = 'M -15 -4 A 15 15 0 0 1 15 -4 C 18 24 13 56 11 104 L -11 104 C -12 70 -20 36 -15 -4 Z';

const Arm: FC<{side: 'L' | 'R'; view: View; pose: Pose; over?: boolean; items?: Attachment[]; /** كتف بخط كامل فوق السترة */ closed?: boolean}> = ({side, view, pose, over, items, closed = false}) => {
  const isR = side === 'R';
  const at = isR ? PIVOTS[view].shoulderR : PIVOTS[view].shoulderL;
  const rest = isR ? REST[view].armR : REST[view].armL;
  const a1 = rest[0] + ang(pose, `upperArm${side}`);
  const a2 = rest[1] + ang(pose, `lowerArm${side}`);
  const a3 = ang(pose, `hand${side}`);
  const m = !isR && view !== 'side' ? -1 : 1;
  const thumb = view === 'front' && !isR ? -1 : 1;
  const shape = isR ? pose.handShapeR : pose.handShapeL;
  const up = raised(side, view, pose);
  const behind = !isR && view !== 'front';
  const sleeve = mir(
    m < 0,
    <Part d={SLEEVE} lineD={up || behind || closed ? SLEEVE : SLEEVE_OPEN} c={{...P.jacket, light: P.jacket.base}} shade="M 44 20 C 34 60 20 86 -50 98 L -50 130 L 50 130 Z">
      <Fold d="M -40 70 C -38 84 -28 94 -12 98 M 30 70 C 26 84 18 92 8 96" c={P.jacket.line} w={2.4} o={0.55} />
      <Fold d="M -36 62 C -32 74 -22 80 -8 82" c={P.jacket.light} w={3} />
      <Fold d="M -14 116 C -14 108 -10 102 -6 98 M 12 116 C 12 110 14 106 18 102" c={P.jacket.line} w={2.4} o={0.7} />
    </Part>,
  );
  return (
    <Joint x={at[0]} y={at[1]} a={a1}>
      <Joint x={0} y={bones.upperArm} a={a2}>
        <Joint x={0} y={bones.lowerArm} a={a3}>
          {isR && items ? <Attached items={items} slot="handR" at={GRIP} turn={REST[view].torso + ang(pose, 'torso') + a1 + a2 + a3} /> : null}
          <RichHand c={P.skin} shape={shape} thumb={thumb} pass="line" />
        </Joint>
        {mir(m < 0, <Part d={FOREARM} c={P.skin} g={false} shade="M 30 -20 L 30 120 L 5 120 C 8 70 12 40 8 20 L -30 22 L -30 -20 Z" />)}
        <Joint x={0} y={bones.lowerArm} a={a3}><RichHand c={P.skin} shape={shape} thumb={thumb} pass="fill" /></Joint>
      </Joint>
      {over ? <Clip d="M -200 40 L 200 40 L 200 500 L -200 500 Z">{sleeve}</Clip> : sleeve}
      <Joint x={0} y={bones.upperArm} a={a2 * 0.36}>
        <Part d={CUFF} c={P.jacket} g="right" w={4.4}>
          <Fold d="M -32 9 C -14 16 14 16 32 9" c={P.jacket.shade} w={2.2} />
        </Part>
      </Joint>
    </Joint>
  );
};

export const Tala: FC<PuppetProps> = (props) => {
  const {view = 'front', pose = {}, flip, vest = false} = props;
  const pv = PIVOTS[view];
  const rest = REST[view];
  const torso = rest.torso + ang(pose, 'torso');
  const head = rest.head + ang(pose, 'head');
  const sway = ang(pose, 'secondary');
  const front = view === 'front';
  const upL = raised('L', view, pose);
  const upR = raised('R', view, pose);
  return (
    <Root pose={pose} flip={flip}>
      <Turn at={pv.hips} a={torso}>
        {!front ? <Arm side="L" view={view} pose={pose} /> : null}
        {vest ? null : <Backpack view={view} />}
        <Joint x={pv.neck[0]} y={pv.neck[1]} a={head}>
          <HeadBack view={view} sway={sway} />
        </Joint>
        {front && upL ? <Arm side="L" view={view} pose={pose} /> : null}
        {upR ? <Arm side="R" view={view} pose={pose} items={props.attachments} /> : null}
      </Turn>
      <Turn at={pv.hips} a={torso * 0.4}><Ink d={PELVIS[view]} c={P.shorts.line} /></Turn>
      <Leg side="L" view={view} pose={pose} />
      <Leg side="R" view={view} pose={pose} />
      <Turn at={pv.hips} a={torso * 0.4}>
        <Pelvis view={view} />
        <Belt view={view} />
      </Turn>
      <Turn at={pv.hips} a={torso}>
        <Body view={view} pose={pose} vest={vest} />
        <Tools view={view} />
        <Joint x={pv.neck[0]} y={pv.neck[1]} a={head}>
          <HeadFront {...props} view={view} sway={sway} />
        </Joint>
        {front ? <Arm side="L" view={view} pose={pose} over={upL} closed={vest} /> : null}
        <Arm side="R" view={view} pose={pose} over={upR} items={props.attachments} closed={vest} />
      </Turn>
    </Root>
  );
};

export const tala: CharacterDef = {
  id: 'tala',
  nameAr: 'تالة',
  heads: 3.5,
  height: 875,
  worldScale: 1,
  overhead: 85,
  viewBox: '-340 -990 680 1030',
  headFrame: {x: 0, y: -766, r: 204},
  mouthFrame: {x: 0, y: -692, r: 100},
  pivots: PIVOTS,
  Component: Tala,
};
