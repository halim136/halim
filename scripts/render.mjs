// يصدّر كل مشهد وحده إلى out/<ep>/scenes ثم يدمجها إلى out/<ep>/video.mp4.
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";
import { loadEngine, ROOT } from "./lib/engine.mjs";
import { args, duration, episodeArg, fail, main, readJson, run } from "./lib/util.mjs";

const USAGE = `node scripts/render.mjs --episode <ep> [--scene <n>] [--preview] [--browser <path>]
  --scene         مشهد واحد. يُعاد دمج الحلقة إن وُجدت بقية المشاهد
  --preview       نصف الدقة وجودة أقل، إلى out/<ep>/preview
  --frames a-b    مدى إطارات من المشهد (للفحص، بلا دمج)
  --browser       مسار chrome-headless-shell، أو REMOTION_BROWSER في .env
  --concurrency   الافتراضي 2
  --public audio  --dir episodes/<ep>  --out out/<ep>  --no-captions  --no-names  --allow-missing-lipsync`;

main(async () => {
  const o = args({
    episode: { type: "string" }, scene: { type: "string" }, preview: { type: "boolean" }, frames: { type: "string" }, browser: { type: "string" },
    concurrency: { type: "string" }, public: { type: "string" }, dir: { type: "string" }, out: { type: "string" },
    "no-captions": { type: "boolean" }, "no-names": { type: "boolean" }, "allow-missing-lipsync": { type: "boolean" },
  }, USAGE);
  const ep = episodeArg(o.episode, USAGE);
  const pub = path.resolve(ROOT, o.public ?? "audio");
  const E = await loadEngine();
  const timeline = E.parseWith(E.timelineSchema, readJson(path.join(path.resolve(ROOT, o.dir ?? path.join("episodes", ep)), "timeline.json")), "timeline.json");
  const outDir = path.join(path.resolve(ROOT, o.out ?? path.join("out", ep)), ...(o.preview ? ["preview"] : []));
  const sceneDir = path.join(outDir, "scenes");
  mkdirSync(sceneDir, { recursive: true });
  const wanted = o.scene === undefined ? timeline.scenes : timeline.scenes.filter((s) => s.scene === Number(o.scene));
  if (!wanted.length) fail(`لا مشهد ${o.scene}. المتاح: ${timeline.scenes.map((s) => s.scene).join("، ")}`);
  let frameRange = null;
  if (o.frames) {
    const m = o.frames.match(/^(\d+)-(\d+)$/);
    if (!m || wanted.length !== 1) fail("--frames بصيغة a-b ومع --scene واحد");
    frameRange = [Number(m[1]), Number(m[2])];
  }
  const browserExecutable = o.browser || process.env.REMOTION_BROWSER || null;
  if (browserExecutable && !existsSync(browserExecutable)) fail(`المتصفح غير موجود: ${browserExecutable}`);
  const concurrency = Math.max(1, Number(o.concurrency ?? 2) || 2);

  console.log("تجميع المشروع...");
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: pub });
  // كل حزمة تنسخ مجلد الصوت (نحو 300 ميغابايت)، فتُحذف عند الخروج مهما كانت النتيجة.
  process.on("exit", () => rmSync(serveUrl, { recursive: true, force: true }));
  const browser = await openBrowser("chrome", { browserExecutable, logLevel: "error" });
  const sceneFile = (n) => path.join(sceneDir, `s${String(n).padStart(2, "0")}.mp4`);
  try {
    for (const s of wanted) {
      const inputProps = { episode: ep, scene: s.scene, captions: !o["no-captions"], names: !o["no-names"], strictLipsync: !o["allow-missing-lipsync"], timeline };
      const composition = await selectComposition({ serveUrl, id: "Episode", inputProps, puppeteerInstance: browser, browserExecutable, logLevel: "error" });
      const file = frameRange ? path.join(outDir, `s${s.scene}_${o.frames}.mp4`) : sceneFile(s.scene);
      const t0 = Date.now();
      let shown = -10;
      await renderMedia({
        composition, serveUrl, inputProps, outputLocation: file, codec: "h264", audioCodec: "aac", pixelFormat: "yuv420p", colorSpace: "bt709",
        crf: o.preview ? 28 : 17, x264Preset: o.preview ? "veryfast" : "medium", imageFormat: "jpeg", jpegQuality: o.preview ? 80 : 95,
        scale: o.preview ? 0.5 : 1, concurrency, frameRange, puppeteerInstance: browser, browserExecutable, logLevel: "error",
        onProgress: ({ progress }) => {
          const p = Math.floor(progress * 100);
          if (p >= shown + 10) { shown = p; console.log(`  مشهد ${s.scene}: ${p}%`); }
        },
      });
      const n = frameRange ? frameRange[1] - frameRange[0] + 1 : composition.durationInFrames;
      const sec = (Date.now() - t0) / 1000;
      console.log(`${path.relative(ROOT, file)}: ${n} إطاراً في ${sec.toFixed(1)} ث (${(n / sec).toFixed(1)} إطار/ث)`);
    }
  } finally {
    await browser.close({ silent: true });
  }
  if (frameRange) return;

  const all = timeline.scenes.map((s) => ({ s, f: sceneFile(s.scene) }));
  const missing = all.filter((x) => !existsSync(x.f)).map((x) => x.s.scene);
  if (missing.length) { console.log(`لم يُدمج: مشاهد ناقصة ${missing.join("، ")}`); return; }
  // مشهد قديم تغيّرت مدته يكسر التزامن، فيُكشف هنا.
  for (const { s, f } of all) {
    const n = Number(run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=nb_frames", "-of", "default=nw=1:nk=1", f]).stdout.trim());
    if (n !== s.durationInFrames) throw new Error(`المشهد ${s.scene} قديم: ${n} إطاراً والمطلوب ${s.durationInFrames}. أعد: --scene ${s.scene}`);
  }
  // الصورة تُدمج وحدها كي لا يزيحها ذيل AAC، والصوت يُقص بطول كل مشهد بالضبط.
  const tmp = mkdtempSync(path.join(tmpdir(), "concat-"));
  const out = path.join(outDir, "video.mp4");
  try {
    all.forEach((x, i) => run("ffmpeg", ["-y", "-v", "error", "-i", x.f, "-map", "0:v:0", "-c", "copy", path.join(tmp, `${i}.mp4`)]));
    const list = path.join(tmp, "list.txt");
    writeFileSync(list, all.map((_, i) => `file '${i}.mp4'`).join("\n"));
    const cut = all.map((x, i) => {
      const d = (x.s.durationInFrames / timeline.fps).toFixed(6);
      const fmt = "aformat=sample_rates=48000:channel_layouts=stereo";
      // مشهد بلا حوار (كالعنوان) لا مسار صوت فيه، فيُعوَّض بصمت.
      const hasAudio = run("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=index", "-of", "default=nw=1:nk=1", x.f]).stdout.trim() !== "";
      return `${hasAudio ? `[${i + 1}:a]apad` : "anullsrc=r=48000:cl=stereo"},atrim=0:${d},asetpts=PTS-STARTPTS,${fmt}[a${i}]`;
    });
    run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list, ...all.flatMap((x) => ["-i", x.f]),
      "-filter_complex", `${cut.join(";")};${all.map((_, i) => `[a${i}]`).join("")}concat=n=${all.length}:v=0:a=1[a]`,
      "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  console.log(`${path.relative(ROOT, out)}: ${duration(out).toFixed(2)} ث (صوت الحوار فقط). للمزج النهائي: npm run mix -- --episode ${ep}`);
});
