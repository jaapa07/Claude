"""confere.py PEDIDOS.json CLONE NOVOS.json : ouve cada tomada (Whisper), escolhe a melhor de cada fala -> build/clone/ok/<id>.wav e lista as que precisam de nova tomada"""
import difflib, glob, json, os, re, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ped, cl, novos = sys.argv[1:4]; ok = os.path.join(R, "build/clone/ok"); os.makedirs(ok, exist_ok=True)
NUM = {"2": "dois", "3": "três", "4": "quatro", "20": "vinte"}
N = lambda t: re.sub(r"[^a-z0-9à-ú]", "", re.sub(r"\d+", lambda m: NUM.get(m[0], m[0]), re.sub(r"\bpara o\b", "pro", re.sub(r"\bpara a\b", "pra", re.sub(r"\bpara\b(?! [oa]\b)", "pra", t.lower())))))
W = None; pend = []
for p in json.load(open(ped)):
    k = p["id"].split("-")[0]; best = None
    for f in sorted(glob.glob(f"{cl}/{k}-*.wav")):
        c = f[:-4] + ".json"
        if not os.path.exists(c):
            W = W or WhisperModel("small", compute_type="int8", cpu_threads=4)
            a, sr = sf.read(f); on = np.where(np.abs(a) > .02 * np.abs(a).max())[0]; b = a[on[0]:on[-1]]
            h = 480; e = np.sqrt((b[:len(b) // h * h].reshape(-1, h) ** 2).mean(1)); q = e < .012; run = m = 0
            for x in q: run = run + 1 if x else 0; m = max(m, run)
            s, _ = W.transcribe(resample_poly(a, 2, 3).astype("float32"), language="pt"); t = " ".join(x.text.strip() for x in s)
            json.dump({"t": t, "d": len(b) / sr, "pausa": m * .02}, open(c, "w"), ensure_ascii=False)
        r = json.load(open(c)); sim = difflib.SequenceMatcher(None, N(p["txt"]), N(r["t"])).ratio(); n = len(N(p["txt"])); vel = n / r["d"]
        nota = sim - max(0, r["pausa"] - 1.0) * .3 - max(0, 7 - vel) * .05 * (n > 12) - max(0, vel - 19) * .05
        if best is None or nota > best[0]: best = (nota, f, r, vel)
    if best is None: pend.append(p); print("FALTA", p["txt"]); continue
    a, sr = sf.read(best[1]); sf.write(f"{ok}/{k}.wav", a, sr)
    if best[0] < (.93 if len(N(p["txt"])) > 12 else .8):
        print(f"{best[0]:.2f} vel {best[3]:.0f} pausa {best[2]['pausa']:.1f} | {p['txt']} | {best[2]['t']}"); s = len(glob.glob(f"{cl}/{k}-*.wav")) + 1; pend.append({**p, "id": f"{k}-{s}", "seed": s, "temp": [.7, .6, .8][s % 3]})
json.dump(pend, open(novos, "w"), ensure_ascii=False); print(len(pend), "para refazer")
