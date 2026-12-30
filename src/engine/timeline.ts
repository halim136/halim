/** حساب التوقيت من مدد الصوت الفعلية. دوال نقية بلا قراءة ملفات. */
import {FPS, HEIGHT, parseWith, timelineSchema, WIDTH} from './schema';
import type {At, ScriptLine, Shot, Timeline, TimelineLine, TimelineShot} from './schema';

/** لحظة داخل اللقطة بالإطارات من أولها. */
export const resolveAt = (at: At, shot: Pick<TimelineShot, 'id' | 'from' | 'lines'>): number => {
  if (typeof at === 'number') return at;
  const l = shot.lines.find((x) => x.id === at.line);
  if (!l) throw new Error(`اللقطة ${shot.id}: الجملة ${at.line} ليست فيها`);
  return Math.max(0, l.from - shot.from + (at.edge === 'end' ? l.durationInFrames : 0) + at.offset);
};

const dupes = (ids: string[]): string[] => [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];

/** أخطاء الربط بين السيناريو واللقطات. */
export const crossCheck = (script: ScriptLine[], shots: Shot[]): {errors: string[]; warnings: string[]} => {
  const errors: string[] = [];
  const warnings: string[] = [];
  for (const d of dupes(script.map((l) => l.id))) errors.push(`جملة مكررة في script.json: ${d}`);
  for (const d of dupes(shots.map((s) => s.id))) errors.push(`لقطة مكررة في shots.json: ${d}`);
  const byId = new Map(script.map((l) => [l.id, l]));
  const used = shots.flatMap((s) => s.lines);
  for (const d of dupes(used)) errors.push(`الجملة ${d} في أكثر من لقطة: ${shots.filter((s) => s.lines.includes(d)).map((s) => s.id).join('، ')}`);
  for (const l of script) if (!used.includes(l.id)) errors.push(`الجملة ${l.id} ليست في أي لقطة`);
  for (const s of shots) {
    for (const lid of s.lines) {
      const l = byId.get(lid);
      if (!l) errors.push(`اللقطة ${s.id}: الجملة ${lid} غير موجودة في script.json`);
      else if (l.scene !== s.scene) errors.push(`اللقطة ${s.id} في المشهد ${s.scene} وجملتها ${lid} في المشهد ${l.scene}`);
      else if (!s.characters.some((c) => c.id === l.character)) warnings.push(`اللقطة ${s.id}: المتكلم ${l.character} خارج الصورة (${lid})`);
    }
  }
  const order = script.map((l) => l.id).filter((x) => used.includes(x));
  if (errors.length === 0 && order.some((x, i) => used[i] !== x)) errors.push('ترتيب الجمل في shots.json يخالف script.json');
  shots.forEach((s, i) => {
    if (i > 0 && s.scene < shots[i - 1].scene) errors.push(`اللقطة ${s.id}: المشهد ${s.scene} بعد المشهد ${shots[i - 1].scene}`);
  });
  return {errors, warnings};
};

export const buildTimeline = (episode: string, script: ScriptLine[], shots: Shot[], seconds: Record<string, number>): Timeline => {
  const {errors} = crossCheck(script, shots);
  for (const l of script) if (!(seconds[l.id] > 0)) errors.push(`لا ملف صوت للجملة ${l.id}`);
  if (errors.length) throw new Error(errors.join('\n'));
  const byId = new Map(script.map((l) => [l.id, l]));
  let t = 0;
  const out: TimelineShot[] = shots.map((s) => {
    const from = t;
    t += s.leadFrames;
    const lines: TimelineLine[] = s.lines.map((lid, i) => {
      const l = byId.get(lid)!;
      if (i > 0) t += s.gapFrames;
      const d = Math.ceil(seconds[lid] * FPS);
      const line = {id: lid, from: t, durationInFrames: d, character: l.character, text: l.text, emotion: l.emotion, seconds: seconds[lid], audio: `clean/${episode}/${lid}.wav`, lipsync: `lipsync/${episode}/${lid}.json`};
      t += d;
      return line;
    });
    t += s.padFrames;
    return {...s, from, durationInFrames: t - from, lines};
  });
  const nums = [...new Set(out.map((s) => s.scene))];
  const scenes = nums.map((scene) => {
    const m = out.filter((s) => s.scene === scene);
    const last = m[m.length - 1];
    return {scene, from: m[0].from, durationInFrames: last.from + last.durationInFrames - m[0].from};
  });
  const tl = parseWith(timelineSchema, {version: 1, episode, fps: FPS, width: WIDTH, height: HEIGHT, durationInFrames: t, scenes, shots: out}, 'timeline.json');
  for (const s of tl.shots) checkTimes(s);
  return tl;
};

/** كل لحظات اللقطة تقع داخلها. */
const checkTimes = (s: TimelineShot): void => {
  const all: [string, At | undefined][] = [
    ...s.cuts.map((c) => ['cuts', c.at] as [string, At]),
    ...s.sfx.map((c) => ['sfx', c.at] as [string, At]),
    ...s.titles.map((c) => ['titles', c.at] as [string, At]),
    ...s.props.flatMap((p) => [['props', p.from], ['props', p.until]] as [string, At | undefined][]),
    ...s.characters.flatMap((c) => [...c.beats.map((b) => [`${c.id}.beats`, b.at] as [string, At]), [`${c.id}.enter`, c.enter?.at], [`${c.id}.exit`, c.exit?.at]] as [string, At | undefined][]),
  ];
  for (const [w, at] of all) {
    if (at === undefined) continue;
    const f = resolveAt(at, s);
    if (f >= s.durationInFrames) throw new Error(`اللقطة ${s.id}: ${w} عند الإطار ${f} خارج مدتها ${s.durationInFrames}`);
  }
};
