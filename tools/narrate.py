#!/usr/bin/env python
# ============================================================
#  MOTION LAB - Narracion TTS sincronizada al timeline
#  ------------------------------------------------------------
#  Lee out/<episodio>/narration.json (lo genera render/narr.mjs),
#  sintetiza cada linea con edge-tts, la encaja en su hueco y
#  compone out/<episodio>/narration.wav.
#
#  Uso:
#    python tools/narrate.py ep01a-campo
#    python tools/narrate.py ep01a-campo --voice es-ES-ElviraNeural
#    python tools/narrate.py ep01a-campo --rate=-10% --lead 0.3
#    python tools/narrate.py ep01a-campo --tempo-max 1.15
# ============================================================

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

try:
    import edge_tts
except ImportError:
    sys.exit("Falta edge-tts.  ->  python -m pip install edge-tts")

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = r"C:\ffmpeg\bin\ffmpeg.exe"
SR = 44100

TAG_RE = re.compile(r"<[^>]+>")


def clean(text: str) -> str:
    """Quita marcas HTML y normaliza espacios (la narracion es texto hablado)."""
    text = TAG_RE.sub("", text or "")
    text = text.replace("\u00a0", " ")
    return re.sub(r"\s+", " ", text).strip()


def decode(path: Path, tempo: float = 1.0) -> np.ndarray:
    """Decodifica un audio a float32 mono 44.1 kHz, con atempo opcional."""
    cmd = [FFMPEG, "-v", "error", "-i", str(path)]
    if abs(tempo - 1.0) > 1e-4:
        cmd += ["-filter:a", f"atempo={tempo:.5f}"]
    cmd += ["-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]
    res = subprocess.run(cmd, capture_output=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg no pudo decodificar {path.name}: "
                           f"{res.stderr.decode('utf-8', 'ignore')[:300]}")
    return np.frombuffer(res.stdout, dtype=np.float32).copy()


def trim_silence(a: np.ndarray, thresh: float = 0.004, pad: float = 0.045) -> np.ndarray:
    """Recorta el silencio inicial y final (edge-tts deja ~1,2 s al final)."""
    idx = np.where(np.abs(a) > thresh)[0]
    if len(idx) == 0:
        return a
    s = max(0, idx[0] - int(pad * SR))
    e = min(len(a), idx[-1] + int(pad * SR))
    return a[s:e]


def audio_seconds(path: Path) -> float:
    res = subprocess.run(
        [r"C:\ffmpeg\bin\ffprobe.exe", "-v", "error", "-show_entries",
         "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True,
    )
    try:
        return float(res.stdout.strip())
    except ValueError:
        return len(decode(path)) / SR


async def synth(text: str, out: Path, voice: str, rate: str, sem: asyncio.Semaphore):
    async with sem:
        if out.exists() and out.stat().st_size > 1024:
            return
        tmp = out.with_suffix(".part")
        com = edge_tts.Communicate(text, voice, rate=rate)
        await com.save(str(tmp))
        tmp.replace(out)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("--voice", default="es-ES-AlvaroNeural")
    ap.add_argument("--rate", default="-5%")
    ap.add_argument("--pitch", default="+0Hz")
    ap.add_argument("--lead", type=float, default=0.15,
                    help="silencio antes de cada linea (s)")
    ap.add_argument("--gap", type=float, default=0.2,
                    help="silencio minimo antes de la linea siguiente (s)")
    ap.add_argument("--tempo-max", type=float, default=1.2,
                    help="aceleracion maxima permitida (atempo)")
    ap.add_argument("--force", action="store_true", help="regenera la cache TTS")
    args = ap.parse_args()

    ep = args.episode
    out_dir = ROOT / "out" / ep
    meta_path = out_dir / "narration.json"
    if not meta_path.exists():
        sys.exit(f"No existe {meta_path}. Ejecuta antes:  node render/narr.mjs {ep}")

    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    beats = meta["beats"]
    duration = float(meta["duration"])

    lines = []
    for i, b in enumerate(beats):
        text = clean(b.get("narr"))
        if not text:
            continue
        turn_end = beats[i + 1]["at"] if i + 1 < len(beats) else duration
        slot = max(0.4, turn_end - b["at"] - args.lead - args.gap)
        lines.append({"i": i, "beat": b["beat"], "at": b["at"], "slot": slot, "text": text})

    if not lines:
        sys.exit("El episodio no tiene texto de narracion (opcion 'narr' en los beats).")

    tts_dir = out_dir / "tts"
    tts_dir.mkdir(parents=True, exist_ok=True)
    if args.force:
        for f in tts_dir.glob("*.mp3"):
            f.unlink()

    def cache_path(text: str) -> Path:
        key = f"{args.voice}|{args.rate}|{args.pitch}|{text}"
        return tts_dir / (hashlib.sha1(key.encode("utf-8")).hexdigest()[:16] + ".mp3")

    print(f"\n{ep}  ·  {duration:.2f} s  ·  {len(lines)} lineas")
    print(f"voz: {args.voice}  rate {args.rate}  lead {args.lead}s  gap {args.gap}s\n")

    async def run_all():
        sem = asyncio.Semaphore(4)
        await asyncio.gather(*[
            synth(l["text"], cache_path(l["text"]), args.voice, args.rate, sem)
            for l in lines
        ])

    asyncio.run(run_all())

    track = np.zeros(int(round(duration * SR)) + SR, dtype=np.float32)
    problems = 0

    print("  #  beat             ini   voz  bruto  hueco  ritmo  estado")
    print("  " + "-" * 82)
    for l in lines:
        mp3 = cache_path(l["text"])
        raw = trim_silence(decode(mp3))
        dur = len(raw) / SR
        bruto = dur
        tempo = 1.0
        note = "ok"
        if dur > l["slot"]:
            tempo = min(args.tempo_max, dur / l["slot"])
            raw = trim_silence(decode(mp3, tempo))
            dur = len(raw) / SR
            if dur > l["slot"] + 0.02:
                note = f"se pasa {dur - l['slot']:.2f}s"
                if dur > l["slot"] + 0.35:
                    problems += 1
            else:
                note = "acelerado"
        if dur > l["slot"] - 0.05 and note == "ok":
            note = "justo"

        # micro-fades para evitar chasquidos
        nf = min(int(0.012 * SR), len(raw) // 2)
        if nf:
            raw[:nf] *= np.linspace(0.0, 1.0, nf, dtype=np.float32)
            raw[-nf:] *= np.linspace(1.0, 0.0, nf, dtype=np.float32)

        start = int(round((l["at"] + args.lead) * SR))
        end = min(start + len(raw), len(track))
        if end - start < len(raw):
            print(
                f"  !! {l['beat']}: la voz se sale del episodio "
                f"({(len(raw) - (end - start)) / SR:.2f}s perdidos)"
            )
        raw = raw[: end - start]
        track[start:end] += raw

        print(
            f"  {l['i']:>2}  {l['beat']:<16} {l['at']:>5.2f} {dur:>5.2f} {bruto:>6.2f} "
            f"{l['slot']:>6.2f}  x{tempo:>4.2f}  {note}"
        )

    track = track[: int(round(duration * SR))]

    peak = float(np.max(np.abs(track))) or 1.0
    track = track / peak * 0.89

    wav_path = out_dir / "narration.wav"
    pcm = np.clip(track, -1.0, 1.0)
    with wave.open(str(wav_path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((pcm * 32767).astype("<i2").tobytes())

    print(f"\nWAV: {wav_path}  ({wav_path.stat().st_size / 1024 / 1024:.2f} MB)")

    # Limpieza: clips que ya no usa el guion (textos viejos, voces antiguas)
    used = {cache_path(l["text"]).name for l in lines}
    for f in tts_dir.glob("*.mp3"):
        if f.name not in used:
            f.unlink()
    for f in tts_dir.glob("*.part"):
        f.unlink()

    if problems:
        print(f"ATENCION: {problems} linea(s) no caben ni aceleradas. Acorta el texto.")
        return 1
    print("Todas las lineas caben en su hueco.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
