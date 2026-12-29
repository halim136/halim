// يولّد الموسيقى والمؤثرات الأصلية بالكود، بلا عينات خارجية: audio/music و audio/sfx.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const SR = 48000;
const TAU = Math.PI * 2;
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 31 - 1; };
const buf = (s) => new Float32Array(Math.ceil(s * SR));
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

const save = (kind, name, b, peak = 0.7) => {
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
