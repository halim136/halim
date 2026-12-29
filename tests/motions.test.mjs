import assert from "node:assert/strict";
import { test } from "node:test";
import { loadEngine } from "../scripts/lib/engine.mjs";

const E = await loadEngine();
const M = E.motions;
const ALL = E.CHARACTER_IDS.flatMap((character) => E.VIEWS.flatMap((view) => M.MOTION_NAMES.map((name) => ({ character, view, name }))));
const JOINTS = ["torso", "head", "upperArmL", "upperArmR", "lowerArmL", "lowerArmR", "upperLegL", "upperLegR", "lowerLegL", "lowerLegR"];

test("كل حركة نقية ومحدودة القيم", () => {
  for (const c of ALL) for (const f of [0, 7, 40, 200]) {
    const a = M.MOTIONS[c.name](f, 24, "s", c);
    assert.deepEqual(a, M.MOTIONS[c.name](f, 24, "s", c));
    for (const [k, v] of Object.entries(a)) if (typeof v === "number") assert.ok(Number.isFinite(v), `${c.character} ${c.name} ${k}`);
    assert.ok(a.squash > 0.7 && a.squash < 1.25, `${c.character} ${c.name} squash ${a.squash}`);
  }
});

test("الزمن بالثواني لا بالإطارات: 48fps يطابق 24fps", () => {
  for (const c of ALL.filter((x) => x.view === "front")) assert.deepEqual(M.MOTIONS[c.name](40, 48, "s", c), M.MOTIONS[c.name](20, 24, "s", c));
});

test("حدود الرسم: secondary ضمن ±9، وذراع سلوان ≤130، وفنجانها لا يبلغ الرأسي", () => {
  for (const c of ALL) {
    const rig = M.rigOf(c.character, c.view);
    for (const intensity of [1, 1.8]) for (let f = 0; f < 120; f += 2) {
      const p = M.MOTIONS[c.name](f, 24, "s", { ...c, intensity });
      const w = `${c.character} ${c.view} ${c.name} ${f}`;
      assert.ok(Math.abs(p.secondary) <= 9, w);
      if (c.character !== "salwan") continue;
      for (const s of ["L", "R"]) assert.ok(Math.abs(rig.rest[`arm${s}`][0] + p[`upperArm${s}`]) <= 130 + 1e-9, w);
      const g = ((M.cupAngle(rig, p) % 360) + 360) % 360;
      assert.ok(Math.abs(Math.sin((g * Math.PI) / 180)) > 0.2, `${w}: ساعد الفنجان ${g.toFixed(0)}`);
      assert.ok(Math.sin(((g + p.handR) * Math.PI) / 180) * (c.view === "front" ? 1 : -1) > 0.1, `${w}: الفنجان ينقلب`);
      assert.ok(Math.abs(p.lowerLegL) < 110 && Math.abs(p.lowerLegR) < 110, w);
      assert.ok(p.rootY <= 14 + 1e-9, w);
    }
  }
});

test("لا قفزة مفاجئة بين وضعيتين متتاليتين", () => {
  // حد لكل إطارين. الحركات السريعة بطبعها لها حد أعلى.
  const take = new Set(["jump", "fall", "scared", "gasp"]);
  const fast = new Set([...take, "think", "point", "wave", "run", "proud_speech", "talk", "explain", "shrug", "count_fingers", "pick_up", "sip_tea", "cover_mouth"]);
  const worst = [];
  for (const c of ALL) {
    let prev = null;
    for (let f = 0; f < 150; f += 2) {
      const p = M.MOTIONS[c.name](f, 24, "s", c);
      if (prev) for (const k of JOINTS) {
        const d = Math.abs(p[k] - prev[k]);
        const arm = k.includes("Arm");
        const lim = arm ? (take.has(c.name) ? 95 : fast.has(c.name) ? 75 : 45) : k.includes("Leg") ? ["futat", "baqbaq"].includes(c.character) ? 360 /* ساقه 64 وحدة ويغطيها جسمه، وتفحصها اختبارات القدم */ : (fast.has(c.name) || c.name === "walk" ? 70 : 34) : 24;
        if (d > lim) worst.push(`${c.character} ${c.view} ${c.name} f${f} ${k} ${d.toFixed(0)}`);
      }
      prev = p;
    }
  }
  assert.deepEqual(worst, []);
});

const BG = { id: "stage", floorY: 1480, layers: [], anchors: { a: { x: 300, y: 1480, plane: "front" }, b: { x: 1500, y: 1480, plane: "front" }, c: { x: 520, y: 1480, plane: "front" } } };
const shotWith = (character) => {
  const [s] = E.parseWith(E.shotsSchema, [{ id: "s", scene: 1, background: "stage", camera: { from: "wide" }, characters: [character], padFrames: 400 }], "shots");
  return { ...s, from: 0, durationInFrames: 400, lines: [] };
};
/** نقاط تماس الحذاء مع الأرض بوحدات العالم. */
const contacts = (c) => {
  const rig = M.rigOf(c.id, c.view);
  const { bones } = rig.piv;
  const q = Math.PI / 180;
  const ws = E.CHARACTERS[c.id].worldScale;
  const at = (s) => {
    const hip = rig.piv[`hip${s}`];
    const rest = rig.rest[`leg${s}`];
    const a1 = rest[0] + c.pose[`upperLeg${s}`];
    const a2 = a1 + rest[1] + c.pose[`lowerLeg${s}`];
    const r = (c.pose[`upperLeg${s}`] + c.pose[`lowerLeg${s}`] + c.pose[`foot${s}`]) * q;
    const x = hip[0] - Math.sin(a1 * q) * bones.upperLeg - Math.sin(a2 * q) * bones.lowerLeg;
    const y = hip[1] + Math.cos(a1 * q) * bones.upperLeg + Math.cos(a2 * q) * bones.lowerLeg;
    const h = -rig.ankle.R[1];
    return [-20, 0, 50].map((px) => {
      const X = x + px * Math.cos(r) - h * Math.sin(r) + c.pose.rootX;
      const Y = y + px * Math.sin(r) + h * Math.cos(r) + c.pose.rootY;
      return [c.place.x + X * ws * (c.flip ? -1 : 1), Y * ws];
    });
  };
  return [...at("L"), ...at("R")];
};

test("المشي لا ينزلق: نقطة تماس واحدة على الأقل ثابتة في كل خطوة", () => {
  for (const id of ["tala", "nuwayr", "salwan", "futat"]) {
    const s = shotWith({ id, anchor: "a", beats: [{ at: 0, anchor: id === "futat" ? "c" : "b" }] });
    const t = E.buildTrack(s, s.characters[0], BG);
    const { f1 } = t.moves[0];
    let prev = null;
    const slips = [];
    for (let f = 0; f <= Math.min(f1 + 12, 398); f += 2) {
      const c = E.characterAt(t, f, [t], BG);
      const pts = contacts(c);
      if (prev) slips.push(Math.min(...pts.map((p, i) => Math.hypot(p[0] - prev[i][0], p[1] - prev[i][1]))));
      prev = pts;
    }
    const max = Math.max(...slips);
    const sorted = [...slips].sort((a, b) => a - b);
    console.log(`  ${id}: أقصى انزلاق ${max.toFixed(1)} وحدة عالم/إطارين، والوسيط ${sorted[slips.length >> 1].toFixed(2)}، في ${f1} إطاراً`);
    assert.ok(max < (id === "futat" ? 4 : 13), `${id} ${max}`);
    assert.ok(sorted[slips.length >> 1] < 2.5, `${id}`);
  }
});

test("الوقوف: القدمان ثابتتان على الأرض في الحركات الواقفة", () => {
  for (const c of ALL.filter((x) => ["idle", "talk", "wave", "think", "sad_slump", "look_around", "shrug"].includes(x.name))) {
    const rig = M.rigOf(c.character, c.view);
    for (let f = 0; f < 90; f += 6) {
      const pose = M.MOTIONS[c.name](f, 24, "s", c);
      const pts = contacts({ id: c.character, view: c.view, pose, flip: false, place: { x: 0 } });
      const rest = contacts({ id: c.character, view: c.view, pose: { rootX: 0, rootY: 0, upperLegL: 0, lowerLegL: 0, footL: 0, upperLegR: 0, lowerLegR: 0, footR: 0 }, flip: false, place: { x: 0 } });
      pts.forEach((p, i) => assert.ok(Math.hypot(p[0] - rest[i][0], p[1] - rest[i][1]) < 5, `${c.character} ${c.view} ${c.name} ${f} ${Math.hypot(p[0] - rest[i][0], p[1] - rest[i][1]).toFixed(1)} ${rig.id}`));
    }
  }
});

test("المزج بين كل حركة وأخرى يبقى ضمن حدود سلوان", () => {
  const names = M.MOTION_NAMES;
  names.forEach((a, i) => {
    const b = names[(i * 7 + 3) % names.length];
    for (const view of E.VIEWS) {
      const s = shotWith({ id: "salwan", anchor: "a", view, motion: a, beats: [{ at: 20, motion: b }, { at: 44, motion: "sip_tea" }, { at: 60, emotion: "laughing" }] });
      const t = E.buildTrack(s, s.characters[0], BG);
      for (let f = 0; f < 110; f += 2) {
        const c = E.characterAt(t, f, [t], BG);
        const g = M.cupAngle(M.rigOf("salwan", c.view), c.pose);
        assert.ok(Math.abs(Math.sin((g * Math.PI) / 180)) > 0.2, `${a}->${b} ${view} ${f}: ${g}`);
        assert.ok(Math.abs(c.pose.secondary) <= 9);
      }
    }
  });
});
