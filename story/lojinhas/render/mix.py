"""mix.py OUT_DIR [--frames DIR] [--fps 30] [--crf 16] [--name ep01]
mix_sfx_music.wav + vo/voices.json  ->  mix_final.wav (-14 LUFS)  ->  <name>.mp4 (H.264 + AAC) from frames/f%05d.jpg.
With no frames yet it only writes the audio."""
import json, os, shutil, subprocess, sys
import numpy as np, soundfile as sf

a = sys.argv[1:]; out = a[0]
opt = lambda k, d: a[a.index(k) + 1] if k in a else d
frames, fps, crf = opt("--frames", os.path.join(out, "frames")), int(opt("--fps", 30)), opt("--crf", "16")
name = opt("--name", os.path.basename(os.path.normpath(out)))
FF = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or __import__("imageio_ffmpeg").get_ffmpeg_exe()

bed, sr = sf.read(os.path.join(out, "mix_sfx_music.wav"), dtype="float32")
mix = bed.copy()
PAN = {"Bao": -0.12, "Kiko": 0.12, "Tami": -0.05, "Pipo": 0.1, "Mimi": 0.1, "Bela": 0.14, "VovoLin": 0.12}
for v in json.load(open(os.path.join(out, "vo", "voices.json"), encoding="utf-8")):
    x, vsr = sf.read(os.path.join(out, v["file"]), dtype="float32"); assert vsr == sr
    x = x * (0.6 / max(1e-4, np.sqrt(np.mean(x ** 2))) * (0.29 if v["who"] == "Narrador" else 0.25))        # every line at the same speaking level
    i = int(v["t"] * sr); n = min(len(x), len(mix) - i)
    p = PAN.get(v["who"], 0); mix[i:i + n, 0] += x[:n] * (1 - p); mix[i:i + n, 1] += x[:n] * (1 + p)
    # a short slap of room so the voices sit in the street
    d = int(0.045 * sr); m2 = min(n, len(mix) - i - d); mix[i + d:i + d + m2] += (x[:m2] * 0.12)[:, None]
raw = os.path.join(out, "mix_raw.wav"); sf.write(raw, np.clip(mix, -1, 1), sr)
final = os.path.join(out, "mix_final.wav")
subprocess.run([FF, "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(sr), final], check=True)
os.remove(raw); print("audio:", final)

n_frames = len([f for f in os.listdir(frames) if f.endswith(".jpg")]) if os.path.isdir(frames) else 0
need = int(round(sf.info(final).duration * fps))
if n_frames and n_frames < need: print(f"video: only {n_frames}/{need} frames rendered, not encoding yet")
if n_frames >= need:
    mp4 = os.path.join(out, f"{name}.mp4")
    subprocess.run([FF, "-y", "-loglevel", "error", "-framerate", str(fps), "-i", os.path.join(frames, "f%05d.jpg"), "-i", final,
                    "-c:v", "libx264", "-preset", "slow", "-crf", crf, "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "5.2",
                    "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", mp4], check=True)
    print("video:", mp4, round(os.path.getsize(mp4) / 1e6, 1), "MB")
