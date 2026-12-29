// تشغيل السكربتات فعلياً على حلقة مؤقتة خارج المستودع.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { ROOT } from "../scripts/lib/engine.mjs";

const tmp = mkdtempSync(path.join(tmpdir(), "halim-test-"));
after(() => rmSync(tmp, { recursive: true, force: true }));
const ep = path.join(tmp, "ep");
const pub = path.join(tmp, "audio");
const out = path.join(tmp, "out");
for (const d of [ep, path.join(pub, "clean", "t"), path.join(pub, "music")]) mkdirSync(d, { recursive: true });
const node = (script, ...argv) => {
  const r = spawnSync(process.execPath, [path.join(ROOT, "scripts", script), "--episode", "t", "--dir", ep, "--public", pub, ...argv], { encoding: "utf8" });
  return { code: r.status, text: r.stdout + r.stderr };
};
const tone = (file, sec, hz) => {
  const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", `sine=f=${hz}:d=${sec}`, "-af", "tremolo=f=5:d=0.8,volume=0.6", "-ar", "48000", file], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
};
const L = (id, character) => ({ id, scene: 1, character, text: "نعم", text_tts: "نَعَمْ", emotion: "happy", delivery: "", learning_point: null });
writeFileSync(path.join(ep, "script.json"), JSON.stringify([L("l1", "tala"), L("l2", "futat")]));
const shots = [{ id: "s1", scene: 1, background: "radio_studio", camera: { from: "two_shot" }, characters: [{ id: "tala", anchor: "tala_mic" }, { id: "futat", anchor: "futat_desk" }], lines: ["l1", "l2"], music: "bed" }];
writeFileSync(path.join(ep, "shots.json"), JSON.stringify(shots));

test("build-timeline يفشل بوضوح عند صوت ناقص", () => {
  tone(path.join(pub, "clean", "t", "l1.wav"), 2, 330);
  const r = node("build-timeline.mjs");
  assert.equal(r.code, 1);
  assert.match(r.text, /لا ملف صوت للجملة l2/);
  assert.ok(!existsSync(path.join(ep, "timeline.json")));
});

test("build-timeline يقيس الصوت ويكتب الملف", () => {
  tone(path.join(pub, "clean", "t", "l2.wav"), 1.5, 520);
  const r = node("build-timeline.mjs");
  assert.equal(r.code, 0, r.text);
  const tl = JSON.parse(readFileSync(path.join(ep, "timeline.json"), "utf8"));
  assert.equal(tl.durationInFrames, 48 + 5 + 36 + 10);
});

test("mix يبلغ -14 LUFS وذروة ≤ -1 dBTP مع موسيقى", () => {
  tone(path.join(pub, "music", "bed.wav"), 1.2, 110);
  const r = node("mix.mjs", "--out", out);
  assert.equal(r.code, 0, r.text);
  const m = r.text.match(/mix\.wav: (-?[\d.]+) LUFS، (-?[\d.]+) dBTP/);
  assert.ok(Math.abs(Number(m[1]) + 14) <= 1 && Number(m[2]) <= -1, r.text);
});

test("qa يكشف نقص Rhubarb والفيديو والرخصة", () => {
  const r = node("qa.mjs", "--target", "0", "--file", path.join(out, "final.mp4"));
  assert.equal(r.code, 1);
  assert.match(r.text, /l1: لا ملف Rhubarb/);
  assert.match(r.text, /\[فشل: حرجة\] ملف الفيديو موجود/);
  assert.match(r.text, /\[فشل: حرجة\] كل ملف مستعمل في licenses/);
  rmSync(path.join(ROOT, "out", "t"), { recursive: true, force: true });
});
