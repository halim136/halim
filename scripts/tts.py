"""توليد أصوات الشخصيات بـ VoxCPM2 (يعمل على Windows وLinux، بلا إنترنت بعد تنزيل النموذج).

python scripts/tts.py design [character ...]    يصمّم مرشحي صوت كل شخصية من وصف مكتوب
python scripts/tts.py lines episodes/pilot/script.json audio/raw/pilot [line_id ...]

لا يُستنسخ صوت أي شخص: المرجع الصوتي لكل شخصية مولّد من الوصف في cast.json.
"""
import json
import os
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from voxcpm import VoxCPM

ROOT = Path(__file__).resolve().parent.parent
CAST_PATH = ROOT / "audio" / "voices" / "cast.json"
REFS = ROOT / "audio" / "voices" / "refs"
CAST = json.loads(CAST_PATH.read_text(encoding="utf-8"))


def load():
    device = "cuda" if torch.cuda.is_available() else "cpu"
    # VOXCPM_DIR: مجلد النموذج المحلي، وإلا يُنزَّل من Hugging Face
    model = VoxCPM.from_pretrained(os.environ.get("VOXCPM_DIR", CAST["model"]), load_denoiser=False, optimize=False, device=device)
    # مرجع كل صوت يُحلَّل مرة واحدة، لا مع كل جملة
    build, cache = model.tts_model.build_prompt_cache, {}

    def cached(**kw):
        key = tuple(sorted(kw.items()))
        if key not in cache:
            cache[key] = build(**kw)
        return dict(cache[key])

    model.tts_model.build_prompt_cache = cached
    return model


def trim(wav, sr, pad=0.06, floor_db=-42):
    """قص الصمت من الطرفين حتى تُحسب مدة اللقطة من الكلام الفعلي."""
    hop = sr // 100
    rms = np.array([np.sqrt(np.mean(wav[i:i + hop] ** 2) + 1e-12) for i in range(0, len(wav), hop)])
    loud = np.where(20 * np.log10(rms / rms.max()) > floor_db)[0]
    return wav[max(0, loud[0] * hop - int(pad * sr)):min(len(wav), (loud[-1] + 1) * hop + int(pad * sr))]


def say(model, text, out, seed, style=None, ref=None):
    start = time.time()
    torch.manual_seed(seed)
    np.random.seed(seed)
    letters = sum("\u0621" <= c <= "\u064a" for c in text)
    wav = model.generate(
        text=f"({style}){text}" if style else text,
        reference_wav_path=str(ref) if ref else None,
        cfg_value=2.0, inference_timesteps=10, retry_badcase=False,
        max_len=max(30, int(letters * 1.6)),  # سقف يمنع الهذيان بعد نهاية الجملة
    )
    sr = model.tts_model.sample_rate
    wav = trim(np.asarray(wav, dtype=np.float32), sr)
    out.parent.mkdir(parents=True, exist_ok=True)
    part = out.with_suffix(".part")  # كتابة ثم تسمية: الانقطاع لا يترك ملفاً ناقصاً
    sf.write(part, wav * (0.7 / max(1e-6, np.abs(wav).max())), sr, format="WAV", subtype="PCM_16")
    part.replace(out)
    print(f"{out.name}: {len(wav) / sr:.2f}s, took {time.time() - start:.0f}s", flush=True)


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else ""
    if mode == "design":
        names = sys.argv[2:] or list(CAST["characters"])
        unknown = [n for n in names if n not in CAST["characters"]]
        if unknown:
            sys.exit(f"cast.json: unknown characters {unknown}")
        model = load()
        for name in names:
            c = CAST["characters"][name]
            for seed in c["seeds"]:
                say(model, c["text"], REFS / f"{name}_{seed}.wav", seed, style=c["design"])
    elif mode == "lines" and len(sys.argv) >= 4:
        lines = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
        wanted = set(sys.argv[4:])
        model = load()
        for line in lines:
            if wanted and line["id"] not in wanted:
                continue
            out = Path(sys.argv[3]) / f"{line['id']}.wav"
            if out.exists() and not wanted:
                continue  # استئناف بعد انقطاع. لإعادة جملة اذكر معرّفها
            c = CAST["characters"][line["character"]]
            if c["chosen"] is None:
                print(f"{line['id']}: skipped, no chosen seed for {line['character']} in cast.json", flush=True)
                continue
            seed = line.get("tts_seed", c["chosen"])
            say(model, line["text_tts"], out, seed,
                style=line.get("tts_style", CAST["emotionStyles"][line["emotion"]]), ref=REFS / f"{line['character']}_{c['chosen']}.wav")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
