"""make.py VIDEO : narration + captions + sound for "Anidoodle, estilos parte 2" (a silent 60 s video, 5 styles).
Needs vo/lineNN.wav (engine/omnivoice_gen.py, from lines.json). Each line is placed at its "starts" time, the words are
timed inside it (phrases split at the audio's pauses, words by length), captions are burnt in as 3-word chunks with
the spoken word in yellow, and the sound under the voice follows the picture: the drawing texture of each style is
loud where the art changes most on screen (frame difference of the art area), bricks click and screen layers slide
on the frames where they appear. Writes anidoodle2.mp4, captions.ass, legenda.srt."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf

HERE = os.environ.get("PART") or os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = os.environ.get("OUT", "anidoodle2.mp4")
VIDEO = sys.argv[1]
spec = json.load(open("lines.json", encoding="utf-8"))
SR, DUR, FPS = 48000, 60.02, 30
N = int(DUR * SR); rng = np.random.default_rng(5)
SEG = [2.02, 13.62, 25.22, 36.82, 48.42, DUR]           # style cuts (title changes)
STYLE = ["cianotipia", "blocos", "scratch", "reticula", "pontilhismo"]

def res(a, sr):                                          # resample to SR
    if sr == SR: return a
    x = np.linspace(0, len(a) - 1, int(len(a) * SR / sr)); return np.interp(x, np.arange(len(a)), a)
def onepole(x, hz):
    a = np.exp(-2 * np.pi * hz / SR); from scipy.signal import lfilter; return lfilter([1 - a], [1, -a], x)
def band(x, lo, hi): return onepole(x, hi) - onepole(onepole(x, hi), lo)

# ---- voice: place lines, find words
voice = np.zeros(N); words = []
for i, (line, st) in enumerate(zip(spec["lines"], spec["starts"])):
    a, sr = sf.read(f"vo/line{i:02d}.wav"); a = res(a if a.ndim == 1 else a.mean(1), sr)
    e = np.sqrt(np.convolve(a ** 2, np.ones(480) / 480, "same")); on = e > 0.02 * e.max()
    idx = np.flatnonzero(on); a = a[max(0, idx[0] - 960): idx[-1] + 2400]; on = on[max(0, idx[0] - 960): idx[-1] + 2400]
    i0 = int(st * SR); nxt = spec["starts"][i + 1] if i + 1 < len(spec["starts"]) else DUR
    if st + len(a) / SR > nxt - 0.05: print(f"!! line {i} runs {st + len(a) / SR - nxt:+.2f} s into the next")
    voice[i0:i0 + len(a)] += a[:N - i0]
    # pauses (>= 0.14 s of quiet) inside the line, longest first
    q = ~on; pauses = []; k = 0
    while k < len(q):
        if q[k]:
            j = k
            while j < len(q) and q[j]: j += 1
            if (j - k) / SR >= 0.14 and k > 0 and j < len(q): pauses.append(((j - k) / SR, k / SR, j / SR))
            k = j
        else: k += 1
    text = line["text"]; phrases = [p.strip() for p in re.split(r"(?<=[,.:!?])\s+", text) if p.strip()]
    cuts = sorted(pauses, reverse=True)[:len(phrases) - 1]; cuts = sorted((s, e) for _, s, e in cuts)
    bounds = [0.02] + [x for c in cuts for x in c] + [len(a) / SR - 0.05]
    spans = [(bounds[2 * j], bounds[2 * j + 1]) for j in range(len(bounds) // 2)]
    if len(spans) != len(phrases):                       # fewer pauses than phrases: split the line by length instead
        tot = sum(len(p) for p in phrases); s = 0.02; L = len(a) / SR - 0.07; spans = []
        for p in phrases: d = L * len(p) / tot; spans.append((s, s + d)); s += d
    for p, (s, e) in zip(phrases, spans):
        ws = p.split(); wt = [len(re.sub(r"\W", "", w)) + 1.5 for w in ws]; tot = sum(wt); c = s
        for w, x in zip(ws, wt): d = (e - s) * x / tot; words.append({"w": w, "s": st + c, "e": st + c + d, "line": i}); c += d

# ---- captions (not over the intro, whose title says the same)
def ts(t): t = max(0, t); return f"{int(t // 3600)}:{int(t // 60) % 60:02d}:{t % 60:05.2f}"
def srt(t): ms = int(round(t * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
chunks, cur = [], []
for w in words:
    if w["line"] == 0: continue
    if cur and (cur[-1]["line"] != w["line"] or len(cur) >= 3): chunks.append(cur); cur = []
    cur.append(w)
    if re.search(r"[,.:!?]$", w["w"]): chunks.append(cur); cur = []
if cur: chunks.append(cur)
ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 2", "",
       "[V4+ Styles]", "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: Cap,Oswald,92,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,1,0,1,7,3,2,60,60,330,1", "",
       "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
srts = []
for ci, ch in enumerate(chunks):
    end = min(ch[-1]["e"] + 0.35, chunks[ci + 1][0]["s"] if ci + 1 < len(chunks) else DUR)
    for k, w in enumerate(ch):                           # one event per spoken word, that word in yellow
        s = w["s"] if k else ch[0]["s"]; e = ch[k + 1]["s"] if k + 1 < len(ch) else end
        txt = " ".join(("{\\c&H4DD8FF&}" + x["w"].upper() + "{\\c&HFFFFFF&}") if j == k else x["w"].upper() for j, x in enumerate(ch))
        pop = "{\\fscx108\\fscy108\\t(0,90,\\fscx100\\fscy100)}" if k == 0 else ""
        ass.append(f"Dialogue: 0,{ts(s)},{ts(e)},Cap,,0,0,0,,{pop}{txt}")
    srts.append(f"{len(srts) + 1}\n{srt(ch[0]['s'])} --> {srt(end)}\n{' '.join(x['w'] for x in ch)}\n")
open("captions.ass", "w", encoding="utf-8").write("\n".join(ass) + "\n")
open("legenda.srt", "w", encoding="utf-8").write("\n".join(srts))

# ---- picture activity, per style: 0..1 envelope at audio rate, and the frames where something new lands
act = np.load(sys.argv[2]) if len(sys.argv) > 2 else None
tf = np.arange(len(act)) / FPS
def seg_env(k):
    a, b = SEG[k], SEG[k + 1]; m = (tf >= a + 0.4) & (tf < b - 0.1); x = np.where(m, act, 0)
    x = np.convolve(x, np.ones(5) / 5, "same"); x = x / (np.percentile(x[m], 95) + 1e-9)
    return np.interp(np.arange(N) / SR, tf, np.clip(x, 0, 1.3))
def peaks(k, thr):
    a, b = SEG[k], SEG[k + 1]; m = (tf >= a + 0.4) & (tf < b - 0.1); x = np.where(m, act, 0); thr = thr * np.percentile(x[m], 99); out = []
    for i in range(1, len(x) - 1):
        if x[i] > thr and x[i] >= x[i - 1] and x[i] > x[i + 1] and (not out or tf[i] - out[-1] > 0.12): out.append(tf[i])
    return out
def put(buf, t, s, g=1.0):
    i = int(t * SR); e = min(N, i + len(s)); buf[i:e] += g * s[:e - i]
def dec(n, d): return np.exp(-np.arange(n) / (d * SR))

fx = np.zeros(N); nz = rng.standard_normal(N)
inseg = lambda k: ((np.arange(N) / SR >= SEG[k]) & (np.arange(N) / SR < SEG[k + 1])).astype(float)
# 1 cianotipia: technical pen on paper, scratchy high noise with stroke-like flutter
pen = band(nz, 2500, 7000) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * np.arange(N) / SR) ** 2)
fx += 0.10 * pen * np.sqrt(seg_env(0)) * inseg(0)
# 2 blocos: a plastic click on every brick that lands
for t in peaks(1, 0.18):
    n = int(0.06 * SR); c = (band(rng.standard_normal(n), 1800, 6000) * dec(n, 0.008) + 0.5 * np.sin(2 * np.pi * 2400 * np.arange(n) / SR) * dec(n, 0.004))
    put(fx, t, c, 0.5 + 0.2 * rng.random())
# 3 scratchboard: a blade scraping clay, rough mid noise with grain
grain = (rng.random(N) < 0.004).astype(float); grain = band(grain, 1500, 5000)
scrape = band(nz, 900, 3500) + 3 * grain
fx += 0.12 * scrape * seg_env(2) * inseg(2)
# 4 retícula: each screen layer slides in with a paper swish and a soft thump
for t in peaks(3, 0.35):
    n = int(0.35 * SR); u = np.arange(n) / n
    sw = band(rng.standard_normal(n), 600, 4000) * np.sin(np.pi * u) ** 2 * 0.35
    th = np.sin(2 * np.pi * 90 * np.arange(n) / SR) * dec(n, 0.05) * 0.4
    put(fx, t - 0.12, sw); put(fx, t, th)
# 5 pontilhismo: pen taps, density follows how fast the dots appear
env = seg_env(4) * inseg(4); taps = (rng.random(N) < 0.0009 * env).astype(float)
tick = band(rng.standard_normal(int(0.01 * SR)), 2000, 8000) * dec(int(0.01 * SR), 0.0015)
fx += 0.9 * np.convolve(taps, tick)[:N]
# whoosh on every style change
for t in SEG[1:5] + [SEG[0]]:
    n = int(0.6 * SR); u = np.arange(n) / n; w = band(rng.standard_normal(n), 300, 3000) * (u ** 2 * np.exp(-((u - 0.75) / 0.12) ** 2) * 3)
    put(fx, t - 0.42, w, 0.35)

# ---- music: a light, warm pad (major 7ths), slow and quiet, ducked under the voice
t = np.arange(N) / SR
chords = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 62]]   # Cmaj7 Am7 Fmaj7 G
f = lambda m: 440 * 2 ** ((m - 69) / 12); music = np.zeros(N); bar = 4.0
for b in range(int(DUR / bar) + 1):
    ch = chords[b % 4]; i0 = int(b * bar * SR); n = min(N - i0, int((bar + 1.5) * SR))
    if n <= 0: break
    u = np.arange(n) / SR; envp = np.minimum(1, u / 0.8) * np.exp(-np.maximum(0, u - bar) / 0.5)
    tone = sum(np.sin(2 * np.pi * f(m) * u) + 0.3 * np.sin(2 * np.pi * 2 * f(m) * u) for m in ch) / len(ch)
    music[i0:i0 + n] += tone * envp
    for k, m in enumerate(ch + [ch[2] + 12]):        # soft plucked arpeggio
        tt = k * bar / 5; j = i0 + int(tt * SR); nn = min(N - j, int(1.6 * SR))
        if nn > 0: uu = np.arange(nn) / SR; music[j:j + nn] += 0.35 * np.sin(2 * np.pi * f(m + 12) * uu) * np.exp(-uu / 0.5)
music = onepole(music, 2500)
venv = np.sqrt(np.convolve(voice ** 2, np.ones(SR // 10) / (SR // 10), "same")); talk = venv > 0.01
duck = onepole(np.where(talk, 0.45, 1.0), 3)
vr = np.sqrt(np.mean(voice[talk] ** 2)); music *= vr * 10 ** (-17 / 20) / (np.sqrt(np.mean(music[talk] ** 2)) + 1e-9) / 0.45
fxr = np.sqrt(np.mean(fx[np.abs(fx) > 1e-4] ** 2)) + 1e-9; fx *= vr * 10 ** (-14 / 20) / fxr
fade = np.minimum(1, (DUR - t) / 1.2); mix = (voice + fx * (0.6 + 0.4 * ~talk) + music * duck) * fade
mix /= max(1.0, np.abs(mix).max() / 0.95); sf.write("mix.wav", mix.astype(np.float32), SR)

subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", VIDEO, "-i", "mix.wav",
                "-filter_complex", "[0:v]ass=captions.ass:fontsdir=" + os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts") + "[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=9[a]",
                "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", OUT], check=True)
print(f"{len(words)} words, {len(chunks)} caption chunks, clicks {len(peaks(1, 0.18))}, slides {len(peaks(3, 0.35))} -> anidoodle2.mp4")
