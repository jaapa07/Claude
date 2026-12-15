"""audio_kai.py VOICE_WAV OUT_WAV: 15 s mix for the Kai ep. 01 test (all sound made here except Kai's voice)"""
import sys, numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt, resample_poly
SR, T = 48000, 15.0
N = int(SR * T); rng = np.random.default_rng(3)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
def add(x, at, gain=1.0, pan=0.0):
    i = int(at * SR); x = x[: max(0, N - i)]
    L[i:i + len(x)] += x * gain * (1 - pan) ** 0.5; R[i:i + len(x)] += x * gain * (1 + pan) ** 0.5
def env(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na); e[n - nr:] *= np.linspace(1, 0, nr); return e
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def bp(x, f1, f2): return sosfilt(butter(2, [f1, f2], "band", fs=SR, output="sos"), x)
def reverb(x, sec, wet):
    n = int(sec * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 6 / sec); ir = lp(ir, 5000)
    y = fftconvolve(x, ir)[: len(x)]; y *= np.abs(x).max() / (np.abs(y).max() + 1e-9); return x * (1 - wet) + y * wet
# strings pad: detuned saws, slow attack, chords D - Bm - G - A - D
def saw(f, n): ph = np.cumsum(np.full(n, f / SR)); return 2 * (ph % 1) - 1
chords = [(0, 4, [146.8, 220, 293.7, 370]), (4, 8, [123.5, 185, 246.9, 293.7]), (8, 11, [98, 196, 246.9, 293.7]),
          (11, 13.5, [110, 220, 277.2, 329.6]), (13.5, 15, [146.8, 220, 293.7, 440])]
pad = np.zeros(N)
for a, b, fs in chords:
    n = int((b - a + 0.8) * SR); s = np.zeros(n); tt = np.arange(n) / SR
    for f in fs:
        for d in (-0.12, 0.0, 0.13):
            s += saw(f * 2 ** (d / 12), n) * (1 + 0.003 * np.sin(2 * np.pi * 5.1 * tt))
    s = lp(s, 1400) * env(n, 1.2, 0.9)
    i = int(a * SR); pad[i:i + n] += s[: N - i]
pad = reverb(pad / np.abs(pad).max(), 2.5, 0.35)
swell = np.interp(t, [0, 3, 8, 10.5, 11.2, 13, 15], [0.35, 0.5, 0.45, 0.35, 0.6, 0.7, 0.55])
add(pad * swell * 0.22, 0, 1, -0.1); add(np.roll(pad, 900) * swell * 0.22, 0, 1, 0.1)
# low percussion (soft frame drum) from 4 s
def drum(f=62, dur=0.7):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt * 18))) * np.exp(-tt * 6)
    s += lp(rng.standard_normal(n), 900) * np.exp(-tt * 40) * 0.3; return s
for k, at in enumerate(np.arange(4.0, 15, 0.75)):
    if 10.3 < at < 11.1: continue
    add(reverb(drum(58 if k % 4 == 0 else 70), 1.2, 0.25), at, 0.28 if k % 4 == 0 else 0.15)
# ambience: wind all along, waterfall louder on the mill shot
wind = bp(rng.standard_normal(N), 200, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t)); wind /= np.abs(wind).max()
add(wind * 0.05, 0)
water = bp(rng.standard_normal(N), 700, 5000); water /= np.abs(water).max()
add(water * np.interp(t, [0, 7.8, 8.05, 10.4, 10.55, 15], [0.008, 0.012, 0.07, 0.07, 0.015, 0.015]), 0)
# blade shimmer (glass) under the macro
def chime(f, dur):
    n = int(dur * SR); tt = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * m * tt) / m for m in (1, 2.76, 5.4)) * np.exp(-tt * 2.5)
for at, f in [(0.2, 1568), (1.1, 2093), (2.3, 1760)]:
    add(reverb(chime(f, 2.5), 2.0, 0.5), at, 0.05, 0.3)
# family whistle: two short ascending notes (Lia, far) + one long descending (Kai, near)
def whistle(f0, f1, dur, vib=6.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = np.linspace(f0, f1, n) ** 1 * (1 + 0.012 * np.sin(2 * np.pi * vib * tt) * np.clip(tt / 0.25, 0, 1))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.08 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    s += bp(rng.standard_normal(n), 1000, 4000) * 0.06
    return s * env(n, 0.03, min(0.12, dur * 0.4))
lia = np.zeros(int(1.6 * SR))
for at, (a, b, d) in [(0, (1300, 1330, 0.24)), (0.36, (1560, 1590, 0.30))]:
    w = whistle(a, b, d); i = int(at * SR); lia[i:i + len(w)] += w
add(reverb(lp(lia, 3500), 1.8, 0.55), 8.7, 0.16, -0.35)
kai_w = whistle(1760, 1175, 1.25, 5.5)
add(reverb(kai_w, 1.4, 0.25), 11.0, 0.22, 0.05)
# glass hum building at the end
n = int(2.6 * SR); tt = np.arange(n) / SR
hum = (np.sin(2 * np.pi * 2637 * tt) + 0.5 * np.sin(2 * np.pi * 2650 * tt)) * (tt / tt[-1]) ** 2
add(hum, 12.4, 0.035, -0.2)
# Kai's voice
v, vsr = sf.read(sys.argv[1]); v = resample_poly(v, SR, vsr) if vsr != SR else v
v = reverb(v / np.abs(v).max(), 0.7, 0.12)
add(v, 5.35, 0.55)
# duck music around the line, master
mix = np.stack([L, R], 1)
mix[-int(0.4 * SR):] *= np.linspace(1, 0.6, int(0.4 * SR))[:, None]
mix /= np.abs(mix).max() / 0.89
sf.write(sys.argv[2], mix.astype(np.float32), SR, subtype="PCM_16"); print("ok")
