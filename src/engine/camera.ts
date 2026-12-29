/** الكاميرا: كل إطار. تأطير بحسب الحجم والهدف، وparallax، وحدود لا تكشف حافة العالم. */
import {random} from 'remotion';
import type {BackgroundDef} from '../backgrounds/types';
import {CHARACTERS} from '../characters';
import {clamp, lerp, smooth} from '../motions';
import type {Camera, Focus, TimelineShot} from './schema';
import {resolveAt} from './timeline';
import {ASPECT, placeAt, sizeAt, WORLD_H, WORLD_W} from './track';
import type {Track} from './track';

/** مركز الإطار وارتفاعه بوحدات العالم. العرض = h × 16/9. */
export type Framing = {cx: number; cy: number; h: number};
type Size = Camera['from'];

/** يبقي الإطار كله داخل العالم. */
export const clampFraming = (f: Framing): Framing => {
  const h = clamp(f.h, 90, WORLD_H);
  const w = h * ASPECT;
  return {h, cx: clamp(f.cx, w / 2, WORLD_W - w / 2), cy: clamp(f.cy, h / 2, WORLD_H - h / 2)};
};

type Subject = {x: number; half: number; top: number; bottom: number; headY: number; headR: number; dir: number};
const subjectOf = (ref: string, tracks: Track[], bg: BackgroundDef, at: (t: Track) => number): Subject => {
  const t = tracks.find((k) => k.id === ref);
  if (t) {
    const d = CHARACTERS[t.id];
    const p = placeAt(t, at(t));
    const ws = d.worldScale * sizeAt(t, at(t));
    const st = t.states[t.states.length - 1];
    return {
      x: p.x, half: d.height * ws * 0.22, top: p.y - (d.height + (d.overhead ?? 0)) * ws, bottom: p.y,
      headY: p.y + d.headFrame.y * ws, headR: d.headFrame.r * ws, dir: st.view === 'front' ? 0 : st.flip ? -1 : 1,
    };
  }
  const a = bg.anchors[ref];
  if (!a) throw new Error(`كاميرا: focus "${ref}" ليس شخصية في اللقطة ولا anchor في ${bg.id}. المتاح: ${[...tracks.map((k) => k.id), ...Object.keys(bg.anchors)].join('، ')}`);
  return {x: a.x, half: 160, top: a.y - 420, bottom: a.y, headY: a.y - 200, headR: 170, dir: 0};
};

/** الهدف الافتراضي: المتكلم الأول إن ظهر، وإلا أول شخصية. */
const defaultFocus = (shot: TimelineShot, tracks: Track[]): string[] => {
  const sp = shot.lines.map((l) => l.character).find((c) => tracks.some((t) => t.id === c));
  return sp ? [sp] : tracks.slice(0, 1).map((t) => t.id);
};

export const frameSubjects = (size: Size, subs: Subject[]): Framing => {
  if (size === 'wide' || subs.length === 0) return {cx: WORLD_W / 2, cy: WORLD_H / 2, h: WORLD_H};
  const s = subs[0];
  if (size === 'two_shot' || subs.length > 1) {
    const l = Math.min(...subs.map((k) => k.x - k.half));
    const r = Math.max(...subs.map((k) => k.x + k.half));
    const top = Math.min(...subs.map((k) => k.top));
    const low = Math.max(...subs.map((k) => k.headY + k.headR * 1.5));
    const k = size === 'close' || size === 'extreme_close' ? 1.02 : 1.14;
    const h = Math.max(((r - l) / ASPECT) * k, (low - top) * 1.3, 320);
    return {cx: (l + r) / 2, cy: top - 0.08 * h + h / 2, h};
  }
  const tall = s.bottom - s.top;
  if (size === 'medium') {
    // وهموش كبير: رأسه جسمه، فيظهر كاملاً والترجمة تحت قدميه.
    if (s.headR * 2 > tall * 0.8 && tall > 340) {
      const h = tall * 1.35;
      return {cx: s.x + s.dir * 0.07 * h * ASPECT, cy: s.bottom + 0.2 * h - h / 2, h};
    }
    const h = Math.max(tall * 0.84, 340);
    return {cx: s.x + s.dir * 0.07 * h * ASPECT, cy: h > tall ? s.bottom - tall / 2 + 0.05 * h : s.top - 0.09 * h + h / 2, h};
  }
  const h = size === 'close' ? Math.max(s.headR * 3, 235) : Math.max(s.headR * 2, 160);
  return {cx: s.x + s.dir * 0.05 * h * ASPECT, cy: s.headY + (size === 'close' ? 0.08 : 0.07) * h, h};
};

type Seg = {f0: number; f1: number; cam: Camera};
const segments = (shot: TimelineShot): Seg[] => {
  const cuts = shot.cuts.map((c) => ({f0: resolveAt(c.at, shot), cam: c.camera})).sort((a, b) => a.f0 - b.f0);
  const list = [{f0: 0, cam: shot.camera}, ...cuts];
  return list.map((s, i) => ({...s, f1: list[i + 1]?.f0 ?? shot.durationInFrames}));
};

const framing = (shot: TimelineShot, seg: Seg, size: Size, focus: Focus | undefined, tracks: Track[], bg: BackgroundDef, f: number | null): Framing => {
  if (typeof focus === 'object' && !Array.isArray(focus)) {
    const h = focus.h ?? {wide: WORLD_H, two_shot: 1000, medium: 760, close: 480, extreme_close: 280}[size];
    return {cx: focus.x + (seg.cam.dx ?? 0), cy: focus.y + (seg.cam.dy ?? 0), h};
  }
  const refs = focus === undefined ? (size === 'two_shot' ? tracks.map((t) => t.id as string) : defaultFocus(shot, tracks)) : Array.isArray(focus) ? focus : [focus];
  // الكاميرا الثابتة تؤطر موضع الوصول، لا موضع الدخول ولا الخروج.
  const at = (t: Track): number => (f !== null ? f : Math.min(seg.f1, t.exitAt));
  const r = frameSubjects(size, refs.map((k) => subjectOf(k, tracks, bg, at)));
  return {...r, cx: r.cx + (seg.cam.dx ?? 0), cy: r.cy + (seg.cam.dy ?? 0)};
};

const segAt = (shot: TimelineShot, f: number): Seg => {
  const all = segments(shot);
  return [...all].reverse().find((s) => f >= s.f0) ?? all[0];
};

/** تأطير المقطع عند تقدم u، قبل الاهتزاز. */
const at = (shot: TimelineShot, seg: Seg, u: number, f: number, tracks: Track[], bg: BackgroundDef): Framing => {
  const c = seg.cam;
  const follow = c.move === 'follow';
  const ff = follow ? f : null;
  const a0 = framing(shot, seg, c.from, c.focus, tracks, bg, ff);
  const b0 = framing(shot, seg, c.to ?? c.from, c.toFocus ?? c.focus, tracks, bg, ff);
  let [a, b] = [clampFraming(a0), clampFraming(b0)];
  if (follow) {
    // متوسط متأخر لموضع الهدف، فتلحق الكاميرا ولا تلتصق.
    const avg = (size: Size): number => {
      let s = 0;
      for (let i = 0; i < 9; i++) s += framing(shot, seg, size, c.focus, tracks, bg, Math.max(seg.f0, f + 4 - i * 2)).cx;
      return s / 9;
    };
    a = clampFraming({...a0, cx: avg(c.from)});
    b = clampFraming({...b0, cx: avg(c.to ?? c.from)});
  }
  const h = a.h * Math.pow(b.h / a.h, u);
  // المركز يتبع التكبير، فيبقى الهدف ثابتاً على الشاشة أثناء الاقتراب.
  const w = Math.abs(a.h - b.h) > a.h * 0.03 ? (a.h - h) / (a.h - b.h) : u;
  return clampFraming({cx: lerp(a.cx, b.cx, w), cy: lerp(a.cy, b.cy, w), h});
};

const noise = (seed: string, f: number): number => {
  const p = (k: number): number => random(`${seed}/${k}`) * Math.PI * 2;
  return 0.6 * Math.sin(f * 1.35 + p(1)) + 0.4 * Math.sin(f * 2.3 + p(2));
};

export type CameraState = {view: Framing; /** مرجع parallax: التأطير في منتصف الحركة، وعنده تنطبق الطبقات كما رُسمت. */ ref: Framing; index: number};

export const cameraAt = (shot: TimelineShot, f: number, tracks: Track[], bg: BackgroundDef): CameraState => {
  const seg = segAt(shot, f);
  const c = seg.cam;
  const delay = c.delay ?? 0;
  const len = Math.max(1, c.frames ?? seg.f1 - seg.f0 - delay);
  const moving = c.move !== 'static' && (c.move !== 'shake' || c.to !== undefined);
  const u = moving ? smooth((f - seg.f0 - delay) / len) : 0;
  let view = at(shot, seg, u, f, tracks, bg);
  const ref = at(shot, seg, moving ? 0.5 : 0, c.move === 'follow' ? (seg.f0 + seg.f1) / 2 : f, tracks, bg);
  if (c.move === 'shake') {
    const t = f - seg.f0 - delay;
    const n = c.frames ?? 16;
    const k = t >= 0 && t < n ? Math.pow(1 - t / n, 1.5) : 0;
    const h = Math.min(view.h, WORLD_H * 0.97);
    view = clampFraming({h, cx: view.cx + noise(`${shot.id}/x`, t) * k * h * 0.012, cy: view.cy + noise(`${shot.id}/y`, t) * k * h * 0.012});
  }
  return {view, ref, index: segments(shot).findIndex((s) => s.f0 === seg.f0)};
};

/** تأطير طبقة بعمقها: تتحرك depth من إزاحة الكاميرا عن مرجعها، ولا تكشف حافتها. */
export const layerFraming = (cam: CameraState, depth: number): Framing => {
  if (depth === 1) return cam.view;
  const {view, ref} = cam;
  return clampFraming({
    cx: ref.cx + (view.cx - ref.cx) * depth,
    cy: ref.cy + (view.cy - ref.cy) * depth,
    h: ref.h * Math.pow(view.h / ref.h, 0.5 + 0.5 * depth),
  });
};

export const edgesFor = (shot: TimelineShot, bg: BackgroundDef, still: Track[], f: number): {left: number; right: number} => {
  const {view} = cameraAt(shot, f, still, bg);
  const w = (view.h * ASPECT) / 2;
  return {left: view.cx - w, right: view.cx + w};
};
