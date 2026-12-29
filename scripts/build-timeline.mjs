// يحسب timeline.json من script.json وshots.json ومدد الصوت الفعلية.
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadEngine, ROOT } from "./lib/engine.mjs";
import { args, duration, episodeArg, main, readJson } from "./lib/util.mjs";

const USAGE = `node scripts/build-timeline.mjs --episode <ep> [--dir episodes/<ep>] [--public audio] [--out timeline.json]
  --dir     مجلد script.json وshots.json
  --public  المجلد الذي فيه clean/<ep>/<line_id>.wav`;

main(async () => {
  const o = args({ episode: { type: "string" }, dir: { type: "string" }, public: { type: "string" }, out: { type: "string" } }, USAGE);
  const ep = episodeArg(o.episode, USAGE);
  const dir = path.resolve(ROOT, o.dir ?? path.join("episodes", ep));
  const pub = path.resolve(ROOT, o.public ?? "audio");
  const E = await loadEngine();

  const script = E.parseWith(E.scriptSchema, readJson(path.join(dir, "script.json")), "script.json");
  const shots = E.parseWith(E.shotsSchema, readJson(path.join(dir, "shots.json")), "shots.json");

  const { errors, warnings } = E.crossCheck(script, shots);
  const seconds = {};
  for (const l of script) {
    const f = path.join(pub, "clean", ep, `${l.id}.wav`);
    if (existsSync(f)) seconds[l.id] = duration(f);
    else errors.push(`لا ملف صوت للجملة ${l.id}: ${path.relative(ROOT, f)}`);
  }
  for (const s of shots) {
    const bg = E.BACKGROUNDS[s.background];
    if (!bg) errors.push(`اللقطة ${s.id}: لا خلفية باسم ${s.background}. المتاح: ${Object.keys(E.BACKGROUNDS).join("، ")}`);
    const props = [...s.props.map((p) => p.id), ...s.characters.flatMap((c) => [c, ...c.beats]).flatMap((c) => [...(c.hold ? [c.hold] : []), ...(c.attachments ?? []).map((a) => a.prop)])];
    for (const p of new Set(props)) if (!E.PROPS[p]) errors.push(`اللقطة ${s.id}: لا أداة باسم ${p}. المتاح: ${Object.keys(E.PROPS).join("، ")}`);
  }
  if (errors.length) throw new Error(`${errors.length} خطأ في ${ep}:\n  - ${errors.join("\n  - ")}`);

  const tl = E.buildTimeline(ep, script, shots, seconds);
  // تجربة كل لقطة: anchor أو lookAt أو focus خاطئ يظهر هنا لا أثناء التصدير.
  for (const s of tl.shots) {
    const bg = E.BACKGROUNDS[s.background];
    const tracks = s.characters.map((c) => E.buildTrack(s, c, bg));
    for (let f = 0; f < s.durationInFrames; f += 6) {
      E.cameraAt(s, f, tracks, bg);
      for (const t of tracks) E.characterAt(t, f, tracks, bg);
    }
    for (const p of s.props) if (p.anchor !== undefined) E.placeOf(bg, p);
  }
  const out = path.resolve(dir, o.out ?? "timeline.json");
  writeFileSync(out, `${JSON.stringify(tl, null, 1)}\n`);
  for (const w of warnings) console.warn(`[تنبيه] ${w}`);
  console.log(`${path.relative(ROOT, out)}: ${tl.scenes.length} مشهد، ${tl.shots.length} لقطة، ${script.length} جملة، ${tl.durationInFrames} إطاراً = ${(tl.durationInFrames / tl.fps).toFixed(2)} ثانية`);
  for (const s of tl.shots) console.log(`  ${s.id}  من ${s.from}  مدة ${s.durationInFrames}  [${s.lines.map((l) => l.id).join(" ")}]`);
});
