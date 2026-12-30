/** مقطع عمودي 1080×1920: يعيد رسم لقطات الحلقة بلا ترجمتها، بكادر يتبع المتكلم أو التجربة، وترجمة عمودية تحته. */
import type {FC} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import {backgroundOf, buildTracks, Scene} from '../engine/Scene';
import {cameraAt} from '../engine/camera';
import {SPEAKERS} from '../engine/Captions';
import {visibleLength} from '../engine/captions-split';
import {FONT, FontGate} from '../engine/font';
import {FPS, HEIGHT, lipsyncSchema, parseWith, WIDTH} from '../engine/schema';
import type {Lipsync, Timeline, TimelineShot} from '../engine/schema';

export const SHORT = {width: 1080, height: 1920};
/** نافذة الصورة. ما تحت 1540 تغطيه أزرار Shorts وعنوان الفيديو، فلا نص هناك. */
const WIN = {top: 350, height: 920};
const INK = '#33252B';

/** مركز الكادر الأفقي بوحدات إطار الحلقة (0..1920)، ثابت أو ينزلق من قيمة إلى أخرى. */
type Crop = number | [number, number];
export type ShortSpec = {
  hook: string[];
  /** إطارات مطلقة من الحلقة، [بداية، نهاية). */
  segments: [number, number][];
  /** لكل لقطة: كادر لكل قطع كاميرا فيها بالترتيب. أو {at, crop} لقطع إضافي عند إطار من اللقطة. */
  crops: Record<string, (Crop | {at: number; crop: Crop}[])[]>;
  /** فواصل ترجمة يدوية [كلمة، إطار] لجملة لا يجوز كشف آخرها. */
  breaks?: Record<string, [number, number][]>;
  /** تنبيه ظاهر في الحلقة يلزم بقاؤه، بمعرّف اللقطة. */
  notes?: Record<string, string>;
};
export type ShortProps = {spec: ShortSpec; timeline?: Timeline; lipsync?: Record<string, Lipsync>};

export const shortFrames = (s: ShortSpec): number => s.segments.reduce((n, [a, b]) => n + b - a, 0);

export const shortMetadata: CalculateMetadataFunction<ShortProps> = async ({props, abortSignal}) => {
  if (!props.timeline) throw new Error('المقطع يحتاج timeline');
  const used = props.timeline.shots.filter((s) => props.spec.segments.some(([a, b]) => s.from < b && s.from + s.durationInFrames > a));
  const lipsync: Record<string, Lipsync> = {};
  await Promise.all(used.flatMap((s) => s.lines).map(async (l) => {
    const r = await fetch(staticFile(l.lipsync), {signal: abortSignal});
    if (!r.ok) throw new Error(`لا ملف Rhubarb: ${l.lipsync}`);
    lipsync[l.id] = parseWith(lipsyncSchema, await r.json(), l.lipsync);
  }));
  for (const s of used) if (!props.spec.crops[s.id]) throw new Error(`لا كادر للقطة ${s.id}`);
  return {durationInFrames: shortFrames(props.spec), fps: FPS, ...SHORT, props: {...props, timeline: {...props.timeline, shots: used}, lipsync}};
};

const MAX = 25;
/** يقسم النص إلى بطاقات من سطرين قصيرين، ويفضّل إنهاء البطاقة عند علامة ترقيم. */
const cardsOf = (words: string[]): string[][] => {
  const n = words.length;
  const len = (a: number, b: number): number => visibleLength(words.slice(a, b).join(' '));
  const best: {cost: number; cut: number}[] = Array.from({length: n + 1}, () => ({cost: Infinity, cut: 0}));
  best[0].cost = 0;
  const layout = (a: number, b: number): string[] | null => {
    if (len(a, b) <= MAX) return [words.slice(a, b).join(' ')];
    let pick: string[] | null = null;
    let gap = Infinity;
    for (let i = a + 1; i < b; i++) {
      const g = Math.abs(len(a, i) - len(i, b)) - (/[.!؟،:…]$/.test(words[i - 1]) ? 14 : 0);
      if (len(a, i) > MAX || len(i, b) > MAX || g >= gap) continue;
      gap = g;
      pick = [words.slice(a, i).join(' '), words.slice(i, b).join(' ')];
    }
    return pick;
  };
  for (let b = 1; b <= n; b++) for (let a = 0; a < b; a++) if (best[a].cost < Infinity && layout(a, b)) {
    const end = /[.!؟…]$/.test(words[b - 1]) ? 0 : /،$/.test(words[b - 1]) ? 4 : 14;
    const cost = best[a].cost + 10 + end + Math.max(0, 12 - len(a, b)) * 0.8;
    if (cost < best[b].cost) best[b] = {cost, cut: a};
  }
  const out: string[][] = [];
  for (let b = n; b > 0; b = best[b].cut) out.unshift(layout(best[b].cut, b) ?? [words.slice(best[b].cut, b).join(' ')]);
  return out;
};

const Caption: FC<{shot: TimelineShot; frame: number; spec: ShortSpec}> = ({shot, frame, spec}) => {
  const i = shot.lines.findIndex((l, k) => {
    const f0 = l.from - shot.from;
    const next = shot.lines[k + 1] ? shot.lines[k + 1].from - shot.from : shot.durationInFrames;
    return frame >= f0 && frame < Math.min(next, f0 + l.durationInFrames + 6);
  });
  if (i < 0) return null;
  const line = shot.lines[i];
  const words = line.text.trim().split(/\s+/);
  const marks: [number, number][] = [[0, 0], ...(spec.breaks?.[line.id] ?? shot.captionBreaks[line.id] ?? []), [words.length, line.durationInFrames]];
  const cards = marks.slice(0, -1).flatMap(([w, f], k) => {
    const [w1, f1] = marks[k + 1];
    const list = cardsOf(words.slice(w, w1));
    const size = list.map((c) => visibleLength(c.join('')));
    const sum = size.reduce((a, b) => a + b, 0);
    let t = 0;
    return list.map((lines, j) => {
      const from = f + ((f1 - f) * t) / sum;
      t += size[j];
      return {lines, from};
    });
  });
  const f = frame - (line.from - shot.from);
  const card = [...cards].reverse().find((c) => f >= c.from) ?? cards[0];
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: WIN.top + WIN.height + 14, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', fontFamily: FONT, letterSpacing: 0, whiteSpace: 'nowrap'}}>
      <div style={{fontWeight: 800, fontSize: 42, lineHeight: '54px', color: INK, background: SPEAKERS[line.character].color, borderRadius: 40, padding: '2px 34px 6px', border: `4px solid ${INK}`}}>{SPEAKERS[line.character].name}</div>
      <div style={{fontWeight: 800, fontSize: 72, lineHeight: '92px', color: '#FFFBF0', marginTop: 16}}>{card.lines.map((t, n) => <div key={n}>{t}</div>)}</div>
    </div>
  );
};

const cropAt = (spec: ShortSpec, shot: TimelineShot, f: number): number => {
  const bg = backgroundOf(shot.background);
  const index = cameraAt(shot, f, buildTracks(shot, bg), bg).index;
  const list = spec.crops[shot.id];
  const entry = list[Math.min(index, list.length - 1)];
  let crop: Crop;
  let [a, b] = [0, shot.durationInFrames];
  if (typeof entry === 'object' && typeof entry[0] === 'object') {
    const steps = entry as {at: number; crop: Crop}[];
    const k = Math.max(0, steps.filter((s) => f >= s.at).length - 1);
    crop = steps[k].crop;
    a = steps[k].at;
    b = steps[k + 1]?.at ?? b;
  } else crop = entry as Crop;
  if (typeof crop === 'number') return crop;
  const u = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return crop[0] + (crop[1] - crop[0]) * u * u * (3 - 2 * u);
};

const Waves: FC<{frame: number}> = ({frame}) => (
  <svg width={1080} height={390} viewBox="0 0 1080 390" style={{position: 'absolute', left: 0, bottom: 0}}>
    {[['#2E7F97', 40, 0.7], ['#4E9DB5', 110, -0.5], ['#6DB4C8', 190, 0.35]].map(([c, y, v], i) => {
      const d = Array.from({length: 28}, (_, k) => `${k ? 'L' : 'M'}${k * 40} ${(Number(y) + Math.sin(k * 0.62 + i * 2 + (frame * Number(v)) / 12) * 16).toFixed(1)}`).join(' ');
      return <path key={i} d={`${d} L1080 390 L0 390 Z`} fill={String(c)} />;
    })}
  </svg>
);

export const Short: FC<ShortProps> = ({spec, timeline, lipsync = {}}) => {
  const frame = useCurrentFrame();
  if (!timeline) return null;
  let left = frame;
  let abs = spec.segments[0][0];
  for (const [a, b] of spec.segments) {
    abs = a + Math.min(left, b - a - 1);
    if (left < b - a) break;
    left -= b - a;
  }
  const shot = timeline.shots.find((s) => abs >= s.from && abs < s.from + s.durationInFrames)!;
  const f = abs - shot.from;
  const sceneFrom = timeline.scenes.find((s) => s.scene === shot.scene)!.from;
  const scale = WIN.height / HEIGHT;
  const half = SHORT.width / scale / 2;
  const cx = Math.min(WIDTH - half, Math.max(half, cropAt(spec, shot, f)));
  const note = spec.notes?.[shot.id];
  return (
    <FontGate>
      <AbsoluteFill dir="rtl" lang="ar" style={{background: '#1F4E63', direction: 'rtl', overflow: 'hidden'}}>
        <Waves frame={frame} />
        <div style={{position: 'absolute', left: 50, right: 50, top: 60, height: WIN.top - 80, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 96, lineHeight: '124px', letterSpacing: 0, whiteSpace: 'nowrap', color: '#FFD257'}}>
          {spec.hook.map((t, i) => <div key={i} style={i ? {color: '#FFFBF0'} : undefined}>{t}</div>)}
        </div>
        <div dir="ltr" style={{position: 'absolute', left: 0, top: WIN.top, width: SHORT.width, height: WIN.height, overflow: 'hidden', boxShadow: `0 0 0 8px ${INK}`}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: WIDTH, height: HEIGHT, transformOrigin: '0 0', transform: `scale(${scale}) translate(${(half - cx).toFixed(2)}px, 0)`}}>
            <Scene shot={shot} frame={f} sceneFrame={abs - sceneFrom} lipsync={lipsync} />
          </div>
          {note ? <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 22, display: 'flex', justifyContent: 'center'}}><div style={{background: '#FFF6DF', border: `5px solid ${INK}`, color: INK, borderRadius: 50, padding: '0 34px 4px', fontFamily: FONT, fontWeight: 600, fontSize: 48, lineHeight: '68px', letterSpacing: 0}}>{note}</div></div> : null}
        </div>
        <Caption shot={shot} frame={f} spec={spec} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 54, letterSpacing: 0, color: '#FFFBF0'}}>وادي الوهاميش</div>
      </AbsoluteFill>
    </FontGate>
  );
};
