// يصدّر الصور المصغّرة والمقاطع العمودية من src/publish إلى out/<ep>/publish. لا يكتب خارج هذا المجلد.
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { ROOT } from "./lib/engine.mjs";
import { args, duration, episodeArg, fail, loudness, main, run } from "./lib/util.mjs";

const USAGE = `node scripts/publish-media.mjs --episode <ep> [--thumbs] [--shorts] [--only <n>] [--stills 0,48,96] [--out out/<ep>/publish]
  بلا --thumbs ولا --shorts: الاثنان معاً
  --stills   صور فحص من المقطع عند إطارات محددة، بلا تصدير الفيديو
  صوت المقاطع مقصوص من out/<ep>/final.mp4 ومطبّع إلى -14 LUFS`;
const COUNT = 3;
const MAX_THUMB = 2 * 1024 * 1024;

main(async () => {
  const o = args({
    episode: { type: "string" }, thumbs: { type: "boolean" }, shorts: { type: "boolean" }, only: { type: "string" }, stills: { type: "string" },
    out: { type: "string" }, browser: { type: "string" }, concurrency: { type: "string" },
  }, USAGE);
  const ep = episodeArg(o.episode, USAGE);
  const both = !o.thumbs && !o.shorts;
  const outDir = path.resolve(ROOT, o.out ?? path.join("out", ep, "publish"));
  mkdirSync(outDir, { recursive: true });
  const final = path.join(ROOT, "out", ep, "final.mp4");
  const browserExecutable = o.browser || process.env.REMOTION_BROWSER || null;
  if (browserExecutable && !existsSync(browserExecutable)) fail(`المتصفح غير موجود: ${browserExecutable}`);
  const list = o.only ? [Number(o.only)] : Array.from({ length: COUNT }, (_, i) => i + 1);

  console.log("تجميع المشروع...");
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "audio") });
  process.on("exit", () => rmSync(serveUrl, { recursive: true, force: true }));
  const browser = await openBrowser("chrome", { browserExecutable, logLevel: "error" });
  const common = { serveUrl, puppeteerInstance: browser, browserExecutable, logLevel: "error" };
  const tmp = mkdtempSync(path.join(tmpdir(), "publish-"));
  try {
    if (both || o.thumbs) for (const n of list) {
      const composition = await selectComposition({ ...common, id: `thumb-${ep}-${n}`, inputProps: {} });
      const output = path.join(outDir, `thumb-${n}.png`);
      await renderStill({ ...common, composition, output });
      const size = statSync(output).size;
      if (size >= MAX_THUMB) throw new Error(`${path.relative(ROOT, output)} أكبر من 2 ميغابايت`);
      console.log(`${path.relative(ROOT, output)}: ${composition.width}×${composition.height}، ${Math.round(size / 1024)} ك.ب`);
    }
    if (both || o.shorts) for (const n of list) {
      const composition = await selectComposition({ ...common, id: `short-${ep}-${n}`, inputProps: {} });
      if (o.stills) {
        for (const f of o.stills.split(",").map(Number)) if (f < composition.durationInFrames)
          await renderStill({ ...common, composition, frame: f, scale: 0.4, imageFormat: "jpeg", output: path.join(outDir, `short-${n}-f${String(f).padStart(5, "0")}.jpg`) });
        continue;
      }
      if (!existsSync(final)) throw new Error("لا final.mp4 لقص الصوت");
      const silent = path.join(tmp, `short-${n}.mp4`);
      const t0 = Date.now();
      await renderMedia({ ...common, composition, outputLocation: silent, codec: "h264", muted: true, pixelFormat: "yuv420p", colorSpace: "bt709", crf: 18, imageFormat: "jpeg", jpegQuality: 95, concurrency: Number(o.concurrency ?? 3) });

      // الصوت: المقاطع نفسها من المزج النهائي، بتلاشٍ قصير عند كل وصلة، ثم تطبيع بمرورين.
      const { segments } = composition.props.spec;
      const cut = segments.map(([a, b], i) => {
        const [s, d] = [a / composition.fps, (b - a) / composition.fps];
        const end = i === segments.length - 1 ? 0.35 : 0.12;
        return `[0:a]atrim=start=${s.toFixed(5)}:duration=${d.toFixed(5)},asetpts=PTS-STARTPTS,afade=t=in:d=0.06,afade=t=out:st=${(d - end).toFixed(5)}:d=${end}[a${i}]`;
      });
      const pre = path.join(tmp, `short-${n}.wav`);
      run("ffmpeg", ["-y", "-v", "error", "-i", final, "-filter_complex", `${cut.join(";")};${segments.map((_, i) => `[a${i}]`).join("")}concat=n=${segments.length}:v=0:a=1[a]`, "-map", "[a]", "-ar", "48000", "-c:a", "pcm_f32le", pre]);
      const output = path.join(outDir, `short-${n}.mp4`);
      const m1 = loudness(pre);
      let gain = -14 - Number(m1.input_i), ceil = -1.6, m2;
      for (let k = 0; k < 5; k++) {
        run("ffmpeg", ["-y", "-v", "error", "-i", silent, "-i", pre, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
          "-af", `volume=${gain.toFixed(3)}dB,aresample=192000,alimiter=limit=${(10 ** (ceil / 20)).toFixed(5)}:attack=2:release=50:level=disabled,aresample=48000`,
          "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", output]);
        m2 = loudness(output);
        const [miss, over] = [-14 - Number(m2.input_i), Number(m2.input_tp) + 1];
        if (Math.abs(miss) <= 0.3 && over <= 0) break;
        gain += miss;
        if (over > 0) ceil -= over + 0.1;
      }
      const sec = duration(output);
      console.log(`${path.relative(ROOT, output)}: ${sec.toFixed(2)} ث، ${m2.input_i} LUFS، ${m2.input_tp} dBTP، تصدير ${((Date.now() - t0) / 1000).toFixed(0)} ث`);
      if (sec < 20 || sec > 55) throw new Error(`مدة المقطع ${n} خارج 20 إلى 55 ث`);
      if (Math.abs(Number(m2.input_i) + 14) > 1 || Number(m2.input_tp) > -1) throw new Error(`مستوى صوت المقطع ${n} خارج الهدف`);
    }
  } finally {
    await browser.close({ silent: true });
    rmSync(tmp, { recursive: true, force: true });
  }
});
