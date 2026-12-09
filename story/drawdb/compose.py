"""compose.py REC_DIR : the drawDB explainer, vertical 1080x1920, from a record.cjs run and the narration in vo/.
Each scene of the recording (marks.json) is retimed to the length lines.json "scenes" gives it, and each narration
line starts at its "at" time. The 900x800 window that is shown pans between scenes
(panel and tables, the dialogs in the middle). Layout: a headline per step on top, the app in the middle, captions
(spoken word in yellow) below. Sound: the narration, a light music bed ducked under it, and a click, key tick or
drag whoosh on the frame where the recording did it (events.json). Writes drawdb.mp4, legenda.srt."""
import bisect, json, os, re, shutil, subprocess, sys
import numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy.signal import lfilter

HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
REC = sys.argv[1]; FPS = 30; SR = 48000; W, H = 1080, 1920
VY, VH = 430, 960                                     # where the app sits: 900x800 source -> 1080x960
spec = json.load(open("lines.json", encoding="utf-8"))
F = json.load(open(os.path.join(REC, "frames.json"))); T = [f["t"] for f in F]
M = json.load(open(os.path.join(REC, "marks.json"))); EV = json.load(open(os.path.join(REC, "events.json")))
SCENES = ["hook", "start", "tables", "link", "sql", "end"]
CROPX = {"hook": 0, "start": 190, "tables": 0, "link": 0, "sql": 200, "end": 200}
HEAD = {"hook": ("PRECISA CONHECER", "ESSE GITHUB"), "start": ("RODA DIRETO", "NO NAVEGADOR"), "tables": ("1 · CRIE AS", "TABELAS"),
        "link": ("2 · ARRASTE PRA", "RELACIONAR"), "sql": ("3 · O SQL SAI", "PRONTO"), "end": ("GRÁTIS E", "SEM CADASTRO")}
FONT = "../anidoodle2/fonts/Oswald-Bold.ttf"; SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

# ---- narration: trimmed lines, one per scene
def trim(a):
    e = np.abs(a) > 0.02 * np.abs(a).max(); i = np.flatnonzero(e); return a[max(0, i[0] - 480): i[-1] + 2400]
def load(path):
    out = path + ".48k.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-ar", str(SR), "-ac", "1", out], check=True)
    a, _ = sf.read(out); os.remove(out); return trim(a)
VOD = os.environ.get("VOD", "vo"); OUTMP4 = os.environ.get("OUT", "drawdb.mp4")
VO = [load(f"{VOD}/line{i:02d}.wav") for i in range(len(spec["lines"]))]

# ---- timeline: scene k lasts its line + a breath; the recording segment is retimed to fit
seg = {k: (M[k], M[SCENES[i + 1]] if i + 1 < len(SCENES) else M["stop"]) for i, k in enumerate(SCENES)}
plan, t0 = [], 0.0                                    # scene lengths come from lines.json "scenes" (seconds)
for k in SCENES:
    D = float(spec["scenes"][k]); a, b = seg[k]; s = max(0.5, (b - a) / D)          # >1 plays faster
    plan.append({"k": k, "t0": t0, "D": D, "a": a, "b": b, "s": s}); t0 += D
AT = [float(l.get(os.environ.get("ATKEY", "at"), l["at"])) for l in spec["lines"]]           # where each narration line starts
TOTAL = t0; N = int(TOTAL * FPS)
for q in plan: print(f"{q['k']:7s} {q['t0']:5.2f}-{q['t0'] + q['D']:5.2f}s  recording {q['b'] - q['a']:5.2f}s at x{q['s']:.2f}")
def src_time(t):                                      # output time -> recording time and scene
    for q in plan:
        if t < q["t0"] + q["D"] or q is plan[-1]: return min(q["b"], q["a"] + (t - q["t0"]) * q["s"]), q
def out_time(rt):                                     # recording time -> output time (for the sound events)
    for q in plan:
        if q["a"] <= rt < q["b"]: return q["t0"] + (rt - q["a"]) / q["s"]
    return None

# ---- picture
fH = lambda n: ImageFont.truetype(FONT, n); fS = lambda n: ImageFont.truetype(SANS, n)
BG = Image.new("RGB", (W, H), "#0b1220"); g = ImageDraw.Draw(BG)
for y in range(H): g.line([(0, y), (W, y)], fill=(11 + int(10 * y / H), 18 + int(12 * y / H), 32 + int(26 * y / H)))
def pill(d, xy, text, font, fg, bg):
    x, y = xy; w = d.textlength(text, font=font); d.rounded_rectangle([x, y, x + w + 44, y + font.size + 26], radius=(font.size + 26) // 2, fill=bg); d.text((x + 22, y + 11), text, font=font, fill=fg)
    return w + 44
def headline(k, a):                                   # a: 0..1 entrance
    im = Image.new("RGBA", (W, VY), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    pill(d, (60, 58), "GITHUB · drawdb-io/drawdb", fS(30), "#cfe3ff", "#1d3557")
    l1, l2 = HEAD[k]; f = fH(108); dy = int((1 - a) * 40)
    d.text((60, 128 + dy), l1, font=f, fill=(255, 255, 255, int(255 * a)))
    d.text((60, 248 + dy), l2, font=f, fill=(77, 216, 255, int(255 * a)))
    return im
HEADS = {}; CARD_MASK = Image.new("L", (W - 48, VH), 0); ImageDraw.Draw(CARD_MASK).rounded_rectangle([0, 0, W - 49, VH - 1], radius=28, fill=255)
SHADOW = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(SHADOW).rounded_rectangle([24, VY + 14, W - 24, VY + VH + 14], radius=30, fill=(0, 0, 0, 150))
SHADOW = SHADOW.filter(ImageFilter.GaussianBlur(18))
BASE = Image.alpha_composite(BG.convert("RGBA"), SHADOW)
END_URL = Image.new("RGBA", (W, 200), (0, 0, 0, 0)); de = ImageDraw.Draw(END_URL)
wurl = de.textlength("github.com/drawdb-io/drawdb", font=fH(64)) + 64; xu = (W - wurl) // 2
de.rounded_rectangle([xu, 40, xu + wurl, 150], radius=55, fill="#ffd84d"); de.text((xu + 32, 52), "github.com/drawdb-io/drawdb", font=fH(64), fill="#0b1220")
cropx = lambda k: CROPX[k]
def frame_at(t):
    rt, q = src_time(t); i = max(0, bisect.bisect(T, rt) - 1); im = Image.open(os.path.join(REC, "frames", F[i]["f"])).convert("RGB")
    k = q["k"]; u = t - q["t0"]; idx = SCENES.index(k)
    x = cropx(k)
    if idx > 0 and u < 0.5:                           # pan from the previous scene's window
        e = u / 0.5; e = e * e * (3 - 2 * e); x = cropx(SCENES[idx - 1]) + (x - cropx(SCENES[idx - 1])) * e
    z = 1.0 + 0.04 * min(1, u / max(1, q["D"]))       # slow push in
    cw, ch = 900 / z, 800 / z; cx, cy = x + 450, 400
    win = im.crop((int(cx - cw / 2), int(cy - ch / 2), int(cx + cw / 2), int(cy + ch / 2))).resize((W - 48, VH), Image.LANCZOS)
    out = BASE.copy(); out.paste(win, (24, VY), CARD_MASK)
    a = min(1, u / 0.35); out.alpha_composite(headline(k, a))
    if k == "end": out.alpha_composite(END_URL, (0, VY + VH + 30)) if u > 0.3 else None
    return out.convert("RGB")
fr = os.path.join(REC, "out"); shutil.rmtree(fr, ignore_errors=True); os.makedirs(fr)
for n in range(N):
    frame_at(n / FPS).save(os.path.join(fr, f"{n:05d}.jpg"), quality=92)
    if n % 300 == 0: print("frame", n, "/", N, flush=True)

# ---- captions: word times spread over each line by length, 3-word chunks, spoken word in yellow
words = []
for i in range(len(spec["lines"])):
    text = spec["lines"][i]["text"]; ws = text.split(); wt = [len(re.sub(r"\W", "", w)) + 1.5 + (3 if re.search(r"[,.:!?]$", w) else 0) for w in ws]
    dur = len(VO[i]) / SR - 0.1; c = AT[i] + 0.02
    for w, x in zip(ws, wt): d = dur * x / sum(wt); words.append({"w": w, "s": c, "e": c + d, "l": i}); c += d
chunks, cur = [], []
for w in words:
    if cur and (cur[-1]["l"] != w["l"] or len(cur) >= 3): chunks.append(cur); cur = []
    cur.append(w)
    if re.search(r"[,.:!?]$", w["w"]): chunks.append(cur); cur = []
if cur: chunks.append(cur)
def ts(t): return f"{int(t // 3600)}:{int(t // 60) % 60:02d}:{t % 60:05.2f}"
def srt(t): ms = int(round(t * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
ass = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 2", "", "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: Cap,Oswald,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,1,0,1,6,3,8,60,60,1555,1", "", "[Events]",
       "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
srts = []
for ci, ch in enumerate(chunks):
    end = min(ch[-1]["e"] + 0.3, chunks[ci + 1][0]["s"] if ci + 1 < len(chunks) else TOTAL)
    for k, w in enumerate(ch):
        s = w["s"]; e = ch[k + 1]["s"] if k + 1 < len(ch) else end
        txt = " ".join(("{\\c&H4DD8FF&}" + x["w"].upper() + "{\\c&HFFFFFF&}") if j == k else x["w"].upper() for j, x in enumerate(ch))
        ass.append(f"Dialogue: 0,{ts(s)},{ts(e)},Cap,,0,0,0,,{'{\\fscx108\\fscy108\\t(0,90,\\fscx100\\fscy100)}' if k == 0 else ''}{txt}")
    srts.append(f"{len(srts) + 1}\n{srt(ch[0]['s'])} --> {srt(end)}\n{' '.join(x['w'] for x in ch)}\n")
open(OUTMP4[:-4] + ".ass", "w", encoding="utf-8").write("\n".join(ass) + "\n"); open(("legenda.srt" if VOD == "vo" else "legenda_f.srt"), "w", encoding="utf-8").write("\n".join(srts))

# ---- sound
NS = int(TOTAL * SR) + SR; rng = np.random.default_rng(3)
def onepole(x, hz): a = np.exp(-2 * np.pi * hz / SR); return lfilter([1 - a], [1, -a], x)
def band(x, lo, hi): return onepole(x, hi) - onepole(onepole(x, hi), lo)
def put(buf, t, s, g=1.0):
    i = int(t * SR); e = min(len(buf), i + len(s)); buf[i:e] += g * s[:e - i]
voice = np.zeros(NS)
for i in range(len(VO)): put(voice, AT[i], VO[i])
fx = np.zeros(NS); dec = lambda n, d: np.exp(-np.arange(n) / (d * SR))
clk = lambda: band(rng.standard_normal(int(0.05 * SR)), 1500, 6000) * dec(int(0.05 * SR), 0.006) + 0.6 * np.sin(2 * np.pi * 1800 * np.arange(int(0.05 * SR)) / SR) * dec(int(0.05 * SR), 0.004)
tick = lambda: band(rng.standard_normal(int(0.03 * SR)), 2500, 8000) * dec(int(0.03 * SR), 0.003)
def whoosh():
    n = int(0.4 * SR); u = np.arange(n) / n; return band(rng.standard_normal(n), 300, 2500) * np.sin(np.pi * u) ** 2 * 0.5
last_key = -1
for e in EV:
    t = out_time(e["t"])
    if t is None: continue
    if e["k"] == "click": put(fx, t, clk(), 0.55)
    elif e["k"] == "key":
        if t - last_key > 0.045: put(fx, t, tick(), 0.35); last_key = t
    elif e["k"] == "grab": put(fx, t, whoosh(), 0.5)
    elif e["k"] == "drop": put(fx, t, clk(), 0.7)
for q in plan[1:]: put(fx, q["t0"] - 0.2, whoosh(), 0.6)
# music: soft major-7 pad with a plucked arpeggio, 100 bpm feel
tt = np.arange(NS) / SR; music = np.zeros(NS); f = lambda m: 440 * 2 ** ((m - 69) / 12)
chords = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]]
bar = 2.4
for bi in range(int(TOTAL / bar) + 2):
    ch = chords[bi % 4]; i0 = int(bi * bar * SR); n = min(NS - i0, int((bar + 1.0) * SR))
    if n <= 0: break
    u = np.arange(n) / SR; env = np.minimum(1, u / 0.3) * np.exp(-np.maximum(0, u - bar) / 0.4)
    music[i0:i0 + n] += 0.5 * env * sum(np.sin(2 * np.pi * f(m) * u) for m in ch[:3]) / 3
    for j in range(8):
        m = ch[j % len(ch)] + 12; s0 = i0 + int(j * bar / 8 * SR); nn = min(NS - s0, int(0.5 * SR))
        if nn > 0: uu = np.arange(nn) / SR; music[s0:s0 + nn] += 0.28 * np.sin(2 * np.pi * f(m) * uu) * np.exp(-uu / 0.18)
    kick = int(0.12 * SR); kk = np.arange(kick) / SR
    for j in (0, 4):
        s0 = i0 + int(j * bar / 8 * SR)
        if s0 + kick < NS: music[s0:s0 + kick] += 0.5 * np.sin(2 * np.pi * (55 + 60 * np.exp(-kk * 30)) * kk) * np.exp(-kk / 0.05)
music = onepole(music, 3000)
talk = np.convolve(np.abs(voice), np.ones(SR // 20) / (SR // 20), "same") > 0.01
duck = onepole(np.where(talk, 0.4, 1.0), 4)
vr = np.sqrt(np.mean(voice[talk] ** 2)); music *= vr * 10 ** (-15 / 20) / (np.sqrt(np.mean(music[talk] ** 2)) + 1e-9) / 0.4
fr_ = np.sqrt(np.mean(fx[np.abs(fx) > 1e-4] ** 2)) + 1e-9; fx *= vr * 10 ** (-10 / 20) / fr_
fade = np.clip((TOTAL + 0.0 - tt) / 1.2, 0, 1)
mix = (1.1 * voice + fx + music * duck) * fade; mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(OUTMP4 + ".wav", mix[: int(TOTAL * SR)].astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", os.path.join(fr, "%05d.jpg"), "-i", OUTMP4 + ".wav",
                "-vf", "ass=" + OUTMP4[:-4] + ".ass:fontsdir=../anidoodle2/fonts", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9",
                "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", str(SR),
                "-movflags", "+faststart", "-shortest", OUTMP4], check=True)
print(f"{OUTMP4}: {TOTAL:.1f} s")
