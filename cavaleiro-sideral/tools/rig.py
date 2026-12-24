"""Cria o esqueleto de um personagem estático (.glb) e exporta para o jogo.

    python3 rig.py modelo.glb knight_labels ../personagens/cavaleiro

Lê a malha, rotula cada vértice com as regras do módulo indicado, suaviza os
pesos ao longo da superfície e grava <saida>.json + <saida>-cor.webp etc.
"""
import base64, importlib, io, json, struct, sys, os
from collections import defaultdict
import numpy as np
from PIL import Image

src, mod, out = sys.argv[1:4]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
K = importlib.import_module(mod)
d = open(src, "rb").read()
n = struct.unpack("<I", d[12:16])[0]
G, B = json.loads(d[20:20 + n]), d[28 + n:]


def acc(i, dim):
    a = G["accessors"][i]; v = G["bufferViews"][a["bufferView"]]
    t = {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]]
    return np.frombuffer(B, t, a["count"] * dim, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, dim)


pr = G["meshes"][0]["primitives"][0]; at = pr["attributes"]
P, N, UV, I = acc(at["POSITION"], 3), acc(at["NORMAL"], 3), acc(at["TEXCOORD_0"], 2), acc(pr["indices"], 1).reshape(-1, 3).astype(int)


def img(ref):
    v = G["bufferViews"][G["images"][G["textures"][ref["index"]]["source"]]["bufferView"]]
    o = v.get("byteOffset", 0)
    return Image.open(io.BytesIO(B[o:o + v["byteLength"]])).convert("RGB")


mt = G["materials"][pr["material"]]
base = img(mt["pbrMetallicRoughness"]["baseColorTexture"])
bc = np.asarray(base); s = bc.shape[0]
uvp = np.clip((UV * s).astype(int), 0, s - 1)
col = bc[uvp[:, 1], uvp[:, 0]]

# solda vértices repetidos nas costuras de UV
_, first, w = np.unique(np.round(P * 20000).astype(int), axis=0, return_index=True, return_inverse=True)
w = w.ravel(); WP = P[first]; F = w[I]; nv = len(first)
WC = np.zeros((nv, 3)); cnt = np.bincount(w, minlength=nv)
for k in range(3):
    WC[:, k] = np.bincount(w, col[:, k], nv) / cnt
nb = defaultdict(set)
for a, b, c in F:
    nb[a] |= {b, c}; nb[b] |= {a, c}; nb[c] |= {a, b}
nbr = [np.array(sorted(nb[i]), int) for i in range(nv)]
L = K.tidy(K.label(WP, WC), nbr)

names = list(K.JOINTS); idx = {b: i for i, b in enumerate(names)}
par = {b: K.JOINTS[b][0] for b in names}
DETACH = getattr(K, "DETACH", set())  # peças que se soltam do corpo no jogo
near = lambda a, b: a == b or (not {a, b} & DETACH and a != "cape" and b != "cape" and (par.get(a) == b or par.get(b) == a)) or \
    ({a, b} & {"cape"} and {a, b} & {"hips", "spine", "chest"}) or {a, b} == {"chest", "hips"}

# pesos iniciais
W = np.zeros((nv, len(names)))
for i, l in enumerate(L):
    if l in idx:
        W[i, idx[l]] = 1
cx, cy = np.array(K.CAPE_X), np.array(K.CAPE_Y)
for i in np.where(L == "cape")[0]:
    x, y, z = WP[i]
    fx = np.interp(x, cx, [0, 1, 2]); fy = np.interp(-y, -cy, range(len(cy)))
    for c in range(3):
        for r in range(len(cy)):
            k = max(0, 1 - abs(fx - c)) * max(0, 1 - abs(fy - r))
            W[i, idx[f"cape{c}{r}"]] += k
pin = np.isin(L, list(K.RIGID)) | (L == "junk")
soft = [np.array([j for j in nbr[i] if L[j] not in ("junk", "sword", "shield") and near(L[i], L[j])], int) for i in range(nv)]
for _ in range(getattr(K, "SMOOTH", 7)):
    M = W.copy()
    for i in range(nv):
        if not pin[i] and len(soft[i]):
            M[i] = .45 * W[i] + .55 * W[soft[i]].mean(0)
    W = M
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
if hasattr(K, "refine"):
    W = K.refine(W, L, WP, WC, idx)

# tira sobras e "teias" entre partes que não são vizinhas
keep = np.array([all(L[v] != "junk" for v in f) and all(near(L[f[a]], L[f[b]]) for a, b in ((0, 1), (1, 2), (2, 0))) for f in F])
cut = {}
for f, k in zip(F, keep):
    if not k:
        t = tuple(sorted({str(L[v]) for v in f})); cut[t] = cut.get(t, 0) + 1
print("faces", len(F), "->", keep.sum(), cut)
I = I[keep]
used = np.unique(I); re = -np.ones(len(P), int); re[used] = range(len(used))
I = re[I]; P, N, UV, W = P[used], N[used], UV[used], W[w[used]]
top = np.argsort(-W, 1)[:, :4]; tw = np.take_along_axis(W, top, 1); tw /= tw.sum(1, keepdims=True)
q = np.round(tw * 255).astype(int); q[:, 0] += 255 - q.sum(1)

lo, hi = P.min(0), P.max(0)
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
json.dump({
    "bones": [[b, names.index(par[b]) if par[b] else -1, [round(float(c), 4) for c in K.JOINTS[b][1]]] for b in names],
    "min": lo.round(6).tolist(), "size": (hi - lo).round(6).tolist(), "count": len(P),
    "position": b64(np.round((P - lo) / (hi - lo) * 65535).astype("<u2")),
    "normal": b64(np.round(N * 127).astype("i1")),
    "uv": b64(np.round(np.clip(UV, 0, 1) * 65535).astype("<u2")),
    "bone": b64(top.astype("u1")), "weight": b64(q.astype("u1")), "index": b64(I.astype("<u2")),
}, open(out + ".json", "w"))
base.save(out + "-cor.webp", quality=88, method=6)
rm = np.asarray(img(mt["pbrMetallicRoughness"]["metallicRoughnessTexture"]).resize((1024, 1024), Image.LANCZOS))
nm = np.asarray(img(mt["normalTexture"]).resize((1024, 1024), Image.LANCZOS))
# R,G = normal, B = metal: uma textura só
Image.fromarray(np.dstack([nm[..., 0], nm[..., 1], rm[..., 2]])).save(out + "-det.webp", quality=86, method=6)
for f in (".json", "-cor.webp", "-det.webp"):
    print(out + f, os.path.getsize(out + f) // 1024, "KB")
if os.environ.get("DBG"):
    np.savez(os.environ["DBG"], P=P, N=N, I=I, W=W, L=L[w[used]].astype(str), names=names)
