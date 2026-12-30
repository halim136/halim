// ينظّف الحوار: audio/raw/<ep>/*.wav إلى audio/clean/<ep>/. قص أطراف صامتة، اختصار الوقفات الطويلة، ومستوى موحّد.
// التسريع بلا تغيير طبقة الصوت: pace لكل شخصية في audio/voices/cast.json {target: حرف/ث، power، max}، والجملة الأبطأ تُسرَّع أكثر.
// القص على العينات مباشرة: مرشح silenceremove في ffmpeg يتجمد أحياناً مع areverse.
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { args, episodeArg, fail, main, readJson } from "./lib/util.mjs";

const USAGE = "node scripts/clean-voice.mjs --episode <ep> [--max-pause 0.45]";
const SR = 48000;
const HOP = SR / 100;

const ff = (argv, input) => {
  const r = spawnSync("ffmpeg", ["-y", "-v", "error", ...argv], { input, maxBuffer: 1 << 28, timeout: 60000 });
  if (r.error || r.status !== 0) fail(`ffmpeg: ${r.error?.message ?? r.stderr}`);
  return r.stdout;
};

/** يعيد مقاطع [بداية، نهاية) بالعينات بعد حذف الصمت الزائد. */
export const keepRanges = (pcm, maxPause) => {
  const n = Math.floor(pcm.length / HOP);
  const rms = Array.from({ length: n }, (_, i) => {
    let s = 0;
    for (let k = i * HOP; k < (i + 1) * HOP; k++) s += pcm[k] * pcm[k];
    return Math.sqrt(s / HOP);
  });
  const gate = Math.max(...rms) * 0.012;
  const loud = rms.map((r) => r > gate);
  const first = Math.max(0, loud.indexOf(true) - 4);
  const last = Math.min(n, loud.lastIndexOf(true) + 9);
  const out = [];
  let from = first;
  for (let i = first; i < last; i++) {
    if (loud[i]) continue;
    let j = i;
    while (j < last && !loud[j]) j++;
    const max = Math.round(maxPause * 100);
    if (j < last && j - i > max) {
      out.push([from * HOP, (i + Math.floor(max / 2)) * HOP]);
      from = j - Math.ceil(max / 2);
    }
    i = j;
  }
  out.push([from * HOP, last * HOP]);
  return out;
};

/** معامل تسريع جملة من سرعتها الفعلية بالحروف في الثانية. */
export const paceOf = (text, seconds, pace) => {
  if (!pace) return 1;
  const rate = Math.max(3.8, (text.match(/[\u0621-\u064A]/g)?.length ?? 0) / seconds);
  return Math.min(pace.max, Math.max(1.04, (pace.target / rate) ** pace.power));
};

main(async () => {
  const o = args({ episode: { type: "string" }, "max-pause": { type: "string" } }, USAGE);
  const ep = episodeArg(o.episode, USAGE);
  const src = path.join("audio", "raw", ep), out = path.join("audio", "clean", ep);
  mkdirSync(out, { recursive: true });
  const cast = readJson(path.join("audio", "voices", "cast.json")).characters;
  const lines = new Map(readJson(path.join("episodes", ep, "script.json")).map((l) => [l.id, l]));
  let total = 0;
  for (const f of readdirSync(src).filter((n) => n.endsWith(".wav")).sort()) {
    const raw = ff(["-i", path.join(src, f), "-af", "highpass=f=70", "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"]);
    const pcm = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
    const parts = keepRanges(pcm, Number(o["max-pause"] ?? 0.45)).map(([a, b]) => {
      const p = pcm.slice(a, b);
      // تلاشٍ 5 مللي ثانية عند كل قطع كي لا تُسمع طقطقة.
      for (let i = 0; i < 240 && i < p.length; i++) { p[i] *= i / 240; p[p.length - 1 - i] *= i / 240; }
      return Buffer.from(p.buffer);
    });
    const body = Buffer.concat(parts);
    const line = lines.get(path.basename(f, ".wav"));
    const speed = line ? paceOf(line.text, body.length / 4 / SR, cast[line.character]?.pace) : 1;
    const stretch = speed > 1 ? `rubberband=tempo=${speed.toFixed(3)}:formant=preserved:pitchq=quality:transients=smooth,` : "";
    ff(["-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", "-", "-af", stretch + "loudnorm=I=-18:TP=-2:LRA=9,aresample=48000", "-c:a", "pcm_s16le", path.join(out, f)], body);
    const d = body.length / 4 / SR / speed;
    total += d;
    console.log(f, `${(pcm.length / SR).toFixed(2)} → ${d.toFixed(2)} ث`);
  }
  console.log(`المجموع ${total.toFixed(2)} ث`);
});
