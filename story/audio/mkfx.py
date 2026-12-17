"""mkfx.py: the part's own small sounds -> fx/plim.wav (a notification ding), fx/leak.wav (your roast, tinny, from an earphone)"""
import numpy as np, wave, os, subprocess, shutil
SR = 48000; os.makedirs("fx", exist_ok=True)
def save(p, x):
    x = np.clip(x / max(1e-9, np.abs(x).max()) * 0.9, -1, 1); w = wave.open(p, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
def ding(f, d=0.35):
    t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 9) * np.minimum(1, t * 400)
a, b = ding(1318.5), ding(1760, 0.5); x = np.zeros(int(0.6 * SR)); x[:len(a)] += a; x[int(0.09 * SR):int(0.09 * SR) + len(b)] += b
save("fx/plim.wav", x)
# the leak: lines 9-11 back to back, band-passed like a cheap earphone
FF = shutil.which("ffmpeg") or __import__("imageio_ffmpeg").get_ffmpeg_exe()
subprocess.run([FF, "-y", "-loglevel", "error", "-i", "vo/line09.wav", "-i", "vo/line10.wav", "-i", "vo/line11.wav", "-filter_complex",
  "[0][1][2]concat=n=3:v=0:a=1,highpass=f=900,lowpass=f=3500,acrusher=bits=8:mix=0.4,volume=3,atrim=0:5,afade=t=out:st=4:d=1", "-ac", "1", "-ar", str(SR), "fx/leak.wav"], check=True)
