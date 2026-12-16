"""mix.py AD_DIR TOTAL : AD_DIR/narration.wav + AD_DIR/cuts.json -> AD_DIR/mix.wav (48 kHz, about -14 LUFS)
An upbeat bed made in code (kick, hats, bass, plucked chords at 112 BPM) that ducks under the voice,
a soft whoosh on every cut, a riser into the call to action and a hit when it lands. cuts.json = {"cuts": [...], "cta": t}"""
import json, os, shutil, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import lfilter

d, TOTAL = sys.argv[1], float(sys.argv[2])
SR = 48000; N = int(TOTAL * SR); rng = np.random.default_rng(3)
cuts = json.load(open(os.path.join(d, "cuts.json")))
v, vsr = sf.read(os.path.join(d, "narration.wav"), dtype="float64")
v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]

t = np.arange(N) / SR
def env(n, a, dcy): tt = np.arange(n) / SR; return np.minimum(1, tt / max(a, 1e-4)) * np.exp(-tt / dcy)
def place(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= N: return
    x = x[:N - i]; buf[i:i + len(x)] += g * x
def lp(x, fc):                                   # one-pole low pass
    a = np.exp(-2 * np.pi * fc / SR)
    return lfilter([1 - a], [1, -a], x)

BPM = 112; beat = 60 / BPM; bar = beat * 4
# F  C  G  Am  (I-V-vi-IV feel in C, bright)
prog = [[53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64]]
bassn = [41, 36, 43, 45]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
music = np.zeros(N)
nb = int(TOTAL / beat) + 1
for b in range(nb):
    at = b * beat; ch = (b // 4) % 4
    k = np.sin(2 * np.pi * np.cumsum(60 * np.exp(-np.arange(int(.35 * SR)) / SR / .05) + 45) / SR) * env(int(.35 * SR), .002, .12)
    place(music, k, at, .9)                                                     # kick on every beat
    h = rng.standard_normal(int(.06 * SR)) * env(int(.06 * SR), .001, .015); h = h - lp(h, 6000)
    place(music, h, at + beat / 2, .25)                                         # hat on the off beat
    if b % 2 == 1:                                                              # clap on 2 and 4
        c = rng.standard_normal(int(.2 * SR)) * env(int(.2 * SR), .002, .05); c = lp(c, 3000) - lp(c, 900)
        place(music, c, at, .5)
    f = hz(bassn[ch]); n = int(beat * .9 * SR); tt = np.arange(n) / SR
    bs = (np.sin(2 * np.pi * f * tt) + .3 * np.sin(4 * np.pi * f * tt)) * env(n, .005, .25)
    place(music, bs, at + beat / 2 if b % 2 else at, .45)                       # bass
    for s in range(2):                                                          # plucked chord tones in eighths
        m = prog[ch][(b * 2 + s) % 3] + 12; n = int(.4 * SR); tt = np.arange(n) / SR
        p = np.sign(np.sin(2 * np.pi * hz(m) * tt)) * .3 + np.sin(2 * np.pi * hz(m) * tt)
        place(music, lp(p * env(n, .003, .12), 2500), at + s * beat / 2, .16)
pad = np.zeros(N)
for b in range(int(TOTAL / bar) + 1):
    ch = b % 4; n = int(bar * SR); tt = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * hz(m) * tt + np.sin(2 * np.pi * .3 * tt)) for m in prog[ch]) * np.minimum(1, tt / .3) * np.minimum(1, (bar - tt) / .3)
    place(pad, x, b * bar, .05)
music += pad
music /= np.abs(music).max()

# duck under the voice
ve = np.convolve(np.abs(voice), np.ones(int(.05 * SR)) / int(.05 * SR), "same")
ve = np.convolve((ve > .01).astype(float), np.ones(int(.25 * SR)) / int(.25 * SR), "same")
mgain = 10 ** ((-20 + (1 - np.clip(ve, 0, 1)) * 8) / 20)
fade = np.clip(t / .4, 0, 1) * np.clip((TOTAL - t) / .8, 0, 1)
bed = music * mgain * fade

fx = np.zeros(N)
for c in cuts["cuts"]:
    n = int(.45 * SR); w = rng.standard_normal(n); tt = np.arange(n) / SR
    sh = np.sin(np.pi * tt / tt[-1]) ** 2
    w = lp(w, 2500) - lp(w, 300)
    place(fx, w * sh, c - .2, .06)
cta = cuts["cta"]
n = int(1.2 * SR); tt = np.arange(n) / SR; r = rng.standard_normal(n)
r = (lp(r, 4000) - lp(r, 400)) * (tt / tt[-1]) ** 2
place(fx, r, cta - 1.2, .12)
n = int(1.5 * SR); tt = np.arange(n) / SR
hit = (np.sin(2 * np.pi * np.cumsum(80 * np.exp(-tt / .1) + 40) / SR) * env(n, .002, .4) + lp(rng.standard_normal(n), 1500) * env(n, .001, .08) * .6)
place(fx, hit, cta, .5)
for m, dl in zip([72, 76, 79, 84], [0, .06, .12, .18]):                         # a bright chime on the hit
    n = int(1.2 * SR); tt = np.arange(n) / SR
    place(fx, np.sin(2 * np.pi * hz(m) * tt) * env(n, .002, .35), cta + dl, .08)

vpk = np.abs(voice).max() or 1
mix = voice / vpk * .9 + bed + fx
tmp = os.path.join(d, "_premix.wav"); sf.write(tmp, mix / np.abs(mix).max() * .9, SR)
ff = shutil.which("ffmpeg")
if not ff:
    import imageio_ffmpeg; ff = imageio_ffmpeg.get_ffmpeg_exe()
subprocess.run([ff, "-y", "-loglevel", "error", "-i", tmp, "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=4,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.2:LRA=9", "-ar", str(SR), "-ac", "1",
                os.path.join(d, "mix.wav")], check=True)
os.remove(tmp)
print("mix.wav written")
