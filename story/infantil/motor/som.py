"""som.py SERIE EP : build/.../voz.wav + tempo.json -> mix.wav. Trilha (caixinha de música, ukulele, baixo) e efeitos, tudo feito em código."""
import json, os, subprocess, sys, zlib
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 48000; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = lambda d: np.arange(int(d * SR)) / SR
rg = np.random.default_rng(5)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def sw(f0, f1, d, h=(1,)):
    t = T(d); f = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR; return sum(a * np.sin((i + 1) * ph) for i, a in enumerate(h))
def dec(d, k, a=.004): t = T(d); return np.minimum(1, t / a) * np.exp(-t * k)
def nz(d): return rg.standard_normal(int(d * SR))
def bell(f, d=1.6, k=3): t = T(d); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * k * q) for m, a, q in ((1, 1, 1), (2.76, .35, 2), (5.4, .15, 3.5), (2, .25, 1.3))) * np.minimum(1, t / .002)
def junta(*ps):
    n = max(int(o * SR) + len(x) for o, x in ps); y = np.zeros(n)
    for o, x in ps: i = int(o * SR); y[i:i + len(x)] += x
    return y
def voz_an(f0, f1, d, form, vib=0):
    t = T(d); f = f0 + (f1 - f0) * np.sin(np.pi * t / d) + vib * np.sin(2 * np.pi * 26 * t); ph = np.cumsum(f) / SR; x = 2 * (ph % 1) - 1
    y = sum(bp(x, a, b) * g for a, b, g in form); return y * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .5
def ronco():
    d = .85; t = T(d); x = bp(nz(d), 70, 420) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 27 * t))) * np.sin(np.pi * t / d); return junta((0, x * 2.2), (.95, bp(nz(.6), 900, 2600) * np.sin(np.pi * T(.6) / .6) * .22))
FX = {
 "pop": lambda: sw(380, 1100, .09) * dec(.09, 18), "boing": lambda: (lambda t: np.sin(2 * np.pi * np.cumsum(190 + 120 * np.exp(-t * 3) * np.sin(2 * np.pi * 11 * t) + 160 * t) / SR) * np.exp(-t * 5))(T(.6)),
 "whoosh": lambda: bp(nz(.5), 500, 3200) * np.sin(np.pi * T(.5) / .5) ** 2 * .7, "plim": lambda: junta((0, bell(1568)), (.09, bell(2093)), (.18, bell(2637))) * .5,
 "brilho": lambda: junta(*[(i * .07, bell(f, 1, 5) * .35) for i, f in enumerate((1568, 1760, 2093, 2349, 2637, 3136, 3520))]), "ronco": ronco,
 "baque": lambda: sw(150, 48, .35) * dec(.35, 11) * 1.4 + bp(nz(.35), 100, 900) * dec(.35, 35), "puf": lambda: bp(nz(.4), 200, 1500) * dec(.4, 10, .02) * 1.1,
 "splash": lambda: bp(nz(.9), 500, 6000) * dec(.9, 5, .01) + junta(*[(rg.random() * .5, sw(500, 1300, .07) * dec(.07, 20) * .4) for _ in range(9)])[:int(.6 * SR)].sum() * 0,
 "sino": lambda: junta((0, bell(784, 2, 2.2)), (.55, bell(622, 2.2, 2.2))) * .8, "tambor": lambda: sw(210, 95, .3) * dec(.3, 13) * 1.3 + bp(nz(.3), 200, 3000) * dec(.3, 40) * .6,
 "espirro": lambda: junta((0, bp(nz(.12), 2000, 7000) * dec(.12, 14)), (.05, bp(nz(.7), 300, 4000) * dec(.7, 6, .01) * 1.4), (.05, sw(260, 90, .4) * dec(.4, 9))),
 "toc": lambda: sw(330, 170, .09) * dec(.09, 34) * 1.5 + bp(nz(.09), 400, 2200) * dec(.09, 60), "tic": lambda: sw(1300, 900, .04) * dec(.04, 60) * .8,
 "panela": lambda: sum(a * np.sin(2 * np.pi * f * T(.7)) * dec(.7, k) for f, a, k in ((620, .6, 7), (1130, .5, 9), (1910, .45, 10), (2870, .3, 14), (3390, .2, 16))),
 "corneta": lambda: sum(np.sin(2 * np.pi * 311 * m * T(.42)) / m for m in range(1, 9)) * np.minimum(1, T(.42) / .03) * np.minimum(1, (0.42 - T(.42)) / .06) * .45,
 "quac": lambda: voz_an(300, 190, .22, ((700, 1500, 1.2), (1800, 2800, .8))), "miau": lambda: voz_an(420, 760, .75, ((600, 1400, 1), (1900, 3200, .6))),
 "muu": lambda: voz_an(130, 165, 1.4, ((150, 500, 1.3), (650, 1000, .5))), "bee": lambda: voz_an(330, 350, .8, ((500, 1300, 1), (1700, 2600, .5)), 22),
 "galo": lambda: junta((0, voz_an(520, 640, .16, ((800, 2200, 1),))), (.2, voz_an(560, 700, .16, ((800, 2200, 1),))), (.4, voz_an(620, 980, .75, ((800, 2600, 1),)))),
 "piu": lambda: junta(*[(i * .13, sw(2300, 3300, .08) * dec(.08, 14) * .6) for i in (0, 1, 2, 4)]), "sobe": lambda: sw(300, 1500, 1, (1, .2)) * np.sin(np.pi * T(1)) * .5, "desce": lambda: sw(1500, 260, 1.1, (1, .2)) * np.sin(np.pi * T(1.1) / 1.1) * .5,
 "tada": lambda: junta(*[(0, pl(f, .18)) for f in (523, 659, 784)], *[(.17, pl(f, 1.1)) for f in (523, 659, 784, 1047)]) * .55, "chuva": lambda: bp(nz(5), 900, 7000) * np.minimum(1, T(5) / .6) * np.minimum(1, (5 - T(5)) / 1.2) * .16,
 "vento": lambda: bp(nz(1.3), 250, 1000) * np.sin(np.pi * T(1.3) / 1.3) ** 2, "inspira": lambda: bp(nz(1.4), 700, 2600) * (T(1.4) / 1.4) ** 1.5 * .5, "expira": lambda: bp(nz(1.5), 400, 1700) * dec(1.5, 2, .1) * .8,
 "rufar": lambda: junta(*[(i * .055, bp(nz(.07), 180, 2500) * dec(.07, 40) * (.25 + i / 26)) for i in range(18)]) * .8, "porta": lambda: voz_an(95, 150, .9, ((500, 1700, .9),), 14) * .6, "gota": lambda: sw(700, 1700, .09) * dec(.09, 16),
 "bolha": lambda: junta(*[(i * .09, sw(260 + i * 60, 620 + i * 90, .09) * dec(.09, 10)) for i in range(4)]) * .8, "ploc": lambda: sw(300, 900, .06) * dec(.06, 20) + bp(nz(.06), 1500, 6000) * dec(.06, 50) * .7,
 "squish": lambda: bp(nz(.35), 300, 1600) * (.5 + .5 * np.sin(2 * np.pi * 18 * T(.35))) * dec(.35, 6, .03), "triste": lambda: junta(*[(i * .3, pl(f, .7) * .6) for i, f in enumerate((587, 554, 523, 466))]),
 "hum": lambda: junta((0, pl(262, .5)), (.22, pl(311, .8))) * .7, "apito": lambda: sw(1500, 1950, .9, (1, .1)) * np.sin(np.pi * T(.9) / .9) * .4, "para": lambda: sw(900, 60, .5, (1, .4, .2)) * .5,
 "cochicho": lambda: bp(nz(1.4), 2500, 6500) * (np.sin(2 * np.pi * 4.5 * T(1.4)) > 0) * .3}
for i, f in enumerate((523, 587, 659, 784, 880)): FX[f"nota{i+1}"] = lambda f=f: bell(f, 1.5, 3) * .8
def pl(f, d, br=.55):                                   # corda dedilhada
    n = int(d * SR); t = np.arange(n) / SR; return sum(br ** (m - 1) * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (3 + 1.6 * m)) for m in range(1, 7)) * np.minimum(1, t / .003)
def trilha(total, tom, seed):
    N = int(total * SR) + SR * 3; L = np.zeros(N); Rr = np.zeros(N); r = np.random.default_rng(seed); b = 60 / (100 + seed % 5 * 3); hz = lambda m: 440 * 2 ** ((m - 69 + tom) / 12)
    prog = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]] if seed % 2 else [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]; esc = [0, 2, 4, 7, 9, 12, 14, 16]; cor = {}
    def p(t, x, v, pan):
        i = int(t * SR)
        if i < N: x = x[:N - i]; L[i:i + len(x)] += x * v * (1 - pan); Rr[i:i + len(x)] += x * v * pan
    C = lambda f, d, q: cor.setdefault((f, d, q), pl(f, d) if q else bell(f, d, 4))
    mot = [[(0, r.integers(2, 7)), (1, r.integers(2, 7)), (1.5, r.integers(1, 7)), (2.5, r.integers(2, 8)), (3, r.integers(1, 6))] for _ in range(3)]
    for c in range(int(total / (4 * b)) + 1):
        t0 = c * 4 * b; ch = prog[c % 4]
        for q in (0, 2): p(t0 + q * b, C(hz(36 + ch[0] % 12 + (12 if ch[0] % 12 < 5 else 0)), .8, 1), .5, .5)
        for q in range(8):
            if q in (1, 2, 3, 5, 6, 7): p(t0 + q * b / 2 + (.02 if q % 2 else 0), C(hz(60 + ch[q % 3]), .6, 1), .17, .35)
        for q in (1, 3): x = bp(nz(.06), 4000, 11000) * dec(.06, 50); p(t0 + q * b, x, .12, .6)
        for (q, n) in mot[[0, 1, 0, 2][c % 4]]:
            n = int(min(range(8), key=lambda z: (abs(z - n) + (0 if esc[z] % 12 in [y % 12 for y in ch] else .8)))) if q in (0, 2.5) else int(n)
            p(t0 + q * b, C(hz(72 + esc[min(n, 7)]), 1.2, 0), .16, .66)
    return np.stack([L, Rr], 1)[:int(total * SR)]
def main(serie, ep):
    d = os.path.join(R, "build", serie, f"ep{ep}"); tm = json.load(open(os.path.join(d, "tempo.json"))); tot = tm["total"]; n = int(tot * SR)
    meta = json.loads(subprocess.run(["node", os.path.join(R, "motor/extrai.js"), os.path.join(R, "series", serie + ".js")], capture_output=True, text=True, check=True).stdout)
    cenas = meta["eps"][ep - 1]["cenas"]
    v, _ = sf.read(os.path.join(d, "voz.wav")); v = resample_poly(v, 2, 1)[:n]; v = np.pad(v, (0, n - len(v)))
    fx = np.zeros(n + SR * 7); vol = np.ones(n); tr = 0
    def poe(t, nome, g=1):
        x = FX[nome](); x = x / max(np.abs(x).max(), 1e-6) * .32 * g; i = max(0, int(t * SR)); fx[i:i + len(x)] += x
    fl = tm["falas"]                                   # efeitos marcados no ritmo de referência -> tempo real (inverso do warp de cenario.js)
    def real(t0, dt):
        t, resta = t0, dt
        for l in fl:
            if l["b"] <= t: continue
            if resta <= 0: break
            pausa = max(0, l["a"] - t)
            if resta <= pausa: return t + resta
            resta -= pausa; t = max(t, l["a"]); v = l.get("r", l["b"] - l["a"]) / (l["b"] - l["a"]); q = (l["b"] - t) * v
            if resta <= q: return t + resta / v
            resta -= q; t = l["b"]
        return t + resta
    for c, m in zip(tm["cenas"], cenas):
        vol[int(c["a"] * SR):int(c["b"] * SR)] = m["mus"]
        if c["tr"]: poe(c["a"] - .45, "whoosh", .8)
        for f in m["fx"]: poe(real(c["f"][f[1]][0], f[2]), f[0], (f[3] if len(f) > 3 else 1) * {"plim": .75, "rufar": .7, "ronco": .9, "chuva": .35, "tic": .6, "whoosh": .8}.get(f[0], 1))
    fx = fx[:n]; mv = lambda x, w: np.convolve(x[::480], np.ones(w) / w, "same").repeat(480)[:len(x)] if len(x) % 480 == 0 else np.interp(np.arange(len(x)), np.arange(0, len(x), 480), np.convolve(x[::480], np.ones(w) / w, "same"))
    mus = trilha(tot, meta["tom"], zlib.crc32(serie.encode()) % 97 + ep); mus *= .075 / np.sqrt(np.mean(mus ** 2))
    fala = mv((np.abs(v) > .01).astype(float), 30); g = mv(vol, 25) * (1 - .52 * np.clip(fala * 1.6, 0, 1)); g *= np.minimum(1, np.linspace(0, tot, n) / .3) * np.minimum(1, (tot - np.linspace(0, tot, n)) / 1.2)
    y = np.stack([v + fx * .95] * 2, 1) + mus * g[:, None]
    raw = os.path.join(d, "raw.wav"); sf.write(raw, np.tanh(y * .9) / .9, SR, subtype="FLOAT")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-15:TP=-1.2:LRA=9", "-ar", "48000", os.path.join(d, "mix.wav")], check=True); os.remove(raw)
    print(serie, ep, "ok", flush=True)
if __name__ == "__main__":
    for e in sys.argv[2].split(","): main(sys.argv[1], int(e))
