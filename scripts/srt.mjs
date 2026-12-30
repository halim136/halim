// يكتب ترجمة الحلقة بصيغة SRT من timeline.json، ثم يعيد قراءة الملف ويفحصه.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadEngine, ROOT } from "./lib/engine.mjs";
import { args, duration, episodeArg, fail, main, readJson } from "./lib/util.mjs";

const USAGE = `node scripts/srt.mjs --episode <ep> [--rlm] [--check] [--dir episodes/<ep>] [--out out/<ep>/publish/ar.srt] [--video out/<ep>/final.mp4]
  --rlm    علامة اتجاه (U+200F) حول كل سطر، إن ظهر الترقيم في الجهة الخطأ في المشغّل
  --check  يفحص الملف الموجود دون كتابته`;
/** إطارات تبقى فيها الترجمة بعد نهاية الجملة، كما في المحرّك. */
const HOLD = 6;
const RLM = "\u200F";

const stamp = (ms) => {
  const p = (v, n = 2) => String(v).padStart(n, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const parse = (text) => text.trim().split(/\r?\n\r?\n/).map((b, i) => {
  const [n, time, ...lines] = b.split(/\r?\n/);
  const m = time?.match(/^(\d{2}):(\d{2}):(\d{2}),(\d{3}) --> (\d{2}):(\d{2}):(\d{2}),(\d{3})$/);
  if (!m || Number(n) !== i + 1) throw new Error(`بطاقة ${i + 1}: رقم أو توقيت غير صالح`);
  const ms = (k) => ((Number(m[k]) * 60 + Number(m[k + 1])) * 60 + Number(m[k + 2])) * 1000 + Number(m[k + 3]);
  return { from: ms(1), to: ms(5), lines };
});

main(async () => {
  const o = args({ episode: { type: "string" }, rlm: { type: "boolean" }, check: { type: "boolean" }, dir: { type: "string" }, out: { type: "string" }, video: { type: "string" } }, USAGE);
  const ep = episodeArg(o.episode, USAGE);
  const E = await loadEngine();
  const tl = E.parseWith(E.timelineSchema, readJson(path.join(path.resolve(ROOT, o.dir ?? path.join("episodes", ep)), "timeline.json")), "timeline.json");
  const file = path.resolve(ROOT, o.out ?? path.join("out", ep, "publish", "ar.srt"));
  const video = path.resolve(ROOT, o.video ?? path.join("out", ep, "final.mp4"));

  // captionBreaks مدمجة في timeline.json من titles.json.
  const lines = tl.shots.flatMap((s) => s.lines.map((l) => ({ ...l, breaks: s.captionBreaks[l.id], shotEnd: s.from + s.durationInFrames })));
  const ms = (f) => Math.round((f / tl.fps) * 1000);
  const cues = lines.flatMap((l, i) => {
    const end = Math.min(l.from + l.durationInFrames + HOLD, l.shotEnd, lines[i + 1]?.from ?? tl.durationInFrames);
    const cards = E.cardsAt(l.text, l.breaks, l.durationInFrames);
    return cards.map((c, k) => ({
      from: ms(l.from + c.from * l.durationInFrames),
      to: k === cards.length - 1 ? ms(end) : ms(l.from + cards[k + 1].from * l.durationInFrames),
      lines: c.lines,
    }));
  });
  if (!o.check) {
    mkdirSync(path.dirname(file), { recursive: true });
    const wrap = (t) => (o.rlm ? `${RLM}${t}${RLM}` : t);
    writeFileSync(file, `${cues.map((c, i) => `${i + 1}\n${stamp(c.from)} --> ${stamp(c.to)}\n${c.lines.map(wrap).join("\n")}`).join("\n\n")}\n`, "utf8");
  }

  // الفحص على الملف المكتوب نفسه، لا على ما في الذاكرة.
  const raw = readFileSync(file);
  const got = parse(new TextDecoder("utf-8", { fatal: true }).decode(raw));
  const limit = Math.min(ms(tl.durationInFrames), existsSync(video) ? Math.round(duration(video) * 1000) : Infinity);
  const bad = [];
  got.forEach((c, i) => {
    const at = `بطاقة ${i + 1} (${stamp(c.from)})`;
    if (c.to <= c.from) bad.push(`${at}: مدة غير موجبة`);
    if (i && c.from < got[i - 1].to) bad.push(`${at}: تتداخل مع السابقة`);
    if (c.to > limit) bad.push(`${at}: بعد نهاية الفيديو`);
    if (c.lines.length < 1 || c.lines.length > E.MAX_LINES) bad.push(`${at}: ${c.lines.length} أسطر`);
    for (const t of c.lines) if (E.visibleLength(t.replaceAll(RLM, "")) > E.MAX_CHARS) bad.push(`${at}: سطر أطول من ${E.MAX_CHARS} حرفاً`);
  });
  const flat = (s) => s.replaceAll(RLM, "").replace(/\s+/g, " ").trim();
  if (flat(got.flatMap((c) => c.lines).join(" ")) !== flat(lines.map((l) => l.text).join(" "))) bad.push("نص الملف لا يطابق نص الجمل في timeline.json");
  if (bad.length) fail(`${path.relative(ROOT, file)}:\n  ${bad.slice(0, 20).join("\n  ")}`);
  const cps = got.map((c) => E.visibleLength(c.lines.join(" ")) / ((c.to - c.from) / 1000));
  console.log(`${path.relative(ROOT, file)}: ${got.length} بطاقة من ${lines.length} جملة، آخر نهاية ${stamp(got[got.length - 1].to)} من ${stamp(limit)}`);
  console.log(`أقصر بطاقة ${(Math.min(...got.map((c) => c.to - c.from)) / 1000).toFixed(2)} ث، أسرع قراءة ${Math.max(...cps).toFixed(1)} حرفاً/ث. الفحص: لا تداخل، ولا سطر زائد، والنص مطابق.`);
});
