// أدوات مشتركة للسكربتات. كل الأوامر الخارجية عبر spawnSync بمصفوفة، بلا shell.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { ROOT } from "./engine.mjs";

/** يقرأ .env دون طباعة قيمه. */
export const loadEnv = () => {
  const file = path.join(ROOT, ".env");
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.+?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
};

export const fail = (msg) => {
  console.error(`\n[خطأ] ${msg}`);
  process.exit(1);
};

/** يشغّل دالة رئيسية ويحوّل أي استثناء إلى رسالة واضحة ورمز خروج 1. */
export const main = (fn) => {
  loadEnv();
  Promise.resolve().then(fn).catch((e) => fail(process.env.DEBUG ? e.stack : e.message));
};

export const args = (options, usage) => {
  let r;
  try {
    r = parseArgs({ options: { ...options, help: { type: "boolean", short: "h" } }, strict: true }).values;
  } catch (e) {
    fail(`${e.message}\n${usage}`);
  }
  if (r.help) {
    console.log(usage);
    process.exit(0);
  }
  return r;
};

export const episodeArg = (v, usage) => {
  if (!v) fail(`--episode مطلوب\n${usage}`);
  if (!/^[A-Za-z0-9_-]+$/.test(v)) fail(`اسم حلقة غير صالح: ${v}`);
  return v;
};

export const readJson = (file) => {
  if (!existsSync(file)) throw new Error(`ملف غير موجود: ${path.relative(ROOT, file)}`);
  try {
    return JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
  } catch (e) {
    throw new Error(`${path.relative(ROOT, file)} ليس JSON صالحاً: ${e.message}`);
  }
};

/** يعيد {stdout, stderr} أو يرمي آخر أسطر الخطأ. */
export const run = (cmd, argv, opts = {}) => {
  const r = spawnSync(cmd, argv, { maxBuffer: 1024 * 1024 * 1024, encoding: "utf8", ...opts });
  if (r.error) throw new Error(r.error.code === "ENOENT" ? `الأداة غير موجودة: ${cmd}. شغّل: npm run check-env` : `${cmd}: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${path.basename(cmd)} خرج بالرمز ${r.status}:\n${String(r.stderr || r.stdout).trim().split(/\r?\n/).slice(-8).join("\n")}`);
  return r;
};

/** مدة ملف صوت أو فيديو بالثواني. */
export const duration = (file) => {
  const v = Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file]).stdout.trim());
  if (!(v > 0)) throw new Error(`مدة غير صالحة للملف ${path.relative(ROOT, file)}`);
  return v;
};

const EXT = [".wav", ".flac", ".mp3", ".m4a", ".ogg", ".opus"];
/** أول ملف صوت موجود بهذا المعرّف. */
export const findAudio = (dir, id) => {
  const hit = EXT.map((e) => path.join(dir, `${id}${e}`)).find((f) => existsSync(f));
  if (!hit) throw new Error(`لا ملف صوت باسم ${id} في ${path.relative(ROOT, dir)} (${EXT.join(" ")})`);
  return hit;
};

/** قياس loudnorm: يعيد I وTP وLRA. */
export const loudness = (file, extra = "") => {
  const { stderr } = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-vn", "-af", `loudnorm=I=-14:TP=-1.5:LRA=11${extra}:print_format=json`, "-f", "null", "-"]);
  const m = stderr.match(/\{[^{}]*"input_i"[^{}]*\}/);
  if (!m) throw new Error("تعذرت قراءة قياس loudnorm");
  return JSON.parse(m[0]);
};
