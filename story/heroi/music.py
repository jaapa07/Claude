"""music.py PART TOTAL : an original score for one episode -> PART/fx/music.wav
PART/music.json = [{"at": 0 | "word@line(+/-s)", "mood": "comic|epic|tension|sad|silence|cliff|chill"}, ...]
All synthesized here (numpy): comic = bouncy bass + pluck melody in C major; epic = choir pad + timpani in A minor;
tension = drone + tremolo; sad = slow minor keys; cliff = rising brass stabs; chill = soft beach groove."""
import json, os, re, sys, wave
import numpy as np
SR = 48000
part, TOTAL = sys.argv[1], float(sys.argv[2])
T = json.loads(re.sub(r"^\s*window\.TIMING\s*=\s*|;\s*$", "", open(os.path.join(part, "timing.js"), encoding="utf-8").read().strip()))
cues = json.load(open(os.path.join(part, "music.json"), encoding="utf-8"))
bare = lambda s: re.sub(r"[^\w]", "", s.lower())
def when(at):
    if isinstance(at, (int, float)): return float(at)
    m = re.match(r"^\s*([^@+]+)@(\d+)\s*([+-]\s*[\d.]+)?\s*$", at); word, li = m.group(1), int(m.group(2))
    for w in T["lines"][li]["words"]:
        if bare(w["w"]) == bare(word): return w["s"] + float((m.group(3) or "0").replace(" ", ""))
    sys.exit(f"music.json: {word} not in line {li}")
N = int(TOTAL * SR); t = np.arange(N) / SR; out = np.zeros(N)
f = lambda n: 440.0 * 2 ** ((n - 69) / 12)
rng = np.random.default_rng(3)
def note(buf, t0, dur, freq, kind, vol):
    i0 = int(t0 * SR); n = int(dur * SR)
    if i0 >= len(buf) or n <= 0: return
    n = min(n, len(buf) - i0); tt = np.arange(n) / SR
    if kind == "pluck": s = np.sign(np.sin(2 * np.pi * freq * tt)) * 0.3 + np.sin(2 * np.pi * freq * tt); e = np.exp(-tt * 9)
    elif kind == "bass": s = np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(4 * np.pi * freq * tt); e = np.exp(-tt * 6)
    elif kind == "pad": s = sum(np.sin(2 * np.pi * freq * d * tt + d) for d in (1, 1.004, 0.996, 2.002)) / 3; e = np.minimum(1, tt / 0.3) * np.minimum(1, (dur - tt) / 0.3)
    elif kind == "brass": s = np.tanh(2.5 * sum(np.sin(2 * np.pi * freq * h * tt) / h for h in (1, 2, 3, 4))); e = np.minimum(1, tt / 0.04) * np.exp(-tt * 3)
    elif kind == "keys": s = np.sin(2 * np.pi * freq * tt) + 0.2 * np.sin(6 * np.pi * freq * tt); e = np.exp(-tt * 2.5)
    elif kind == "trem": s = np.sin(2 * np.pi * freq * tt) * (0.6 + 0.4 * np.sin(2 * np.pi * 12 * tt)); e = np.minimum(1, tt / 0.2)
    elif kind == "timp": s = np.sin(2 * np.pi * freq * tt * (1 + 0.3 * np.exp(-tt * 20))); e = np.exp(-tt * 4)
    elif kind == "hat": s = rng.standard_normal(n); s = s - np.convolve(s, np.ones(4) / 4, "same"); e = np.exp(-tt * 40)
    elif kind == "kick": s = np.sin(2 * np.pi * (50 + 120 * np.exp(-tt * 30)) * tt); e = np.exp(-tt * 9)
    buf[i0:i0 + n] += s * e * vol
def section(mood, a, b):
    buf = np.zeros(N)
    if mood == "comic":
        bpm = 132; beat = 60 / bpm; prog = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]
        mel = [72, 74, 76, 79, 76, 74, 72, 69, 72, 76, 79, 81, 79, 76, 74, 72]
        k = 0; x = a
        while x < b:
            bass, ch = prog[(k // 8) % 4]
            note(buf, x, beat * 0.45, f(bass + (12 if k % 2 else 0)), "bass", 0.32)
            if k % 2 == 1: note(buf, x, 0.08, 8000, "hat", 0.05)
            if k % 4 == 0: note(buf, x, 0.2, 60, "kick", 0.35)
            if k % 2 == 0: note(buf, x + beat / 2, beat * 0.4, f(mel[(k // 2) % 16]), "pluck", 0.10)
            for nn in ch:
                if k % 4 == 2: note(buf, x, beat * 0.3, f(nn), "keys", 0.05)
            x += beat / 2 if False else beat; k += 1
    elif mood == "epic":
        prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; dur = 1.6; x = a; k = 0
        while x < b:
            for nn in prog[k % 4]: note(buf, x, dur + 0.3, f(nn), "pad", 0.09); note(buf, x, dur + 0.3, f(nn + 12), "pad", 0.05)
            note(buf, x, 0.8, f(prog[k % 4][0] - 24), "timp", 0.5); note(buf, x + dur * 0.75, 0.6, f(prog[k % 4][0] - 24), "timp", 0.3)
            x += dur; k += 1
    elif mood == "tension":
        note(buf, a, b - a, f(38), "pad", 0.12); note(buf, a, b - a, f(74), "trem", 0.05); note(buf, a, b - a, f(75), "trem", 0.03)
    elif mood == "sad":
        seq = [69, 72, 76, 74, 72, 71, 69, 64]; x = a; k = 0
        while x < b: note(buf, x, 1.6, f(seq[k % 8]), "keys", 0.12); note(buf, x, 1.6, f(45 if k % 4 < 2 else 41), "keys", 0.08); x += 0.6; k += 1
    elif mood == "cliff":
        x = a; k = 0
        while x < b: note(buf, x, 0.5, f(55 + k * 2), "brass", 0.16); note(buf, x, 0.5, f(43 + k * 2), "brass", 0.12); note(buf, x, 0.3, f(31), "timp", 0.4); x += 0.42; k += 1
    elif mood == "chill":
        bpm = 96; beat = 60 / bpm; x = a; k = 0; prog = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]]
        while x < b:
            ch = prog[(k // 4) % 4]
            if k % 4 == 0:
                for nn in ch: note(buf, x, beat * 3.8, f(nn), "pad", 0.05)
            note(buf, x, beat * 0.5, f(ch[0] - 24), "bass", 0.28); note(buf, x + beat / 2, 0.06, 9000, "hat", 0.03); x += beat; k += 1
    ia, ib = int(a * SR), min(N, int(b * SR)); env = np.ones(ib - ia); fl = min(len(env) // 2, int(0.12 * SR))
    if fl: env[:fl] = np.linspace(0, 1, fl); env[-fl:] = np.linspace(1, 0, fl)
    return buf[ia:ib] * env, ia, ib
pts = sorted((when(c["at"]), c["mood"]) for c in cues) + [(TOTAL, "end")]
for (a, m), (b, _) in zip(pts, pts[1:]):
    if m in ("silence", "end") or b <= a: continue
    s, ia, ib = section(m, a, b + 0.12); out[ia:ia + len(s)] += s
duck = np.ones(N)
for L in T["lines"]:
    i0, i1 = int(max(0, L["start"] - 0.1) * SR), int(min(TOTAL, L["end"] + 0.15) * SR); duck[i0:i1] = 0.4
duck = np.convolve(duck, np.ones(int(0.12 * SR)) / int(0.12 * SR), "same")
out = out * duck
out = out / max(1e-6, np.abs(out).max()) * 0.8
os.makedirs(os.path.join(part, "fx"), exist_ok=True)
w = wave.open(os.path.join(part, "fx", "music.wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print("music.wav", TOTAL, "s,", len(cues), "cues")
