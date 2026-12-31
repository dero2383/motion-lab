import json
import sys
import wave
from pathlib import Path

import numpy as np

# Uso:
#   python tools/_check_audio.py <episodio>              # sobre narration.wav
#   python tools/_check_audio.py <episodio> --wav ruta   # sobre cualquier WAV
#        (p. ej. el audio extraido del MP4 final)

argv = sys.argv[1:]
ep = argv[0]
root = Path(__file__).resolve().parent.parent
wav = Path(argv[argv.index("--wav") + 1]) if "--wav" in argv else root / "out" / ep / "narration.wav"

meta = json.loads((root / "out" / ep / "narration.json").read_text(encoding="utf-8"))
with wave.open(str(wav), "rb") as w:
    sr = w.getframerate()
    n = w.getnframes()
    a = np.frombuffer(w.readframes(n), dtype="<i2").astype(np.float32) / 32768.0

print(f"{ep}: {wav.name}  {n/sr:.2f} s  (video {meta['duration']:.2f} s)  pico {np.abs(a).max():.2f}")

LEAD = 0.15
ok = True
for b in meta["beats"]:
    if not b.get("narr"):
        continue
    s = int(round((b["at"] + LEAD) * sr))
    before = a[max(0, s - int(0.12 * sr)):s]
    after = a[s:s + int(0.35 * sr)]
    rms_before = float(np.sqrt(np.mean(before ** 2))) if len(before) else 0.0
    rms_after = float(np.sqrt(np.mean(after ** 2))) if len(after) else 0.0
    flag = "ok"
    if rms_after < 0.01:
        flag = "SIN VOZ"
        ok = False
    elif rms_before > rms_after * 0.6:
        flag = "solapa con la anterior"
        ok = False
    print(f"  {b['beat']:<16} t={b['at']:>5.2f}  antes={rms_before:5.3f}  despues={rms_after:5.3f}  {flag}")

print("TODO OK" if ok else "REVISAR")
