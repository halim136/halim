/**
 * مكتبة الحركات: دوال نقية (frame, fps, seed, params) → Pose.
 * SPECS تعطي الوصف قبل الحل، ويستعملها المحرّك للمزج بين الحركات والقدمان على الأرض.
 */
import {CHIN as BAQBAQ_CHIN, TOE as BAQBAQ_TOE} from '../characters/baqbaq';
import {CHIN as HADDAR_CHIN, TOE as HADDAR_TOE} from '../characters/haddar';
import {CHIN as SUNBULA_CHIN, TOE as SUNBULA_TOE} from '../characters/sunbula';
import {isWahmoush} from '../characters/types';
import {random} from 'remotion';
import type {CharacterId, HandShape, Pose, View} from '../characters';
import {arm, armTo, clamp, dropFor, kf, lerp, mixArm, overshoot, rigOf, smooth, solve, toTorso, zero} from './core';
import type {ArmO, Foot, Pair, Rig, Side, Spec} from './core';
import type {MotionName, MotionParams} from './names';

export * from './names';
export {blendWeights, clamp, cupAngle, LIMITS, lerp, mixSpec, rigOf, smooth, solve} from './core';
export type {Rig, Spec} from './core';

export type MotionInput = MotionParams & {
  character: CharacterId;
  view?: View;
  /** المسافة المقطوعة بوحدات رسم الشخصية (walk, run). إن غابت مشت في مكانها. */
  distance?: number;
  /** طول الخطوتين بعد ضبطه على المسافة. */
  stride?: number;
  /** الفنجان في يد سلوان. الافتراضي true. */
  cup?: boolean;
};

/** طبع كل شخصية: سعة، وإيقاع، وطول دورة المشي والجري (وحدات رسم)، وإطاراتهما. */
export const PROFILE: Record<CharacterId, {amp: number; tempo: number; bounce: number; walk: Pair; run: Pair; lift: number; jump: number}> = {
  tala: {amp: 1.1, tempo: 1.1, bounce: 1, walk: [390, 24], run: [640, 16], lift: 44, jump: 0.2},
  nuwayr: {amp: 0.8, tempo: 0.95, bounce: 0.7, walk: [420, 28], run: [680, 18], lift: 34, jump: 0.15},
  salwan: {amp: 0.6, tempo: 0.8, bounce: 0.4, walk: [250, 30], run: [330, 22], lift: 16, jump: 0.04},
  futat: {amp: 1.15, tempo: 1.2, bounce: 1.2, walk: [104, 12], run: [190, 10], lift: 13, jump: 0.34},
  baqbaq: {amp: 0.75, tempo: 0.65, bounce: 0.8, walk: [104, 22], run: [190, 16], lift: 11, jump: 0.12},
  haddar: {amp: 1, tempo: 0.9, bounce: 0.8, walk: [400, 28], run: [640, 18], lift: 34, jump: 0.12},
  sunbula: {amp: 1.15, tempo: 1.1, bounce: 1, walk: [330, 24], run: [520, 17], lift: 26, jump: 0.12},
};

type Ctx = {rig: Rig; id: CharacterId; t: number; seed: string; p: MotionInput; amp: number; tempo: number; cup: boolean};
type Fn = (c: Ctx) => Spec;

const TAU = Math.PI * 2;
const sin = (x: number): number => Math.sin(x);
const frac = (x: number): number => x - Math.floor(x);
const other = (s: Side): Side => (s === 'R' ? 'L' : 'R');
/** سلوان تمسك الفنجان باليمنى، فاليسرى هي الفاعلة. */
const active = (c: Ctx): Side => (c.cup ? 'L' : c.p.hand ?? 'R');
const setArm = (s: Spec, side: Side, a: ArmO, shape?: HandShape): void => {
  if (side === 'R') {s.armR = a; s.shapeR = shape;} else {s.armL = a; s.shapeL = shape;}
};
const setBoth = (c: Ctx, s: Spec, front: ArmO, turned: ArmO, shape?: HandShape, k = 1): void => {
  for (const side of ['L', 'R'] as const) {
    if (side === 'R' && c.cup) continue;
    const a = arm(c.rig, side, front, turned);
    setArm(s, side, [a[0] * k, a[1] * k, a[2] * k], k > 0.4 ? shape : undefined);
  }
};
const REST0: ArmO = [0, 0, 0];

/** أوضاع ذراع مشتركة [الأمامي للذراع R، الزاويتان الأخريان]. */
const POSES = {
  palmLow: [[30, 42, 8], [-14, -58, -8]],
  palmMid: [[40, 82, 10], [-34, -74, -14]],
  chest: [[24, -112, 0], [6, -104, 0]],
  grand: [[108, 44, 6], [-92, -34, -6]],
  hip: [[50, -104, 30], [38, -92, 20]],
  up: [[84, 92, 0], [-62, -112, 0]],
  point: [[90, 2, 0], [-88, -4, 0]],
  front: [[12, -96, 0], [-10, -88, 0]],
} as const satisfies Record<string, readonly [ArmO, ArmO]>;
/** كتف فتات القريبة وراء وجهه في الزاوية، فتُفتح ذراعه إلى الخارج كي لا تغطيه. */
const OUTWARD: readonly string[] = ['palmLow', 'palmMid', 'grand', 'up', 'point'];
const P = (c: Ctx, side: Side, k: keyof typeof POSES): ArmO =>
  arm(c.rig, side, [...POSES[k][0]], [...POSES[k][isWahmoush(c.id) && side === 'R' && OUTWARD.includes(k) ? 0 : 1]]);
/** الذراع البعيدة (L) لا تمر أمام الوجه في الزاوية، فهي الأوضح للتلويح. */
const clear = (c: Ctx): Side => (c.cup || (!c.rig.front && c.p.hand === undefined) ? 'L' : c.p.hand ?? 'R');
/** الأمامي لا يحتمل ثنياً عميقاً للركبتين: تنفتحان كالمعيّن. */
const knees = (c: Ctx, front: number): number => (c.rig.front && !isWahmoush(c.id) ? front : 1);

/** تنفس وتحويل وزن خفيف، يُضاف إلى الحركات الواقفة. */
const breathe = (c: Ctx, s: Spec, k = 1): Spec => {
  const b = sin((c.t / 62) * TAU * c.tempo + random(`${c.seed}/b`) * 6);
  const w = sin((c.t / 173) * TAU + random(`${c.seed}/w`) * 6);
  s.squash += 0.005 * b * k;
  s.torso += 0.5 * w * k;
  s.head += (-0.7 * w + 0.5 * sin((c.t / 97) * TAU)) * k;
  const out = c.rig.front ? 1 : -0.6;
  s.armR = [s.armR[0] + out * b * k, s.armR[1] + b * 0.8 * k, s.armR[2]];
  s.armL = [s.armL[0] - (c.rig.front ? 1 : 0.6) * b * k, s.armL[1] - b * 0.8 * k, s.armL[2]];
  return s;
};

const idle: Fn = (c) => breathe(c, zero(), 1.1);

/* ---------- الانتقال ---------- */

/** بعد مقدمة الحذاء عن الكاحل، وهي محور رفع الكعب. */
const TOE: Record<CharacterId, number> = {tala: 58, nuwayr: 66, salwan: 54, futat: 40, baqbaq: BAQBAQ_TOE, haddar: HADDAR_TOE, sunbula: SUNBULA_TOE};
/** كاحل القدم المرتكزة مع دوران الحذاء حول كعبه (r سالب) أو مشطه (r موجب). */
const pivotFoot = (rig: Rig, x: number, r: number): Foot => {
  const h = -rig.ankle.R[1];
  const px = r > 0 ? TOE[rig.id] : isWahmoush(rig.id) ? -14 : -26;
  const q = (r * Math.PI) / 180;
  return {x: x + px - px * Math.cos(q) + h * Math.sin(q), y: h - px * Math.sin(q) - h * Math.cos(q), r};
};
type Gait = {duty: number; lift: number; toe: number; heel: number};
/** مسار القدم في دورة واحدة: ارتكاز يتراجع بسرعة الجسم نفسها، ثم أرجحة. */
const gaitFoot = (rig: Rig, ph: number, stride: number, g: Gait): Foot => {
  const S = stride * g.duty;
  const p = frac(ph);
  const stance = (u: number): Foot => pivotFoot(rig, S / 2 - S * u, u < 0.18 ? -g.toe * (1 - u / 0.18) : u > 0.6 ? g.heel * smooth((u - 0.6) / 0.4) : 0);
  if (p < g.duty) return stance(p / g.duty);
  const u = (p - g.duty) / (1 - g.duty);
  const a = stance(1);
  const b = stance(0);
  return {
    x: lerp(a.x, b.x, smooth(u)),
    y: lerp(a.y, b.y, smooth(u)) - g.lift * Math.sin(Math.PI * Math.pow(u, 0.85)),
    r: kf(u, [[0, a.r], [0.25, a.r * 1.25], [0.75, b.r * 0.6], [1, b.r]]),
  };
};

/** تبدأ الخطوة والقدم R في منتصف ارتكازها، أي أقرب ما تكون إلى وضع الوقوف. */
const phaseOf = (c: Ctx, kind: 'walk' | 'run', duty: number): {ph: number; stride: number} => {
  const [len, frames] = PROFILE[c.id][kind];
  const stride = c.p.stride ?? len;
  const n = c.p.distance === undefined ? (c.t / frames) * (c.p.tempo ?? 1) : c.p.distance / stride;
  return {ph: n + duty / 2, stride};
};

const walk: Fn = (c) => {
  const s = zero();
  const pr = PROFILE[c.id];
  const small = isWahmoush(c.id);
  const g: Gait = {duty: 0.58, lift: pr.lift, toe: small ? 8 : 14, heel: small ? 10 : c.id === 'salwan' ? 16 : 28};
  const {ph, stride} = phaseOf(c, 'walk', g.duty);
  const cy = Math.cos(TAU * ph);
  const lag = Math.cos(TAU * (ph - 0.07));
  if (c.rig.front) {
    // مشي في مكانه نحو الكاميرا: قدم ترتفع ثم الأخرى.
    const up = (x: number): number => -pr.lift * Math.max(0, sin(TAU * x));
    s.footR = {x: 0, y: up(ph), r: 0};
    s.footL = {x: 0, y: up(ph + 0.5), r: 0};
    s.rootX = cy * -pr.lift * 0.14;
    s.torso = cy * (small ? 5 : 1.6);
  } else {
    s.footR = gaitFoot(c.rig, ph, stride, g);
    s.footL = gaitFoot(c.rig, ph + 0.5, stride, g);
    s.torso = (small ? 0 : 2.4) + cy * (small ? 4 : 0.8);
  }
  const drop = Math.max(0, dropFor(c.rig, 'R', s.footR), dropFor(c.rig, 'L', s.footL));
  s.rootY = drop - (small ? 7 * Math.abs(sin(TAU * ph)) : 0);
  s.head = -s.torso * 0.5 + 1.4 * Math.cos(2 * TAU * (ph - 0.1));
  const A = (small ? 20 : 24) * Math.min(1.1, c.amp + 0.15);
  const k = c.rig.front ? 0.3 : 1;
  s.armR = [A * k * cy, -9 - 9 * (1 - lag) * 0.5, 5 * lag];
  s.armL = [-A * k * cy, -9 - 9 * (1 + lag) * 0.5, -5 * lag];
  if (c.rig.front) s.armL = [s.armL[0], -s.armL[1], s.armL[2]];
  if (c.cup) s.armR = [2 * cy, -2 * lag, 0];
  s.secondary = 3 * Math.cos(2 * TAU * (ph - 0.18));
  return s;
};

const run: Fn = (c) => {
  if (c.rig.front || c.id === 'salwan') {
    // سلوان لا تركض: مشي سريع بخطوة أطول. والأمامي مشي في مكانه بإيقاع أسرع.
    const {stride} = phaseOf(c, 'run', 0.58);
    return walk({...c, p: {...c.p, stride, tempo: (c.p.tempo ?? 1) * (isWahmoush(c.id) ? 1 : 1.5)}});
  }
  const s = zero();
  const pr = PROFILE[c.id];
  const small = isWahmoush(c.id);
  const g: Gait = {duty: 0.34, lift: small ? 15 : 96, toe: 6, heel: small ? 18 : 40};
  const {ph, stride} = phaseOf(c, 'run', g.duty);
  s.footR = gaitFoot(c.rig, ph, stride, g);
  s.footL = gaitFoot(c.rig, ph + 0.5, stride, g);
  const cy = Math.cos(TAU * (ph - 0.04));
  const lag = Math.cos(TAU * (ph - 0.11));
  const bob = Math.cos(2 * TAU * (ph - g.duty / 2));
  const S = stride * g.duty * 0.5;
  const leg = c.rig.piv.bones.upperLeg + c.rig.piv.bones.lowerLeg;
  const base = leg - Math.sqrt(Math.max(0, leg * leg - S * S)) + leg * 0.05;
  s.rootY = base + (small ? 14 : 20) * bob;
  s.squash = 1 - 0.022 * bob * pr.bounce;
  s.torso = small ? 7 : 9;
  s.head = -s.torso * 0.7 + 1.6 * bob;
  s.armR = [42 * cy, -72 - 16 * lag, 0];
  s.armL = [-42 * cy, -72 + 16 * lag, 0];
  s.shapeR = 'fist';
  s.shapeL = 'fist';
  s.secondary = 7 * Math.cos(2 * TAU * (ph - 0.32));
  return s;
};

const jump: Fn = (c) => {
  const s = zero();
  const pr = PROFILE[c.id];
  const n = c.p.count ?? 1;
  const every = c.p.every ?? 34;
  const k = Math.min(n - 1, Math.floor(c.t / every));
  const t = c.t - Math.max(0, k) * every;
  const H = (c.p.height ?? pr.jump) * c.rig.height * (0.6 + 0.4 * (c.p.intensity ?? 1));
  const air0 = 9;
  const air1 = 21;
  const u = clamp((t - air0) / (air1 - air0), 0, 1);
  const air = 4 * H * u * (1 - u);
  const deep = isWahmoush(c.id) ? 14 : c.id === 'salwan' ? 12 : 62 * knees(c, 0.5);
  const crouch = kf(t, [[0, 0], [6, deep, 'out'], [9, 0, 'in'], [21, 0], [23.5, deep * 1.1, 'out'], [30, -0, 'io']]);
  s.rootY = crouch - air;
  const tuck = u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
  const small = isWahmoush(c.id);
  s.footR = {x: -10 * tuck, y: -air - tuck * (small ? 4 : 22), r: kf(t, [[7, 0], [10, 26, 'out'], [16, 12], [21, 0]])};
  s.footL = {x: (c.rig.front ? 10 : 22) * tuck, y: -air - tuck * (small ? 8 : 46), r: kf(t, [[7, 0], [10, 26, 'out'], [16, 6], [21, 0]])};
  s.squash = kf(t, [[0, 1], [6, 0.94, 'out'], [10, 1.07, 'out'], [16, 1.01], [20, 1.04], [23, 0.88, 'out'], [28, 1.03], [32, 1]]);
  s.torso = kf(t, [[0, 0], [6, c.rig.front ? 0 : 8], [11, -3], [21, 1], [24, c.rig.front ? 0 : 8], [32, 0, 'over']]);
  s.head = kf(t, [[0, 0], [7, 4], [12, -5], [21, -2], [25, 5], [33, 0]]);
  // الذراعان: خلف، ثم إلى أعلى، ثم تتأخران في الهبوط.
  const v = kf(t, [[0, 0], [6, -0.4, 'out'], [12, 1, 'out'], [20, 0.9], [26, -0.12], [33, 0]]);
  const up: [ArmO, ArmO] = [[104, 30, 0], [-104, -26, 0]];
  for (const side of ['L', 'R'] as const) {
    if (side === 'R' && c.cup) continue;
    const a = arm(c.rig, side, up[0], up[small && side === 'R' ? 0 : 1]);
    const m = Math.min(1, c.amp);
    const back = c.rig.front ? (side === 'R' ? 34 : -34) : 70;
    setArm(s, side, v >= 0 ? [a[0] * v * m, a[1] * v * m, 0] : [back * -v, 0, 0], v > 0.4 ? 'open' : undefined);
  }
  s.secondary = kf(t, [[0, 0], [6, 4], [12, -9], [18, 2], [23, 9], [28, -5], [34, 0]]);
  return s;
};

/* ---------- أفعال ---------- */

const wave: Fn = (c) => {
  const s = zero();
  const side = clear(c);
  const on = overshoot(c.t / 9, 1.2);
  const osc = sin((c.t / 11) * TAU * c.tempo) * smooth((c.t - 6) / 6);
  const up = arm(c.rig, side, [96, 74 + 16 * osc, 8 * sin((c.t / 11) * TAU * c.tempo - 0.9)], [-70, -100 - 16 * osc, -8 * osc]);
  setArm(s, side, mixArm(REST0, up, on), c.t > 3 ? 'open' : undefined);
  const lean = (side === 'R' ? 1 : -1) * (c.rig.front ? 1 : 0.4);
  s.torso = 2.4 * lean * on * c.amp;
  s.head = -4 * lean * on + 1.6 * osc;
  s.rootY = 0;
  s.secondary = 3 * osc;
  return breathe(c, s, 0.6);
};

/** ذقن الشخصية بإحداثيات الجذع. */
const CHIN: Record<CharacterId, Record<View, Pair>> = {
  tala: {front: [0, -650], three_quarter: [26, -650], side: [52, -652]},
  nuwayr: {front: [0, -668], three_quarter: [26, -668], side: [48, -668]},
  salwan: {front: [0, -852], three_quarter: [26, -852], side: [50, -852]},
  futat: {front: [0, -190], three_quarter: [60, -190], side: [150, -190]},
  baqbaq: BAQBAQ_CHIN,
  haddar: HADDAR_CHIN,
  sunbula: SUNBULA_CHIN,
};

const think: Fn = (c) => {
  const s = zero();
  const side = active(c);
  const on = overshoot((c.t - 1) / 10, 1);
  const tap = Math.max(0, sin((c.t / 14) * TAU * c.tempo)) * smooth((c.t - 12) / 6);
  if (isWahmoush(c.id)) {
    setArm(s, side, mixArm(REST0, arm(c.rig, side, [30, -140, 0], [-46, -88, 0]), on), 'fist');
  } else if (c.cup && !c.rig.front) {
    // اليسرى خلف العباءة في هذه الزاوية: كف مفتوحة متسائلة بدل يد على الذقن.
    setArm(s, 'L', mixArm(REST0, arm(c.rig, 'L', [0, 0, 0], [-34, -58 - 6 * tap, -8]), on), c.t > 4 ? 'open' : undefined);
  } else {
    const chin = CHIN[c.id][c.rig.view];
    const m = side === 'R' ? -1 : 1;
    // الرسغ تحت الذقن بطول الكف، فتلامسه الأصابع.
    const to: Pair = c.rig.front ? [chin[0] + m * 26, chin[1] + 76 + tap * 5] : [chin[0] + 6, chin[1] + 80 + tap * 5];
    setArm(s, side, mixArm(REST0, armTo(c.rig, side, to, c.rig.front ? (side === 'R' ? 1 : -1) : 1, c.rig.front ? m * -4 : 0), on), c.t > 4 ? 'point' : undefined);
    if (!c.cup) {
      const o = other(side);
      setArm(s, o, mixArm(REST0, arm(c.rig, o, [16, -84, 0], [16, -58, 0]), smooth((c.t - 3) / 10)), 'fist');
    }
  }
  const slow = sin((c.t / 74) * TAU);
  s.head = (-5 + 1.6 * slow) * on * (c.rig.front ? (side === 'R' ? -1 : 1) : 1);
  s.torso = (c.rig.front ? 1 : -1.5) * on;
  return breathe(c, s, 0.7);
};

const laugh: Fn = (c) => {
  const s = zero();
  const on = smooth(c.t / 7);
  const k = c.amp * on;
  // نوبات: اهتزاز سريع تعلو سعته ثم تهدأ.
  const wavey = 0.6 + 0.4 * sin((c.t / 44) * TAU - 0.6);
  const b = sin((c.t / 8) * TAU);
  s.squash = 1 + 0.014 * b * k * wavey - 0.008 * k;
  s.torso = (c.rig.front ? 1.4 * sin((c.t / 32) * TAU) : -5 + 2 * b * wavey) * k;
  s.head = (c.rig.front ? 5 * sin((c.t / 44) * TAU) : -6) * k + 1.8 * b * k * wavey;
  s.rootY = 5 * k * knees(c, 0.3);
  const side = active(c);
  const belly = arm(c.rig, side, [30, -100 + 4 * b, 0], [16, -86 + 5 * b, 0]);
  setArm(s, side, mixArm(REST0, belly, on), 'relaxed');
  if (!c.cup) {
    const o = other(side);
    setArm(s, o, mixArm(REST0, arm(c.rig, o, [24, -92 - 4 * b, 0], [8, -48 + 5 * b, 0]), smooth((c.t - 2) / 8)), 'relaxed');
  } else s.armR = [2 * b * k, 2 * b * k, 0];
  s.secondary = 5 * b * k;
  return s;
};

const scared: Fn = (c) => {
  const s = zero();
  const k = Math.min(1.1, c.amp + 0.2);
  const jolt = kf(c.t, [[0, 0], [3, 1, 'out'], [8, 0]]);
  const cower = smooth((c.t - 3) / 7);
  const shake = (random(`${c.seed}/sh${Math.floor(c.t / 2)}`) - 0.5) * 2 * cower;
  s.squash = 1 + 0.07 * jolt * k - (0.04 + (c.rig.front ? 0.02 : 0)) * cower * k;
  s.rootY = (isWahmoush(c.id) ? 5 : 26) * cower * k * knees(c, 0.3);
  s.torso = (c.rig.front ? 0 : -7) * cower * k + 0.7 * shake;
  s.head = (c.rig.front ? 2 : 6) * cower + 1.1 * shake;
  s.rootX = 1.6 * shake;
  const up = smooth((c.t - 0.5) / 5);
  for (const side of ['L', 'R'] as const) {
    if (side === 'R' && c.cup) continue;
    const a = isWahmoush(c.id)
      ? arm(c.rig, side, [92, 62, 0], [-64, -92, 0])
      : arm(c.rig, side, c.cup ? [36, 88, 0] : [26, -146, 0], side === 'R' ? [10, -140, 0] : [-22, -124, 0]);
    setArm(s, side, mixArm(REST0, [a[0], a[1] + 2 * shake, a[2]], up), 'open');
  }
  s.secondary = 5 * shake + 6 * jolt;
  return s;
};

const pick_up: Fn = (c) => {
  const s = zero();
  const side: Side = c.cup ? 'L' : c.p.hand ?? 'R';
  const o = other(side);
  const down = kf(c.t, [[0, 0], [4, -0.06], [14, 1], [20, 1], [31, -0.04], [36, 0]]);
  const small = isWahmoush(c.id);
  const sal = c.id === 'salwan';
  s.rootY = Math.max(0, down) * (small ? 14 : sal ? 12 : c.rig.front ? 64 : 130);
  s.torso = down * (c.rig.front ? (small ? 8 : 0) : small ? 26 : sal ? 22 : 46);
  s.head = -s.torso * 0.35 + (c.rig.front ? 6 * down : 0);
  s.rootX = c.rig.front ? 0 : -30 * Math.max(0, down) * (small || sal ? 0.4 : 1);
  s.squash = kf(c.t, [[0, 1], [4, 1.02], [14, c.rig.front ? 0.9 : 0.97], [22, c.rig.front ? 0.9 : 0.97], [29, 1.03], [36, 1]]);
  const near: Pair = c.rig.front ? [(side === 'R' ? -1 : 1) * (small ? 190 : 120), small ? -60 : -100] : [small ? 190 : 175, small ? -70 : -100];
  const ground = toTorso(c.rig, s.torso, s.rootX, s.rootY, near);
  const reach = armTo(c.rig, side, ground, c.rig.front ? (side === 'R' ? 1 : -1) : 1);
  const carry = P(c, side, 'front');
  const r = kf(c.t, [[2, 0], [13, 1], [20, 1], [30, 0]]);
  const h = smooth((c.t - 19) / 11);
  setArm(s, side, mixArm(mixArm(REST0, reach, r), carry, h), c.t > 16 ? 'fist' : c.t > 8 ? 'open' : undefined);
  if (o !== 'R' || !c.cup) setArm(s, o, arm(c.rig, o, [30, -20, 0], [26, -20, 0]).map((x) => x * Math.max(0, down)) as ArmO);
  return breathe(c, s, h * 0.7);
};

const sit: Fn = (c) => {
  const s = zero();
  const on = kf(c.t, [[0, 0], [4, -0.05], [14, 1.05, 'io'], [19, 0.97], [24, 1]]);
  const pos = Math.max(0, on);
  const small = isWahmoush(c.id);
  if (c.id === 'salwan') {
    // العباءة ثابتة على الأرض: الجلوس انضغاط خفيف، ويُستعمل خلف طاولة.
    s.squash = 1 - 0.14 * pos;
    s.rootY = 8 * pos;
    s.torso = c.rig.front ? 0 : 3 * pos;
    return breathe(c, s, 0.7);
  }
  const hip = -c.rig.piv.hipR[1];
  const seat = (c.p.seat ?? (small ? 0.02 : 0.24)) * c.rig.height;
  const thigh = small ? 40 : 52;
  s.rootY = Math.max(0, hip - seat - thigh) * on;
  const L = c.rig.piv.bones;
  // القدمان على الأرض أمام المقعد، والساقان ممدودتان إن كان منخفضاً.
  const low = 1 - clamp(seat / (0.2 * c.rig.height), 0, 1);
  const fwd = c.rig.front ? lerp(26, 90, low) : lerp(L.upperLeg * 0.86, (L.upperLeg + L.lowerLeg) * 0.93, low);
  s.footR = {x: (c.rig.front ? -fwd : fwd) * pos, y: 0, r: -18 * low * pos};
  s.footL = {x: (c.rig.front ? fwd : fwd * 1.06) * pos, y: 0, r: (c.rig.front ? 18 : -22) * low * pos};
  s.torso = kf(c.t, [[0, 0], [8, c.rig.front ? 0 : 12], [15, -5], [24, c.rig.front ? 0 : -2]]);
  s.head = -s.torso * 0.6;
  s.squash = kf(c.t, [[0, 1], [12, 1.02], [16, 0.95, 'out'], [22, 1.01], [26, 1]]);
  setBoth(c, s, [26, -46, 0], [-6, -40, 0], undefined, smooth((c.t - 6) / 10));
  return breathe(c, s, 0.7);
};

const look_around: Fn = (c) => {
  const s = zero();
  const g = gazeAt('look_around', c.t);
  const d = gazeAt('look_around', c.t - 3);
  s.head = g.x * 5;
  s.torso = d.x * (c.rig.front ? 1.6 : 3.2);
  s.rootX = d.x * (isWahmoush(c.id) ? 5 : 7);
  s.squash = 1 + 0.02 * Math.max(0, -g.y);
  s.secondary = (g.x - d.x) * -8;
  return breathe(c, s, 0.7);
};

const fall: Fn = (c) => {
  const s = zero();
  const small = isWahmoush(c.id);
  const wob = kf(c.t, [[0, 0], [3, 1, 'out'], [7, -0.8], [10, 0.2]]);
  const flail = sin((c.t / 5) * TAU) * kf(c.t, [[0, 0], [3, 1], [12, 1], [18, 0]]);
  if (c.id === 'salwan') {
    // تتعثر ثم تستعيد توازنها. لا تسقط أرضاً.
    s.torso = kf(c.t, [[0, 0], [5, 8, 'out'], [11, -6], [18, 2], [24, 0]]) * (c.rig.front ? 0.6 : 1);
    s.head = -s.torso * 0.8;
    s.rootX = kf(c.t, [[0, 0], [5, 20], [12, -8], [22, 0]]);
    s.footR = {x: kf(c.t, [[0, 0], [5, 34], [22, 34], [30, 0]]) * (c.rig.front ? -0.6 : 1), y: -18 * Math.sin(Math.PI * clamp(c.t / 5, 0, 1)), r: 0};
    setArm(s, 'L', mixArm(REST0, arm(c.rig, 'L', [72, 20, 0], [-60, -20, 0]), kf(c.t, [[0, 0], [5, 1, 'out'], [14, 0.7], [26, 0]])), c.t < 20 ? 'open' : undefined);
    s.secondary = -s.torso;
    return s;
  }
  const hip = -c.rig.piv.hipR[1];
  const drop = kf(c.t, [[8, 0], [16, 1, 'in'], [19, 0.93, 'out'], [22, 1, 'in']]);
  const pad = small ? 60 : c.id === 'tala' ? 86 : 64;
  s.rootY = (hip - pad) * drop - 14 * Math.abs(wob) * (small ? 0.4 : 1) * (1 - drop);
  s.rootX = c.rig.front ? 10 * wob : -30 * drop + 12 * wob;
  const legs = c.rig.piv.bones.upperLeg + c.rig.piv.bones.lowerLeg;
  const reach = legs * (small ? 0.7 : c.rig.front ? 0.42 : 0.86);
  const kick = -(small ? 14 : 80) * Math.sin(Math.PI * clamp((c.t - 7) / 10, 0, 1));
  const foot = kf(c.t, [[6, 0], [16, 1]]);
  s.footR = {x: (c.rig.front ? -reach : reach) * foot, y: kick, r: (c.rig.front ? 0 : -52) * foot};
  s.footL = {x: (c.rig.front ? reach : reach * 0.93) * foot, y: kick * 0.7, r: (c.rig.front ? 0 : -60) * foot};
  s.torso = wob * 7 + (c.rig.front ? 0 : kf(c.t, [[9, 0], [16, -16], [20, -5], [28, -9]]));
  s.head = kf(c.t, [[0, 0], [5, -8], [14, -10], [18, 12, 'out'], [25, -3], [31, 2]]) + 3 * sin((c.t / 26) * TAU) * smooth((c.t - 26) / 8);
  s.squash = kf(c.t, [[0, 1], [12, 1.05], [16, 1.02], [18, 0.86, 'out'], [23, 1.04], [28, 1]]);
  const a = kf(c.t, [[1, 0], [5, 1, 'out'], [15, 1], [24, 0]]);
  for (const side of ['L', 'R'] as const) {
    const m = side === 'R' ? 1 : -1;
    const air = arm(c.rig, side, [96 + 24 * flail * m, 30, 0], [-86 + 34 * flail * m, -30, 0]);
    const gnd = arm(c.rig, side, [52, -14, 0], [58, 4, -40]);
    setArm(s, side, mixArm(mixArm(REST0, air, a), gnd, smooth((c.t - 15) / 7)), c.t < 22 ? 'open' : undefined);
  }
  s.secondary = kf(c.t, [[0, 0], [5, 7], [14, -9], [19, 9], [25, -4], [32, 0]]);
  return s;
};

/* ---------- حوار ---------- */

/** فترات كلام بأطوال متفاوتة محسوبة من البذرة. */
const beatAt = (t: number, len: number, seed: string): {k: number; u: number} => {
  const start = (k: number): number => (k <= 0 ? 0 : k * len + (random(`${seed}/bt${k}`) - 0.5) * len * 0.5);
  let k = Math.max(0, Math.floor(t / len));
  if (t < start(k)) k--;
  else if (t >= start(k + 1)) k++;
  k = Math.max(0, k);
  return {k, u: t - start(k)};
};
const nod = (u: number): number => kf(u, [[0, 0], [2, -0.5], [6, 1, 'out'], [13, 0]]);

type Gesture = {R: keyof typeof POSES | null; L: keyof typeof POSES | null; tilt: number; shape: HandShape};
const TALK: Gesture[] = [
  {R: 'palmLow', L: null, tilt: 2, shape: 'open'},
  {R: 'palmMid', L: null, tilt: -2, shape: 'open'},
  {R: null, L: 'palmMid', tilt: 2.5, shape: 'open'},
  {R: 'palmLow', L: 'palmLow', tilt: 0, shape: 'open'},
  {R: 'chest', L: null, tilt: -1.5, shape: 'relaxed'},
  {R: null, L: null, tilt: 1, shape: 'relaxed'},
];
const EXPLAIN: Gesture[] = [
  {R: 'palmMid', L: 'palmLow', tilt: 2, shape: 'open'},
  {R: 'palmLow', L: 'palmMid', tilt: -2, shape: 'open'},
  {R: 'front', L: 'front', tilt: 0, shape: 'open'},
  {R: 'palmMid', L: 'palmMid', tilt: 1, shape: 'open'},
];
const PROUD: Gesture[] = [
  {R: 'grand', L: 'hip', tilt: -2, shape: 'point'},
  {R: 'chest', L: 'hip', tilt: -4, shape: 'fist'},
  {R: 'grand', L: 'grand', tilt: 1, shape: 'open'},
  {R: 'hip', L: 'grand', tilt: 2, shape: 'point'},
];

const gestures = (c: Ctx, set: Gesture[], len: number, k0: number): Spec => {
  const s = zero();
  const {k, u} = beatAt(c.t, len / c.tempo, c.seed);
  const pick = (i: number): Gesture | null => {
    if (i < 0) return null;
    // يتقدم من 1 إلى n-1 كل مرة، فلا تتكرر الإيماءة نفسها مرتين متتاليتين.
    let n = Math.floor(random(`${c.seed}/g`) * set.length);
    for (let j = Math.max(1, i - 12); j <= i; j++) n = (n + 1 + Math.floor(random(`${c.seed}/g${j}`) * (set.length - 1))) % set.length;
    return set[n];
  };
  const a = pick(k - 1);
  const b = pick(k);
  const amp = clamp(c.amp * k0, 0.35, 1.05);
  for (const side of ['R', 'L'] as const) {
    if (side === 'R' && c.cup) continue;
    const get = (g: Gesture | null): ArmO => {
      let key = g?.[side] ?? null;
      if (c.cup && g && !key) key = g.R;
      if (!key) return REST0;
      const v = P(c, side, key);
      return [v[0] * amp, v[1] * amp, v[2]];
    };
    const moved = u > 4 ? b : a;
    const live = moved && (moved[side] ?? (c.cup ? moved.R : null));
    // اهتزاز خفيف للذراع المرفوعة مع النبر.
    const q = get(b);
    const p0 = get(a);
    // الانتقال الواسع يأخذ وقتاً أطول، واليسرى تتأخر قليلاً.
    const n9 = 10 + clamp((Math.max(Math.abs(q[0] - p0[0]), Math.abs(q[1] - p0[1])) - 60) / 11, 0, 9);
    const m = overshoot((side === 'R' ? u : u - 1.5) / n9, 1.1);
    const pulse = nod(u - 9) * 5 * amp * (live ? 1 : 0) * (side === 'R' || !c.rig.front ? -1 : 1);
    setArm(s, side, mixArm(p0, [q[0] + pulse, q[1], q[2]], m, overshoot((u - 3) / n9, 1.4)), live ? (moved?.shape ?? undefined) : undefined);
  }
  const tilt = lerp(a?.tilt ?? 0, b?.tilt ?? 0, smooth(u / 8));
  const n = nod(u);
  s.head = (tilt + 2.6 * n) * amp;
  s.torso = (tilt * 0.35 + (c.rig.front ? 0 : 1.4 * n)) * amp;
  s.squash = 1 - 0.008 * n * amp;
  if (c.cup) s.armR = [1.5 * n, 2 * n, 0];
  return breathe(c, s, 0.5);
};

const talk: Fn = (c) => gestures(c, TALK, 26, 0.85);
const explain: Fn = (c) => gestures(c, EXPLAIN, 24, 1);
const proud_speech: Fn = (c) => {
  const s = gestures(c, PROUD, 34, 1);
  const on = overshoot(c.t / 10, 1.6);
  // انتفاخ الصدر: شهيق قبل كل نفخة.
  s.squash += 0.035 * on * Math.min(1.1, c.amp);
  s.torso += (c.rig.front ? 0 : -4) * on;
  s.head += (c.rig.front ? 0 : -4) * on;
  return s;
};

const point: Fn = (c) => {
  const s = zero();
  const side = isWahmoush(c.id) ? clear(c) : active(c);
  const aim = c.p.aim ?? 6;
  const back = kf(c.t, [[0, 0], [4, 1, 'out'], [8, 0]]);
  const on = overshoot((c.t - 3) / 7, 1.8);
  const jab = kf((c.t - 14) % (c.p.every ?? 40), [[0, 0], [3, -5], [6, 3], [10, 0]]) * (c.t > 14 ? 1 : 0);
  const a = arm(c.rig, side, [90 + aim, -3 + jab, 0], [-90 - aim, 3 - jab, 0]);
  const wind = arm(c.rig, side, [10, -70, 0], [24, -80, 0]);
  const r = mixArm(REST0, a, on);
  setArm(s, side, [r[0] + (wind[0] - r[0]) * back * 0.6, r[1] + (wind[1] - r[1]) * back * 0.6, r[2]], c.t > 4 ? 'point' : undefined);
  const lean = c.rig.front ? (side === 'R' ? -1 : 1) : 1;
  s.torso = (c.rig.front ? -2 : 4) * lean * on * c.amp - 3 * back * lean;
  s.head = (c.rig.front ? -2 : -2) * lean * on;
  return breathe(c, s, 0.6);
};

const shrug: Fn = (c) => {
  const s = zero();
  const every = c.p.every ?? 0;
  const t = every ? c.t % every : c.t;
  const v = kf(t, [[0, 0], [3, -0.12], [9, 1, 'over'], [22, 0.94], [32, 0]]);
  // الكفان إلى الجانبين في كل زاوية.
  setBoth(c, s, [30, 62, 16], [-16, -74, -26], 'open', Math.max(-0.1, v));
  if (!c.rig.front && !c.cup) s.armR = mixArm(REST0, arm(c.rig, 'R', [0, 0, 0], [34, 58, 16]), v);
  s.squash = 1 + 0.03 * v;
  s.head = 7 * v * (c.rig.front ? 1 : -0.7);
  s.torso = c.rig.front ? 0 : -2 * v;
  s.secondary = 3 * v;
  return breathe(c, s, 0.6);
};

const gasp: Fn = (c) => {
  const s = zero();
  const v = overshoot((c.t - 1) / (isWahmoush(c.id) ? 8 : 6), 2.2);
  const antic = kf(c.t, [[0, 0], [2, 1], [5, 0]]);
  const hold = smooth((c.t - 8) / 8);
  s.squash = 1 - 0.04 * antic + 0.05 * v * c.amp - 0.02 * hold;
  s.torso = (c.rig.front ? 0 : -6) * v;
  s.head = (c.rig.front ? -2 : -4) * v;
  s.rootX = (c.rig.front ? 0 : -10) * v;
  for (const side of ['L', 'R'] as const) {
    if (side === 'R' && c.cup) continue;
    setArm(s, side, mixArm(REST0, P(c, side, isWahmoush(c.id) ? 'up' : 'palmMid'), v * (side === 'R' ? 1 : 0.9)), c.t > 2 ? 'open' : undefined);
  }
  s.secondary = kf(c.t, [[0, 0], [4, 8, 'out'], [10, -4], [16, 0]]);
  return breathe(c, s, 1.1);
};

const lean_in: Fn = (c) => {
  const s = zero();
  const v = kf(c.t, [[0, 0], [4, -0.15], [13, 1.06], [18, 1]]);
  const small = isWahmoush(c.id);
  if (c.rig.front) {
    s.squash = 1 - 0.03 * v;
    s.torso = 3 * v;
    s.head = 6 * v;
  } else {
    s.torso = (small ? 9 : c.id === 'salwan' ? 7 : 12) * v;
    s.head = 3 * v;
    // خطوة صغيرة إلى الأمام تحمل الوزن.
    const step = small ? 24 : 58;
    s.footR = {x: step * smooth((c.t - 3) / 8), y: -(small ? 8 : 20) * Math.sin(Math.PI * clamp((c.t - 3) / 8, 0, 1)), r: 0};
    s.rootX = step * 0.5 * v;
    s.rootY = Math.max(0, dropFor(c.rig, 'R', {...s.footR, x: s.footR.x - s.rootX, y: 0}), dropFor(c.rig, 'L', {x: -s.rootX, y: 0, r: 0}));
  }
  setBoth(c, s, [14, -30, 0], [18, -34, 0], undefined, Math.max(0, v));
  return breathe(c, s, 0.6);
};

const count_fingers: Fn = (c) => {
  const s = zero();
  const side = active(c);
  const o = other(side);
  const n = c.p.count ?? 4;
  const every = c.p.every ?? 14;
  const on = overshoot(c.t / 9, 1);
  const i = clamp(Math.floor((c.t - 8) / every), 0, n - 1);
  const u = c.t - 8 - i * every;
  const tap = c.t > 8 && c.t < 8 + n * every ? kf(u, [[0, 0], [3, 1.6], [6, -0.5, 'in'], [10, 0]]) : 0;
  if (isWahmoush(c.id) || c.cup) {
    // كف واحدة تنقر في الهواء مع كل رقم.
    const a = P(c, side, 'palmMid');
    setArm(s, side, mixArm(REST0, [a[0], a[1] + (c.rig.front ? 8 : -8) * tap, a[2]], on), 'point');
    if (!c.cup) setArm(s, o, mixArm(REST0, P(c, o, 'palmLow'), on), 'open');
  } else {
    // الكف المفتوحة أمام الصدر، والسبابة الأخرى تلمس إصبعاً بعد إصبع.
    const ch = CHIN[c.id][c.rig.view];
    const m = c.rig.front ? (o === 'L' ? 1 : -1) : 1;
    const cx = c.rig.front ? 36 * m : 92;
    const cy = ch[1] + 176;
    setArm(s, o, mixArm(REST0, armTo(c.rig, o, [cx, cy], c.rig.front ? (o === 'R' ? 1 : -1) : 1, c.rig.front ? -14 * m : 0), on), 'open');
    const px = cx - m * (58 - i * 16) ;
    setArm(s, side, mixArm(REST0, armTo(c.rig, side, [px - (c.rig.front ? m * 20 : 18), cy - 34 - tap * 24 + i * 9], c.rig.front ? (side === 'R' ? 1 : -1) : 1, c.rig.front ? 0 : -8), on), 'point');
  }
  s.head = (c.rig.front ? 3 : 4) * on - 3 * tap;
  s.torso = c.rig.front ? 0 : 1.5 * on;
  return breathe(c, s, 0.5);
};

const sip_tea: Fn = (c) => {
  const s = zero();
  const every = c.p.every ?? 0;
  const t = every ? c.t % every : c.t;
  const v = kf(t, [[0, 0], [4, -0.06], [16, 1], [30, 1], [42, 0]]);
  const drink = kf(t, [[15, 0], [20, 1], [27, 1], [31, 0]]);
  if (c.cup) {
    const f = c.rig.front;
    // الفنجان يقترب من الفم والرأس ينحني نحوه. الساعد يبقى دون الوضع الرأسي.
    s.armR = f ? [9 * v, -12 * v, 0] : c.rig.view === 'side' ? [-49 * v, -26 * v, (16 + 10 * drink) * v] : [-34 * v, -42 * v, (14 + 10 * drink) * v];
    s.head = f ? -7 * v : (10 - 6 * drink) * v;
    s.torso = f ? -2 * v : 3 * v;
  } else {
    const side = active(c);
    const a = isWahmoush(c.id) ? P(c, side, 'chest') : armTo(c.rig, side, [CHIN[c.id][c.rig.view][0] + (c.rig.front ? (side === 'R' ? -14 : 14) : 34), CHIN[c.id][c.rig.view][1] + 44], c.rig.front ? (side === 'R' ? 1 : -1) : 1);
    setArm(s, side, mixArm(REST0, a, v), 'fist');
    s.head = -6 * drink;
  }
  return breathe(c, s, 0.6);
};

const sad_slump: Fn = (c) => {
  const s = zero();
  const v = smooth(c.t / 20);
  const sigh = kf(c.t % 86, [[0, 0], [14, 1], [34, -0.6], [60, 0]]);
  s.torso = (c.rig.front ? 1.5 : 7) * v;
  s.head = (c.rig.front ? 8 : 13) * v - 2 * sigh * v;
  s.rootY = (isWahmoush(c.id) ? 3 : 7) * v * knees(c, 0.25);
  s.squash = 1 - 0.035 * v + 0.014 * sigh * v;
  setBoth(c, s, [6, -4, 0], [-9, -8, 0], 'relaxed', v);
  s.secondary = 3 * v;
  return s;
};

/** يغلق فمه بيديه كي لا تفلت الكلمة. */
const cover_mouth: Fn = (c) => {
  const s = zero();
  const v = overshoot((c.t - 1) / 9, 1.1);
  const f = c.rig.front;
  for (const side of ['L', 'R'] as const) {
    if (side === 'R' && c.cup) continue;
    const a: ArmO = c.id === 'baqbaq'
      ? (f ? (side === 'R' ? [-93, -43, 30] : [92, 46, -32]) : (side === 'R' ? [-85, -46, 37] : [80, 109, -65]))
      : isWahmoush(c.id) ? P(c, side, 'chest')
        : armTo(c.rig, side, [CHIN[c.id][c.rig.view][0] + (f ? (side === 'R' ? -14 : 14) : 34), CHIN[c.id][c.rig.view][1] + 24], f ? (side === 'R' ? 1 : -1) : 1);
    setArm(s, side, mixArm(REST0, a, v), 'relaxed');
  }
  s.squash = 1 - 0.03 * v * Math.exp(-c.t / 14);
  s.head = (f ? 0 : 3) * v;
  s.secondary = kf(c.t, [[0, 0], [5, -6, 'out'], [12, 3], [18, 0]]);
  return breathe(c, s, 0.5);
};

/** يعجن على طاولة أمام البطن: يدفع بالكفين ثم يطوي، بثقل الجذع. */
const knead: Fn = (c) => {
  const s = zero();
  const on = smooth(c.t / 14);
  const u = (c.t / 20) * TAU * c.tempo;
  const push = 0.5 - 0.5 * Math.cos(u);
  const f = c.rig.front;
  const hip = c.rig.piv.hips[1];
  for (const side of ['L', 'R'] as const) {
    if (side === 'R' && c.cup) continue;
    const m = side === 'R' ? -1 : 1;
    // البطن الممتلئ يخفي الكف البعيدة في الزاوية، فتُدفع أمامه وأعلى.
    const wide = c.id === 'sunbula' || c.id === 'haddar';
    const x = f ? m * (44 - 12 * push) : wide ? (side === 'R' ? 130 : 214) + 14 * push : 118 + 26 * push + m * 14;
    const to: Pair = [x, hip - (wide && !f ? 210 : 88) + 22 * push + m * 5 * sin(u)];
    setArm(s, side, mixArm(REST0, armTo(c.rig, side, to, f ? (side === 'R' ? 1 : -1) : 1), on), push > 0.5 ? 'fist' : 'relaxed');
  }
  s.torso = (f ? 1.2 * sin(u / 2) : 5 + 4 * push) * on * c.amp;
  s.head = (f ? 1.5 : 5) * push * on;
  s.squash = 1 - 0.02 * push * on;
  return s;
};

/** يحمل صينية بالكفين أمام البطن بثبات. يعمل مع hold، ويبقى أثناء الكلام. */
const carry: Fn = (c) => {
  const s = zero();
  const on = smooth(c.t / 14);
  const f = c.rig.front;
  const hip = c.rig.piv.hips[1];
  const bob = 3 * sin((c.t / 60) * TAU * c.tempo);
  const wide = c.id === 'sunbula' || c.id === 'haddar';
  for (const side of ['L', 'R'] as const) {
    if (side === 'R' && c.cup) continue;
    const x = f ? (side === 'R' ? -38 : 38) : wide ? (side === 'R' ? 130 : 214) : 124;
    setArm(s, side, mixArm(REST0, armTo(c.rig, side, [x, hip - (wide && !f ? 210 : 88) + bob], f ? (side === 'R' ? 1 : -1) : 1), on), 'fist');
  }
  s.torso = (f ? 0 : -2) * on;
  return s;
};

const FNS: Record<MotionName, Fn> = {
  idle, walk, run, jump, wave, think, laugh, scared, pick_up, sit, look_around, fall,
  talk, point, explain, proud_speech, shrug, gasp, lean_in, count_fingers, sip_tea, sad_slump, cover_mouth, knead, carry,
};

/** حركات تشمل إيماءات كلام، فلا يضيف المحرّك فوقها. */
export const SPEECH_MOTIONS: readonly MotionName[] = ['talk', 'explain', 'proud_speech', 'carry'];

/** اتجاه النظر الذي تفرضه الحركة، بإحداثيات الشاشة قبل flip. null = يقرر المحرّك. */
export const gazeAt = (name: MotionName, frame: number): {x: number; y: number} => {
  switch (name) {
    case 'look_around':
      return {
        x: kf(frame, [[0, 0], [7, -1, 'out'], [24, -1], [33, 1, 'out'], [52, 1], [60, 0.1], [78, 0.1], [86, 0]]),
        y: kf(frame, [[0, 0], [24, 0], [52, -0.1], [60, -0.8], [76, -0.8], [86, 0]]),
      };
    case 'think': return {x: 0.55, y: -0.75};
    case 'count_fingers': return {x: 0.25, y: 0.7};
    case 'knead': return {x: 0.2, y: 0.8};
    case 'sad_slump': return {x: 0.1, y: 0.85};
    case 'pick_up': return {x: 0.6, y: frame < 24 ? 0.9 : 0.3};
    case 'sip_tea': return {x: 0.2, y: 0.55};
    default: return {x: 0, y: 0};
  }
};
export const HAS_GAZE: readonly MotionName[] = ['look_around', 'think', 'count_fingers', 'sad_slump', 'pick_up', 'sip_tea', 'knead'];

export const specOf = (name: MotionName, frame: number, fps: number, seed: string, p: MotionInput): {rig: Rig; spec: Spec; cup: boolean} => {
  const rig = rigOf(p.character, p.view ?? 'three_quarter');
  const pr = PROFILE[p.character];
  const cup = p.character === 'salwan' && p.cup !== false;
  const spec = FNS[name]({
    rig, id: p.character, seed, p, cup, t: Math.max(0, (frame * 24) / fps), amp: pr.amp * (p.intensity ?? 1), tempo: pr.tempo * (p.tempo ?? 1),
  });
  return {rig, spec, cup};
};

export type Motion = (frame: number, fps: number, seed: string, params: MotionInput) => Pose;
export const MOTIONS = Object.fromEntries(
  (Object.keys(FNS) as MotionName[]).map((name) => [name, ((frame, fps, seed, params) => {
    const {rig, spec, cup} = specOf(name, frame, fps, seed, params);
    return solve(rig, spec, cup);
  }) satisfies Motion]),
) as Record<MotionName, Motion>;
