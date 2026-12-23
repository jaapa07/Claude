"""Cria o esqueleto do mago (modelo estático enviado) e grava assets/kit/mago.glb.
Uso: python3 -I rig_mago.py <n.npz: V,N,U,T do mago isolado> <cor.png> <normal.png> <saida.glb> [pesos.npz]
Medidas na malha normalizada: pés em y=0, 2,25 de altura, rosto para +Z."""
import sys, json, struct, io
import numpy as np
from PIL import Image

d = np.load(sys.argv[1]); V, N, U, T = d['V'].astype(float), d['N'].astype(float), d['U'].astype(float), d['T']
tex = Image.open(sys.argv[2]).convert('RGB')
x, y, z = V.T
ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
px = np.array(tex.resize((1024, 1024))).astype(float)
cor = px[(U[:, 1] % 1 * 1023).astype(int), (U[:, 0] % 1 * 1023).astype(int)]
roxo = (cor[:, 2] - cor[:, 0]) / (cor.sum(1) + 1)  # > 0 tecido, < 0 couro e madeira

def reta(a, b):  # distância de cada vértice ao segmento
    a, b = np.array(a, float), np.array(b, float); t = np.clip(((V - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
    return np.linalg.norm(V - a - t[:, None] * (b - a), axis=1)

OSSOS = {  # nome: (pai, junta)
    'Corpo': (None, (-.03, 0, .02)), 'Cabeca': ('Corpo', (-.06, 1.52, .02)), 'BracoE': ('Corpo', (.16, 1.38, .06)),
    'BracoD': ('Corpo', (-.27, 1.38, -.08)), 'Cajado': ('BracoD', (-.61, 1.31, -.27)), 'PernaE': ('Corpo', (.12, .72, .12)),
    'PernaD': ('Corpo', (-.2, .72, -.02)), 'Capa': ('Corpo', (-.02, 1.36, -.16)), 'CapaBarra': ('Capa', (-.02, .8, -.3))}
nomes = list(OSSOS); I = {n: i for i, n in enumerate(nomes)}
W = np.zeros((len(V), len(nomes)))
def poe(nome, w):
    w = np.clip(w, 0, 1); W[:] *= (1 - w)[:, None]; W[:, I[nome]] += w
W[:, 0] = 1
# capa: tecido atrás ou bem para os lados, abaixo dos ombros
fora = np.maximum(ss(-.02, -.14, z), np.maximum(ss(-.45, -.55, x), ss(.42, .5, x)))
capa = fora * ss(1.22, .95, y) * (roxo > -.02) * (y > .29)
poe('Capa', capa); poe('CapaBarra', capa * ss(.95, .45, y))
# pernas: botas e calça; as abas do casaco acompanham um pouco para a perna não furar o tecido
for n, eixo in (('PernaE', ((.12, .72, .12), (.28, .12, .3))), ('PernaD', ((-.2, .72, -.02), (-.27, .15, -.02)))):
    lado = ss(-.06, .02, x) if n == 'PernaE' else ss(.02, -.06, x)
    dd = reta(*eixo); bota = (y < .5) & (W[:, I['Capa']] + W[:, I['CapaBarra']] < .5) & (dd < .3)
    poe(n, np.where(bota, 1, 0) * lado)
    aba = (1 - W[:, I['PernaE']] - W[:, I['PernaD']]) * (1 - W[:, I['Capa']] - W[:, I['CapaBarra']])
    poe(n, np.where(bota, 0, aba * ss(.95, .5, y) * .55 * lado))
poe('Cabeca', ss(1.5, 1.64, y) * ss(-.55, -.53, x))
poe('BracoE', ss(.12, .27, x) * ss(1.06, 1.12, y) * ss(1.52, 1.44, y))
poe('BracoD', ss(-.24, -.36, x) * ss(1.05, 1.12, y) * ss(1.52, 1.44, y))
dc = reta((-.61, 1.31, -.27), (-.49, .54, -.385))
caj = ((x < -.54) & (y > 1.44)) | ((x < -.45) & (y > 1.95)) | ((y < 1.22) & (((dc < .085) & (roxo < .03)) | (dc < .045)))
poe('Cajado', caj.astype(float))
f = caj[T]; T = T[~(f.any(1) & ~f.all(1) & (y[T].max(1) < 1.05))]  # solta a ponta do cajado, que veio colada na capa
# suaviza as emendas pela vizinhança da malha (o cajado e as botas ficam rígidos)
_, w = np.unique(np.round(V, 4), axis=0, return_inverse=True); w = w.ravel(); n = w.max() + 1
A = np.zeros((n, len(nomes))); c = np.zeros(n); np.add.at(A, w, W); np.add.at(c, w, 1); A /= c[:, None]
E = np.unique(np.sort(np.vstack([w[T[:, [0, 1]]], w[T[:, [1, 2]]], w[T[:, [2, 0]]]]), 1), axis=0)
rig = np.zeros(n, bool); rig[w[caj | (y < .3)]] = True
for _ in range(5):
    S, k = np.zeros_like(A), np.zeros(n)
    for a, b in ((0, 1), (1, 0)):
        np.add.at(S, E[:, a], A[E[:, b]]); np.add.at(k, E[:, a], 1)
    M = .5 * A + .5 * S / np.maximum(k, 1)[:, None]; A = np.where(rig[:, None], A, M)
W = A[w]; ordem = np.argsort(-W, 1)[:, :4]; P = np.take_along_axis(W, ordem, 1); P /= P.sum(1, keepdims=True)
if len(sys.argv) > 5: np.savez(sys.argv[5], W=W)
# o corpo do original está virado: gira para o rosto olhar em frente e apoia os dois pés no chão
g = np.radians(17); R = np.array([[np.cos(g), 0, np.sin(g)], [0, 1, 0], [-np.sin(g), 0, np.cos(g)]])
V[:, 1] -= .1 * W[:, I['PernaD']] * ss(.72, .3, y)
c0 = np.array(OSSOS['Corpo'][1]); V = (V - c0) @ R.T; N = N @ R.T; N /= np.linalg.norm(N, axis=1, keepdims=True)
# ---- rosto visível: levanta a aba da frente do chapéu e tira a sombra pintada na textura
V[:, 1] += .11 * ss(.2, .42, V[:, 2]) * ss(1.62, 1.72, V[:, 1]) * ss(2.0, 1.86, V[:, 1]) * W[:, I['Cabeca']]
L = 2048; cor2 = np.array(tex.resize((L, L), Image.LANCZOS)).astype(float); peso = np.zeros((L, L)); POS = np.zeros((L, L, 3))
rosto = np.zeros(len(T), bool)
fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-9
for i, t in enumerate(T):
    q = V[t].mean(0)
    if not (abs(q[0]) < .17 and 1.52 < q[1] < 1.8 and .08 < q[2] < .32 and W[t, I['Cabeca']].mean() > .5 and roxo[t].mean() < .06): continue
    rosto[i] = True; X, Y = U[t, 0] * L, U[t, 1] * L
    gx, gy = np.meshgrid(np.arange(int(X.min()) - 2, int(X.max()) + 4), np.arange(int(Y.min()) - 2, int(Y.max()) + 4))
    den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2])
    if abs(den) < 1e-9: continue
    a = ((Y[1] - Y[2]) * (gx - X[2]) + (X[2] - X[1]) * (gy - Y[2])) / den; b = ((Y[2] - Y[0]) * (gx - X[2]) + (X[0] - X[2]) * (gy - Y[2])) / den
    m = (a > -.12) & (b > -.12) & (a + b < 1.12)
    P3 = a[..., None] * V[t[0]] + b[..., None] * V[t[1]] + (1 - a - b)[..., None] * V[t[2]]
    peso[gy[m] % L, gx[m] % L] = 1; POS[gy[m] % L, gx[m] % L] = P3[m]
fx, fy = POS[..., 0], POS[..., 1]
el = np.hypot((fx - .0) / .155, (fy - 1.665) / .125); peso *= ss(1.05, .75, el)
c1 = cor2 / 255; lum = c1.mean(2); pele = ss(.03, .16, c1[..., 0] - c1[..., 2]) * ss(.16, .3, lum)  # sombra avermelhada sobre a pele
claro = c1 ** .62; alvo = np.array([.98, .76, .62]) * (.72 + .28 * ss(.2, .6, lum))[..., None]
claro = claro * (1 - .75 * pele[..., None]) + alvo * .75 * pele[..., None]
escuro = ss(.5, .75, lum); k = (peso * (1 - escuro))[..., None]
fim = c1 * (1 - k) + claro * k
def pinta(c, m):  # m: máscara 0..1
    global fim
    m = (np.clip(m, 0, 1) * (peso > 0))[..., None]; fim = fim * (1 - m) + np.array(c) * m
def elipse(cx, cy, rx, ry, b=.12): return ss(1 + b, 1 - b, np.hypot((fx - cx) / rx, (fy - cy) / ry))
pinta((.95, .72, .58), ss(1.5, .75, np.hypot((fx - .005) / .125, (fy - 1.688) / .04)))
for sx, cx, cy in ((-1, -.068, 1.684), (1, .082, 1.69)):  # olhos: contorno, branco, íris violeta, pupila, brilho e sobrancelha
    u = (fx - cx) * sx
    pinta((.16, .08, .16), elipse(cx + .003 * sx, cy + .003, .043, .037))
    pinta((.97, .95, .98), elipse(cx, cy - .003, .035, .029))
    pinta((.36, .2, .72), elipse(cx - .003 * sx, cy - .001, .0225, .028))
    pinta((.62, .45, .98), elipse(cx - .003 * sx, cy - .013, .015, .012, .4))
    pinta((.07, .03, .14), elipse(cx - .003 * sx, cy + .003, .0105, .015))
    pinta((1, 1, 1), elipse(cx + .006, cy + .012, .0075, .0085))
    pinta((.16, .08, .16), ss(.0, .007, fy - cy - .021 + u * .06) * elipse(cx, cy + .004, .045, .037))
    pinta((.27, .14, .12), ss(.0085, .005, np.abs(fy - (cy + .053 + u * .22 - u * u * 3))) * ss(.045, .038, np.abs(u)))
# espalha a cor 4 px para fora das ilhas do rosto: sem isso aparece um risco na emenda da textura
dentro = POS.any(2)
for _ in range(4):
    soma, n4 = np.zeros_like(fim), np.zeros((L, L))
    for e, d1 in ((0, 1), (0, -1), (1, 1), (1, -1)):
        r = np.roll(dentro, d1, e); soma += np.roll(fim, d1, e) * r[..., None]; n4 += r
    novo = ~dentro & (n4 > 0); fim[novo] = soma[novo] / n4[novo][:, None]; dentro |= novo
cor2 = np.clip(255 * fim, 0, 255).astype(np.uint8); cor2 = Image.fromarray(cor2)
print('faces do rosto', rosto.sum()); T = np.vstack([T[~rosto], T[rosto]]); corte = int((~rosto).sum()) * 3
if len(sys.argv) > 5: np.savez(sys.argv[5] + '_f.npz', V=V, U=U, T=T); cor2.save(sys.argv[5] + '_cor.png')
J = {n: (np.array(p) - c0) @ R.T for n, (_, p) in OSSOS.items()}
def ponto(m): return (V[m].min(0) + V[m].max(0)) / 2
orbe = ponto((x < -.62) & (x > -.76) & (y > 1.86) & (y < 2.06) & (cor[:, 2] > 190)); mao = ponto((x > .36) & (y > 1.2) & (y < 1.45) & (z > .45))
print('orbe', orbe.round(3), 'mao', mao.round(3), 'caixa', V.min(0).round(2), V.max(0).round(2))
# ---- glb
buf = bytearray(); views = []; acc = []
def add(a, tipo, comp, alvo=None, mm=False):
    global buf
    while len(buf) % 4: buf += b'\0'
    b = a.tobytes(); v = {'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(b)}
    if alvo: v['target'] = alvo
    views.append(v); buf += b; q = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(a), 'type': tipo}
    if mm: q['min'], q['max'] = a.min(0).tolist(), a.max(0).tolist()
    acc.append(q); return len(acc) - 1
def img(p, lado, q):
    global buf
    f = io.BytesIO(); (p if isinstance(p, Image.Image) else Image.open(p)).convert('RGB').resize((lado, lado), Image.LANCZOS).save(f, 'JPEG', quality=q)
    while len(buf) % 4: buf += b'\0'
    views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(f.getvalue())}); buf += f.getvalue(); return len(views) - 1
at = {'POSITION': add(V.astype('<f4'), 'VEC3', 5126, 34962, True), 'NORMAL': add(N.astype('<f4'), 'VEC3', 5126, 34962), 'TEXCOORD_0': add(U.astype('<f4'), 'VEC2', 5126, 34962),
      'JOINTS_0': add(ordem.astype('<u2'), 'VEC4', 5123, 34962), 'WEIGHTS_0': add(P.astype('<f4'), 'VEC4', 5126, 34962)}
ix, ix2 = (add(q.astype('<u4'), 'SCALAR', 5125, 34963) for q in (T.ravel()[:corte], T.ravel()[corte:]))
inv = np.tile(np.eye(4), (len(nomes), 1, 1))
for n in nomes: inv[I[n], 3, :3] = -J[n]  # coluna a coluna, como o glTF pede
ib = add(inv.reshape(-1, 16).astype('<f4'), 'MAT4', 5126)
ims = [img(cor2, 2048, 90), img(sys.argv[3], 1024, 88)]
nos = []
for n in nomes:
    pai = OSSOS[n][0]; q = {'name': n, 'translation': (J[n] - (J[pai] if pai else 0)).tolist()}
    f = [I[m] for m in nomes if OSSOS[m][0] == n]
    if f: q['children'] = f
    nos.append(q)
nos += [{'name': 'Malha', 'mesh': 0, 'skin': 0}, {'name': 'Mago', 'children': [0, len(nos)]}]
j = {'asset': {'version': '2.0', 'generator': 'rig_mago.py'}, 'scene': 0, 'scenes': [{'nodes': [len(nos) - 1]}], 'nodes': nos,
     'meshes': [{'name': 'Mago', 'primitives': [{'attributes': at, 'indices': ix, 'material': 0}, {'attributes': at, 'indices': ix2, 'material': 1}]}], 'skins': [{'joints': list(range(len(nomes))), 'inverseBindMatrices': ib, 'skeleton': 0}],
     'materials': [{'name': 'mago_novo', 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .9}, 'normalTexture': {'index': 1}},
                   {'name': 'mago_rosto', 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 1}}],
     'textures': [{'source': 0}, {'source': 1}], 'images': [{'name': 'mago_cor', 'bufferView': ims[0], 'mimeType': 'image/jpeg'}, {'name': 'mago_normal', 'bufferView': ims[1], 'mimeType': 'image/jpeg'}],
     'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(buf)}]}
while len(buf) % 4: buf += b'\0'
j['buffers'][0]['byteLength'] = len(buf); js = json.dumps(j).encode(); js += b' ' * (-len(js) % 4)
open(sys.argv[4], 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(buf)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(buf), 0x004E4942) + bytes(buf))
