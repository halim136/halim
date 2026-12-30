// لوحات صور للمراجعة: إطاران من كل لقطة (قرب البداية وقرب النهاية) في شبكة، من أي timeline ولو كان تقديرياً.
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { ROOT } from "./lib/engine.mjs";
import { args, episodeArg, main, readJson } from "./lib/util.mjs";

const USAGE = "node scripts/contact-sheet.mjs --episode <ep> [--timeline <file>] [--scene 3] [--shots id,id] [--out out/sheets-ep] [--at 0.15,0.85] [--scale 0.25]";

main(async () => {
  const o = args({ episode: { type: "string" }, timeline: { type: "string" }, scene: { type: "string" }, shots: { type: "string" }, out: { type: "string" }, at: { type: "string" }, scale: { type: "string" } }, USAGE);
  const ep = episodeArg(o.episode, USAGE);
  const timeline = readJson(path.resolve(ROOT, o.timeline ?? path.join("episodes", ep, "timeline.json")));
  const only = o.shots?.split(",");
  const scenes = o.scene?.split(",").map(Number);
  const shots = timeline.shots.filter((s) => (!scenes || scenes.includes(s.scene)) && (!only || only.some((x) => s.id.endsWith(x))));
  if (!shots.length) throw new Error("لا لقطات مطابقة");
  const at = (o.at ?? "0.15,0.85").split(",").map(Number);
  const out = path.resolve(ROOT, o.out ?? path.join("out", `sheets-${ep}`));
  mkdirSync(path.join(out, "frames"), { recursive: true });
  const browserExecutable = process.env.REMOTION_BROWSER;
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "audio") });
  // كل حزمة تنسخ مجلد الصوت (نحو 300 ميغابايت)، فتُحذف عند الخروج مهما كانت النتيجة.
  process.on("exit", () => rmSync(serveUrl, { recursive: true, force: true }));
  const inputProps = { episode: ep, scene: null, captions: false, names: false, strictLipsync: false, timeline };
  const quiet = { browserExecutable, logLevel: "error", onBrowserLog: () => {} };
  const browser = await openBrowser("chrome", quiet);
  const composition = await selectComposition({ serveUrl, id: "Episode", inputProps, puppeteerInstance: browser, ...quiet });
  const jobs = shots.flatMap((s) => at.map((k, i) => ({ s, i, frame: s.from + Math.min(s.durationInFrames - 1, Math.floor(s.durationInFrames * k)) })));
  const file = (j) => path.join(out, "frames", `${j.s.id}_${j.i}.png`);
  const next = jobs[Symbol.iterator]();
  await Promise.all([0, 1, 2].map(async () => {
    for (const j of next) await renderStill({ composition, serveUrl, inputProps, frame: j.frame, output: file(j), scale: Number(o.scale ?? 0.25), puppeteerInstance: browser, ...quiet });
  }));
  await browser.close({ silent: true });
  const cols = 4;
  for (const scene of new Set(shots.map((s) => s.scene))) {
    const list = jobs.filter((j) => j.s.scene === scene);
    const sheet = path.join(out, `scene_${String(scene).padStart(2, "0")}.png`);
    const n = list.length;
    const pos = list.map((_, i) => `${i % cols}*w0`.replace(/^(\d)\*w0$/, (m, k) => (k === "0" ? "0" : Array(Number(k)).fill("w0").join("+"))) + "_" + (Math.floor(i / cols) === 0 ? "0" : Array(Math.floor(i / cols)).fill("h0").join("+")));
    const filter = n > 1 ? `xstack=inputs=${n}:layout=${pos.join("|")}:fill=white` : "null";
    const r = spawnSync("ffmpeg", ["-nostdin", "-y", "-v", "error", ...list.flatMap((j) => ["-i", file(j)]), "-filter_complex", filter, sheet], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
    console.log(`${path.relative(ROOT, sheet)}: ${[...new Set(list.map((j) => j.s.id.slice(-4)))].join(" ")}`);
  }
});
