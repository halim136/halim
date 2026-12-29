// يفحص ملف لقطات (ولو جزئياً) قبل اكتمال الصوت، ويجمع كل الأخطاء دفعة واحدة. مدة الجملة بلا صوت تُقدَّر من عدد كلماتها.
import { existsSync } from "node:fs";
import path from "node:path";
import { loadEngine, ROOT } from "./lib/engine.mjs";
import { args, duration, episodeArg, main, readJson } from "./lib/util.mjs";

const USAGE = "node scripts/check-shots.mjs --episode <ep> [--file shots.json] [--from 1 --to 11]";
/** ثوانٍ لكل كلمة، من قياس الأصوات المولّدة. */
const SECONDS_PER_WORD = 0.68;

main(async () => {
  const o = args({ episode: { type: "string" }, file: { type: "string" }, from: { type: "string" }, to: { type: "string" } }, USAGE);
  const ep = episodeArg(o.episode, USAGE);
  const dir = path.join(ROOT, "episodes", ep);
  const E = await loadEngine();
  const [lo, hi] = [Number(o.from ?? 1), Number(o.to ?? 999)];
  const script = E.parseWith(E.scriptSchema, readJson(path.join(dir, "script.json")), "script.json").filter((l) => l.scene >= lo && l.scene <= hi);
  const raw = readJson(path.resolve(dir, o.file ?? "shots.json"));
  const errors = [];
  const shots = [];
  for (const [i, s] of raw.entries()) {
    try {
      shots.push(E.parseWith(E.shotsSchema, [s], s.id ?? `#${i}`)[0]);
    } catch (e) {
      errors.push(e.message);
    }
  }
  if (errors.length) throw new Error(`${errors.length} لقطة لا توافق المخطط:\n${errors.join("\n")}`);

  const { errors: cross, warnings } = E.crossCheck(script, shots);
  errors.push(...cross);
  const sound = (kind, id) => existsSync(path.join(ROOT, "audio", kind, `${id}.wav`));
  let real = 0;
  const seconds = Object.fromEntries(script.map((l) => {
    const f = path.join(ROOT, "audio", "clean", ep, `${l.id}.wav`);
    if (existsSync(f)) real++;
    return [l.id, existsSync(f) ? duration(f) : Math.max(0.8, l.text.split(/\s+/).length * SECONDS_PER_WORD)];
  }));
  for (const s of shots) {
    const e = (m) => errors.push(`${s.id}: ${m}`);
    if (!E.BACKGROUNDS[s.background]) e(`لا خلفية باسم ${s.background}`);
    if (s.music && !sound("music", s.music)) e(`لا موسيقى باسم ${s.music}`);
    for (const x of s.sfx) if (!sound("sfx", x.id)) e(`لا مؤثر باسم ${x.id}`);
    const states = s.characters.flatMap((c) => [c, ...c.beats].map((b) => ({ ...b, who: c.id })));
    for (const p of [...s.props.map((p) => p.id), ...states.flatMap((c) => [...(c.hold ? [c.hold] : []), ...(c.attachments ?? []).map((a) => a.prop)])]) if (!E.PROPS[p]) e(`لا أداة باسم ${p}`);
    if (s.background === "lake_dock") {
      for (const c of s.characters) if (c.vest !== true) e(`${c.id} بلا سترة على المرسى`);
      for (const c of states) {
        if (c.vest === false) e(`${c.who} يخلع السترة على المرسى`);
        if (["run", "jump", "fall"].includes(c.motion)) e(`${c.who}: ${c.motion} ممنوعة على المرسى`);
      }
    }
  }
  const known = shots.filter((s) => E.BACKGROUNDS[s.background]);
  const ids = new Set(known.flatMap((s) => s.lines));
  let tl;
  try {
    tl = E.buildTimeline(ep, script.filter((l) => ids.has(l.id)), known, seconds);
  } catch (e) {
    errors.push(`التوقيت: ${e.message}`);
  }
  // كل لقطة تُجرَّب وحدها، فيظهر كل مرسى أو نظر أو كاميرا خاطئة في تشغيل واحد.
  for (const s of tl?.shots ?? []) {
    try {
      const bg = E.BACKGROUNDS[s.background];
      const tracks = s.characters.map((c) => E.buildTrack(s, c, bg));
      for (let f = 0; f < s.durationInFrames; f += 6) {
        E.cameraAt(s, f, tracks, bg);
        for (const t of tracks) E.characterAt(t, f, tracks, bg);
      }
      for (const p of s.props) if (p.anchor !== undefined) E.placeOf(bg, p);
      for (const x of s.sfx) if (E.resolveAt(x.at, s) >= s.durationInFrames) errors.push(`${s.id}: المؤثر ${x.id} بعد نهاية اللقطة`);
    } catch (e) {
      errors.push(`${s.id}: ${e.message}`);
    }
  }
  for (const w of warnings) console.warn(`[تنبيه] ${w}`);
  if (tl) {
    for (const c of tl.scenes) console.log(`المشهد ${c.scene}: ${tl.shots.filter((s) => s.scene === c.scene).length} لقطة، ${(c.durationInFrames / 24).toFixed(1)} ث`);
    console.log(`المجموع: ${tl.shots.length} لقطة، ${(tl.durationInFrames / 24 / 60).toFixed(2)} دقيقة (${real} من ${script.length} جملة بصوت حقيقي، والباقي تقدير)`);
  }
  if (errors.length) throw new Error(`${errors.length} خطأ:\n  - ${errors.join("\n  - ")}`);
});
