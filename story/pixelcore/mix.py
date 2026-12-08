"""mix.py VIDEO : puts the narration (vo/lineNN.wav, from engine/chatterbox_gen.py) on the video's own soundtrack.
Each line starts at its "starts" time; a line longer than its window ("ends") is sped up just enough to fit (at most
15 % more), the music under it is ducked 9 dB while the voice speaks, and the video stream is copied untouched.
Writes pixelcore_narrado.mp4 (-14 LUFS)."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
VIDEO = sys.argv[1]; SR = 48000
spec = json.load(open("lines.json", encoding="utf-8"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", VIDEO, "-vn", "-ac", "2", "-ar", str(SR), "orig.wav"], check=True)
music, _ = sf.read("orig.wav"); N = len(music); voice = np.zeros(N)

def load(p, tempo=1.0):
    out = p + ".fit.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-af", f"atempo={tempo:.4f}", "-ar", str(SR), "-ac", "1", out], check=True)
    a, _ = sf.read(out); os.remove(out); e = np.abs(a) > 0.02 * np.abs(a).max(); i = np.flatnonzero(e)
    return a[max(0, i[0] - 480): i[-1] + 2400]

for k, (st, en) in enumerate(zip(spec["starts"], spec["ends"])):
    p = f"vo/line{k:02d}.wav"; a = load(p); d = len(a) / SR; room = en - st
    if d > room:
        t = min(1.15, d / room); a = load(p, t); print(f"line {k}: {d:.2f} s > {room:.2f} s window, sped up x{t:.2f} -> {len(a) / SR:.2f} s")
    else: print(f"line {k}: {d:.2f} s in a {room:.2f} s window")
    i0 = int(st * SR); voice[i0:i0 + len(a)] += a[:N - i0]

env = np.convolve(np.abs(voice), np.ones(SR // 20) / (SR // 20), "same") > 0.01
g = np.where(env, 10 ** (-9 / 20), 1.0); k = np.ones(SR // 8) / (SR // 8)        # 125 ms glide in and out of the duck
g = np.convolve(np.r_[np.full(len(k), g[0]), g, np.full(len(k), g[-1])], k, "same")[len(k):-len(k)]
mix = music * g[:, None] + 1.15 * voice[:, None]
sf.write("mix.wav", (mix / max(1.0, np.abs(mix).max() / 0.95)).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", VIDEO, "-i", "mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-c:a", "aac", "-b:a", "192k", "-ar", str(SR), "-movflags", "+faststart",
                "-shortest", "pixelcore_narrado.mp4"], check=True)
os.remove("orig.wav"); print("-> pixelcore_narrado.mp4")
