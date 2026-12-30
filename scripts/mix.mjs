// مزج الحوار والموسيقى والمؤثرات، ثم تطبيع بمرورين إلى -14 LUFS وذروة لا تتجاوز -1 dBTP.
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { loadEngine, ROOT } from "./lib/engine.mjs";
import { args, duration, episodeArg, findAudio, loudness, main, readJson, run } from "./lib/util.mjs";

const USAGE = `node scripts/mix.mjs --episode <ep> [--preview] [--music-gain -18] [--sfx-gain -8] [--public audio] [--dir episodes/<ep>] [--out out/<ep>]
  يقرأ timeline.json، ويكتب out/<ep>/mix.wav. وإن وُجد video.mp4 كتب final.mp4 بالصوت النهائي.`;
const SR = 48000;
const db = (v) => 10 ** (v / 20);

/** يفك أي ملف إلى Float32 ستيريو 48k. */
const decode = (file, pre = [], post = []) => {
  const { stdout } = run("ffmpeg", ["-v", "error", ...pre, "-i", file, ...post, "-ac", "2", "-ar", String(SR), "-f", "f32le", "-"], { encoding: "buffer" });
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length - (stdout.length % 8))));
};
const add = (bus, pcm, frame, fps, gain) => {
  const at = Math.round((frame / fps) * SR) * 2;
  const n = Math.min(pcm.length, bus.length - at);
  for (let i = 0; i < n; i++) bus[at + i] += pcm[i] * gain;
};

main(async () => {
  const o = args({
    episode: { type: "string" }, preview: { type: "boolean" }, "music-gain": { type: "string" }, "sfx-gain": { type: "string" },
    public: { type: "string" }, dir: { type: "string" }, out: { type: "string" },
  }, USAGE);
  const ep = episodeArg(o.episode, USAGE);
  const pub = path.resolve(ROOT, o.public ?? "audio");
  const E = await loadEngine();
  const tl = E.parseWith(E.timelineSchema, readJson(path.join(path.resolve(ROOT, o.dir ?? path.join("episodes", ep)), "timeline.json")), "timeline.json");
  const outDir = path.join(path.resolve(ROOT, o.out ?? path.join("out", ep)), ...(o.preview ? ["preview"] : []));
  mkdirSync(outDir, { recursive: true });
  const len = Math.round((tl.durationInFrames / tl.fps) * SR) * 2;
  const tmp = mkdtempSync(path.join(tmpdir(), "mix-"));
  const save = (name, bus) => {
    const f = path.join(tmp, name);
    writeFileSync(f, new Uint8Array(bus.buffer, bus.byteOffset, bus.byteLength));
    return ["-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", f];
  };
  try {
    const voice = new Float32Array(len);
    const scriptFile = path.join(path.resolve(ROOT, o.dir ?? path.join("episodes", ep)), "script.json");
    const gains = new Map(existsSync(scriptFile) ? E.parseWith(E.scriptSchema, readJson(scriptFile), "script.json").map((l) => [l.id, l.gain ?? 0]) : []);
    for (const s of tl.shots) for (const l of s.lines) {
      const gain = gains.get(l.id) ?? 0;
      const post = gain ? ["-af", `volume=${gain}dB,alimiter=limit=0.84:level=disabled`] : [];
      add(voice, decode(path.join(pub, ...l.audio.split("/")), [], post), l.from, tl.fps, 1);
    }
    const inputs = [save("voice.f32", voice)];

    // المؤثرات
    const sfx = tl.shots.flatMap((s) => s.sfx.map((x) => ({ ...x, frame: s.from + E.resolveAt(x.at, s) })));
    if (sfx.length) {
      const bus = new Float32Array(len);
      const cache = new Map();
      for (const x of sfx) {
        if (!cache.has(x.id)) cache.set(x.id, decode(findAudio(path.join(pub, "sfx"), x.id)));
        add(bus, cache.get(x.id), x.frame, tl.fps, db(x.gain + Number(o["sfx-gain"] ?? -8)));
      }
      inputs.push(save("sfx.f32", bus));
    }

    // الموسيقى: لقطات متجاورة بالمعرّف نفسه مقطع واحد متصل يتكرر حتى نهايته.
    const parts = [];
    for (const s of tl.shots) {
      const last = parts[parts.length - 1];
      if (last && last.id === s.music) last.end = s.from + s.durationInFrames;
      else parts.push({ id: s.music, start: s.from, end: s.from + s.durationInFrames });
    }
    const songs = parts.filter((p) => p.id);
    if (songs.length) {
      const bus = new Float32Array(len);
      for (const p of songs) {
        const d = (p.end - p.start) / tl.fps;
        const fade = Math.min(1.5, d / 4);
        add(bus, decode(findAudio(path.join(pub, "music"), p.id), ["-stream_loop", "-1"], ["-t", d.toFixed(4), "-af", `afade=t=in:d=0.4,afade=t=out:st=${(d - fade).toFixed(4)}:d=${fade.toFixed(4)}`]), p.start, tl.fps, db(Number(o["music-gain"] ?? -18)));
      }
      inputs.push(save("music.f32", bus));
    }

    // الحوار يخفض الموسيقى بـ sidechain، والمؤثرات تبقى.
    const hasSfx = sfx.length > 0;
    const hasMusic = songs.length > 0;
    const mus = hasSfx ? 2 : 1;
    const g = [];
    g.push(hasMusic ? "[0:a]asplit=2[v][key]" : "[0:a]anull[v]");
    if (hasMusic) g.push(`[${mus}:a][key]sidechaincompress=threshold=0.02:ratio=6:attack=25:release=420:makeup=1[m]`);
    const names = ["[v]", ...(hasSfx ? ["[1:a]"] : []), ...(hasMusic ? ["[m]"] : [])];
    g.push(`${names.join("")}amix=inputs=${names.length}:normalize=0:duration=first[out]`);
    const pre = path.join(tmp, "premix.wav");
    run("ffmpeg", ["-y", "-v", "error", ...inputs.flat(), "-filter_complex", g.join(";"), "-map", "[out]", "-c:a", "pcm_f32le", pre]);

    // مروران: قياس ثم تطبيق بالقيم المقيسة. TP=-1.5 يترك هامشاً لترميز AAC.
    const m1 = loudness(pre);
    if (!Number.isFinite(Number(m1.input_i))) throw new Error("المزج صامت");
    const mix = path.join(outDir, "mix.wav");
    const second = (target) => run("ffmpeg", ["-y", "-v", "error", "-i", pre, "-af",
      `loudnorm=I=${target.toFixed(2)}:TP=-1.5:LRA=11:measured_I=${m1.input_i}:measured_TP=${m1.input_tp}:measured_LRA=${m1.input_lra}:measured_thresh=${m1.input_thresh}:offset=${m1.target_offset}:linear=true,aresample=${SR}`,
      "-ar", String(SR), "-c:a", "pcm_s24le", mix]);
    second(-14);
    let m2 = loudness(mix);
    // حين يعمل loudnorm ديناميكياً قد ينحرف قليلاً، فيُصحح الهدف مرة واحدة.
    const miss = -14 - Number(m2.input_i);
    if (Math.abs(miss) > 0.3) { second(-14 + miss); m2 = loudness(mix); }
    console.log(`قبل: ${m1.input_i} LUFS، ${m1.input_tp} dBTP`);
    console.log(`${path.relative(ROOT, mix)}: ${m2.input_i} LUFS، ${m2.input_tp} dBTP، LRA ${m2.input_lra} (حوار${hasMusic ? " + موسيقى" : ""}${hasSfx ? " + مؤثرات" : ""})`);

    const video = path.join(outDir, "video.mp4");
    let bad = Math.abs(Number(m2.input_i) + 14) > 1 || Number(m2.input_tp) > -1;
    if (existsSync(video)) {
      const gap = Math.abs(duration(video) - tl.durationInFrames / tl.fps);
      if (gap > 0.1) throw new Error(`video.mp4 يختلف عن timeline بمقدار ${gap.toFixed(2)} ث. أعد التصدير`);
      const final = path.join(outDir, "final.mp4");
      const t = path.join(tmp, "final.mp4");
      // ترميز AAC قد يرفع الذروة فوق ذروة mix.wav، فيُخفَّض سقف المحدِّد ويُعاد الترميز حتى تنضبط.
      let m3, ceil = 0;
      for (let k = 0; k < 4; k++) {
        const limit = ceil < 0 ? ["-af", `aresample=${SR * 4},alimiter=limit=${db(ceil).toFixed(5)}:attack=2:release=50:level=disabled,aresample=${SR}`] : [];
        run("ffmpeg", ["-y", "-v", "error", "-i", video, "-i", mix, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", ...limit, "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", t]);
        m3 = loudness(t);
        const over = Number(m3.input_tp) + 1;
        if (over <= 0) break;
        ceil = (ceil || Number(m2.input_tp)) - over - 0.2;
      }
      copyFileSync(t, final);
      console.log(`${path.relative(ROOT, final)}: ${m3.input_i} LUFS، ${m3.input_tp} dBTP، ${duration(final).toFixed(2)} ث`);
      bad ||= Number(m3.input_tp) > -1 || Math.abs(Number(m3.input_i) + 14) > 1;
    } else console.log("لا video.mp4 بعد: كُتب الصوت وحده");
    if (bad) throw new Error("مستوى الصوت خارج الهدف (-14 LUFS ±1، ذروة -1 dBTP)");
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
