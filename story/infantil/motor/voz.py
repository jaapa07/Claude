"""voz.py SERIE.js N : vozes Kokoro (pt-BR) -> build/<serie>/epN/voz.wav + tempo.json (tempos de cada fala e cena, boca a 30 fps)"""
import json, os, re, subprocess, sys
import numpy as np
from scipy.signal import resample_poly
from fractions import Fraction
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(H); M = os.path.join(R, "..", "engine", "models"); SR = 24000
from kokoro_onnx import Kokoro
import onnxruntime as ort
so = ort.SessionOptions(); so.intra_op_num_threads = int(os.environ.get("NT", "2"))
K = Kokoro.from_session(ort.InferenceSession(os.path.join(M, "kokoro-v1.0.onnx"), so, providers=["CPUExecutionProvider"]), os.path.join(M, "voices-v1.0.bin"))
BASE = {"N": ("pf_dora", 1.0), "todos": None, "passaro": ("pf_dora", 1.4)}

def fala(txt, voz, p, vel):                             # guarda cada fala pronta: mudar uma frase não refaz as outras
    import hashlib; d = os.path.join(R, "build", "falas"); os.makedirs(d, exist_ok=True)
    f = os.path.join(d, hashlib.md5(repr((txt, voz, p, vel) + ((2,) if len(re.findall(r"\w+", txt)) <= 3 else ())).encode()).hexdigest() + ".npy")
    if not os.path.exists(f): np.save(f, sintetiza(txt, voz, p, vel))
    return np.load(f)

def sem_chiado(a, txt):
    """o Kokoro às vezes solta um 'sss' antes da primeira ou depois da última vogal: corta, a não ser que a palavra tenha mesmo esse som"""
    h = 240; b = a[:len(a) // h * h].reshape(-1, h); r = np.sqrt((b ** 2).mean(1)); d = np.sqrt((np.diff(b, axis=1) ** 2).mean(1)) / (r + 1e-6)
    letras = re.sub(r"[^a-zà-ú]", "", txt.lower()); chiado = (d > .75) | (r < .006); i, j = 0, len(r)
    if letras[-1:] not in "szx":
        while j > 4 and chiado[j - 1]: j -= 1
    if letras[:1] not in "scxzjftpqgk":
        while i < j - 4 and chiado[i]: i += 1
    a = a[i * h:j * h].copy(); n = min(len(a), 700); a[-n:] *= np.linspace(1, 0, n); return np.concatenate([a, np.zeros(600)])

def curta(txt, voz, sp):
    """frase de até 3 palavras: sozinha, o Kokoro põe um som estranho antes. Aqui ela nasce no meio de outra frase e é recortada nas pausas"""
    a = np.asarray(K.create("Eu vou falar agora. " + txt + " Pronto, eu já falei tudo.", voice=voz, speed=sp, lang="pt-br")[0], float).ravel()
    h = 240; r = np.sqrt((a[:len(a) // h * h].reshape(-1, h) ** 2).mean(1)); q = r < .012; gaps, i = [], 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        if j - i >= 9 and i > 0 and j < len(q): gaps.append((j - i, i, j))
        i = max(j, i + 1)
    n = len(re.findall(r"[.!?…,]+\s", txt + " Pronto,")) - 1          # pausas que são da própria fala
    if len(gaps) < 2: return None
    gaps.sort(key=lambda g: g[1]); meio = len(q)
    ini = min((g for g in gaps if g[1] > 40), key=lambda g: abs(g[1] / meio - .36 * (1 - len(txt) / 90)) - g[0] / 200)
    fim = [g for g in gaps if g[1] > ini[2] + 8]
    if not fim: return None
    alvo = ini[2] + 14 + 7 * len(re.sub(r"\W", "", txt)) / sp; fim = min(fim, key=lambda g: abs(g[1] - alvo) - g[0])
    return a[max(0, ini[2] - 2) * h:(fim[1] + 2) * h]

def sintetiza(txt, voz, p, vel):
    sp = max(.5, min(2, vel / p)); a = curta(txt, voz, sp) if len(re.findall(r"\w+", txt)) <= 3 else None
    if a is None: a = np.asarray(K.create(txt, voice=voz, speed=sp, lang="pt-br")[0], float).ravel()
    a = sem_chiado(a, txt)
    if p != 1: f = Fraction(p).limit_denominator(50); a = resample_poly(a, f.denominator, f.numerator)
    e = np.abs(a); on = np.where(e > .012 * max(e.max(), .1) / .5)[0]
    if len(on): a = a[max(0, on[0] - 480):on[-1] + 1900]
    n = 240; a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    v = a[np.abs(a) > .02]; return a * (.13 / (np.sqrt(np.mean(v ** 2)) + 1e-9))

def clonada(txt, ref):
    """narração clonada (clone.py + confere.py): build/clone/ok/<id>.wav, se existir"""
    import hashlib, soundfile as sf; f = os.path.join(R, "build", "clone", "ok", hashlib.md5(txt.encode()).hexdigest()[:12] + ".wav")
    if not os.path.exists(f): return None
    a, _ = sf.read(f); on = np.where(np.abs(a) > .02 * np.abs(a).max())[0]; a = a[max(0, on[0] - 480):on[-1] + 1900].copy()
    h = 240; q = np.sqrt((a[:len(a) // h * h].reshape(-1, h) ** 2).mean(1)) < .012; fica = np.ones(len(a), bool); i = 0
    while i < len(q):                                  # pausa no meio da frase: no máximo 0,45 s
        j = i
        while j < len(q) and q[j]: j += 1
        if j - i > 45: fica[(i + 22) * h:(j - 23) * h] = False
        i = max(j, i + 1)
    a = a[fica]; f = min(1.22, len(a) / SR / ref / 1.22)   # fala arrastada: acelera até 22 % sem mudar o tom
    if f > 1.03: a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"rubberband=tempo={f:.3f}", "-f", "f32le", "-"], input=a.astype("float32").tobytes(), capture_output=True, check=True).stdout, "float32").astype(float).copy()
    n = 240; a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    v = a[np.abs(a) > .02]; return a * (.13 / (np.sqrt(np.mean(v ** 2)) + 1e-9))

limpa = lambda w: re.sub(r"[^a-z0-9à-ú]", "", w.lower())
WH = None
def palavras(a, dito, mostra):
    """início de cada palavra mostrada (s, dentro da fala): Whisper onde ele entende, proporcional às letras no resto"""
    import hashlib, difflib; global WH; d = os.path.join(R, "build", "falas"); f = os.path.join(d, "w" + hashlib.md5(a.astype("float32").tobytes()).hexdigest() + ".json")
    W = mostra.split(); D = dito.split(); dur = len(a) / SR
    peso = lambda w: len(limpa(w)) + 1 + (4 if w[-1] in ".!?…" else 2 if w[-1] == "," else 0)
    ac = np.cumsum([0] + [peso(w) for w in W]); prop = [.03 + (dur - .1) * x / (ac[-1]) for x in ac[:-1]]
    if len(W) < 4 or len(W) != len(D): return prop
    if not os.path.exists(f):
        if WH is None:
            from faster_whisper import WhisperModel; WH = WhisperModel("small", compute_type="int8", cpu_threads=int(os.environ.get("NT", "2")))
        seg, _ = WH.transcribe(resample_poly(a, 2, 3).astype("float32"), language="pt", word_timestamps=True, initial_prompt=dito)
        json.dump([[w.word, float(w.start)] for s in seg for w in s.words], open(f, "w"))
    H_ = json.load(open(f)); tem = {}
    for m in difflib.SequenceMatcher(None, [limpa(w) for w in D], [limpa(w) for w, _ in H_], False).get_matching_blocks():
        for i in range(m.size): tem[m.a + i] = H_[m.b + i][1]
    tem[0] = min(tem.get(0, .03), .15); xs = sorted(tem); ys = [tem[x] for x in xs]
    for i in range(1, len(ys)): ys[i] = max(ys[i], ys[i - 1] + .06)
    xs.append(len(W)); ys.append(max(dur - .07, ys[-1] + .06)); return [float(x) for x in np.interp(ac[:-1], [ac[x] for x in xs], ys)]

def legenda(falas):
    """blocos curtos de uma linha (até 23 letras), quebrando na pontuação e nunca depois de artigo ou preposição, se der"""
    L = []
    for f in falas:
        W, T = f["txt"].split(), f.pop("w"); n = len(W); custo, de = [0] + [1e9] * n, [0] * (n + 1)
        for j in range(1, n + 1):
            for i in range(j):
                tam = len(" ".join(W[i:j])); u = W[j - 1]
                if tam > 23 and j - i > 1: continue
                c = custo[i] + 60 + (max(0, 12 - tam) ** 2) * .8 + (0 if j == n or u[-1] in ".!?…" else 25 if u[-1] == "," else 55) + (130 if j < n and (len(limpa(u)) <= 3 or u in ("numa", "como")) and u[-1] not in ".!?…," else 0)
                c += 130 * sum(w[-1] in ".!?…" for w in W[i:j - 1])
                if c < custo[j]: custo[j], de[j] = c, i
        blocos, j = [], n
        while j: blocos.insert(0, list(range(de[j], j))); j = de[j]
        for b, prox in zip(blocos, blocos[1:] + [None]):
            L.append({"q": f["q"], "a": round(f["a"] + T[b[0]] - .04, 3), "b": round(f["a"] + T[prox[0]] - .04 if prox else f["b"] + .25, 3), "w": [[W[j], round(f["a"] + T[j], 3)] for j in b]})
    for x, y in zip(L, L[1:]): x["b"] = min(x["b"], y["a"])
    return L

def main(js, n):
    S = json.loads(subprocess.run(["node", os.path.join(H, "extrai.js"), js], capture_output=True, text=True, check=True).stdout)
    E = S["eps"][n - 1]; V = {**BASE, **S["vozes"]}; out = os.path.join(R, "build", S["id"], f"ep{n}"); os.makedirs(out, exist_ok=True)
    audio, ref, tempos = {}, {}, {}
    for i, c in enumerate(E["cenas"]):
        for j, l in enumerate(c["f"]):
            q, tx = l[0], l[1]; o = l[2] if len(l) > 2 else {}; tx = o.get("say", tx)
            if q == "todos":
                vs = [fala(tx, v, p, .72 if len(tx) < 8 else .85) for v, p in list(S["vozes"].values())[:2] + [("pf_dora", 1.35)]]
                a = np.zeros(max(map(len, vs)) + 700)
                for k, v in enumerate(vs): a[k * 300:k * 300 + len(v)] += v * .62
            else: a = fala(tx, *V[q], o.get("sp", .95 if q == "N" else .97))
            ref[i, j] = len(a) / SR                    # as cenas foram marcadas no ritmo do Kokoro: o tocador converte (ver warp em cenario.js)
            if q == "N" and (c_ := clonada(tx, ref[i, j])) is not None: a = c_
            audio[i, j] = a; tempos[i, j] = palavras(a, tx, l[1])
    folga = 1.0                                        # estica só as pausas até o episódio passar de 64 s
    for _ in range(12):
        t, falas, cenas = .25, [], []
        for i, c in enumerate(E["cenas"]):
            if c["tr"]: t += .4 * folga
            C = {"a": max(0, t - .1) if i else 0, "f": [], "fx": c["fx"], "mus": c["mus"], "tr": c["tr"]}
            for j, l in enumerate(c["f"]):
                o = l[2] if len(l) > 2 else {}; t += o.get("gap", .22 if j else .12) * folga; d = len(audio[i, j]) / SR
                falas.append({"q": l[0], "txt": l[1], "a": round(t, 3), "b": round(t + d, 3), "k": [i, j], "r": round(ref[i, j], 3), "w": tempos[i, j]}); C["f"].append([round(t, 3), round(t + d, 3)])
                t += d + o.get("post", .16) * (folga if o.get("post", .16) < 1 else 1)
            cenas.append(C)
        for a, b in zip(cenas, cenas[1:]): a["b"] = b["a"]
        total = t + .5; cenas[-1]["b"] = total
        if total >= 64: break
        folga += .12
    mix = np.zeros(int((total + .1) * SR))
    for f in falas:
        a = audio[tuple(f["k"])]; i = int(f["a"] * SR); mix[i:i + len(a)] += a
        h = SR // 30; e = np.array([np.sqrt(np.mean(a[k:k + h] ** 2)) for k in range(0, len(a), h)]); e = np.clip(e / .2, 0, 1)
        f["env"] = [round(float(x), 2) for x in e]; f.pop("k")
    import soundfile as sf
    sf.write(os.path.join(out, "voz.wav"), np.clip(mix, -1, 1), SR)
    json.dump({"total": round(total, 2), "leg": legenda(falas), "falas": falas, "cenas": cenas}, open(os.path.join(out, "tempo.json"), "w"), ensure_ascii=False)
    print(S["id"], n, f"{total:.1f}s folga {folga:.2f}", flush=True)
for n in map(int, sys.argv[2].split(",")): main(sys.argv[1], n)
