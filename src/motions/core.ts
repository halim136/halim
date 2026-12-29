/** أدوات الحركة: منحنيات، ومفاتيح زمنية، وحل عظمتين (IK)، ووصف الوضعية قبل تحويلها إلى Pose. */
import {REST as BAQBAQ_REST} from '../characters/baqbaq';
import {REST as FUTAT_REST} from '../characters/futat';
import {REST as HADDAR_REST} from '../characters/haddar';
import {REST as NUWAYR_REST} from '../characters/nuwayr';
import {REST as SALWAN_REST} from '../characters/salwan/geom';
import {REST as SUNBULA_REST} from '../characters/sunbula';
import {REST as TALA_REST} from '../characters/tala';
import {CHARACTERS} from '../characters';
import type {CharacterId, HandShape, Pivots, Pose, View} from '../characters';

export type Side = 'L' | 'R';
export type Pair = [number, number];
export type Rig = {
  id: CharacterId; view: View; front: boolean; height: number; piv: Pivots;
  rest: {torso: number; head: number; armR: Pair; armL: Pair; legR: Pair; legL: Pair};
  /** كاحل الوقوف، وارتفاعه عن الأرض. */
  ankle: Record<Side, Pair>;
};

const REST: Record<CharacterId, Record<View, {torso?: number; head?: number; armR: Pair; armL: Pair; legR?: Pair; legL?: Pair}>> = {
  tala: TALA_REST, nuwayr: NUWAYR_REST, salwan: SALWAN_REST, futat: FUTAT_REST,
  baqbaq: BAQBAQ_REST, haddar: HADDAR_REST, sunbula: SUNBULA_REST,
};

export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const Q = Math.PI / 180;

export const smooth = (t: number): number => {const x = clamp(t, 0, 1); return x * x * (3 - 2 * x);};
/** انطلاق ناعم، ثم تجاوز خفيف، ثم استقرار. */
export const overshoot = (t: number, k = 1.5): number => {const x = Math.pow(clamp(t, 0, 1), 1.55) - 1; return 1 + (k + 1) * x * x * x + k * x * x;};
export type EaseName = 'io' | 'in' | 'out' | 'over' | 'lin';
const EASE: Record<EaseName, (t: number) => number> = {
  io: smooth, in: (t) => t * t, out: (t) => 1 - (1 - t) * (1 - t), over: (t) => overshoot(t), lin: (t) => t,
};

/** قيمة عند t من مفاتيح [زمن، قيمة، منحنى الوصول إليها]. */
export const kf = (t: number, keys: [number, number, EaseName?][]): number => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e = 'io'] = keys[i];
    if (t < t1) {
      const [t0, v0] = keys[i - 1];
      return lerp(v0, v1, EASE[e]((t - t0) / (t1 - t0)));
    }
  }
  return keys[keys.length - 1][1];
};

export const wrap180 = (a: number): number => {
  const x = ((((a + 180) % 360) + 360) % 360) - 180;
  return x === -180 ? 180 : x;
};

const dir = (a: number): Pair => [-Math.sin(a * Q), Math.cos(a * Q)];
export const chain = (at: readonly [number, number], l1: number, l2: number, a1: number, a2: number): Pair => {
  const p = dir(a1);
  const t = dir(a1 + a2);
  return [at[0] + p[0] * l1 + t[0] * l2, at[1] + p[1] * l1 + t[1] * l2];
};

/** زاويتا عظمتين كي تبلغ النهاية الهدف. bend = 1 يدفع المفصل الأوسط إلى يسار الشاشة، -1 إلى يمينها. */
export const ik = (at: readonly [number, number], l1: number, l2: number, to: readonly [number, number], bend: 1 | -1): Pair => {
  const vx = to[0] - at[0];
  const vy = to[1] - at[1];
  const d = clamp(Math.hypot(vx, vy), Math.abs(l1 - l2) + 1, l1 + l2 - 0.02);
  const a = Math.atan2(-vx, vy) / Q;
  const b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) / Q;
  const a1 = a + bend * b;
  const k = dir(a1);
  const u = Math.hypot(vx, vy) || 1;
  const end: Pair = [at[0] + (vx / u) * d, at[1] + (vy / u) * d];
  const a12 = Math.atan2(-(end[0] - at[0] - k[0] * l1), end[1] - at[1] - k[1] * l1) / Q;
  return [wrap180(a1), wrap180(a12 - a1)];
};

const rigs = new Map<string, Rig>();
export const rigOf = (id: CharacterId, view: View): Rig => {
  const key = `${id}/${view}`;
  const hit = rigs.get(key);
  if (hit) return hit;
  const def = CHARACTERS[id];
  const piv = def.pivots[view];
  const r = REST[id][view];
  const rest = {torso: r.torso ?? 0, head: r.head ?? 0, armR: r.armR, armL: r.armL, legR: r.legR ?? ([0, 0] as Pair), legL: r.legL ?? ([0, 0] as Pair)};
  const an = (s: Side): Pair => chain(s === 'R' ? piv.hipR : piv.hipL, piv.bones.upperLeg, piv.bones.lowerLeg, ...(s === 'R' ? rest.legR : rest.legL));
  const rig: Rig = {id, view, front: view === 'front', height: def.height, piv, rest, ankle: {R: an('R'), L: an('L')}};
  rigs.set(key, rig);
  return rig;
};

/** القدم: إزاحة الكاحل عن وضع الوقوف بإحداثيات الأرض (لا تتأثر بحركة الحوض)، ودوران الحذاء. */
export type Foot = {x: number; y: number; r: number};
/** إزاحات الذراع عن وضع الراحة: عضد، ساعد، كف. */
export type ArmO = [number, number, number];

/** وضعية وصفية: القدمان أهداف، والذراعان إزاحات. تُمزج كأرقام ثم تُحل إلى زوايا. */
export type Spec = {
  torso: number; head: number; rootX: number; rootY: number; squash: number; secondary: number;
  footR: Foot; footL: Foot; armR: ArmO; armL: ArmO; shapeR?: HandShape; shapeL?: HandShape;
};
export const zero = (): Spec => ({
  torso: 0, head: 0, rootX: 0, rootY: 0, squash: 1, secondary: 0,
  footR: {x: 0, y: 0, r: 0}, footL: {x: 0, y: 0, r: 0}, armR: [0, 0, 0], armL: [0, 0, 0],
});

/** زوايا مطلقة للذراع إلى إزاحات. فرق الساعد يُختار بأقل دوران. */
export const armAbs = (rig: Rig, side: Side, a: ArmO): ArmO => {
  const r = side === 'R' ? rig.rest.armR : rig.rest.armL;
  return [a[0] - r[0], a[1] - r[1], a[2]];
};

/**
 * وضعية ذراع مكتوبة مرة واحدة: front لذراع R (تنعكس تلقائياً للذراع L)، وturned للزاويتين الأخريين.
 * الزوايا مطلقة على الشاشة: صفر = متدلية، سالب = نحو يمين الشاشة (أمام الشخصية في turned).
 */
export const arm = (rig: Rig, side: Side, front: ArmO, turned: ArmO): ArmO =>
  armAbs(rig, side, rig.front ? (side === 'R' ? front : [-front[0], -front[1], -front[2]]) : turned);

/** نقطة على الجسم قبل دوران الجذع إلى إحداثيات الأرض، والعكس. */
export const toTorso = (rig: Rig, torso: number, rootX: number, rootY: number, p: Pair): Pair => {
  const [hx, hy] = rig.piv.hips;
  const q = -(rig.rest.torso + torso) * Q;
  const x = p[0] - rootX - hx;
  const y = p[1] - rootY - hy;
  return [hx + x * Math.cos(q) - y * Math.sin(q), hy + x * Math.sin(q) + y * Math.cos(q)];
};

/** ذراع تبلغ برسغها نقطة بإحداثيات الجذع. bend كما في ik. */
export const armTo = (rig: Rig, side: Side, to: Pair, bend: 1 | -1, hand = 0): ArmO => {
  const at = side === 'R' ? rig.piv.shoulderR : rig.piv.shoulderL;
  const [a1, a2] = ik(at, rig.piv.bones.upperArm, rig.piv.bones.lowerArm, to, bend);
  return armAbs(rig, side, [a1, a2, hand]);
};

export const mixArm = (a: ArmO, b: ArmO, t: number, th = t): ArmO => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], th)];
const mixFoot = (a: Foot, b: Foot, t: number): Foot => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), r: lerp(a.r, b.r, t)});

/** أوزان مزج متأخرة: الرأس يسبق، ثم الجسم، ثم الذراعان، ثم الكفان. */
export type Weights = {head: number; body: number; arms: number; hands: number};
export const blendWeights = (f: number, len: number): Weights => {
  const w = (delay: number): number => smooth((f - delay) / Math.max(1, len - 2));
  return {head: w(0), body: w(0.5), arms: w(1.5), hands: w(2.5)};
};
export const mixSpec = (a: Spec, b: Spec, w: Weights): Spec => {
  const m = (k: 'torso' | 'rootX' | 'rootY' | 'squash' | 'secondary'): number => lerp(a[k], b[k], w.body);
  return {
    torso: m('torso'), rootX: m('rootX'), rootY: m('rootY'), squash: m('squash'), secondary: m('secondary'),
    head: lerp(a.head, b.head, w.head),
    footR: mixFoot(a.footR, b.footR, w.body), footL: mixFoot(a.footL, b.footL, w.body),
    armR: mixArm(a.armR, b.armR, w.arms, w.hands), armL: mixArm(a.armL, b.armL, w.arms, w.hands),
    shapeR: w.arms > 0.45 ? b.shapeR : a.shapeR, shapeL: w.arms > 0.45 ? b.shapeL : a.shapeL,
  };
};

/** أطول مدى للساق، دون استقامة تامة كي لا تقفز الركبة. */
const REACH = 0.9995;
/** أقل إنزال للحوض كي تبلغ الساق هدفها. */
export const dropFor = (rig: Rig, side: Side, foot: Foot): number => {
  const hip = side === 'R' ? rig.piv.hipR : rig.piv.hipL;
  const an = rig.ankle[side];
  const L = (rig.piv.bones.upperLeg + rig.piv.bones.lowerLeg) * REACH;
  const dx = an[0] + foot.x - hip[0];
  return an[1] + foot.y - hip[1] - Math.sqrt(Math.max(0, L * L - dx * dx));
};

/** حدود الرسم لكل شخصية (عيوب معروفة في CLAUDE.md). */
export const LIMITS = {
  secondary: 9,
  /** أقصى زاوية مطلقة لعضد سلوان. */
  salwanUpperArm: 130,
  /** حافة عباءتها ثابتة على الأرض فلا ينزل جذرها أكثر. */
  salwanRootY: 14,
  salwanKnee: 80,
  /** زاوية ساعد الفنجان الكلية: لا تبلغ الرأسي (0 أو 180). */
  cup: {front: [25, 166], three_quarter: [-164, -25], side: [-164, -25]} as Record<View, Pair>,
} as const;

/** الزاوية الكلية لساعد الفنجان على الشاشة. */
export const cupAngle = (rig: Rig, pose: Pose): number =>
  rig.rest.torso + (pose.torso ?? 0) + rig.rest.armR[0] + (pose.upperArmR ?? 0) + rig.rest.armR[1] + (pose.lowerArmR ?? 0);

/** يحل الوصف إلى زوايا، ثم يطبق الحدود. */
export const solve = (rig: Rig, s: Spec, cup = true): Pose => {
  const {bones} = rig.piv;
  const salwan = rig.id === 'salwan';
  const rootY = salwan ? Math.min(s.rootY, LIMITS.salwanRootY) : s.rootY;
  const leg = (side: Side): [number, number, number] => {
    const hip = side === 'R' ? rig.piv.hipR : rig.piv.hipL;
    const rest = side === 'R' ? rig.rest.legR : rig.rest.legL;
    const ft = side === 'R' ? s.footR : s.footL;
    const an = rig.ankle[side];
    // في الأمامي تنفتح الركبتان إلى الخارج، وفي غيره إلى الأمام.
    const bend = rig.front && side === 'R' ? 1 : -1;
    const [a1, a2] = ik(hip, bones.upperLeg, bones.lowerLeg, [an[0] + ft.x - s.rootX, an[1] + ft.y - rootY], bend);
    const k = salwan ? clamp(a2, -LIMITS.salwanKnee, LIMITS.salwanKnee) : a2;
    const u = a1 - rest[0];
    const l = k - rest[1];
    return [u, l, ft.r - u - l];
  };
  const R = leg('R');
  const L = leg('L');
  const pose: Pose = {
    torso: s.torso, head: s.head, rootX: s.rootX, rootY, squash: s.squash,
    secondary: LIMITS.secondary * Math.tanh(s.secondary / LIMITS.secondary),
    upperArmR: s.armR[0], lowerArmR: s.armR[1], handR: s.armR[2],
    upperArmL: s.armL[0], lowerArmL: s.armL[1], handL: s.armL[2],
    upperLegR: R[0], lowerLegR: R[1], footR: R[2], upperLegL: L[0], lowerLegL: L[1], footL: L[2],
    ...(s.shapeR ? {handShapeR: s.shapeR} : {}), ...(s.shapeL ? {handShapeL: s.shapeL} : {}),
  };
  if (salwan) {
    const m = LIMITS.salwanUpperArm;
    pose.upperArmR = clamp(rig.rest.armR[0] + s.armR[0], -m, m) - rig.rest.armR[0];
    pose.upperArmL = clamp(rig.rest.armL[0] + s.armL[0], -m, m) - rig.rest.armL[0];
    if (cup) {
      const [lo, hi] = LIMITS.cup[rig.view];
      const g = cupAngle(rig, pose);
      pose.lowerArmR = (pose.lowerArmR ?? 0) + clamp(g, lo, hi) - g;
      delete pose.handShapeR;
    }
  }
  return pose;
};
