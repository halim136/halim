// يفحص ملف لقطات (ولو جزئياً) قبل اكتمال الصوت، ويجمع كل الأخطاء دفعة واحدة. مدة الجملة بلا صوت تُقدَّر من عدد كلماتها.
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadEngine, ROOT } from "./lib/engine.mjs";
import { args, duration, episodeArg, main, readJson } from "./lib/util.mjs";

const USAGE = "node scripts/check-shots.mjs --episode <ep> [--file shots.json] [--from 1 --to 11] [--out تقدير.json]";
/**
 * رؤوس مقصوصة: وجه يقطعه حد الإطار، أو جسد بلا رأس بجانب وجه ظاهر.
 * لقطة الأيدي والأغراض، التي لا وجه كاملاً فيها، لا تُحسب إلا إذا مرّ الحد في العينين أو الفم.
 */
const croppedHeads = (E, s, tracks, bg) => {
  const hits = {};
  let n = 0;
  for (let f = 4; f < s.durationInFrames; f += 6) {
    n++;
    const { view: v } = E.cameraAt(s, f, tracks, bg);
    const [w, l, t] = [v.h * (16 / 9), v.cx - (v.h * 8) / 9, v.cy - v.h / 2];
    const heads = tracks.map((k) => {
      const d = E.CHARACTERS[k.id];
      const p = E.placeAt(k, f);
      const ws = d.worldScale * E.sizeAt(k, f);
      const [r, y] = [d.headFrame.r * ws, p.y + d.headFrame.y * ws];
      // نسبة ما يظهر من الوجه أفقياً وعمودياً.
      const seen = (a, b, lo, hi) => Math.max(0, Math.min(b, hi) - Math.max(a, lo)) / (b - a);
      const [sx, sy] = [seen(p.x - r * 0.8, p.x + r * 0.8, l, l + w), seen(y - r * 0.8, y + r * 0.8, t, t + v.h)];
      const body = p.y > t && y < t && Math.min(p.x + r * 0.6, l + w) - Math.max(p.x - r * 0.6, l) > r * 0.4;
      return { id: k.id, seen: sx * sy, body };
    });
    const face = heads.some((h) => h.seen > 0.95);
    for (const h of heads) {
      const cut = h.seen > 0.12 && h.seen < 0.72;
      const headless = face && h.body && h.seen <= 0.12;
      if (cut || headless) (hits[h.id] ??= { cut: 0, headless: 0 })[cut ? "cut" : "headless"]++;
    }
  }
  return Object.entries(hits).flatMap(([id, h]) => Object.entries(h).filter(([, k]) => k / n > 0.2)
    .map(([kind, k]) => `${s.id}: ${id} ${kind === "cut" ? "وجهه مقصوص" : "جسد بلا رأس"} في ${Math.round((k / n) * 100)}% من اللقطة`));
};
/** ثوانٍ لكل كلمة، من قياس الأصوات المولّدة. */
const SECONDS_PER_WORD = 0.68;

main(async () => {
  const o = args({ episode: { type: "string" }, file: { type: "string" }, from: { type: "string" }, to: { type: "string" }, out: { type: "string" } }, USAGE);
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
      warnings.push(...croppedHeads(E, s, tracks, bg));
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
  if (tl && o.out) writeFileSync(path.resolve(ROOT, o.out), JSON.stringify(tl));
  if (errors.length) throw new Error(`${errors.length} خطأ:\n  - ${errors.join("\n  - ")}`);
});
