import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { loadEngine, ROOT } from "../scripts/lib/engine.mjs";

const E = await loadEngine();
/** خلفية بديلة لا تعتمد على رسم أي حلقة. */
const BG = {
  id: "stage", nameAr: "", floorY: 1480,
  layers: [0.4, 0.8, 1, 1.2].map((depth) => ({ id: `d${depth}`, depth, plane: "behind", Component: () => null })),
  anchors: { a: { x: 900, y: 1480, plane: "front" }, b: { x: 1700, y: 1480, plane: "front" }, desk: { x: 1384, y: 1092, plane: "front" }, edge: { x: 2800, y: 1480, plane: "front" } },
};
const line = (n, extra = {}) => ({ id: `l${n}`, scene: 1, character: "tala", text: "خبر عاجل!", text_tts: "خَبَرٌ عَاجِل!", emotion: "happy", delivery: "", learning_point: null, ...extra });
const shot = (id, lines, extra = {}) => ({ id, scene: 1, background: "stage", camera: { from: "medium" }, characters: [{ id: "tala", anchor: "a" }], lines, ...extra });
const parseShots = (s) => E.parseWith(E.shotsSchema, s, "shots.json");
const parseScript = (s) => E.parseWith(E.scriptSchema, s, "script.json");
const one = (extra, sec = 2) => E.buildTimeline("t", parseScript([line(1)]), parseShots([shot("s1", ["l1"], extra)]), { l1: sec }).shots[0];
const tracksOf = (s) => s.characters.map((c) => E.buildTrack(s, c, BG));

test("السيناريو التجريبي يمر عبر المخطط", () => {
  const s = parseScript(JSON.parse(readFileSync(path.join(ROOT, "episodes", "pilot", "script.json"), "utf8")));
  assert.ok(s.length > 0);
});

test("لقطة القسم 5 صالحة بعد إضافة anchor أو x", () => {
  const s = parseShots([{ id: "ep01_s03_sh04", scene: 3, background: "kitchen_day", camera: { from: "medium", to: "close", move: "push_in" }, characters: [{ id: "tala", x: 0.35, view: "three_quarter", motion: "lean_in", emotion: "surprised" }], props: ["water_bowl", "orange"], lines: ["ep01_s03_l012"], sfx: ["water_plop"], padFrames: 10 }]);
  assert.equal(s[0].props[0].id, "water_bowl");
  assert.equal(s[0].sfx[0].gain, 0);
});

test("المخطط يرفض الأخطاء برسالة تذكر المعرّف", () => {
  const bad = (extra, re) => assert.throws(() => parseShots([shot("s9", ["l1"], extra)]), re);
  bad({ camera: { from: "huge" } }, /s9: .*camera/);
  bad({ camera: { from: "medium", move: "pan" } }, /toFocus/);
  bad({ camera: { from: "medium", move: "push_in" } }, /to/);
  bad({ characters: [{ id: "tala" }] }, /anchor/);
  bad({ characters: [{ id: "tala", anchor: "a", moton: "walk" }] }, /moton/);
  bad({ characters: [{ id: "tala", anchor: "a", motion: "fly" }] }, /motion/);
  bad({ characters: [{ id: "tala", anchor: "a" }, { id: "tala", anchor: "b" }] }, /مكررة/);
  assert.throws(() => parseShots([shot("s9", [], { padFrames: 2 })]), /بلا جمل/);
  assert.throws(() => parseScript([line(1, { emotion: "bored" })]), /l1: .*emotion/);
});

test("مدة اللقطة = الصوت + lead + gap + pad، والتوقيت متصل", () => {
  const tl = E.buildTimeline("t", parseScript([line(1), line(2), line(3, { scene: 2 })]), parseShots([shot("s1", ["l1", "l2"], { leadFrames: 7, gapFrames: 4, padFrames: 9 }), shot("s2", ["l3"], { scene: 2 })]), { l1: 1, l2: 1.01, l3: 0.5 });
  const [a, b] = tl.shots;
  assert.deepEqual(a.lines.map((l) => [l.from, l.durationInFrames]), [[7, 24], [35, 25]]);
  assert.equal(a.durationInFrames, 7 + 24 + 4 + 25 + 9);
  assert.equal(b.from, a.durationInFrames);
  assert.equal(b.durationInFrames, 12 + 10);
  assert.equal(tl.durationInFrames, a.durationInFrames + b.durationInFrames);
  assert.deepEqual(tl.scenes.map((s) => [s.scene, s.from]), [[1, 0], [2, b.from]]);
});

test("يفشل عند صوت ناقص، وجملة مكررة، وجملة بلا لقطة، وترتيب مخالف", () => {
  const run = (script, shots, sec) => () => E.buildTimeline("t", parseScript(script), parseShots(shots), sec);
  assert.throws(run([line(1)], [shot("s1", ["l1"])], {}), /لا ملف صوت للجملة l1/);
  assert.throws(run([line(1), line(1)], [shot("s1", ["l1"])], { l1: 1 }), /جملة مكررة/);
  assert.throws(run([line(1)], [shot("s1", ["l1"]), shot("s2", ["l1"])], { l1: 1 }), /أكثر من لقطة: s1، s2/);
  assert.throws(run([line(1), line(2)], [shot("s1", ["l1"])], { l1: 1, l2: 1 }), /l2 ليست في أي لقطة/);
  assert.throws(run([line(1), line(2)], [shot("s1", ["l2", "l1"])], { l1: 1, l2: 1 }), /ترتيب/);
  assert.throws(run([line(1)], [shot("s1", ["l1", "zz"])], { l1: 1 }), /zz غير موجودة/);
  assert.throws(run([line(1)], [shot("s1", ["l1"], { characters: [{ id: "tala", anchor: "a", beats: [{ at: 900, motion: "wave" }] }] })], { l1: 1 }), /خارج مدتها/);
});

test("الكاميرا لا تكشف حافة العالم في أي حجم وحركة وعمق", () => {
  for (const focus of ["a", "edge", "desk", { x: 40, y: 30 }])
    for (const from of E.CAMERA_SIZES)
      for (const move of E.CAMERA_MOVES) {
        const s = one({ camera: { from, to: "close", move, focus, toFocus: "b" }, characters: [{ id: "tala", anchor: "edge" }] });
        const tr = tracksOf(s);
        for (let f = 0; f < s.durationInFrames; f++) {
          const cam = E.cameraAt(s, f, tr, BG);
          for (const d of BG.layers.map((l) => l.depth)) {
            const v = E.layerFraming(cam, d);
            const w = v.h * E.ASPECT;
            assert.ok(v.cx - w / 2 >= -1e-6 && v.cx + w / 2 <= 2880 + 1e-6 && v.cy - v.h / 2 >= -1e-6 && v.cy + v.h / 2 <= 1620 + 1e-6, `${from} ${move} ${d} ${f}`);
          }
        }
      }
});

test("الكاميرا تتحرك كل إطار بسلاسة، والشخصيات كل إطارين", () => {
  const s = one({ camera: { from: "medium", to: "close", move: "push_in" } });
  const tr = tracksOf(s);
  const v = Array.from({ length: s.durationInFrames }, (_, f) => E.cameraAt(s, f, tr, BG).view.h);
  for (let f = 2; f < v.length - 2; f++) {
    assert.ok(v[f] < v[f - 1], `إطار ${f}`);
    assert.ok(v[f - 1] - v[f] < v[0] * 0.03);
  }
  for (let f = 0; f < 40; f += 2) assert.deepEqual(E.characterAt(tr[0], f, tr, BG), E.characterAt(tr[0], f + 1, tr, BG));
});

test("الرأس داخل الإطار وفوق الترجمة في كل حجم قريب", () => {
  for (const id of E.CHARACTER_IDS) for (const from of ["medium", "close", "extreme_close"]) {
    const s = one({ camera: { from, focus: id }, characters: [{ id, anchor: id === "futat" ? "desk" : "a" }] });
    const { view } = E.cameraAt(s, 0, tracksOf(s), BG);
    const d = E.CHARACTERS[id];
    const y = (id === "futat" ? 1092 : 1480) + d.mouthFrame.y * d.worldScale;
    const at = (y - (view.cy - view.h / 2)) / view.h;
    assert.ok(at > 0.2 && at < 0.79, `${id} ${from}: الفم عند ${at.toFixed(2)}`);
  }
});

test("حجم الوهموش يتغير بنعومة وتأطيره من حجمه", () => {
  const s = one({ camera: { from: "medium", focus: "baqbaq" }, characters: [{ id: "baqbaq", anchor: "a", size: 0.3, vest: true, beats: [{ at: 8, size: 2 }] }] });
  const tr = tracksOf(s);
  const at = (f) => E.characterAt(tr[0], f, tr, BG);
  assert.equal(at(0).size, 0.3);
  assert.equal(at(0).vest, true);
  assert.equal(at(40).size, 2);
  for (let f = 2; f <= 40; f += 2) assert.ok(at(f).size > 0 && at(f).size - at(f - 2).size < 0.6, `إطار ${f}`);
  const small = one({ camera: { from: "medium", focus: "baqbaq" }, characters: [{ id: "baqbaq", anchor: "a", size: 0.3 }] });
  const big = one({ camera: { from: "medium", focus: "baqbaq" }, characters: [{ id: "baqbaq", anchor: "a", size: 2 }] });
  assert.ok(E.cameraAt(big, 0, tracksOf(big), BG).view.h > E.cameraAt(small, 0, tracksOf(small), BG).view.h, "الإطار أوسع للوهموش الأكبر");
});

test("القيم المتدرجة ثابتة أو تنتقل بنعومة من لحظتها", () => {
  const s = one({ values: { a: 0.4, b: [{ to: 1 }, { at: 10, to: 0, frames: 10 }] } });
  assert.deepEqual(E.valuesAt(s.values, 0, s), { a: 0.4, b: 1 });
  assert.equal(E.valuesAt(s.values, 20, s).b, 0);
  for (let f = 1; f < 30; f++) assert.ok(E.valuesAt(s.values, f, s).b <= E.valuesAt(s.values, f - 1, s).b, `إطار ${f}`);
});

test("الفم من Rhubarb عند الكلام وX عند الصمت", () => {
  const cues = { metadata: { soundFile: "", duration: 2 }, mouthCues: [{ start: 0, end: 1, value: "D" }, { start: 1, end: 2, value: "B" }] };
  const s = one({ leadFrames: 10 });
  const tr = tracksOf(s);
  const m = (f) => E.characterAt(tr[0], f, tr, BG, { l1: cues }).mouth;
  assert.equal(m(4), "X");
  assert.equal(m(12), "D");
  assert.equal(m(40), "B");
  assert.equal(m(s.durationInFrames - 2), "X");
  assert.throws(() => E.parseWith(E.lipsyncSchema, { metadata: { soundFile: "", duration: 1 }, mouthCues: [{ start: 0, end: 1, value: "Z" }] }, "x"));
});

test("الترجمة: سطران على الأكثر و42 حرفاً، ولا كلمة ضائعة", () => {
  const texts = JSON.parse(readFileSync(path.join(ROOT, "episodes", "pilot", "script.json"), "utf8")).map((l) => l.text);
  texts.push(Array(40).fill("كلمة طويلة").join(" "), "نعم");
  for (const t of texts) {
    const cards = E.splitCaption(t);
    for (const c of cards) {
      assert.ok(c.lines.length <= 2);
      for (const l of c.lines) assert.ok(E.visibleLength(l) <= 42, l);
    }
    assert.equal(cards.flatMap((c) => c.lines).join(" "), t);
    assert.equal(cards[0].from, 0);
    assert.equal(cards.at(-1).to, 1);
  }
});

test("الترجمة: الفواصل اليدوية لا تضيع كلمة ولا تكشف القادم", () => {
  const text = "تاج مهيب يا فُتات. لكن، لماذا له كعب؟";
  const cards = E.cardsAt(text, [[4, 61], [7, 112]], 122);
  assert.equal(cards.flatMap((c) => c.lines).join(" "), text);
  assert.deepEqual(cards.map((c) => c.lines.length), [1, 1, 1]);
  assert.ok(Math.abs(cards[2].from - 112 / 122) < 1e-9);
  assert.equal(cards.at(-1).to, 1);
});

test("الدخول ينتهي عند anchor، والخروج يغادر الإطار", () => {
  const s = one({ characters: [{ id: "nuwayr", anchor: "a", enter: { side: "left" }, exit: { side: "right", motion: "run" } }] }, 9);
  const [t] = tracksOf(s);
  assert.ok(E.placeAt(t, 0).x < 0);
  assert.ok(Math.abs(E.placeAt(t, t.moves[0].f1).x - 900) < 1e-6);
  assert.ok(E.placeAt(t, s.durationInFrames).x > 2880);
});
export { BG };
