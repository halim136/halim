// Rhubarb بوضع phonetic لكل ملف في audio/clean/<ep>/ إلى audio/lipsync/<ep>/<line_id>.json
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { loadEngine, ROOT } from "./lib/engine.mjs";
import { args, episodeArg, fail, main, run } from "./lib/util.mjs";

const USAGE = `node scripts/lipsync.mjs --episode <ep> [--public audio] [--line <id>] [--force] [--jobs 2]
  RHUBARB_PATH في .env أو البيئة: مسار ملف rhubarb التنفيذي`;

const exec = (cmd, argv) => new Promise((ok, no) => {
  const p = spawn(cmd, argv, { stdio: ["ignore", "ignore", "pipe"] });
  let err = "";
  p.stderr.on("data", (d) => { err += d; });
  p.on("error", (e) => no(new Error(`Rhubarb لا يعمل (${cmd}): ${e.message}. ضع مساره في RHUBARB_PATH`)));
  p.on("close", (c) => (c === 0 ? ok() : no(new Error(`Rhubarb خرج بالرمز ${c}: ${err.trim().split(/\r?\n/).slice(-3).join(" ")}`))));
});

main(async () => {
  const o = args({ episode: { type: "string" }, public: { type: "string" }, line: { type: "string" }, force: { type: "boolean" }, jobs: { type: "string" } }, USAGE);
  const ep = episodeArg(o.episode, USAGE);
  const pub = path.resolve(ROOT, o.public ?? "audio");
  const src = path.join(pub, "clean", ep);
  const dst = path.join(pub, "lipsync", ep);
  const bin = process.env.RHUBARB_PATH || "rhubarb";
  if (!existsSync(src)) fail(`المجلد غير موجود: ${path.relative(ROOT, src)}`);
  const E = await loadEngine();
  const wavs = readdirSync(src).filter((f) => f.toLowerCase().endsWith(".wav") && (!o.line || path.parse(f).name === o.line)).sort();
  if (!wavs.length) fail(`لا ملفات WAV في ${path.relative(ROOT, src)}${o.line ? ` للجملة ${o.line}` : ""}`);
  mkdirSync(dst, { recursive: true });
  const tmp = mkdtempSync(path.join(tmpdir(), "lipsync-"));
  const queue = [...wavs];
  let skipped = 0;
  const work = async () => {
    for (let f = queue.shift(); f; f = queue.shift()) {
      const id = path.parse(f).name;
      const wav = path.join(src, f);
      const out = path.join(dst, `${id}.json`);
      if (!o.force && existsSync(out) && statSync(out).mtimeMs >= statSync(wav).mtimeMs) { skipped++; continue; }
      const mono = path.join(tmp, `${id}.wav`);
      const raw = path.join(tmp, `${id}.json`);
      run("ffmpeg", ["-y", "-v", "error", "-i", wav, "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", mono]);
      await exec(bin, ["-q", "-r", "phonetic", "--extendedShapes", "GHX", "-f", "json", "-o", raw, mono]);
      const data = E.parseWith(E.lipsyncSchema, JSON.parse(readFileSync(raw, "utf8")), `Rhubarb ${id}`);
      data.metadata.soundFile = `clean/${ep}/${f}`;
      writeFileSync(out, `${JSON.stringify(data)}\n`);
      console.log(`${id}: ${data.mouthCues.length} شكل، ${data.metadata.duration.toFixed(2)} ث، ${[...new Set(data.mouthCues.map((c) => c.value))].sort().join("")}`);
    }
  };
  try {
    await Promise.all(Array.from({ length: Math.max(1, Number(o.jobs ?? 2) || 2) }, work));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  console.log(`تم: ${wavs.length - skipped} جديد، ${skipped} بلا تغيير`);
});
