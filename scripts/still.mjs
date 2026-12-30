/**
 * صورة فحص سريعة من أوراق الشخصيات أو معاينات الخلفيات.
 * node scripts/still.mjs <sheets|backgrounds> <compositionId> <out.png> [--scale 0.5] [--frame 0]
 * node scripts/still.mjs backgrounds --list
 */
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill, selectComposition } from "@remotion/renderer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const [kind, id, out] = args;
const entry = { sheets: "src/sheets/index.tsx", backgrounds: "src/backgrounds/preview.tsx" }[kind];
if (!entry || (id !== "--list" && !out)) { console.error("node scripts/still.mjs <sheets|backgrounds> <compositionId|--list> <out.png> [--scale 0.5] [--frame 0]"); process.exit(1); }
const browserExecutable = process.env.REMOTION_BROWSER || null;
const serveUrl = await bundle({ entryPoint: path.join(ROOT, entry) });
// كل حزمة تنسخ مجلد الصوت (نحو 300 ميغابايت)، فتُحذف عند الخروج مهما كانت النتيجة.
process.on("exit", () => rmSync(serveUrl, { recursive: true, force: true }));
if (id === "--list") {
  console.log((await getCompositions(serveUrl, { browserExecutable, logLevel: "error" })).map((c) => c.id).join("\n"));
} else {
  const composition = await selectComposition({ serveUrl, id, browserExecutable, logLevel: "error" });
  mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  await renderStill({ composition, serveUrl, output: path.resolve(out), scale: Number(opt("--scale", 1)), frame: Number(opt("--frame", 0)), browserExecutable, logLevel: "error" });
  console.log(out);
}
