/**
 * مسار كل شخصية داخل اللقطة: الموضع، والحركة، والتعبير، والنظر، والرمش، والفم.
 * دوال نقية من رقم الإطار، بلا React.
 */
import {random} from 'remotion';
import type {BackgroundDef} from '../backgrounds/types';
import {CHARACTERS} from '../characters';
import type {CharacterId, Emotion, Mouth, Pose, View} from '../characters';
import {overshoot} from '../motions/core';
import {blendWeights, clamp, gazeAt, HAS_GAZE, lerp, mixSpec, PROFILE, smooth, solve, SPEECH_MOTIONS, specOf} from '../motions';
import type {MotionInput, MotionName, MotionParams, Spec, TravelMotion} from '../motions';
import {FPS, HEIGHT, WIDTH} from './schema';
import type {AttachmentRef, Lipsync, LookAt, ShotCharacter, TimelineShot} from './schema';
import {resolveAt} from './timeline';

/** الشخصيات كل إطارين. */
export const onTwos = (f: number): number => Math.floor(f / 2) * 2;

export type Place = {x: number; y: number; plane: 'back' | 'front'};
type PlaceRef = {x?: number; anchor?: string; dx?: number; plane?: 'back' | 'front'};
export const WORLD_W = 2880;
export const WORLD_H = 1620;

export const placeOf = (bg: BackgroundDef, p: PlaceRef, prev?: Place): Place => {
  const a = p.anchor === undefined ? undefined : bg.anchors[p.anchor];
  if (p.anchor !== undefined && !a) throw new Error(`الخلفية ${bg.id}: لا anchor باسم "${p.anchor}". المتاح: ${Object.keys(bg.anchors).join('، ')}`);
  const x = p.x !== undefined ? p.x * WORLD_W : a ? a.x : prev?.x ?? WORLD_W / 2;
  return {x: x + (p.dx ?? 0), y: a?.y ?? prev?.y ?? bg.floorY, plane: p.plane ?? a?.plane ?? prev?.plane ?? 'front'};
};

type Move = {f0: number; f1: number; a: Place; b: Place; kind: TravelMotion; stride: number; hops: number};
type MotionSeg = {f: number; name: MotionName; params: MotionParams; seed: string; move?: Move};
type StateSeg = {f: number; emotion?: Emotion; view: View; flip?: boolean; lookAt: LookAt; hold: string | null; attachments: AttachmentRef[]; cup: boolean; vest: boolean; asleep: boolean; size: number};
export type Track = {
  id: CharacterId; shot: TimelineShot; base: Place; motions: MotionSeg[]; states: StateSeg[]; moves: Move[]; exitAt: number;
};

const HOP = 34;
const hopAir = (t: number): number => smooth((t - 9) / 12);

/** إطارات الانتقال من السرعة الطبيعية للشخصية. */
const makeMove = (id: CharacterId, a: Place, b: Place, kind: TravelMotion, f0: number, frames?: number, f1?: number, size = 1): Move => {
  const ws = CHARACTERS[id].worldScale * size;
  const pr = PROFILE[id];
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  if (kind === 'jump') {
    const hops = Math.max(1, Math.round(d / (CHARACTERS[id].height * ws * 0.75)));
    const T = hops * HOP;
    const s = f0 >= 0 ? f0 : Math.max(0, (f1 ?? T) - T);
    return {f0: s, f1: s + T, a, b, kind, stride: 1, hops};
  }
  const [len, cyc] = pr[kind];
  const local = d / ws;
  // عدد صحيح من أنصاف الدورات: تبدأ الحركة وتنتهي والقدم المرتكزة تحت الجسم.
  const n = Math.max(1, Math.round((local / len) * 2)) / 2;
  const T = Math.max(8, frames ?? Math.round(n * cyc + 6));
  const s = f0 >= 0 ? f0 : Math.max(0, (f1 ?? T) - T);
  return {f0: s, f1: s + T, a, b, kind, stride: local / n, hops: 0};
};

/** المسافة المقطوعة 0..1: تسارع وتباطؤ قصيران وسرعة ثابتة بينهما. */
const progress = (m: Move, f: number): number => {
  const T = m.f1 - m.f0;
  const t = clamp(f - m.f0, 0, T);
  if (m.kind === 'jump') {
    const k = Math.min(m.hops - 1, Math.floor(t / HOP));
    return (k + hopAir(t - k * HOP)) / m.hops;
  }
  const r = Math.min(7, T / 3);
  const v = 1 / (T - r);
  if (t < r) return (v * t * t) / (2 * r);
  if (t > T - r) return 1 - (v * (T - t) * (T - t)) / (2 * r);
  return v * (t - r / 2);
};

/** انفعال المتكلم: سعة وإيقاع إيماءات talk التلقائية. */
const TALK_MOOD: Record<Emotion, MotionParams> = {
  neutral: {intensity: 0.75, tempo: 0.9}, happy: {intensity: 1.1, tempo: 1.15}, sad: {intensity: 0.45, tempo: 0.7},
  angry: {intensity: 1.2, tempo: 1.25}, surprised: {intensity: 1.15, tempo: 1.2}, scared: {intensity: 0.7, tempo: 1.3},
  thinking: {intensity: 0.6, tempo: 0.75}, laughing: {intensity: 1, tempo: 1.1},
};

export type Edges = {left: number; right: number};

export const buildTrack = (shot: TimelineShot, c: ShotCharacter, bg: BackgroundDef, edges: Edges = {left: 0, right: WORLD_W}): Track => {
  const id = c.id;
  const base = placeOf(bg, c);
  const half = 0.26 * CHARACTERS[id].height * CHARACTERS[id].worldScale * Math.max(c.size ?? 1, ...c.beats.map((b) => b.size ?? 0)) + 40;
  const end = shot.durationInFrames;
  const edge = (side: 'left' | 'right' | number): Place => ({...base, x: side === 'left' ? edges.left - half : side === 'right' ? edges.right + half : side * WORLD_W});
  const seedOf = (f: number): string => `${shot.id}/${id}/${f}`;
  const motions: MotionSeg[] = [];
  const moves: Move[] = [];
  const addMotion = (f: number, name: MotionName, params: MotionParams = {}, move?: Move): void => {
    motions.push({f, name, params, seed: seedOf(f), move});
  };
  const travel = (m: Move, then: MotionName, params: MotionParams = {}): void => {
    moves.push(m);
    addMotion(m.f0, m.kind, m.kind === 'jump' ? {count: m.hops, every: HOP} : {}, m);
    addMotion(m.f1, then, params);
  };
  const states: StateSeg[] = [{
    f: 0, emotion: c.emotion, view: c.view, flip: c.flip, lookAt: c.lookAt ?? 'auto', hold: c.hold ?? null, attachments: c.attachments ?? [], cup: c.cup ?? true, vest: c.vest ?? false, asleep: c.asleep ?? false, size: c.size ?? 1,
  }];
  let pos = base;
  if (c.enter) {
    const m = makeMove(id, edge(c.enter.side), base, c.enter.motion, c.enter.at === undefined ? 0 : resolveAt(c.enter.at, shot), c.enter.frames, undefined, c.size);
    travel(m, c.motion, c.params);
  } else addMotion(-(c.warm ?? 0), c.motion, c.params);

  const beats = c.beats.map((b) => ({b, f: resolveAt(b.at, shot)})).sort((p, q) => p.f - q.f);
  for (const {b, f} of beats) {
    const last = states[states.length - 1];
    states.push({
      f, emotion: b.emotion ?? last.emotion, view: b.view ?? last.view, flip: b.flip ?? last.flip, lookAt: b.lookAt ?? last.lookAt,
      hold: b.hold === undefined ? last.hold : b.hold, attachments: b.attachments ?? last.attachments, cup: b.cup ?? last.cup, vest: b.vest ?? last.vest, asleep: b.asleep ?? last.asleep, size: b.size ?? last.size,
    });
    if (b.x !== undefined || b.anchor !== undefined || b.dx !== undefined) {
      const to = placeOf(bg, b, pos);
      const kind = b.motion === 'run' || b.motion === 'jump' ? b.motion : 'walk';
      const m = makeMove(id, pos, to, kind, f, b.frames, undefined, states[states.length - 1].size);
      travel(m, b.then ?? 'idle', b.params);
      pos = to;
      // الاتجاه بعد الوصول هو اتجاه السير، ما لم يحدده beat.
      states[states.length - 1].flip = b.flip;
    } else if (b.motion) addMotion(f, b.motion, b.params);
  }
  let exitAt = Infinity;
  if (c.exit) {
    const m = makeMove(id, pos, edge(c.exit.side), c.exit.motion, c.exit.at === undefined ? -1 : resolveAt(c.exit.at, shot), c.exit.frames, end, states[states.length - 1].size);
    travel(m, 'idle');
    exitAt = m.f0;
  }
  motions.sort((p, q) => p.f - q.f);
  // من يتكلم وهو واقف (idle) يومئ تلقائياً.
  const emotionAt = (f: number): Emotion => emotionOf({states, shot, id}, f);
  for (const l of shot.lines.filter((x) => x.character === id)) {
    const f0 = l.from - shot.from;
    const f1 = f0 + l.durationInFrames;
    const cuts = [f0, ...motions.map((m) => m.f).filter((f) => f > f0 && f < f1)];
    for (const f of cuts) {
      const cur = [...motions].reverse().find((m) => m.f <= f);
      if (!cur || cur.name !== 'idle' || cur.move) continue;
      const mood = TALK_MOOD[emotionAt(f)];
      const next = motions.find((m) => m.f > f);
      if (cur.f === f) motions.splice(motions.indexOf(cur), 1);
      const seg = {f, name: 'talk' as const, params: {...mood, ...cur.params}, seed: `${l.id}/${f}`};
      motions.push(seg);
      if (!next || next.f > f1 + 2) motions.push({f: f1 + 2, name: 'idle', params: cur.params, seed: cur.seed});
      motions.sort((p, q) => p.f - q.f);
    }
  }
  return {id, shot, base, motions, states, moves, exitAt};
};

const lastBy = <T extends {f: number}>(list: T[], f: number): T => {
  let r = list[0];
  for (const x of list) if (x.f <= f) r = x;
  return r;
};

const GROW = 16;
/** الحجم عند الإطار: ينتقل من حجم الحالة السابقة إلى الحالية مع تجاوز خفيف. */
export const sizeAt = (t: Pick<Track, 'states'>, f: number): number => {
  let v = t.states[0].size;
  for (let i = 1; i < t.states.length; i++) {
    const s = t.states[i];
    if (s.size === t.states[i - 1].size || f < s.f) continue;
    v = lerp(v, s.size, overshoot((f - s.f) / GROW, 1.2));
  }
  return v;
};

export const speakingLine = (shot: TimelineShot, f: number, id?: CharacterId) =>
  shot.lines.find((l) => f >= l.from - shot.from && f < l.from - shot.from + l.durationInFrames && (id === undefined || l.character === id));

const emotionOf = (t: Pick<Track, 'states' | 'shot' | 'id'>, f: number): Emotion => {
  const s = lastBy(t.states, f);
  if (s.emotion) return s.emotion;
  const mine = t.shot.lines.filter((l) => l.character === t.id);
  const said = mine.filter((l) => l.from - t.shot.from - 4 <= f);
  return (said[said.length - 1] ?? undefined)?.emotion ?? 'neutral';
};

export const placeAt = (t: Track, f: number): Place => {
  let p = t.moves.length && f < t.moves[0].f0 ? t.moves[0].a : t.base;
  for (const m of t.moves) {
    if (f < m.f0) break;
    const k = progress(m, f);
    p = {x: lerp(m.a.x, m.b.x, k), y: lerp(m.a.y, m.b.y, k), plane: m.b.plane};
  }
  return p;
};

const facing = (t: Track, f: number): {view: View; flip: boolean} => {
  const s = lastBy(t.states, f);
  const m = t.moves.filter((x) => f >= x.f0).pop();
  const left = m ? m.b.x < m.a.x : false;
  if (m && f < m.f1) return {view: s.view === 'front' ? 'three_quarter' : s.view, flip: left};
  return {view: s.view, flip: s.flip ?? left};
};

const BLEND: Partial<Record<MotionName, number>> = {gasp: 5, scared: 5, fall: 5, jump: 6, walk: 8, run: 6};

/** وصف الوضعية عند الإطار مع المزج بين الحركتين السابقة والحالية. */
const specAt = (t: Track, f: number) => {
  const {view} = facing(t, f);
  const st = lastBy(t.states, f);
  const cup = t.id === 'salwan' && st.cup && !holds(st);
  const run = (m: MotionSeg): ReturnType<typeof specOf> => {
    const extra: Partial<MotionInput> = {};
    if (m.move && m.move.kind !== 'jump') {
      const d = Math.hypot(m.move.b.x - m.move.a.x, m.move.b.y - m.move.a.y) / (CHARACTERS[t.id].worldScale * sizeAt(t, f));
      extra.distance = d * progress(m.move, f);
      extra.stride = m.move.stride;
    }
    return specOf(m.name, Math.max(0, f - m.f), FPS, m.seed, {...m.params, ...extra, character: t.id, view, cup});
  };
  let i = 0;
  t.motions.forEach((m, k) => {if (m.f <= f) i = k;});
  const cur = t.motions[i];
  const r = run(cur);
  const len = BLEND[cur.name] ?? 9;
  const u = f - cur.f;
  const spec: Spec = i > 0 && u < len + 3 ? mixSpec(run(t.motions[i - 1]).spec, r.spec, blendWeights(u, len)) : r.spec;
  return {spec, rig: r.rig, cup, motion: cur, view};
};

const holds = (s: StateSeg): boolean => s.hold !== null || s.attachments.some((a) => a.slot === 'handR');

/** يحرّك الأطراف الثانوية: نابض مخمّد يلحق دوران الجسم وحركته. */
const lag = (t: Track, f: number): number => {
  const N = 14;
  const d = (g: number): number => {
    const {spec} = specAt(t, g);
    const ws = CHARACTERS[t.id].worldScale * sizeAt(t, f);
    const dirn = facing(t, g).flip ? -1 : 1;
    return spec.torso + 0.6 * spec.head + (spec.rootX + (placeAt(t, g).x * dirn) / ws) * 0.045 - spec.rootY * 0.03;
  };
  const f0 = Math.max(0, f - N * 2);
  let y = d(f0);
  let v = 0;
  let last = y;
  for (let g = f0; g <= f; g += 2) {
    const target = d(g);
    // تبدّل الاتجاه يقلب إحداثي x: لا يُعد حركة.
    if (Math.abs(target - last) > 25) y += target - last;
    last = target;
    v += (target - y) * 0.42 - v * 0.42;
    y += v;
  }
  return y - last;
};

const headTop = (id: CharacterId, p: Place, size: number): {x: number; y: number} => ({x: p.x, y: p.y + CHARACTERS[id].headFrame.y * CHARACTERS[id].worldScale * size});

export type Gaze = {x: number; y: number};
/** اتجاه النظر على الشاشة. */
const gazeRaw = (t: Track, f: number, all: Track[], bg: BackgroundDef, camera: Gaze): Gaze => {
  const s = lastBy(t.states, f);
  const {flip, view} = facing(t, f);
  const side = flip ? -1 : 1;
  const me = headTop(t.id, placeAt(t, f), sizeAt(t, f));
  const to = (p: Gaze): Gaze => {
    const dx = p.x - me.x;
    const dy = p.y - me.y;
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 260);
    return {x: (dx / d) * k, y: clamp((dy / d) * k, -1, 1)};
  };
  const ahead: Gaze = {x: view === 'front' ? 0 : 0.2 * side, y: 0};
  if (typeof s.lookAt !== 'string') return s.lookAt;
  if (s.lookAt === 'camera') return view === 'front' ? {x: 0, y: 0} : to(camera);
  if (s.lookAt !== 'auto') {
    const other = all.find((o) => o.id === s.lookAt);
    if (other) return to(headTop(other.id, placeAt(other, f), sizeAt(other, f)));
    const a = bg.anchors[s.lookAt];
    if (!a) throw new Error(`اللقطة ${t.shot.id}: lookAt "${s.lookAt}" ليس شخصية فيها ولا anchor في ${bg.id}`);
    return to({x: a.x, y: a.y - 120});
  }
  const {motion} = specAt(t, f);
  if (HAS_GAZE.includes(motion.name)) {
    const g = gazeAt(motion.name, f - motion.f);
    return {x: g.x * side, y: g.y};
  }
  const talk = speakingLine(t.shot, f);
  if (talk && talk.character !== t.id && !motion.move) {
    const o = all.find((k) => k.id === talk.character);
    if (o) return to(headTop(o.id, placeAt(o, f), sizeAt(o, f)));
  }
  return ahead;
};

/** رمش من البذرة كل ثانيتين إلى ثلاث، ومع تغيّر التعبير أو الزاوية. */
const blinkAt = (t: Track, f: number): number => {
  // لا رمش على القطع: عين مغمضة في أول إطار من اللقطة تُقرأ خطأً.
  const cuts = [0, t.shot.durationInFrames, ...t.shot.cuts.map((c) => resolveAt(c.at, t.shot))];
  if (cuts.some((c) => f >= c - 5 && f < c + 6)) return 0;
  const shape = (u: number): number => (u === 0 ? 0.55 : u === 2 ? 1 : u === 4 ? 0.45 : 0);
  const e = emotionOf(t, f);
  const len = e === 'scared' || e === 'surprised' ? 92 : e === 'sad' ? 58 : 68;
  let b = 0;
  const g = f + onTwos(random(`${t.shot.scene}/${t.id}/bl`) * 60);
  const k = Math.floor(g / len);
  for (const i of [k - 1, k]) {
    const s = i * len + onTwos(random(`${t.id}/${t.shot.id}/b${i}`) * (len - 18));
    b = Math.max(b, shape(g - s));
    if (random(`${t.id}/${t.shot.id}/d${i}`) < 0.16) b = Math.max(b, shape(g - s - 8));
  }
  for (let i = 1; i < t.states.length; i++) {
    const a = t.states[i];
    const p = t.states[i - 1];
    if (a.view === p.view && a.flip === p.flip && (a.emotion === p.emotion || a.emotion === 'surprised' || a.emotion === 'scared')) continue;
    b = Math.max(b, shape(f - onTwos(a.f) + 2));
  }
  return b;
};

export const mouthAt = (cues: Lipsync | undefined, sec: number): Mouth => {
  if (!cues) return 'X';
  for (const c of cues.mouthCues) if (sec >= c.start && sec < c.end) return c.value;
  return 'X';
};

export type CharacterFrame = {
  id: CharacterId; place: Place; view: View; flip: boolean; emotion: Emotion; mouth: Mouth; pose: Pose; blink: number;
  lookAt: Gaze; cup: boolean; vest: boolean; size: number; hold: string | null; attachments: AttachmentRef[]; speaking: boolean; motion: MotionName; sway: number;
};

/** انضغاط قصير يخفي تبديل الزاوية أو الاتجاه. */
const turnPop = (t: Track, f: number): number => {
  let s = 0;
  for (let i = 1; i < t.states.length; i++) {
    const a = t.states[i];
    const p = t.states[i - 1];
    const sharp = (a.emotion === 'surprised' || a.emotion === 'scared') && a.emotion !== p.emotion;
    if (a.view === p.view && a.flip === p.flip && !sharp) continue;
    const u = f - onTwos(a.f);
    s += u === -2 ? -0.02 : u === 0 ? -0.045 : u === 2 ? 0.01 : u === 4 ? 0.025 : u === 6 ? 0.01 : 0;
  }
  return s;
};

/** حالة الشخصية كاملة عند إطار من اللقطة. rawFrame يُقرَّب إلى زوجي. */
export const characterAt = (t: Track, rawFrame: number, all: Track[], bg: BackgroundDef, lipsync: Record<string, Lipsync> = {}, camera: Gaze = {x: WORLD_W / 2, y: WORLD_H / 2}): CharacterFrame => {
  const f = onTwos(rawFrame);
  const {spec, rig, cup, motion, view} = specAt(t, f);
  const {flip} = facing(t, f);
  const s = lastBy(t.states, f);
  const line = speakingLine(t.shot, f, t.id);
  const g = [f, f - 2, f - 4].map((x) => gazeRaw(t, Math.max(0, x), all, bg, camera));
  const gaze: Gaze = {x: g[0].x * 0.5 + g[1].x * 0.3 + g[2].x * 0.2, y: g[0].y * 0.5 + g[1].y * 0.3 + g[2].y * 0.2};
  const local: Gaze = {x: clamp(gaze.x * (flip ? -1 : 1), -1, 1), y: clamp(gaze.y, -1, 1)};
  const out: Spec = {...spec, squash: spec.squash + turnPop(t, f)};
  if (!HAS_GAZE.includes(motion.name)) out.head += view === 'front' ? local.x * 2.4 : clamp(local.y, -0.6, 0.6) * 5;
  if (line && !SPEECH_MOTIONS.includes(motion.name)) {
    // نبر الرأس عند الكلام فوق أي حركة أخرى.
    const u = f - (line.from - t.shot.from);
    const ph = random(`${line.id}/ph`) * 6;
    out.head += 1.7 * Math.sin(u * 0.36 + ph) * Math.sin(u * 0.13 + ph) * PROFILE[t.id].amp;
  }
  const sway = lag(t, f);
  out.secondary += sway * 1.3;
  const sec = line ? (f + 1 - (line.from - t.shot.from)) / FPS : 0;
  return {
    id: t.id, place: placeAt(t, f), view, flip, emotion: emotionOf(t, f), mouth: line ? mouthAt(lipsync[line.id], sec) : 'X',
    pose: holds(s) ? {...solve(rig, out, cup), handShapeR: 'fist'} : solve(rig, out, cup), blink: s.asleep ? 1 : blinkAt(t, f), lookAt: local, cup, vest: s.vest, size: sizeAt(t, f), hold: s.hold, attachments: s.attachments,
    speaking: line !== undefined, motion: motion.name, sway,
  };
};

export const ASPECT = WIDTH / HEIGHT;
