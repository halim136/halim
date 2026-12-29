/**
 * العمّة سَلْوان. الأصل (0,0) بين القدمين على الأرض، والطول 1100 وحدة = 4.4 رأس تالة.
 * viewBox المقترح: "-360 -1140 720 1180". الزاويتان three_quarter وside تنظران يميناً.
 * الساقان تحت العباءة، وحافتها تتبع القدمين كي لا تنكشف الساق عند المشي.
 */
import type {FC} from 'react';
import {ang, isRaised, Joint, Limb, Line, reach, Root, Shape, ShoulderPatch, Turn} from '../_rig/core';
import {Face} from '../_rig/face';
import type {FaceLayout} from '../_rig/face';
import {Hand} from '../_rig/hand';
import {palette} from '../palette';
import type {CharacterDef, Pivots, Pose, PuppetProps, View} from '../types';

const P = palette.salwan;
const bones = {upperArm: 132, lowerArm: 112, upperLeg: 190, lowerLeg: 180};

const PIVOTS: Record<View, Pivots> = {
  front: {hips: [0, -430], neck: [0, -842], shoulderL: [112, -748], shoulderR: [-112, -748], hipL: [58, -418], hipR: [-58, -418], bones},
  three_quarter: {hips: [0, -430], neck: [6, -842], shoulderL: [98, -748], shoulderR: [-88, -746], hipL: [54, -418], hipR: [-42, -418], bones},
  side: {hips: [0, -430], neck: [4, -842], shoulderL: [12, -744], shoulderR: [-16, -744], hipL: [22, -418], hipR: [-10, -418], bones},
};

type Rest = {torso: number; head: number; armR: [number, number]; armL: [number, number]};
/** اليد اليمنى تحمل الفنجان أمام الصدر في كل الزوايا. */
const REST: Record<View, Rest> = {
  front: {torso: 0, head: 0, armR: [20, -112], armL: [-15, 10]},
  three_quarter: {torso: 0, head: 0, armR: [18, -108], armL: [-16, 4]},
  side: {torso: 1, head: 0, armR: [12, -100], armL: [-6, -20]},
};

const FACE: Record<View, FaceLayout> = {
  front: {
    eyes: [{x: -39, y: -102, rx: 22, ry: 28, s: -1}, {x: 39, y: -102, rx: 22, ry: 28, s: 1}],
    brow: {up: 41, len: 42, w: 8, tilt: 0.08},
    mouth: {x: 0, y: -36, hw: 33, sx: 1},
  },
  three_quarter: {
    eyes: [{x: 8, y: -102, rx: 22, ry: 28, s: -1}, {x: 71, y: -102, rx: 15.5, ry: 27, s: 1}],
    brow: {up: 41, len: 42, w: 8, tilt: 0.08},
    mouth: {x: 42, y: -36, hw: 33, sx: 0.88, rot: -2},
  },
  side: {
    eyes: [{x: 56, y: -102, rx: 16.5, ry: 27, s: -1}],
    brow: {up: 41, len: 36, w: 8},
    mouth: {x: 88, y: -33, hw: 34, sx: 1, rot: 2, profile: true},
  },
};

const WRAP: Record<View, string> = {
  front: 'M 0 -238 C -72 -238 -122 -196 -124 -126 C -126 -74 -122 -24 -104 22 C -66 52 66 52 104 22 C 122 -24 126 -74 124 -126 C 122 -196 72 -238 0 -238 Z',
  three_quarter: 'M 10 -238 C -70 -240 -128 -198 -130 -126 C -130 -74 -118 -24 -100 24 C -60 52 62 52 96 22 C 108 -10 112 -70 112 -122 C 112 -194 78 -236 10 -238 Z',
  side: 'M 72 -186 C 48 -232 0 -244 -42 -236 C -104 -222 -136 -178 -134 -118 C -132 -64 -116 -14 -86 30 C -40 50 40 48 74 24 C 84 10 78 2 66 0 L 40 -100 Z',
};
const FACE_SHAPE: Record<View, string> = {
  front: 'M 0 -194 C -48 -194 -78 -166 -83 -120 C -88 -94 -92 -72 -86 -50 C -76 -10 -40 12 0 12 C 40 12 76 -10 86 -50 C 92 -72 88 -94 83 -120 C 78 -166 48 -194 0 -194 Z',
  three_quarter: 'M 34 -194 C -14 -192 -42 -164 -46 -118 C -50 -92 -54 -72 -46 -46 C -34 -8 2 12 38 12 C 70 11 90 -8 95 -38 C 98 -56 98 -72 97 -86 C 96 -100 98 -112 96 -126 C 92 -168 72 -192 34 -194 Z',
  side: 'M 70 -186 C 84 -164 88 -138 86 -116 C 86 -100 90 -90 102 -76 C 110 -64 104 -53 92 -51 C 90 -45 93 -40 92 -33 C 92 -26 89 -23 89 -15 C 88 2 74 12 54 12 C 18 10 -8 -14 -12 -56 C -14 -76 -8 -96 -4 -118 C 2 -160 28 -186 70 -186 Z',
};
/** الحافة الهندسية حول الوجه (في الجانبي الحافة الخلفية فقط). */
const TRIM: Record<View, string> = {
  front: FACE_SHAPE.front,
  three_quarter: FACE_SHAPE.three_quarter,
  side: 'M 66 -188 C 26 -188 0 -160 -6 -118 C -10 -96 -16 -76 -14 -56 C -10 -14 18 12 60 14',
};

const Cup: FC = () => (
  <g>
    <Shape d="M -34 -4 C -52 -8 -54 26 -24 24 L -26 16 C -42 18 -42 0 -32 4 Z" c={P.cup} sw={5} sx={0} sy={0} />
    <Shape d="M -34 -20 C -34 16 -22 40 0 40 C 22 40 34 16 34 -20 Z" c={P.cup} sx={-9} sy={-4}>
      <path d="M -40 -4 L 40 -4 L 40 6 L -40 6 Z" fill={P.cupTrim} />
    </Shape>
    <ellipse cx={0} cy={-20} rx={34} ry={9} fill={P.tea} stroke={P.cup.line} strokeWidth={5} />
  </g>
);

const Arm: FC<{side: 'L' | 'R'; view: View; pose: Pose; torso: number; cup: boolean; full: boolean; skipTop?: number}> = ({side, view, pose, torso, cup, full, skipTop}) => {
  const pv = PIVOTS[view];
  const rest = side === 'L' ? REST[view].armL : REST[view].armR;
  const isR = side === 'R';
  const a1 = rest[0] + ang(pose, `upperArm${side}`);
  const a2 = rest[1] + ang(pose, `lowerArm${side}`);
  const a3 = ang(pose, `hand${side}`);
  const shape = isR ? (pose.handShapeR ?? (cup ? 'fist' : undefined)) : pose.handShapeL;
  return (
    <Limb
      at={isR ? pv.shoulderR : pv.shoulderL}
      a={[a1, a2, a3]}
      len={[bones.upperArm, bones.lowerArm]}
      r={[46, 42, 50]}
      c={P.abaya}
      shade={14}
      skipTop={skipTop}
      inner={full ? undefined : view === 'front' ? (isR ? 1 : -1) : isR ? 0 : undefined}
      under={
        <Joint x={0} y={12}>
          {cup ? (
            <Joint x={0} y={30} a={-(torso + a1 + a2 + a3)}>
              <g transform="translate(46 -4)">
                <Cup />
              </g>
            </Joint>
          ) : null}
          <Hand c={P.skin} shape={shape} thumb={view === 'front' && !isR ? -1 : 1} scale={1.08} />
        </Joint>
      }
      cuff={
        <g>
          <Line d="M -47 -14 C -24 0 24 0 47 -14" stroke={P.abayaTrim} w={8} />
        </g>
      }
    />
  );
};

const Shoe: FC<{view: View; m: 1 | -1}> = ({view, m}) => (
  <g transform={view === 'front' ? `scale(${m} 1)` : undefined}>
    <Shape
      d={
        view === 'front'
          ? 'M -26 -20 C -30 4 -46 14 -46 32 C -46 44 -38 48 -4 48 C 30 48 38 44 36 32 C 34 14 28 4 26 -20 Z'
          : 'M -28 -20 C -30 4 -34 18 -34 34 C -34 44 -30 48 -18 48 L 56 48 C 70 48 74 42 70 32 C 62 16 42 10 28 -4 L 26 -20 Z'
      }
      c={P.shoe}
      sx={-6}
      sy={-6}
    />
  </g>
);

const Leg: FC<{side: 'L' | 'R'; view: View; pose: Pose}> = ({side, view, pose}) => {
  const pv = PIVOTS[view];
  return (
    <Limb
      at={side === 'L' ? pv.hipL : pv.hipR}
      a={[ang(pose, `upperLeg${side}`), ang(pose, `lowerLeg${side}`), ang(pose, `foot${side}`)]}
      len={[bones.upperLeg, bones.lowerLeg]}
      r={[40, 32, 30]}
      c={P.shoe}
      under={<Shoe view={view} m={side === 'L' ? -1 : 1} />}
    />
  );
};

type Hem = {l: number; r: number; w: number; x: number};
const HEM: Record<View, Hem> = {
  front: {l: -252, r: 252, w: 154, x: 0},
  three_quarter: {l: -238, r: 226, w: 132, x: 4},
  side: {l: -216, r: 194, w: 96, x: 0},
};

const zig = (l: number, r: number, yAt: (t: number) => number, n: number, h: number): string => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    const x0 = l + (r - l) * t0;
    const x1 = l + (r - l) * t1;
    d += `M ${x0.toFixed(1)} ${yAt(t0).toFixed(1)} L ${((x0 + x1) / 2).toFixed(1)} ${(yAt((t0 + t1) / 2) - h).toFixed(1)} L ${x1.toFixed(1)} ${yAt(t1).toFixed(1)} Z `;
  }
  return d;
};

const Abaya: FC<{view: View; pose: Pose}> = ({view, pose}) => {
  const pv = PIVOTS[view];
  const h = HEM[view];
  const len = [bones.upperLeg, bones.lowerLeg] as const;
  const fl = reach(pv.hipL, len, ang(pose, 'upperLegL'), ang(pose, 'lowerLegL'))[0] - pv.hipL[0];
  const fr = reach(pv.hipR, len, ang(pose, 'upperLegR'), ang(pose, 'lowerLegR'))[0] - pv.hipR[0];
  const l = h.l + Math.min(0, fl, fr) * 0.75;
  const r = h.r + Math.max(0, fl, fr) * 0.75;
  // الركبة أو القدم المرفوعة تدفع القماش من الداخل فلا تخرج منه.
  const thigh = [bones.upperLeg, 0] as const;
  const kl = reach(pv.hipL, thigh, ang(pose, 'upperLegL'), 0)[0];
  const kr = reach(pv.hipR, thigh, ang(pose, 'upperLegR'), 0)[0];
  const push = (dx: number): number => 110 + 80 * Math.min(1, Math.abs(dx) / 100);
  const ml = Math.min(l + 56, Math.min(kl - push(kl - pv.hipL[0]), kr - push(kr - pv.hipR[0])), (Math.min(pv.hipL[0] + fl, pv.hipR[0] + fr) - 90) * 1.1);
  const mr = Math.max(r - 56, Math.max(kl + push(kl - pv.hipL[0]), kr + push(kr - pv.hipR[0])), (Math.max(pv.hipL[0] + fl, pv.hipR[0] + fr) + 90) * 1.1);
  const c = h.x;
  const w = h.w;
  const m = (l + r) / 2;
  const d =
    `M ${c - 52} -846 C ${c - w * 0.84} -826 ${c - w} -790 ${c - w - 2} -730 ` +
    `C ${c - w - 12} -560 ${ml} -260 ${l} -44 C ${l + (r - l) * 0.25} -14 ${l + (r - l) * 0.75} -14 ${r} -44 ` +
    `C ${mr} -260 ${c + w + 12} -560 ${c + w + 2} -730 C ${c + w} -790 ${c + w * 0.84} -826 ${c + 52} -846 Z`;
  const hemY = (t: number): number => {
    const k = 1 - t;
    return -44 * (k * k * k + t * t * t) + -14 * 3 * (k * k * t + k * t * t) - 14;
  };
  const px = view === 'front' ? 0 : view === 'three_quarter' ? 44 : 82;
  return (
    <Shape d={d} c={P.abaya} sx={-22} sy={-6}>
      <Line d={`M ${m - (r - l) * 0.28} -30 C ${m - (r - l) * 0.24} -170 ${c - w * 0.5} -330 ${c - w * 0.42} -470`} stroke={P.abaya.line} w={5} />
      <Line d={`M ${m + (r - l) * 0.3} -30 C ${m + (r - l) * 0.25} -150 ${c + w * 0.55} -290 ${c + w * 0.5} -400`} stroke={P.abaya.line} w={5} />
      {view === 'side' ? null : (
        <Line d={`M ${px} -700 C ${px + 2} -480 ${m + px * 1.1} -250 ${m + px * 1.2} -30`} stroke={P.abaya.line} w={5} />
      )}
      <path d={zig(l - 4, r + 4, hemY, view === 'side' ? 13 : 17, 20)} fill={P.abayaTrim} />
      <Line d={`M ${l} -52 C ${l + (r - l) * 0.25} -22 ${l + (r - l) * 0.75} -22 ${r} -52`} stroke={P.abayaTrim} w={5} />
    </Shape>
  );
};

const DRAPE: Record<View, string> = {
  front: 'M -92 -872 C -116 -836 -132 -800 -130 -760 C -92 -724 -44 -702 8 -696 C 60 -704 104 -728 130 -762 C 132 -800 116 -836 92 -872 Z',
  three_quarter: 'M -86 -872 C -110 -836 -122 -800 -118 -758 C -72 -720 -14 -700 44 -696 C 82 -708 108 -732 122 -764 C 122 -802 110 -838 92 -872 Z',
  side: 'M -82 -868 C -102 -836 -112 -796 -106 -752 C -62 -726 4 -706 66 -700 C 86 -718 96 -748 94 -782 C 92 -814 84 -842 76 -868 Z',
};
const DRAPE_TRI: Record<View, string> = {
  front: 'M -114 -754 L -88 -737 L -92 -761 Z M -78 -732 L -50 -718 L -56 -743 Z M -38 -713 L -8 -706 L -20 -731 Z M 8 -704 L 38 -709 L 22 -731 Z M 50 -714 L 78 -727 L 58 -741 Z M 90 -734 L 114 -752 L 92 -760 Z',
  three_quarter: 'M -102 -750 L -76 -734 L -82 -758 Z M -64 -728 L -36 -716 L -44 -741 Z M -24 -712 L 8 -704 L -6 -730 Z M 22 -703 L 52 -703 L 36 -727 Z M 64 -708 L 88 -723 L 68 -734 Z M 96 -731 L 114 -753 L 94 -756 Z',
  side: 'M -92 -748 L -64 -735 L -70 -759 Z M -50 -730 L -20 -720 L -30 -745 Z M -6 -717 L 24 -710 L 12 -735 Z M 38 -708 L 64 -705 L 54 -730 Z',
};

const Drape: FC<{view: View; sway: number}> = ({view, sway}) => (
  <Turn at={[0, -860]} a={sway * 0.3}>
    <Shape d={DRAPE[view]} c={P.hijab} sx={-12} sy={-12}>
      <path d={DRAPE_TRI[view]} fill={P.hijabTrim} />
      <Line
        d={view === 'front' ? 'M 104 -846 C 60 -800 -20 -780 -96 -790' : view === 'three_quarter' ? 'M 104 -846 C 70 -800 0 -778 -88 -786' : 'M 82 -826 C 40 -790 -20 -772 -78 -786'}
        stroke={P.hijab.line}
        w={4.5}
      />
      <Line d={view === 'side' ? 'M 86 -796 C 50 -768 10 -756 -30 -758' : 'M 116 -806 C 84 -770 40 -754 -10 -750'} stroke={P.hijab.line} w={4.5} />
    </Shape>
  </Turn>
);

const CupPhone: FC<{x: number; y: number; m: 1 | -1}> = ({x, y, m}) => (
  <g transform={`translate(${x} ${y}) scale(${m} 1)`}>
    <Shape d="M -14 -40 C -4 -44 4 -40 4 -30 L 4 30 C 4 40 -4 44 -14 40 Z" c={P.cushion} sw={5} sx={-3} sy={-3} />
    <Shape d="M 2 -34 C 18 -36 26 -22 26 0 C 26 22 18 36 2 34 Z" c={P.copper} sx={-6} sy={-6} sw={5} />
  </g>
);

const Phones: FC<{view: View}> = ({view}) => {
  if (view === 'front')
    return (
      <g>
        <Shape d="M -140 -112 C -146 -206 -88 -260 0 -260 C 88 -260 146 -206 140 -112 L 122 -112 C 126 -194 78 -238 0 -238 C -78 -238 -126 -194 -122 -112 Z" c={P.copper} sx={-3} sy={-6} sw={5} />
        <CupPhone x={-124} y={-90} m={-1} />
        <CupPhone x={124} y={-90} m={1} />
      </g>
    );
  const cx = view === 'side' ? -34 : -82;
  return (
    <g>
      <Shape
        d={
          view === 'side'
            ? 'M -50 -92 C -56 -160 -50 -226 -36 -254 C -30 -263 -8 -263 0 -254 C 2 -250 2 -244 0 -240 C -14 -216 -20 -160 -18 -92 Z'
            : 'M -98 -92 C -110 -186 -60 -254 22 -260 C 86 -258 126 -210 130 -122 L 114 -122 C 108 -196 72 -236 20 -238 C -48 -232 -84 -174 -72 -92 Z'
        }
        c={P.copper}
        sx={-3}
        sy={-6}
        sw={5}
      />
      <g transform={`translate(${cx} -90) scale(${view === 'side' ? 1 : 0.84} 1)`}>
        <circle r={42} cx={3} cy={2} fill={P.cushion.base} stroke={P.cushion.line} strokeWidth={5} />
        <Shape d="M -32 0 A 32 32 0 0 1 32 0 A 32 32 0 0 1 -32 0 Z" c={P.copper} sx={-6} sy={-6} sw={5} />
        <circle r={12} fill={P.copper.shade} stroke={P.copper.line} strokeWidth={4} />
      </g>
    </g>
  );
};

const Head: FC<{view: View} & PuppetProps> = ({view, ...p}) => {
  const sk = P.skin.line;
  return (
    <g>
      {view === 'three_quarter' ? <Shape d="M 100 -128 C 118 -132 128 -118 128 -92 C 128 -66 118 -52 100 -56 Z" c={P.cushion} sw={5} sx={-4} sy={-3} /> : null}
      <Shape d={WRAP[view]} c={P.hijab} sx={-10} sy={-8}>
        <Line
          d={view === 'front' ? 'M 100 -160 C 112 -110 110 -40 78 10' : view === 'three_quarter' ? 'M -96 -40 C -80 0 -40 30 10 36' : 'M -100 -60 C -84 -14 -40 26 20 32'}
          stroke={P.hijab.line}
          w={4.5}
        />
        {view === 'front' ? <Line d="M -96 -30 C -80 10 -30 34 40 30" stroke={P.hijab.line} w={4.5} /> : null}
        <Line d={TRIM[view]} stroke={P.hijab.shade} w={34} />
        <path d={TRIM[view]} fill="none" stroke={P.hijabTrim} strokeWidth={24} strokeDasharray="9 10" />
        <Line d={TRIM[view]} stroke={P.hijab.shade} w={9} />
      </Shape>
      <Shape d={FACE_SHAPE[view]} c={P.skin} sx={-8} sy={-8} />
      {view === 'front' ? (
        <>
          <ellipse cx={-58} cy={-56} rx={21} ry={15} fill={P.blush} opacity={0.6} />
          <ellipse cx={58} cy={-56} rx={21} ry={15} fill={P.blush} opacity={0.6} />
          <Line d="M -44 -50 C -50 -44 -52 -38 -50 -31" stroke={sk} w={3.5} o={0.7} />
          <Line d="M 44 -50 C 50 -44 52 -38 50 -31" stroke={sk} w={3.5} o={0.7} />
          <Line d="M -66 -92 L -76 -88 M -64 -84 L -72 -77" stroke={sk} w={3.2} o={0.7} />
          <Line d="M 66 -92 L 76 -88 M 64 -84 L 72 -77" stroke={sk} w={3.2} o={0.7} />
          <Line d="M -11 -68 C -12 -58 -4 -56 0 -56 C 4 -56 12 -58 11 -68" stroke={sk} w={4.5} />
        </>
      ) : view === 'three_quarter' ? (
        <>
          <ellipse cx={-14} cy={-56} rx={21} ry={15} fill={P.blush} opacity={0.6} />
          <ellipse cx={83} cy={-58} rx={9} ry={13} fill={P.blush} opacity={0.6} />
          <Line d="M 2 -50 C -5 -44 -7 -38 -5 -31" stroke={sk} w={3.5} o={0.7} />
          <Line d="M -18 -92 L -28 -88 M -16 -84 L -24 -77" stroke={sk} w={3.2} o={0.7} />
          <Line d="M 48 -88 C 58 -80 66 -68 56 -60 C 50 -57 44 -58 40 -61" stroke={sk} w={4.5} />
        </>
      ) : (
        <>
          <ellipse cx={34} cy={-56} rx={19} ry={15} fill={P.blush} opacity={0.6} />
          <Line d="M 52 -48 C 45 -42 44 -36 46 -28" stroke={sk} w={3.5} o={0.7} />
          <Line d="M 32 -92 L 22 -88 M 33 -84 L 25 -77" stroke={sk} w={3.2} o={0.7} />
        </>
      )}
      <Face
        layout={FACE[view]}
        c={{skin: P.skin, brow: P.brow, lip: P.lip, lash: palette.common.pupil}}
        flick
        sweatAt={view === 'side' ? [22, -148] : view === 'front' ? [80, -156] : [-46, -150]}
        {...p}
      />
      <Phones view={view} />
    </g>
  );
};

export const Salwan: FC<PuppetProps> = (props) => {
  const {view = 'front', pose = {}, flip, prop = true} = props;
  const pv = PIVOTS[view];
  const rest = REST[view];
  const torso = rest.torso + ang(pose, 'torso');
  const head = rest.head + ang(pose, 'head');
  const len = [bones.upperArm, bones.lowerArm] as const;
  // الذراع تحت الحجاب دائماً، ويُعاد رسم جزئها البعيد عن الكتف فوقه حين ترتفع اليد إلى مستواه.
  const high = (s: 'L' | 'R'): boolean => {
    const r = s === 'L' ? rest.armL : rest.armR;
    const at = s === 'L' ? pv.shoulderL : pv.shoulderR;
    return reach(at, len, r[0] + ang(pose, `upperArm${s}`), r[1] + ang(pose, `lowerArm${s}`))[1] < -700;
  };
  const up = (s: 'L' | 'R'): boolean =>
    view !== 'side' && isRaised((s === 'L' ? rest.armL : rest.armR)[0] + ang(pose, `upperArm${s}`), s === 'L' ? 1 : -1);
  const arm = (s: 'L' | 'R', skipTop = 0) => (
    <Arm side={s} view={view} pose={pose} torso={torso} cup={s === 'R' && prop} full={up(s) || high(s)} skipTop={skipTop} />
  );
  const near = (s: 'L' | 'R') => arm(s, up(s) ? 72 : 0);
  const front = view === 'front';
  return (
    <Root pose={pose} flip={flip}>
      <Leg side="L" view={view} pose={pose} />
      <Leg side="R" view={view} pose={pose} />
      <Turn at={pv.hips} a={torso}>
        {!front || up('L') ? arm('L') : null}
        {up('R') ? arm('R') : null}
      </Turn>
      <Turn at={pv.hips} a={torso}>
        <Abaya view={view} pose={pose} />
        {up('L') ? <ShoulderPatch at={pv.shoulderL} r={46} c={P.abaya} /> : null}
        {up('R') ? <ShoulderPatch at={pv.shoulderR} r={46} c={P.abaya} /> : null}
        {front ? near('L') : null}
        {near('R')}
        <Drape view={view} sway={ang(pose, 'secondary')} />
        <Joint x={pv.neck[0]} y={pv.neck[1]} a={head}>
          <Head {...props} view={view} />
        </Joint>
        {front && high('L') ? arm('L', 72) : null}
        {high('R') ? arm('R', 72) : null}
      </Turn>
    </Root>
  );
};

export const salwan: CharacterDef = {
  id: 'salwan',
  nameAr: 'العمّة سَلْوان',
  heads: 4.4,
  height: 1100,
  worldScale: 1,
  viewBox: '-360 -1140 720 1180',
  headFrame: {x: 0, y: -930, r: 180},
  mouthFrame: {x: 0, y: -892, r: 96},
  pivots: PIVOTS,
  Component: Salwan,
};
