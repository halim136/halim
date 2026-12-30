// الفحوص الآلية (القسم 8). الفحص البصري عمل qa-reviewer.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadEngine, ROOT } from "./lib/engine.mjs";
import { args, episodeArg, findAudio, loudness, main, readJson, run } from "./lib/util.mjs";

const USAGE = `node scripts/qa.mjs --episode <ep> [--target 600] [--tolerance 30] [--file out/<ep>/final.mp4] [--public audio] [--dir episodes/<ep>]
  --target 0  يتخطى فحص المدة المستهدفة ويكتفي بمطابقة timeline`;

/** قراءة CSV بحقول بين علامتي اقتباس. */
const csv = (text) => {
  const rows = [[""]];
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const row = rows[rows.length - 1];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { row[row.length - 1] += '"'; i++; }
      else if (c === '"') q = false;
      else row[row.length - 1] += c;
    } else if (c === '"') q = true;
    else if (c === ",") row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  return rows.filter((r) => r.some((x) => x));
};
const globRe = (g) => new RegExp(`^${g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*")}$`);

main(async () => {
  const o = args({
    episode: { type: "string" }, target: { type: "string" }, tolerance: { type: "string" }, file: { type: "string" },
    public: { type: "string" }, dir: { type: "string" },
  }, USAGE);
  const ep = episodeArg(o.episode, USAGE);
  // الهدف 600 ث، إلا إن حدّد state/<ep>.json قيمة target_seconds (0 يتخطى الفحص).
  const stateFile = path.join(ROOT, "state", `${ep}.json`);
  const target = Number(o.target ?? (existsSync(stateFile) ? readJson(stateFile).target_seconds : undefined) ?? 600);
  const tol = Number(o.tolerance ?? 30);
  const pub = path.resolve(ROOT, o.public ?? "audio");
  const dir = path.resolve(ROOT, o.dir ?? path.join("episodes", ep));
  const file = path.resolve(ROOT, o.file ?? path.join("out", ep, "final.mp4"));
  const E = await loadEngine();
  const results = [];
  const check = (name, ok, detail = "", level = "حرجة") => results.push({ name, ok: Boolean(ok), detail, level });

  const script = E.parseWith(E.scriptSchema, readJson(path.join(dir, "script.json")), "script.json");
  const tl = E.parseWith(E.timelineSchema, readJson(path.join(dir, "timeline.json")), "timeline.json");
  const expected = tl.durationInFrames / tl.fps;

  // الجمل: صوت وRhubarb ولقطة واحدة
  const placed = tl.shots.flatMap((s) => s.lines);
  const bad = [];
  for (const l of script) {
    const t = placed.filter((x) => x.id === l.id);
    if (t.length !== 1) bad.push(`${l.id}: في ${t.length} لقطة`);
    else if (t[0].text !== l.text) bad.push(`${l.id}: النص تغيّر بعد بناء timeline`);
    if (!existsSync(path.join(pub, "clean", ep, `${l.id}.wav`))) bad.push(`${l.id}: لا صوت`);
    const ls = path.join(pub, "lipsync", ep, `${l.id}.json`);
    if (!existsSync(ls)) bad.push(`${l.id}: لا ملف Rhubarb`);
    else {
      const r = E.lipsyncSchema.safeParse(readJson(ls));
      if (!r.success) bad.push(`${l.id}: ملف Rhubarb غير صالح`);
      else if (t[0] && Math.abs(r.data.metadata.duration - t[0].seconds) > 0.1) bad.push(`${l.id}: Rhubarb لصوت قديم`);
    }
  }
  check("كل جملة لها صوت وRhubarb ولقطة", bad.length === 0, bad.join("؛ ") || `${script.length} جملة`);

  // التراخيص
  const lic = path.join(ROOT, "licenses.csv");
  const rows = existsSync(lic) ? csv(readFileSync(lic, "utf8")) : [];
  const [head = [], ...body] = rows;
  const col = (n) => head.indexOf(n);
  const entries = body.flatMap((r) => (r[col("file")] ?? "").split(";").map((g) => ({ re: globRe(g.trim()), ok: (r[col("commercial_ok")] ?? "").trim().toLowerCase() === "yes" })));
  const rel = (f) => path.relative(ROOT, f).split(path.sep).join("/");
  const used = placed.map((l) => path.join(pub, "clean", ep, `${l.id}.wav`));
  const lost = [];
  for (const [kind, ids] of [["sfx", tl.shots.flatMap((s) => s.sfx.map((x) => x.id))], ["music", tl.shots.map((s) => s.music).filter(Boolean)]]) {
    for (const id of new Set(ids)) try { used.push(findAudio(path.join(pub, kind), id)); } catch (e) { lost.push(e.message); }
  }
  check("لا مؤثر أو موسيقى ناقصة", lost.length === 0, lost.join("؛ "));
  // الحوار المنظَّف مشتق من audio/raw، فيقبل رخصة أصله.
  const licensed = (f) => [rel(f), rel(f).replace("audio/clean/", "audio/raw/")].some((p) => entries.some((e) => e.ok && e.re.test(p)));
  const un = used.filter((f) => !licensed(f)).map(rel);
  check("كل ملف مستعمل في licenses.csv برخصة تجارية", un.length === 0, un.length ? `${un.length} بلا رخصة: ${un.slice(0, 5).join("، ")}` : `${used.length} ملف`);

  // الفيديو
  check("ملف الفيديو موجود", existsSync(file), rel(file));
  if (existsSync(file)) {
    const info = JSON.parse(run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", file]).stdout);
    const v = info.streams.find((s) => s.codec_type === "video");
    const a = info.streams.find((s) => s.codec_type === "audio");
    const dur = Number(info.format.duration);
    check("الدقة 1920×1080", v?.width === 1920 && v?.height === 1080, `${v?.width}×${v?.height}`);
    check("24fps", v?.r_frame_rate === "24/1", v?.r_frame_rate);
    check("المدة تطابق timeline", Math.abs(dur - expected) < 0.15, `${dur.toFixed(2)} ث، والمتوقع ${expected.toFixed(2)}`);
    if (target > 0) check(`المدة ${target} ±${tol} ث`, Math.abs(dur - target) <= tol, `${dur.toFixed(2)} ث`);
    check("مسار صوت موجود", a, a?.codec_name);

    const shotAt = (sec) => tl.shots.find((s) => sec * tl.fps >= s.from - 1 && sec * tl.fps < s.from + s.durationInFrames);
    const inside = (from, to, flag) => tl.shots.filter((s) => s.from / tl.fps < to && (s.from + s.durationInFrames) / tl.fps > from).some((s) => s[flag]);
    const log = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-vf", "scale=480:-2,blackdetect=d=0.04:pix_th=0.06:pic_th=0.98", ...(a ? ["-af", "silencedetect=n=-45dB:d=3"] : ["-an"]), "-f", "null", "-"]).stderr;
    const black = [...log.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]).filter(([x, y]) => !inside(x, y, "allowBlack"));
    // التلاشي المقصود في أول لقطة fade أو آخر لقطة fadeOut لا يُعد خطأ.
    const near = (sec) => tl.shots.some((s) => (s.transition === "fade" && Math.abs(sec - s.from / tl.fps) < s.transitionFrames / tl.fps) || (s.fadeOut > 0 && Math.abs(sec - (s.from + s.durationInFrames) / tl.fps) <= s.fadeOut / tl.fps));
    const realBlack = black.filter(([x, y]) => !(near(x) && near(y)));
    check("لا إطارات سوداء", realBlack.length === 0, realBlack.map(([x, y]) => `${x.toFixed(2)}-${y.toFixed(2)} (${shotAt(x)?.id})`).join("؛ "));
    if (a) {
      const st = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, Number(m[1])));
      const en = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
      const quiet = st.map((x, i) => [x, en[i] ?? dur]).filter(([x, y]) => !inside(x, y, "allowSilence"));
      check("لا صمت يتجاوز 3 ثوانٍ", quiet.length === 0, quiet.map(([x, y]) => `${x.toFixed(1)}-${y.toFixed(1)} (${shotAt(x)?.id})`).join("؛ "), "مهمة");
      const m = loudness(file);
      check("المستوى -14 LUFS ±1", Math.abs(Number(m.input_i) + 14) <= 1, `${m.input_i} LUFS`);
      check("الذروة ≤ -1 dBTP", Number(m.input_tp) <= -1, `${m.input_tp} dBTP`);
    }
  }

  const failed = results.filter((r) => !r.ok);
  for (const r of results) console.log(`${r.ok ? "[نجح]" : `[فشل: ${r.level}]`} ${r.name}${r.detail ? `: ${r.detail}` : ""}`);
  const out = path.join(ROOT, "out", ep, "qa-auto.json");
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify({ episode: ep, file: rel(file), passed: failed.length === 0, results }, null, 1)}\n`);
  console.log(`\n${results.length - failed.length}/${results.length} نجح. التقرير: ${rel(out)}`);
  process.exitCode = failed.length ? 1 : 0;
});
