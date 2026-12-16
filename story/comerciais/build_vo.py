"""build_vo.py AD_DIR : AD_DIR/script.json + the per-line wavs -> AD_DIR/narration.wav + AD_DIR/timing.js
script.json = {"lead": 0.35, "gaps": [0.3, ...], "wav_dir": "...", "asr": "asr.json",
               "lines": [{"wav": "a1.wav", "words": [["Seis", "seis"], ["MCP.", "eme cê pê."], ...]}]}
Each pair is [what the caption shows, what the voice was told to say]. Word times come from faster-whisper when its
word count matches what was said, otherwise they are spread over the spoken span by length."""
import json, os, sys
import numpy as np, soundfile as sf

d = sys.argv[1]
S = json.load(open(os.path.join(d, "script.json"), encoding="utf-8"))
asr = json.load(open(S["asr"], encoding="utf-8"))

from difflib import SequenceMatcher
def norm(w): return "".join(ch for ch in w.lower() if ch.isalnum())
def align(spoken, aw, cut, dur):
    """word times for each spoken token: fuzzy DP match against whisper's words, gaps filled by length"""
    n, m = len(spoken), len(aw)
    sim = [[SequenceMatcher(None, norm(a), norm(b["w"])).ratio() for b in aw] for a in spoken]
    D = [[0.0] * (m + 1) for _ in range(n + 1)]; P = [[None] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            opts = [(D[i-1][j], "u"), (D[i][j-1], "l")]
            if sim[i-1][j-1] >= .5: opts.append((D[i-1][j-1] + sim[i-1][j-1], "d"))
            D[i][j], P[i][j] = max(opts)
    anchor = {}; i, j = n, m
    while i > 0 and j > 0:
        if P[i][j] == "d": anchor[i-1] = (aw[j-1]["s"] - cut, aw[j-1]["e"] - cut); i -= 1; j -= 1
        elif P[i][j] == "u": i -= 1
        else: j -= 1
    a0 = (aw[0]["s"] - cut) if aw else 0; a1 = (aw[-1]["e"] - cut) if aw else dur
    st = [None] * n; k = 0
    while k < n:
        if k in anchor: st[k] = anchor[k]; k += 1; continue
        e = k
        while e < n and e not in anchor: e += 1
        lo = st[k-1][1] if k > 0 else a0
        hi = anchor[e][0] if e < n else a1
        L = [len(spoken[q]) + 2 for q in range(k, e)]; tot = sum(L); c = lo
        for q, l in zip(range(k, e), L): st[q] = (c, c + (hi - lo) * l / tot); c = st[q][1]
        k = e
    print(f"    {len(anchor)}/{n} words matched to whisper")
    return st

SR = 24000
out, lines, t = [np.zeros(int(S["lead"] * SR))], [], S["lead"]

def trim(x, sr):
    e = np.convolve(np.abs(x), np.ones(240) / 240, "same")
    on = np.where(e > 0.01)[0]
    a, b = max(0, on[0] - int(.03 * sr)), min(len(x), on[-1] + int(.08 * sr))
    return x[a:b], a / sr

for i, L in enumerate(S["lines"]):
    path = os.path.join(S["wav_dir"], L["wav"])
    x, sr = sf.read(path, dtype="float32"); assert sr == SR, sr
    x, cut = trim(x, sr)
    dur = len(x) / sr
    aw = [w for w in next(v for k, v in asr.items() if os.path.basename(k) == L["wav"]) if w["w"]]
    spoken = [s for _, sp in L["words"] for s in sp.split()]
    st = align(spoken, aw, cut, dur)
    words, k = [], 0
    for disp, sp in L["words"]:
        n = len(sp.split())
        s0, e0 = st[k][0], st[k + n - 1][1]; k += n
        words.append({"w": disp, "s": round(t + max(0, s0), 3), "e": round(t + min(dur, e0), 3)})
    lines.append({"text": " ".join(w for w, _ in L["words"]), "words": words})
    out.append(x)
    t += dur
    gap = S["gaps"][i] if i < len(S["gaps"]) else 0.3
    out.append(np.zeros(int(gap * SR))); t += gap
    print(f"line {i}: {words[0]['s']:.2f}-{words[-1]['e']:.2f}  {lines[-1]['text']}")

y = np.concatenate(out)
sf.write(os.path.join(d, "narration.wav"), y, SR)
open(os.path.join(d, "timing.js"), "w", encoding="utf-8").write(
    "window.TIMING=" + json.dumps({"voice_end": round(lines[-1]["words"][-1]["e"], 3), "lines": lines}, ensure_ascii=False) + ";\n")
print(f"narration: {len(y) / SR:.2f} s, voice ends at {lines[-1]['words'][-1]['e']:.2f} s")
