// يولّد الموسيقى والمؤثرات الأصلية بالكود، بلا عينات خارجية: audio/music و audio/sfx.
// الملفات الأولى (studio_bed ومؤثرات المشهد التجريبي) تتقاسم سلسلة عشوائية واحدة: لا تغيّر ترتيبها ولا دوالها،
// وإلا تغيّر ناتجها. كل ملف في قسم «الحلقة 1» له بذرة من اسمه، فيمكن تعديله أو توليده وحده.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { args, fail, run } from "./lib/util.mjs";

const o = args({ only: { type: "string" }, list: { type: "boolean" }, check: { type: "boolean" } }, `node scripts/synth-audio.mjs [--only name1,name2] [--list] [--check]
  بلا خيارات: يولّد كل الملفات. --only: ملفات بالاسم. --list: الأسماء فقط. --check: يقيس الناتج (مع --only أو بدونه).`);
const only = o.only ? new Set(o.only.split(",").map((x) => x.trim()).filter(Boolean)) : null;
const made = [];
/** يسجّل الاسم، ويعيد true إن كان مطلوباً توليده. */
const want = (kind, name) => {
  if (only && !only.has(name)) { made.push({ kind, name, skip: true }); return false; }
  made.push({ kind, name });
  return !o.list;
};

const SR = 48000;
const TAU = Math.PI * 2;
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 31 - 1; };
const buf = (s) => new Float32Array(Math.ceil(s * SR));
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

const save = (kind, name, b, peak = 0.7) => {
  if (!want(kind, name)) return;
  write(kind, name, b, peak);
};
const write = (kind, name, b, peak) => {
  if (!b.every(Number.isFinite)) throw new Error(`${name}: قيمة غير صالحة (NaN أو لا نهاية)`);
  let max = 1e-9;
  for (const v of b) max = Math.max(max, Math.abs(v));
  const out = Buffer.alloc(44 + b.length * 2);
  out.write("RIFF", 0); out.writeUInt32LE(36 + b.length * 2, 4); out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22); out.writeUInt32LE(SR, 24);
  out.writeUInt32LE(SR * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write("data", 36); out.writeUInt32LE(b.length * 2, 40);
  b.forEach((v, i) => out.writeInt16LE(Math.round((v / max) * peak * 32767), 44 + i * 2));
  mkdirSync(path.join("audio", kind), { recursive: true });
  writeFileSync(path.join("audio", kind, `${name}.wav`), out);
  console.log(kind, name, `${(b.length / SR).toFixed(2)} ث`);
};

/** يمزج صوتاً في موضعه. wrap يعيد الذيل إلى أول المقطع فتتصل الحلقة. */
const put = (b, at, len, fn, wrap = false) => {
  const s = Math.round(at * SR), n = Math.round(len * SR);
  for (let i = 0; i < n; i++) {
    let k = s + i;
    if (k >= b.length) { if (!wrap) return; k %= b.length; }
    b[k] += fn(i / SR);
  }
};
/** وتر منقور بخوارزمية Karplus-Strong. */
const pluck = (b, at, midi, vol, decay = 0.994, wrap = true) => {
  const p = Math.round(SR / hz(midi));
  const line = Float32Array.from({ length: p }, rnd);
  for (let i = 1; i < p; i++) line[i] = 0.5 * line[i] + 0.5 * line[i - 1];
  let i = 0;
  put(b, at, 1.1, (t) => { const v = line[i % p]; line[i % p] = decay * 0.5 * (v + line[(i + 1) % p]); i++; return v * vol * Math.min(1, (1.1 - t) * 8); }, wrap);
};
const marimba = (b, at, midi, vol) => put(b, at, 0.7, (t) => vol * (Math.sin(TAU * hz(midi) * t) * Math.exp(-t * 7) + 0.3 * Math.sin(TAU * hz(midi) * 3.93 * t) * Math.exp(-t * 26)), true);
const bass = (b, at, midi, vol) => put(b, at, 0.45, (t) => vol * Math.sin(TAU * hz(midi) * t + 0.8 * Math.sin(TAU * hz(midi) * t)) * Math.exp(-t * 6) * Math.min(1, t * 200), true);
const drum = (b, at, f, vol, d) => put(b, at, 0.3, (t) => vol * Math.sin(TAU * (f * t + 6 * (1 - Math.exp(-t * 40)) / 4)) * Math.exp(-t * d), true);
const shaker = (b, at, vol) => { let l = 0; put(b, at, 0.07, (t) => { const n = rnd(); const h = n - l; l = n; return vol * h * Math.exp(-t * 60); }, true); };

/* الموسيقى: لحن أصلي مرح، ري دوريان، 8 موازير × 4/4 بسرعة 116. */
{
  const beat = 60 / 116;
  const b = buf(beat * 32);
  const roots = [50, 50, 55, 50, 53, 48, 57, 50];
  const chords = { 50: [62, 65, 69], 55: [62, 67, 71], 53: [60, 65, 69], 48: [60, 64, 67], 57: [60, 64, 69] };
  const tune = [
    [0, 74], [1, 77], [1.5, 76], [2.5, 74], [4, 69], [5.5, 72], [6, 74],
    [8, 79], [9, 77], [9.5, 76], [10.5, 74], [12, 77], [13, 74], [14.5, 69],
    [16, 72], [16.5, 72], [17.5, 77], [19, 76], [20, 72], [21.5, 67], [22, 71],
    [24, 72], [25, 76], [26.5, 73], [28, 74], [29.5, 69], [30, 74],
  ];
  roots.forEach((r, bar) => {
    const t0 = bar * 4;
    bass(b, t0 * beat, r - 12, 0.5);
    bass(b, (t0 + 1.5) * beat, r - 5, 0.32);
    bass(b, (t0 + 2) * beat, r - 12, 0.42);
    for (const off of [0.5, 1.5, 2.5, 3.5]) chords[r].forEach((n, i) => pluck(b, (t0 + off) * beat + i * 0.008, n, 0.16));
    // إيقاع خفيف مستوحى من نقرات اليد: دم، تك تك، دم، تك.
    drum(b, t0 * beat, 82, 0.4, 14); drum(b, (t0 + 2) * beat, 82, 0.35, 14);
    for (const off of [1, 1.5, 3]) drum(b, (t0 + off) * beat, 330, 0.11, 38);
    for (let k = 0; k < 8; k++) shaker(b, (t0 + k / 2) * beat, k % 2 ? 0.07 : 0.035);
  });
  for (const [t, n] of tune) marimba(b, t * beat, n, 0.27);
  save("music", "studio_bed", b);
}

/* المؤثرات */
const fx = (name, len, fn, peak) => { const b = buf(len); fn(b); save("sfx", name, b, peak); };
const noiseBand = (b, at, len, f0, f1, env, vol) => {
  // مرشح حالة متغيرة على ضجيج أبيض.
  let lo = 0, bd = 0;
  put(b, at, len, (t) => {
    const f = 2 * Math.sin((Math.PI * (f0 + (f1 - f0) * (t / len))) / SR);
    lo += f * bd; const hi = rnd() - lo - 0.35 * bd; bd += f * hi;
    return bd * env(t / len) * vol;
  });
};
fx("on_air", 1.2, (b) => { for (const [t, n] of [[0, 81], [0.16, 88]]) put(b, t, 1, (x) => (Math.sin(TAU * hz(n) * x) + 0.35 * Math.sin(TAU * hz(n) * 2.76 * x)) * Math.exp(-x * 5)); });
fx("whoosh", 0.45, (b) => noiseBand(b, 0, 0.45, 500, 2600, (u) => Math.sin(Math.PI * u) ** 2, 1), 0.6);
fx("boing", 0.7, (b) => { let p = 0; put(b, 0, 0.7, (t) => { p += (TAU * (190 + 150 * Math.exp(-t * 3) * Math.sin(TAU * 11 * t) + 120 * t)) / SR; return Math.sin(p + 0.6 * Math.sin(2 * p)) * Math.exp(-t * 5); }); });
fx("pop", 0.16, (b) => { let p = 0; put(b, 0, 0.16, (t) => { p += (TAU * (380 + 5200 * t)) / SR; return Math.sin(p) * Math.exp(-t * 32); }); });
fx("fanfare", 1.1, (b) => { for (const [t, n, d] of [[0, 65, 0.14], [0.16, 65, 0.1], [0.28, 69, 0.14], [0.44, 72, 0.6]]) put(b, t, d + 0.05, (x) => { let s = 0; for (let k = 1; k < 9; k++) s += Math.sin(TAU * hz(n) * k * x + 0.03 * Math.sin(TAU * 6 * x)) / k ** 1.15; return s * Math.min(1, x * 60) * Math.min(1, (d + 0.05 - x) * 20); }); }, 0.45);
fx("sad_slide", 1.2, (b) => { let p = 0; put(b, 0, 1.2, (t) => { p += (TAU * (330 * 2 ** (-0.75 * t) + 7 * Math.sin(TAU * 6 * t))) / SR; return (Math.sin(p) + 0.3 * Math.sin(3 * p)) * Math.min(1, t * 20) * Math.min(1, (1.2 - t) * 4); }); }, 0.5);
fx("cup", 0.6, (b) => { for (const [f, a, d] of [[2350, 1, 12], [3890, 0.5, 18], [6120, 0.25, 30]]) put(b, 0, 0.6, (t) => a * Math.sin(TAU * f * t) * Math.exp(-t * d)); }, 0.45);
fx("gasp_hit", 0.8, (b) => { for (const n of [62, 68, 74]) pluck(b, 0, n, 0.5, 0.992, false); drum(b, 0, 70, 0.8, 9); });
fx("tick", 0.09, (b) => put(b, 0, 0.09, (t) => Math.sin(TAU * 1500 * t) * Math.exp(-t * 90)), 0.5);
fx("wind_flag", 2.6, (b) => { noiseBand(b, 0, 2.6, 420, 620, (u) => Math.min(1, u * 5) * Math.min(1, (1 - u) * 4), 0.5); for (let k = 0; k < 9; k++) noiseBand(b, 0.25 + k * 0.23, 0.09, 1500, 700, (u) => (1 - u) ** 2, 0.7); }, 0.5);
fx("giggle", 0.9, (b) => { for (let k = 0; k < 5; k++) { let p = 0; put(b, k * 0.15, 0.1, (t) => { p += (TAU * (760 + 60 * (k % 2) - 40 * k + 900 * t)) / SR; return Math.sin(p) * Math.sin((Math.PI * t) / 0.1); }); } }, 0.45);

/* ===== الحلقة 1 ===== */

const reseed = (name) => { seed = 2166136261; for (const c of name) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619) >>> 0; for (let i = 0; i < 8; i++) rnd(); };
/** المقطوعات تلتف نهايتها على بدايتها، والمؤثرات لا. */
let looping = false;
const uni = (a, b) => a + ((rnd() + 1) / 2) * (b - a);

/** جهارة BS.1770 لإشارة أحادية: متكاملة ببوابة، وأعلى نافذة 400 مللي ثانية. */
const measure = (b) => {
  const n = Math.max(b.length, SR * 0.4), e = new Float64Array(n + 1);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, z1 = 0, z2 = 0;
  for (let i = 0; i < n; i++) {
    const x = b[i] ?? 0;
    const y = 1.53512485958697 * x - 2.69169618940638 * x1 + 1.19839281085285 * x2 + 1.69065929318241 * y1 - 0.73248077421585 * y2;
    const z = y - 2 * y1 + y2 + 1.99004745483398 * z1 - 0.99007225036621 * z2;
    x2 = x1; x1 = x; y2 = y1; y1 = y; z2 = z1; z1 = z;
    e[i + 1] = e[i] + z * z;
  }
  const w = SR * 0.4, p = [];
  for (let i = 0; i + w <= n; i += SR / 10) p.push((e[i + w] - e[i]) / w);
  const L = (v) => -0.691 + 10 * Math.log10(v + 1e-12);
  const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
  const g1 = p.filter((v) => L(v) > -70);
  const rel = L(mean(g1)) - 10;
  return { i: L(mean(g1.filter((v) => L(v) > rel))), m: L(Math.max(...p)) };
};
const db = (v) => 10 ** (v / 20);

/* الآلات: جدول موجي محدود النطاق بلونين (ساطع وداكن)، والسطوع يخفت مع الزمن كما في الآلات الحقيقية. */
const TN = 2048;
const tables = new Map();
const table = (key, amp, kmax) => {
  const id = `${key}:${kmax}`;
  if (!tables.has(id)) {
    const t = new Float32Array(TN + 1);
    let e = 0;
    for (let k = 1; k <= kmax; k++) {
      const a = amp(k);
      if (!a) continue;
      e += a * a;
      for (let i = 0; i <= TN; i++) t[i] += a * Math.sin((TAU * k * i) / TN);
    }
    for (let i = 0; i <= TN; i++) t[i] /= Math.sqrt(e / 2) * 1.4;
    tables.set(id, t);
  }
  return tables.get(id);
};
const from = (list, tail) => (k) => list[k - 1] ?? tail;
const INST = {
  clarinet: { hi: (k) => (k % 2 ? 1 : 0.12) / k ** 0.9, lo: (k) => (k % 2 ? 1 : 0.05) / k ** 2, a: 0.03, r: 0.07, glow: 0.45, fade: 1.5, vib: [4.6, 7, 0.25], breath: 0.03 },
  ney: { hi: from([1, 0.5, 0.22, 0.1, 0.05], 0), lo: from([1, 0.16, 0.04], 0), a: 0.07, r: 0.16, glow: 0.5, fade: 0.8, vib: [5.1, 16, 0.3], breath: 0.3 },
  accordion: { hi: (k) => (k % 3 ? 1 : 0.6) / k ** 0.85, lo: (k) => 1 / k ** 1.5, a: 0.03, r: 0.06, glow: 0.4, fade: 0.6, det: [-7, 0, 8] },
  strings: { hi: (k) => 1 / k ** 1.1, lo: (k) => 1 / k ** 2, a: 0.22, r: 0.35, glow: 0.3, fade: 0.5, det: [-9, -3, 4, 10], vib: [5.3, 6, 0.2] },
  spicc: { hi: (k) => 1 / k, lo: (k) => 1 / k ** 1.8, a: 0.008, r: 0.05, d: 7, glow: 0.7, fade: 8, det: [-8, 0, 7] },
  brass: { hi: (k) => 1 / k ** 0.75, lo: (k) => 1 / k ** 2.2, a: 0.05, r: 0.14, glow: 0.6, fade: 1.4, swell: 0.09, det: [-5, 4], vib: [5, 7, 0.4] },
  tuba: { hi: (k) => 1 / k ** 1.3, lo: (k) => 1 / k ** 2.6, a: 0.02, r: 0.06, d: 2.5, glow: 0.7, fade: 5 },
};
const note = (b, at, dur, midi, vol, inst, slide = 0) => {
  const I = INST[inst], f0 = hz(midi), kmax = Math.max(1, Math.min(28, Math.floor(15000 / f0)));
  const H = table(`${inst}h`, I.hi, kmax), L = table(`${inst}l`, I.lo, kmax);
  const det = I.det ?? [0], ph = det.map(() => uni(0, TN)), inc = det.map((c) => (f0 * 2 ** (c / 1200) * TN) / SR);
  const [vr, vd, vt] = I.vib ?? [0, 0, 0], r = I.r;
  const g = vol / Math.sqrt(det.length), fb = 2 * Math.sin((Math.PI * Math.min(f0 * 2, 6000)) / SR);
  let lo = 0, bd = 0;
  put(b, at, dur + r, (t) => {
    const bend = 2 ** ((slide * Math.exp(-t * 18)) / 12 + (vd * Math.min(1, Math.max(0, t - vt) * 3) * Math.sin(TAU * vr * t)) / 1200);
    const glow = I.glow * Math.exp(-t * I.fade) * (I.swell ? 1 - Math.exp(-t / I.swell) : 1) + 0.12;
    let s = 0;
    for (let v = 0; v < ph.length; v++) {
      const p = ph[v], k = p | 0, u = p - k;
      s += glow * (H[k] + u * (H[k + 1] - H[k])) + (1 - glow) * (L[k] + u * (L[k + 1] - L[k]));
      ph[v] = (p + inc[v] * bend) % TN;
    }
    if (I.breath) { lo += fb * bd; bd += fb * (rnd() - lo - 0.4 * bd); s += I.breath * bd * (0.5 + 0.8 * Math.exp(-t * 14)); }
    const up = Math.min(1, t / I.a), dn = t < dur ? 1 : 1 - (t - dur) / r;
    return s * g * up * up * (3 - 2 * up) * dn * dn * Math.exp(-(I.d ?? 0) * t);
  }, looping);
};
/** وتر منقور بضبط كسري للطبقة، وموضع نقر، وخفوت بحسب الآلة. */
const STR = { oud: [1.5, 0.35, 0.16, 0.9955], qanun: [1.6, 0.75, 0.09, 0.9975], pizz: [0.5, 0.22, 0.3, 0.965], bassp: [0.7, 0.18, 0.25, 0.985] };
const string = (b, at, midi, vol, kind) => {
  const [len, bright, pos, decay] = STR[kind];
  const per = SR / hz(midi) - 0.5, p = Math.floor(per - 0.3), fr = per - p, c = (1 - fr) / (1 + fr);
  const ex = Float32Array.from({ length: p }, rnd);
  // التنعيم دائري، وإلا بقيت حافة حادة تُسمع نقرة في أول كل نغمة. والأوتار الغليظة أدفأ.
  const br = bright * Math.min(1, Math.max(0.3, hz(midi) / 260));
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < p; i++) ex[i] = br * ex[i] + (1 - br) * ex[(i + p - 1) % p];
  const cut = Math.max(1, Math.round(p * pos)), line = ex.map((v, i) => v - ex[(i + p - cut) % p]);
  const avg = line.reduce((s, v) => s + v, 0) / p, rms = Math.sqrt(line.reduce((s, v) => s + (v - avg) ** 2, 0) / p) || 1;
  for (let i = 0; i < p; i++) line[i] = (line[i] - avg) / (rms * 3);
  let i = 0, prev = 0, ax = 0, ay = 0;
  put(b, at, len, (t) => {
    const v = line[i], m = 0.5 * (v + prev); prev = v;
    const y = c * m + ax - c * ay; ax = m; ay = y;
    line[i] = decay * y; i = (i + 1) % p;
    return v * vol * Math.min(1, t * 700) * Math.min(1, (len - t) * 12);
  }, looping);
};
/** رنين بأنماط: [نسبة، شدة، خفوت]. */
const MODES = {
  box: [[1, 1, 3.2], [2.01, 0.22, 5], [4.1, 0.1, 9], [6.27, 0.05, 16]],
  kalimba: [[1, 1, 5], [2.0, 0.12, 9], [5.4, 0.16, 22]],
  xylo: [[1, 1, 9], [3.0, 0.32, 20], [6.1, 0.1, 40]],
  bell: [[0.5, 0.35, 1.8], [1, 1, 2.6], [1.19, 0.5, 3.2], [1.5, 0.3, 4], [2, 0.45, 4.5], [2.74, 0.2, 7], [3.8, 0.1, 11]],
};
const modal = (b, at, f, vol, modes, len = 1.6) => {
  const ms = (typeof modes === "string" ? MODES[modes] : modes).filter((m) => m[0] * f < 16000);
  put(b, at, len, (t) => {
    let s = 0;
    for (const [r, a, d] of ms) s += a * Math.sin(TAU * f * r * t) * Math.exp(-t * d);
    return s * vol * Math.min(1, t * 900) * Math.min(1, (len - t) * 10);
  }, looping);
};
const band = (b, at, len, f0, f1, env, vol, q = 0.35) => {
  let lo = 0, bd = 0;
  put(b, at, len, (t) => {
    const f = 2 * Math.sin((Math.PI * (f0 + (f1 - f0) * (t / len))) / SR);
    lo += f * bd; bd += f * (rnd() - lo - q * bd);
    return bd * env(t / len) * vol;
  }, looping);
};
const hit = (u) => Math.min(1, u * 60) * Math.exp(-6 * u) * (1 - u);
const swell = (u) => Math.sin(Math.PI * u) ** 2;
const doum = (b, at, v) => { put(b, at, 0.4, (t) => v * Math.sin(TAU * (78 * t + 1.6 * (1 - Math.exp(-t * 32)))) * Math.exp(-t * 11) * Math.min(1, t * 500), looping); band(b, at, 0.05, 500, 200, hit, v * 0.5); };
const tek = (b, at, v) => { band(b, at, 0.09, 1900, 1300, hit, v); modal(b, at, 410, v * 0.35, [[1, 1, 45], [1.6, 0.6, 60]], 0.12); };
const riqq = (b, at, v) => { band(b, at, 0.12, 7600, 7000, hit, v, 0.2); band(b, at, 0.1, 5200, 5000, hit, v * 0.5, 0.15); };
const clap = (b, at, v) => { for (const d of [0, 0.009, 0.021]) band(b, at + d, 0.07, 1250, 1000, hit, v * (d ? 0.6 : 1)); };
const timp = (b, at, midi, v) => modal(b, at, hz(midi), v, [[1, 1, 3.4], [1.5, 0.5, 5], [1.98, 0.3, 6.5], [2.44, 0.15, 9]], 1.2);

/** صدى غرفة خفيف. loop: يمر على المقطع مرتين ويحفظ الثانية فيتصل الذيل بالأول. */
const room = (b, wet, decay, loop) => {
  const N = [1427, 1783, 2131, 2467], L = N.map((n) => new Float32Array(n)), P = [0, 0, 0, 0], lp = [0, 0, 0, 0];
  const out = new Float32Array(b.length);
  for (let pass = loop ? 0 : 1; pass < 2; pass++) {
    for (let i = 0; i < b.length; i++) {
      const y = L.map((l, k) => l[P[k]]), sum = (y[0] + y[1] + y[2] + y[3]) / 2;
      for (let k = 0; k < 4; k++) {
        lp[k] += 0.42 * ((y[k] - sum) * decay - lp[k]);
        L[k][P[k]] = lp[k] + b[i] + 1e-20;
        P[k] = (P[k] + 1) % N[k];
      }
      if (pass) out[i] = b[i] + wet * (y[0] - y[1] + y[2] - y[3]);
    }
  }
  return out;
};

/** مقطوعة تتكرر: كل نغمة وصدى يلتفان على نقطة الوصل، والجهارة مساوية لـ studio_bed. */
const MUSIC_LUFS = -22.8;
const song = (name, bpm, beats, fn, { wet = 0.12, decay = 0.72 } = {}) => {
  if (!want("music", name)) return;
  reseed(name); looping = true;
  const beat = 60 / bpm, raw = buf(beat * beats);
  fn({
    b: raw, beat,
    /** لحن: "طبقة/مدة ..." و r للسكتة، و| للقراءة فقط. */
    tune: (text, play, start = 0) => {
      let t = start;
      for (const tok of text.split(/[\s|]+/).filter(Boolean)) {
        const [n, d] = tok.split("/");
        if (n !== "r") play(t * beat, Number(d) * beat, Number(n));
        t += Number(d);
      }
      if (Math.abs(t - beats) > 1e-6 && start === 0) throw new Error(`${name}: اللحن ${t} نقرة والمطلوب ${beats}`);
    },
    bars: (list, size, play) => { if (list.length * size !== beats) throw new Error(`${name}: عدد الموازير`); list.forEach((c, i) => play(CH[c], i * size, i, (x) => (i * size + x) * beat)); },
  });
  const b = room(raw, wet, decay, true);
  const avg = b.reduce((s, v) => s + v, 0) / b.length;
  let max = 0;
  for (let i = 0; i < b.length; i++) { b[i] -= avg; max = Math.max(max, Math.abs(b[i])); }
  write("music", name, b, Math.min(0.75, max * db(MUSIC_LUFS - measure(b).i)));
};
/** [الجذر، ثلاث نغمات وسطى] */
const CH = {
  Dm: [38, 62, 65, 69], D: [38, 62, 66, 69], C: [36, 60, 64, 67], G: [43, 59, 62, 67], F: [41, 60, 65, 69], A: [45, 61, 64, 69], Am: [45, 60, 64, 69],
  Gm: [43, 62, 67, 70], Bb: [46, 62, 65, 70], Em: [40, 59, 64, 67], E: [40, 59, 64, 68], Eb: [39, 63, 67, 70], Cm: [36, 60, 63, 67],
};

// النغمة المميزة للسلسلة: أربع نغمات «سؤال» (0، ‎-2، ‎+5، ثم خطوة لا تستقر). تعود في البداية والنهاية والحزن والبصلة والاحتفال.
song("theme_open", 140, 48, ({ b, tune, bars }) => {
  bars(["Dm", "C", "G", "Dm", "F", "F", "C", "A", "G", "C", "A", "Dm"], 4, ([r, ...c], _s, i, at) => {
    note(b, at(0), 0.3, r, 0.34, "tuba"); note(b, at(2), 0.3, r + 7, 0.26, "tuba");
    for (const x of [0.5, 1.5, 2.5, 3.5]) c.forEach((n, k) => string(b, at(x) + k * 0.009, n, 0.17, "oud"));
    doum(b, at(0), 0.34); tek(b, at(0.5), 0.16); tek(b, at(1.5), 0.2); doum(b, at(2), 0.3); tek(b, at(3), 0.2);
    for (let k = 0; k < 8; k++) riqq(b, at(k / 2), k % 2 ? 0.07 : 0.035);
    if (i >= 4) c.forEach((n) => note(b, at(0), 1.5, n, 0.035, "strings"));
  });
  const m = "74/1 72/1 79/2 | 76/1.5 77/.5 76/1 r/1 | 74/1 72/1 79/2 | 77/1 74/2 r/1 | 81/1.5 79/.5 77/1 76/1 | 77/1 72/2 r/1 | 79/1.5 77/.5 76/1 72/1 | 73/1 76/1 81/2 | 74/.5 74/.5 72/1 79/2 | 76/1 77/1 79/1 81/1 | 82/1 81/.5 79/.5 76/1 73/1 | 74/1 r/1 69/.5 74/.5 r/1";
  tune(m, (t, d, n) => { const bar = Math.floor(t / (4 * (60 / 140)) + 1e-6); note(b, t, d * 0.88, n - (bar < 4 ? 0 : 12), 0.15, bar < 4 ? "clarinet" : "accordion"); if (bar >= 4) note(b, t, d * 0.85, n, 0.1, "clarinet"); modal(b, t, hz(n), 0.13, "xylo", 0.6); });
});
song("theme_end", 84, 32, ({ b, tune, bars }) => {
  bars(["F", "Bb", "C", "F", "Bb", "F", "C", "F"], 4, ([r, ...c], _s, _i, at) => {
    string(b, at(0), r + 12, 0.3, "bassp"); string(b, at(2), r + 7, 0.22, "bassp");
    c.forEach((n) => note(b, at(0), 2.7, n, 0.05, "strings"));
    [0, 1, 2, 1, 0, 1, 2, 1].forEach((k, x) => string(b, at(x / 2), c[k] + (x === 4 ? 12 : 0), 0.13, "oud"));
    doum(b, at(0), 0.12); tek(b, at(1.5), 0.05); tek(b, at(3), 0.06);
  });
  tune("72/1 70/1 77/2 | 74/3 r/1 | 72/1 70/1 76/2 | 72/3 r/1 | 77/1 76/1 74/2 | 72/2 69/2 | 70/1 72/1 67/2 | 65/3 r/1", (t, d, n) => { note(b, t, d * 0.94, n, 0.13, "clarinet"); modal(b, t, hz(n + 12), 0.07, "box", 1.5); });
}, { wet: 0.18, decay: 0.8 });
song("dock_calm", 132, 48, ({ b, tune, bars }) => {
  bars(["G", "C", "Em", "D", "G", "C", "D", "G"], 6, ([r, ...c], _s, i, at) => {
    [r + 12, c[0], c[1], c[2], c[1], c[0]].forEach((n, k) => string(b, at(k), n, k ? 0.14 : 0.24, "oud"));
    c.forEach((n) => note(b, at(0), 2.5, n - 12, 0.04, "strings"));
    if (i % 2) modal(b, at(4), hz(c[2] + 12), 0.05, "kalimba", 1);
  });
  tune("74/3 71/3 | 76/4 74/2 | 71/3 67/3 | 69/5 r/1 | 71/2 72/1 74/3 | 79/3 76/3 | 74/2 72/1 69/3 | 67/5 r/1", (t, d, n) => note(b, t, d * 0.93, n, 0.11, "ney", n > 73 ? -0.6 : 0));
}, { wet: 0.2, decay: 0.8 });
song("curious", 104, 40, ({ b, tune, bars }) => {
  bars(["Am", "Am", "G", "E", "Am", "F", "Am", "F", "E", "Am"], 4, ([r, ...c], _s, i, at) => {
    string(b, at(0), r, 0.3, "bassp"); string(b, at(1.5), r + 7, 0.2, "bassp"); string(b, at(2), r + 12, 0.24, "bassp");
    for (const x of [1, 3]) c.forEach((n) => string(b, at(x), n, 0.13, "pizz"));
    if (i % 2) string(b, at(3.5), c[1] + 12, 0.16, "pizz");
    for (const x of [0.5, 2.5]) modal(b, at(x), 980, 0.035, [[1, 1, 60], [2.6, 0.4, 90]], 0.1);
  });
  tune("r/1 69/.5 71/.5 72/1 r/1 | r/4 | r/1 71/.5 72/.5 74/1 r/1 | r/2 68/.5 r/.5 69/.5 r/.5 | 76/1.5 74/.5 72/.5 71/.5 r/1 | r/4 | r/1 69/.5 72/.5 76/1 r/1 | 77/1 75/1 76/1 r/1 | 74/.5 r/.5 71/.5 r/.5 68/.5 r/.5 r/1 | 69/1 r/3", (t, d, n) => note(b, t, d * 0.8, n, 0.13, "clarinet"));
  tune("r/4 | 84/.5 r/.5 83/.5 r/.5 81/1 r/1 | r/8 | r/4 | 81/.5 r/.5 84/.5 r/.5 89/1 r/1 | r/12 | r/1 81/.5 83/.5 84/1 r/1", (t, _d, n) => modal(b, t, hz(n), 0.13, "kalimba", 1.2));
});
song("playful", 126, 48, ({ b, tune, bars }) => {
  bars(["C", "Dm", "G", "C", "C", "Dm", "G", "C", "F", "Dm", "G", "G"], 4, ([r, ...c], _s, i, at) => {
    note(b, at(0), 0.22, r, 0.34, "tuba"); note(b, at(2), 0.22, r + (r > 41 ? -5 : 7), 0.3, "tuba");
    for (const x of [1, 3]) { c.forEach((n) => string(b, at(x), n, 0.17, "pizz")); riqq(b, at(x), 0.08); }
    if (i % 4 === 3) { tek(b, at(3), 0.12); tek(b, at(3.5), 0.16); }
    doum(b, at(0), 0.16);
  });
  const beat = 60 / 126;
  tune("79/.5 r/.5 76/.5 r/.5 72/.5 74/.5 76/1 | 77/.5 r/.5 74/.5 r/.5 69/1 r/1 | 74/.5 r/.5 71/.5 r/.5 67/.5 69/.5 71/1 | 72/.5 75/.5 76/1 r/2 | 79/.5 r/.5 76/.5 r/.5 72/.5 74/.5 76/1 | 81/1 77/.5 r/.5 74/1 r/1 | 71/.5 72/.5 74/.5 77/.5 76/.5 74/.5 71/1 | 72/1 r/1 67/.5 72/.5 r/1 | 69/1.5 72/.5 77/1 76/1 | 74/1 72/1 69/2 | 67/1.5 71/.5 74/1 77/1 | 79/.5 77/.5 74/.5 71/.5 67/1 r/1", (t, d, n) => {
    if (t < 32 * beat - 1e-6) modal(b, t, hz(n), 0.24, "xylo", 0.5); else note(b, t, d * 0.8, n, 0.14, "clarinet", d > 0.6 ? -1.5 : 0);
  });
});
song("tension_light", 92, 32, ({ b, tune, bars }) => {
  bars(["Dm", "A", "Gm", "Dm", "Gm", "Dm", "A", "Dm"], 4, ([r, ...c], _s, i, at) => {
    const lo = r > 41 ? r - 12 : r;
    [[0, 12], [0.5, 12], [1.5, 15], [2.5, 14], [3.5, 11]].forEach(([x, k]) => string(b, at(x), lo + (c[1] - c[0] === 4 && k === 15 ? 16 : k), 0.26, "bassp"));
    c.forEach((n) => note(b, at(0), 2.3, n - 12, 0.045, "strings"));
    for (const x of [1, 3]) tek(b, at(x), 0.07);
    if (i % 2) string(b, at(3), c[2], 0.14, "pizz");
  });
  tune("r/2 62/1 65/1 | 64/3 r/1 | r/2 62/1 67/1 | 65/3 r/1 | r/1 70/1 69/1 67/1 | 65/2 64/2 | 62/1 61/1 64/2 | 62/2 r/2", (t, d, n) => note(b, t, d * 0.9, n, 0.12, "clarinet"));
});
song("sad_soft", 66, 24, ({ b, tune, bars }) => {
  bars(["Gm", "Eb", "Bb", "F", "Gm", "Cm", "D", "Gm"], 3, ([r, ...c], _s, _i, at) => {
    c.forEach((n) => note(b, at(0), 2.4, n - 12, 0.05, "strings"));
    [r + 24, c[1], c[2], c[0] + 12, c[2], c[1]].forEach((n, k) => modal(b, at(k / 2), hz(n), k ? 0.07 : 0.1, "box", 1.6));
  });
  tune("74/1 72/1 79/1 | 79/1 75/2 | 77/1 74/2 | 72/2 r/1 | 70/1 69/1 74/1 | 72/1 75/2 | 74/1 72/1 69/1 | 67/2 r/1", (t, d, n) => note(b, t, d * 0.96, n, 0.11, "ney", n > 74 ? -0.5 : 0));
}, { wet: 0.22, decay: 0.84 });
// العبور «الملحمي»: نحاس وطبول كبيرة، ثم صفير صغير واحد بعد كل جملة عظيمة. البصلة ثمانون غراماً.
song("onion_epic", 80, 32, ({ b, tune, bars }) => {
  bars(["Dm", "Bb", "F", "C", "Gm", "Dm", "A", "D"], 4, ([r, ...c], _s, i, at) => {
    const lo = r > 41 ? r - 12 : r;
    timp(b, at(0), lo + 12, 0.4); timp(b, at(2.5), lo + 12, 0.16); timp(b, at(3), lo + 12, 0.26);
    note(b, at(0), 2.6, lo, 0.13, "brass");
    for (let x = 0; x < 8; x++) note(b, at(x / 2), 0.16, c[[0, 1, 2, 1][x % 4]], x % 4 ? 0.1 : 0.14, "spicc");
    for (const n of c) note(b, at(0), 2.7, n, 0.055, "strings");
    if (i === 3 || i === 7) for (let k = 0; k < 6; k++) timp(b, at(3 + k / 6), lo + 12, 0.06 + 0.03 * k);
  });
  tune("74/1 72/.5 r/.5 79/2 | 77/1 74/1 70/2 | 72/1.5 74/.5 77/2 | 76/3 r/1 | 70/1 74/1 79/2 | 77/1.5 76/.5 74/2 | 73/1 76/1 81/2 | 78/3 r/1", (t, d, n) => { note(b, t, d * 0.92, n - 12, 0.2, "brass"); note(b, t, d * 0.92, n, 0.07, "strings"); });
  const beat = 60 / 80;
  for (const x of [15.25, 31.25]) { note(b, x * beat, 0.09, 88, 0.13, "ney"); note(b, (x + 0.3) * beat, 0.12, 93, 0.13, "ney", -2); }
}, { wet: 0.24, decay: 0.84 });
song("celebrate", 132, 48, ({ b, tune, bars }) => {
  bars(["C", "G", "C", "D", "C", "G", "D", "G", "C", "G", "D", "G"], 4, ([r, ...c], _s, i, at) => {
    note(b, at(0), 0.3, r, 0.3, "tuba"); note(b, at(1.5), 0.2, r, 0.2, "tuba"); note(b, at(2), 0.3, r + (r > 41 ? -5 : 7), 0.26, "tuba");
    for (const x of [0.5, 1, 1.5, 2.5, 3, 3.5]) c.forEach((n, k) => string(b, at(x) + k * 0.007, n, 0.12, "qanun"));
    doum(b, at(0), 0.34); doum(b, at(0.5), 0.2); tek(b, at(1.5), 0.2); doum(b, at(2), 0.32); tek(b, at(3), 0.2);
    for (let k = 0; k < 8; k++) riqq(b, at(k / 2), k % 2 ? 0.09 : 0.04);
    clap(b, at(1), 0.13); clap(b, at(3), 0.15);
    if (i >= 8) c.forEach((n) => note(b, at(0), 1.5, n, 0.035, "strings"));
  });
  tune("79/1 77/1 84/2 | 83/1 81/.5 79/.5 74/1 r/1 | 79/1 77/1 84/2 | 81/1 78/1 74/2 | 76/.5 79/.5 84/1 83/.5 84/.5 79/1 | 83/.5 79/.5 74/1 79/1 r/1 | 81/.5 r/.5 81/.5 83/.5 81/1 78/1 | 79/2 r/2 | 76/1 79/1 76/.5 74/.5 72/1 | 74/1 79/1 83/2 | 81/.5 79/.5 78/.5 76/.5 74/1 78/1 | 79/1 r/1 79/.5 79/.5 r/1", (t, d, n) => { note(b, t, d * 0.86, n - 12, 0.15, "accordion"); string(b, t, n, 0.17, "qanun"); if (d > 0.4) string(b, t + d / 2, n, 0.09, "qanun"); });
});

/* مؤثرات الحلقة 1. loud: سقف أعلى نافذة 400 مللي ثانية (LUFS)، والذروة لا تتجاوز 0.6 (‎-4.4 dBFS)، فلا مفاجآت عالية. */
const sfx = (name, len, loud, fn, wet = 0.08) => {
  if (!want("sfx", name)) return;
  reseed(name); looping = false;
  const raw = buf(len);
  fn(raw);
  const b = wet ? room(raw, wet, 0.55, false) : raw;
  const fi = 0.002 * SR, fo = Math.min(0.06, len / 6) * SR;
  let max = 0;
  for (let i = 0; i < b.length; i++) { b[i] *= Math.min(1, i / fi, (b.length - 1 - i) / fo); max = Math.max(max, Math.abs(b[i])); }
  write("sfx", name, b, Math.min(0.6, max * db(loud - measure(b).m)));
};
/** فقاعة: رنين يعلو تردده وهو يخفت. */
const bubble = (b, at, f, vol, rise = 3, d = 22) => { let p = 0; const len = Math.min(0.3, 5 / d); put(b, at, len, (t) => { p += (TAU * f * (1 + rise * t)) / SR; return vol * Math.sin(p) * Math.exp(-t * d) * Math.min(1, t * 500) * Math.min(1, (len - t) * 60); }); };
const glide = (b, at, len, f, env, shape = Math.sin) => { let p = 0; put(b, at, len, (t) => { p += (TAU * f(t)) / SR; return shape(p) * env(t / len); }); };
const reed = (n, tilt) => (p) => { let s = 0; for (let k = 1; k <= n; k++) s += Math.sin(k * p) / k ** tilt; return s; };
const hold = (a, r) => (u) => Math.min(1, u / a) * Math.min(1, (1 - u) / r);
const stone = (b, at, f, vol) => modal(b, at, f, vol, [[1, 1, 70], [1.7, 0.6, 90], [2.6, 0.3, 120]], 0.09);
const breath = (b, at, len, f0, f1, vol, env = swell) => { band(b, at, len, f0, f1, env, vol, 0.5); band(b, at, len, f0 * 2.4, f1 * 2.2, env, vol * 0.4, 0.4); };

// الماء
sfx("splash_big", 1.7, -17, (b) => { glide(b, 0, 0.35, (t) => 70 + 110 * Math.exp(-t * 14), (u) => 0.9 * hit(u) * 1.6); band(b, 0, 0.7, 1500, 420, (u) => Math.min(1, u * 25) * (1 - u) ** 2.5, 0.5); band(b, 0.08, 1.1, 3800, 1700, (u) => Math.min(1, u * 9) * (1 - u) ** 3, 0.16); for (let k = 0; k < 38; k++) bubble(b, 0.12 + 1.2 * uni(0, 1) ** 1.6, uni(280, 1500), uni(0.05, 0.22)); });
sfx("splash_small", 0.9, -21, (b) => { bubble(b, 0.01, 340, 0.6, 5, 16); band(b, 0, 0.3, 2200, 900, (u) => Math.min(1, u * 20) * (1 - u) ** 3, 0.3); for (let k = 0; k < 12; k++) bubble(b, 0.08 + 0.5 * uni(0, 1) ** 1.5, uni(600, 1900), uni(0.05, 0.16)); });
sfx("splash_tiny", 0.4, -28, (b) => { bubble(b, 0.005, 900, 0.5, 7, 28); bubble(b, 0.09, 1500, 0.15, 4, 40); band(b, 0, 0.06, 3500, 2500, hit, 0.2); });
sfx("bottom_tap", 0.25, -30, (b) => { modal(b, 0, 310, 0.6, [[1, 1, 38], [2.3, 0.3, 60]], 0.2); bubble(b, 0.05, 700, 0.12); });
sfx("bubbles", 1.6, -23, (b) => { for (let k = 0; k < 22; k++) bubble(b, uni(0, 1.35), uni(420, 1500), uni(0.12, 0.4), 4, uni(18, 34)); });
sfx("sink_glug", 2, -20, (b) => { for (let k = 0; k < 9; k++) bubble(b, 0.05 + 0.19 * k + uni(0, 0.05), 520 - 34 * k, 0.6 - 0.04 * k, 4.5, 13); for (let k = 0; k < 14; k++) bubble(b, uni(0.2, 1.7), uni(700, 1500), 0.08); band(b, 0, 1.1, 800, 300, swell, 0.1); });
sfx("water_pour", 2.2, -23, (b) => { band(b, 0, 2.1, 900, 1700, hold(0.08, 0.2), 0.12); for (let k = 0; k < 90; k++) { const t = uni(0.05, 1.95); bubble(b, t, uni(350, 800) * (1 + 0.45 * t), uni(0.06, 0.2), 3, 26); } });
sfx("water_drip", 0.9, -27, (b) => { [[0, 1100], [0.32, 1350], [0.6, 980]].forEach(([t, f]) => bubble(b, t + 0.01, f, 0.5, 6, 26)); });
sfx("dock_lap", 8, -31, (b) => { for (const [t, d, f] of [[0, 2.6, 520], [1.7, 2.4, 430], [3.4, 2.7, 560], [5.2, 2.7, 460]]) { band(b, t, d, f * 0.7, f, swell, 0.3, 0.7); band(b, t + 0.5, d * 0.6, f * 2.6, f * 1.8, swell, 0.06, 0.7); } for (let k = 0; k < 16; k++) bubble(b, uni(0.4, 7.4), uni(260, 620), uni(0.03, 0.1), 2, 15); });
// المرسى والعبّارة
sfx("ferry_horn", 2, -20, (b) => { for (const [n, v] of [[46, 0.5], [53, 0.4], [58, 0.2]]) glide(b, 0, 1.9, (t) => hz(n) * (1 - 0.05 * Math.exp(-t * 9)) + 0.6 * Math.sin(TAU * 5 * t), (u) => v * hold(0.12, 0.22)(u), reed(9, 1.3)); }, 0.2);
sfx("horn_old", 1.6, -21, (b) => { glide(b, 0, 1.35, (t) => 233 * (1 - 0.16 * Math.max(0, t - 0.8)) + 9 * Math.sin(TAU * 7.3 * t) + (t > 0.42 && t < 0.5 ? 70 : 0), (u) => 0.4 * hold(0.05, 0.3)(u) * (0.75 + 0.25 * Math.sin(u * 95)), (p) => reed(8, 0.9)(p) * (0.7 + 0.3 * Math.sin(p / 2))); band(b, 0, 1.4, 1700, 1100, hold(0.05, 0.3), 0.12); for (let k = 0; k < 3; k++) glide(b, 1.12 + k * 0.13, 0.09, (t) => 2500 + 9000 * t, (u) => 0.3 * swell(u)); });
sfx("horn_new", 1.7, -20, (b) => { for (const [t, d, n] of [[0, 0.22, 62], [0.26, 1.3, 69]]) for (const c of [1, 1.004]) glide(b, t, d, (x) => hz(n) * c * (1 - 0.03 * Math.exp(-x * 30)) + 2 * Math.sin(TAU * 5.2 * x) * Math.min(1, x), (u) => 0.3 * hold(0.05, 0.25)(u), reed(12, 1.05)); }, 0.2);
sfx("bell_dock", 2.2, -22, (b) => { modal(b, 0, 622, 0.6, "bell", 2); modal(b, 0.42, 622, 0.42, "bell", 1.7); }, 0.12);
sfx("rope_creak", 1.2, -28, (b) => { for (const [t, d, f] of [[0, 0.45, 62], [0.6, 0.5, 48]]) glide(b, t, d, (x) => f + 40 * Math.sin((Math.PI * x) / d), (u) => 0.3 * swell(u), (p) => Math.exp(-3 * ((p / TAU) % 1)) * Math.sin(p * 9)); });
sfx("gate_creak", 1.4, -24, (b) => { glide(b, 0, 1, (t) => 48 + 60 * t + 14 * Math.sin(TAU * 3 * t), (u) => 0.35 * swell(u), (p) => { const x = (p / TAU) % 1; return Math.exp(-5 * x) * (Math.sin(p * 11) + 0.5 * Math.sin(p * 17)); }); modal(b, 1.06, 720, 0.4, [[1, 1, 40], [2.4, 0.5, 60]], 0.2); });
sfx("vest_click", 0.24, -27, (b) => { stone(b, 0.005, 1900, 0.5); stone(b, 0.075, 1350, 0.8); band(b, 0.07, 0.04, 3200, 2400, hit, 0.4); });
sfx("cart_wheels", 2.8, -23, (b) => { band(b, 0, 2.75, 130, 170, (u) => hold(0.12, 0.2)(u) * (0.7 + 0.3 * Math.sin(TAU * 5.2 * u)), 0.5, 0.8); for (let k = 0; k < 13; k++) { const t = 0.12 + k * 0.2 + uni(0, 0.03); modal(b, t, uni(150, 230), 0.4, [[1, 1, 34], [2.3, 0.5, 50], [4.1, 0.2, 80]], 0.2); } for (const t of [0.5, 1.3, 2.1]) glide(b, t, 0.22, (x) => 900 + 500 * x, (u) => 0.05 * swell(u), reed(3, 1)); });
sfx("box_down", 0.4, -22, (b) => { modal(b, 0, 118, 0.8, [[1, 1, 17], [2.2, 0.5, 30], [3.9, 0.2, 55]], 0.38); band(b, 0, 0.12, 700, 300, hit, 0.4); });
sfx("wind_mountain", 7, -31, (b) => { for (const [t, d, f, g] of [[0, 3.4, 300, 520], [2, 3.6, 480, 330], [3.9, 3.1, 340, 460]]) band(b, t, d, f, g, swell, 0.3, 0.5); });
sfx("crickets", 6, -34, (b) => { for (let k = 0; k < 9; k++) for (let j = 0; j < 3; j++) glide(b, 0.2 + k * 0.62 + j * 0.055, 0.04, () => 3900 + 40 * (k % 3), (u) => 0.3 * swell(u) * (k % 2 ? 1 : 0.7)); });
// بَقْباق
sfx("baqbaq_grow", 1.3, -20, (b) => { glide(b, 0, 1.2, (t) => 210 * 2 ** (-0.95 * t) + 26 * Math.sin(TAU * 7 * t) * (1 - t / 1.3), (u) => 0.7 * hold(0.1, 0.3)(u), (p) => Math.sin(p + 0.9 * Math.sin(p / 2))); band(b, 0.1, 1, 250, 500, swell, 0.12); }, 0.12);
sfx("baqbaq_shrink", 1, -21, (b) => { glide(b, 0, 0.85, (t) => 170 * 2 ** (1.9 * t) + 22 * Math.sin(TAU * 10 * t), (u) => 0.6 * hold(0.05, 0.4)(u) * (1 - 0.5 * u), (p) => Math.sin(p + 0.6 * Math.sin(2 * p))); bubble(b, 0.84, 620, 0.35, 6, 34); });
sfx("baqbaq_pebble", 1, -22, (b) => { glide(b, 0, 0.3, (t) => 420 + 1500 * t, (u) => 0.5 * swell(u)); [0.34, 0.48, 0.58, 0.65, 0.7].forEach((t, k) => stone(b, t, 1500 + 130 * k, 0.8 * 0.72 ** k)); modal(b, 0.42, hz(86), 0.12, "box", 0.55); }, 0.12);
sfx("pebbles_roll", 1.5, -23, (b) => { for (let k = 0; k < 24; k++) stone(b, 1.3 * (k / 24) ** 0.8 + uni(0, 0.03), uni(900, 2300), uni(0.25, 0.7)); });
// الورشة والسوق
sfx("chalk", 1.1, -25, (b) => { for (const [t, d] of [[0, 0.24], [0.33, 0.2], [0.62, 0.4]]) { stone(b, t, 1500, 0.3); band(b, t, d, 2600, 3300, (u) => hold(0.06, 0.2)(u) * (0.55 + 0.45 * Math.abs(Math.sin(u * d * 330))), 0.3, 0.6); } });
sfx("clay_squish", 0.6, -26, (b) => { for (const t of [0, 0.24]) { band(b, t, 0.26, 420, 900, swell, 0.4, 0.3); for (let k = 0; k < 5; k++) bubble(b, t + uni(0.02, 0.2), uni(180, 420), 0.25, 5, 40); } });
sfx("helmet_flip", 0.7, -23, (b) => glide(b, 0, 0.62, (t) => 420 + 420 * Math.sin((Math.PI * t) / 0.62) + 50 * Math.sin(TAU * 13 * t), (u) => 0.5 * swell(u) * (0.6 + 0.4 * Math.sin(u * 50))));
sfx("scale_settle", 0.9, -26, (b) => { modal(b, 0, 1250, 0.35, [[1, 1, 7], [2.7, 0.35, 14]], 0.8); [0.12, 0.22, 0.3].forEach((t, k) => stone(b, t, 800, 0.35 * 0.6 ** k)); });
sfx("tape_zip", 0.55, -26, (b) => { band(b, 0, 0.42, 1800, 4200, (u) => hold(0.05, 0.1)(u) * (0.6 + 0.4 * Math.sign(Math.sin(u * 150))), 0.25, 0.5); stone(b, 0.43, 1700, 0.7); });
sfx("paper_flip", 0.45, -26, (b) => { band(b, 0, 0.3, 1400, 4200, swell, 0.3, 0.7); band(b, 0.22, 0.12, 2600, 1500, hit, 0.5, 0.7); });
sfx("book_thud", 0.55, -21, (b) => { modal(b, 0, 82, 0.9, [[1, 1, 13], [2.1, 0.4, 24]], 0.5); band(b, 0, 0.2, 900, 300, hit, 0.6); });
sfx("sign_flip", 0.45, -23, (b) => { band(b, 0, 0.2, 700, 1700, swell, 0.2); modal(b, 0.2, 520, 0.6, [[1, 1, 32], [2.6, 0.4, 55]], 0.22); modal(b, 0.3, 560, 0.25, [[1, 1, 40]], 0.14); });
sfx("coin_drop", 0.5, -26, (b) => { modal(b, 0, 3100, 0.4, [[1, 1, 16], [1.52, 0.6, 22], [2.3, 0.3, 30]], 0.45); bubble(b, 0.05, 850, 0.3, 6, 30); });
sfx("oven_puff", 0.9, -25, (b) => band(b, 0, 0.85, 700, 260, (u) => Math.min(1, u * 8) * (1 - u) ** 2, 0.5, 0.7));
// الناس والكائنات: أنفاس وأيدٍ وزقزقة مركّبة، لا أصوات بشرية
sfx("crowd_gasp", 0.8, -23, (b) => { for (let k = 0; k < 7; k++) breath(b, uni(0, 0.1), uni(0.35, 0.5), uni(650, 900), uni(1100, 1500), 0.16); }, 0.15);
sfx("crowd_sigh", 1.7, -25, (b) => { for (let k = 0; k < 8; k++) breath(b, uni(0, 0.25), uni(1, 1.3), uni(850, 1100), uni(380, 520), 0.14, (u) => Math.min(1, u * 6) * (1 - u) ** 1.4); }, 0.15);
sfx("applause", 3, -21, (b) => { for (let p = 0; p < 11; p++) { const r = uni(0.17, 0.25), f = uni(850, 1700); for (let t = uni(0, 0.3); t < 2.6; t += r * uni(0.92, 1.08)) band(b, t, 0.05, f, f * 0.8, hit, 0.5 * Math.min(1, (2.75 - t) * 0.9)); } }, 0.12);
sfx("sniff", 0.7, -27, (b) => { band(b, 0, 0.22, 1500, 2600, swell, 0.3, 0.5); band(b, 0.32, 0.28, 1600, 3000, swell, 0.35, 0.5); });
sfx("snore_soft", 2.6, -27, (b) => { band(b, 0, 1, 350, 620, (u) => swell(u) * (0.6 + 0.4 * Math.sin(u * 150)), 0.4, 0.4); glide(b, 1.25, 1.1, (t) => 640 - 190 * t + 8 * Math.sin(TAU * 6 * t), (u) => 0.09 * swell(u)); });
sfx("birds", 1.8, -26, (b) => { for (const [t, f, d] of [[0, 2600, 0.1], [0.14, 3000, 0.09], [0.45, 2300, 0.13], [0.78, 3300, 0.08], [0.9, 3000, 0.08], [1.2, 2700, 0.12], [1.36, 3500, 0.1]]) glide(b, t, d, (x) => f + 900 * Math.sin((Math.PI * x) / d) + 90 * Math.sin(TAU * 38 * x), (u) => 0.4 * swell(u)); }, 0.14);
sfx("bread_pat", 0.7, -24, (b) => { for (const t of [0, 0.2, 0.4]) { modal(b, t, 165, 0.6, [[1, 1, 30], [1.9, 0.3, 45]], 0.2); band(b, t, 0.08, 800, 400, hit, 0.4); } });
// لحظات القصة
sfx("lamp_on", 1.8, -25, (b) => { stone(b, 0, 1500, 0.5); [[0.08, 74], [0.18, 78], [0.3, 81]].forEach(([t, n]) => modal(b, t, hz(n), 0.25, "box", 1.4)); }, 0.2);
sfx("flower_bloom", 1.4, -25, (b) => [72, 74, 76, 79, 81, 84, 88].forEach((n, k) => modal(b, 0.075 * k, hz(n), 0.2, "kalimba", 0.8)), 0.2);
sfx("idea_ding", 1.3, -23, (b) => { modal(b, 0, hz(81), 0.35, "box", 1.2); modal(b, 0.13, hz(86), 0.4, "box", 1.1); }, 0.18);
sfx("rumor_pop", 0.7, -23, (b) => [[0, 330], [0.2, 400], [0.4, 480]].forEach(([t, f]) => { bubble(b, t, f, 0.6, 6, 20); }));

/* الإنهاء: التحقق من الأسماء، ثم القياس عند --check. */
if (only) for (const n of only) if (!made.some((m) => m.name === n)) fail(`لا ملف بهذا الاسم: ${n}. الأسماء: --list`);
const picked = made.filter((m) => !m.skip);
if (o.list) for (const m of picked) console.log(m.kind, m.name);
if (o.check && !o.list) {
  let bad = 0;
  const PILOT = ["on_air", "whoosh", "boing", "pop", "fanfare", "sad_slide", "cup", "gasp_hit", "tick", "wind_flag", "giggle"];
  for (const { kind, name } of picked) {
    const file = path.join("audio", kind, `${name}.wav`), raw = readFileSync(file);
    const x = Float32Array.from({ length: (raw.length - 44) / 2 }, (_, i) => raw.readInt16LE(44 + i * 2) / 32768);
    const n = x.length, { i, m } = measure(x);
    let full = 0, jump = 0;
    for (let k = 0; k < n; k++) { if (Math.abs(x[k]) > 0.999) full++; if (k) jump = Math.max(jump, Math.abs(x[k] - x[k - 1])); }
    const tp = Number(run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr.match(/True peak:\s+Peak:\s+(-?[\d.]+|-inf)/)?.[1]);
    const seam = Math.abs(x[0] - x[n - 1]), loop = kind === "music";
    // نقطة الوصل سليمة إن لم تتجاوز القفزة أكبر فرق طبيعي بين عينتين داخل المقطوعة.
    const wrong = [!(tp <= -1) && "ذروة", full && "تشبع", loop ? seam > jump && "وصل" : Math.max(Math.abs(x[0]), Math.abs(x[n - 1])) > 0.01 && "طرف", loop && Math.abs(i - MUSIC_LUFS) > 1 && "جهارة"].filter(Boolean);
    // أطراف مؤثرات المشهد التجريبي معروفة ولا تُغيَّر.
    if (wrong.length && !(kind === "sfx" && PILOT.includes(name))) bad++;
    console.log(`${kind}/${name}: ${(n / SR).toFixed(2)} ث، ${loop ? `${i.toFixed(1)} LUFS` : `أقصى لحظي ${m.toFixed(1)} LUFS`}، ${tp} dBTP${loop ? `، الوصل ${seam.toFixed(4)} (أكبر فرق داخلي ${jump.toFixed(4)})` : ""}${wrong.length ? `  << ${wrong.join("، ")}` : ""}`);
  }
  if (bad) fail(`${bad} ملف خارج الحدود`);
}
