"""Os movimentos dos moradores. Parte do modelo já pintado (aidan.py, elenco.py), sem mexer na pintura: reparte o corpo em ossos novos (mão, dedos, pano, cabelo),
acrescenta o que faltava para gesticular (braços soltos do Aidan, mão livre da Solveig, pálpebra e boca) e grava os movimentos no mesmo .glb.
uso: PASTA=<rascunho> python3 movimentos.py menino|menina [folha <clipe>]     precisa em PASTA/base: <nome>.glb e <nome>_cor.png de antes desta etapa (git show 05545587:...)
O que aparece e some (braços cruzados x soltos, pálpebra, boca) é osso com escala zero: não custa chamada nem textura a mais. Quem liga é villager.gd."""
import os, sys, json, struct
import cv2
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import bracos as K
from animar import Mov, FPS, rx, ry, rz, eul, eixo, val, vec, ap
from malha import uni, Malha, grava_glb
from criaturas import vizinhos, RAIZ
PASTA = os.path.join(os.environ.get('PASTA', '.')); SAI = os.environ.get('SAIDA', os.path.join(RAIZ, 'assets', 'characters', 'moradores')); L = 1024
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); T_ = lambda M: np.swapaxes(M, -1, -2)

def le(arq):
    b = open(arq, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); D = b[28 + n:]
    def ac(i): a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5121: 'u1'}[a['componentType']]; k = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4, MAT4=16)[a['type']]; return np.frombuffer(D, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    P = g['meshes'][0]['primitives'][0]; A = {k: ac(i).copy() for k, i in P['attributes'].items()}; nm = [g['nodes'][i]['name'] for i in g['skins'][0]['joints']]; W = A['WEIGHTS_0'].astype(float); W /= W.sum(1, keepdims=True); Wd = np.zeros((len(W), len(nm))); [np.add.at(Wd, (np.arange(len(W)), A['JOINTS_0'][:, k]), W[:, k]) for k in range(4)]
    pai = {c: i for i, x in enumerate(g['nodes']) for c in x.get('children', [])}; pos = lambda i: np.array(g['nodes'][i].get('translation', (0, 0, 0)), float) + (pos(pai[i]) if i in pai else 0); J = {g['nodes'][i]['name']: pos(i) for i in g['skins'][0]['joints']}
    return dict(p=A['POSITION'].astype(float), n=A['NORMAL'].astype(float), uv=A['TEXCOORD_0'].astype(float), c=A['COLOR_0'] / 255., uv2=A.get('TEXCOORD_1', A['TEXCOORD_0']).astype(float), f=ac(P['indices']).reshape(-1, 3).astype(int)), {n: Wd[:, i] for i, n in enumerate(nm)}, J

def pedacos(p, f):
    _, i = np.unique(np.round(p, 5), axis=0, return_inverse=True); i = i.ravel(); m = i.max() + 1; F = i[f]; n, c = connected_components(coo_matrix((np.ones(2 * len(F)), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (m, m)), False); c = c[i]; t = np.bincount(c, minlength=n); o = np.empty(n, int); o[np.argsort(-t)] = np.arange(n); return o[c]

def alisa_pesos(W, p, f, vezes=3):
    _, u, i = np.unique(np.round(p, 5), axis=0, return_index=True, return_inverse=True); i = i.ravel(); X = W[u]; M = vizinhos(i[f], len(u)); g = np.maximum(np.asarray(M.sum(1)), 1)
    for _ in range(vezes): X = .45 * X + .55 * (M @ X) / g
    return X[i]


# ================================================================ o rosto que pisca e fala: um pedacinho do próprio rosto, um fio de cabelo à frente dele, com a pintura trocada
def pele_lisa(im, m, fora=None, claro=.84, verde=.58):
    """Refaz de pele o que estava dentro da máscara, a partir da pele limpa em volta."""
    f = im.astype(np.float32) / 255; r, g, b = f[..., 0], f[..., 1], f[..., 2]; boa = (r > claro) & (r - b > .10) & (r - b < .46) & (g > verde) & ~nd.binary_dilation(m, iterations=1)
    if fora is not None: boa &= ~fora
    S, T = np.zeros_like(f), np.zeros(r.shape, np.float32)
    for s in (3, 6, 12, 24): w = cv2.GaussianBlur(boa.astype(np.float32), (0, 0), s); k = np.maximum(0, 1 - T)[..., None] * np.minimum(w * 6, 1)[..., None]; S += k * cv2.GaussianBlur(f * boa[..., None].astype(np.float32), (0, 0), s) / np.maximum(w, 1e-4)[..., None]; T += k[..., 0]
    S /= np.maximum(T, 1e-4)[..., None]; a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8)[..., None]; return ((f * (1 - a) + S * a) * 255).clip(0, 255)

def risca(im, pts, larg, cor, x=8):
    """Um traço que engrossa no meio, desenhado oito vezes maior e reduzido."""
    from malha import curva
    h, w = im.shape[:2]; c = curva(np.array(pts, float), 40); m = np.zeros((h * x, w * x), np.uint8); e = np.interp(np.linspace(0, 1, 40), np.linspace(0, 1, len(larg)), larg)
    for (a, b), r in zip(c, e): cv2.circle(m, (int((a + .5) * x), int((b + .5) * x)), max(1, int(r * x / 2)), 255, -1, cv2.LINE_AA)
    a = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255; return im * (1 - a) + np.array(cor, np.float32) * a

def mancha(im, pol, cor, x=8):
    from malha import curva
    h, w = im.shape[:2]; pol = np.array(pol, float); c = curva(np.vstack([pol, pol[:1]]), 60); m = np.zeros((h * x, w * x), np.uint8); cv2.fillPoly(m, [np.round((c + .5) * x).astype(np.int32)], 255, cv2.LINE_AA); a = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255; return im * (1 - a) + np.array(cor, np.float32) * a

def cheia(sh, pols): m = np.zeros(sh, np.uint8); [cv2.fillPoly(m, [np.array(p, np.int32)], 1) for p in pols]; return m > 0

def boca(im, c, w, h, giro, borda=(96, 28, 30)):
    """Boca aberta: contorno vinho, fundo escuro, língua."""
    g = np.radians(giro); R = np.array([[np.cos(g), -np.sin(g)], [np.sin(g), np.cos(g)]]); q = lambda l: np.array(l, float) @ R.T + c
    im = mancha(im, q([(-w / 2 - .9, -h * .22), (0, -h * .42), (w / 2 + .9, -h * .22), (w * .36, h * .42), (0, h * .62 + .9), (-w * .36, h * .42)]), borda); im = mancha(im, q([(-w / 2 + .7, -h * .16), (0, -h * .28), (w / 2 - .7, -h * .16), (w * .30, h * .34), (0, h * .54), (-w * .30, h * .34)]), (146, 44, 48)); return mancha(im, q([(-w * .22, h * .30), (0, h * .16), (w * .22, h * .30), (0, h * .50)]), (236, 122, 112))


# ================================================================ quem é quem
#     janela do rosto na folha; olhos (o que apagar), piscada, riso; boca (apagar), centro e giro; onde cada pedaço novo mora na folha
ROSTO = dict(
    menino=dict(o=(70, 120, 230, 250), tinta=(24, 20, 40), olhos=[[(16, 60), (28, 54), (42, 55), (51, 62), (55, 80), (48, 89), (38, 88), (28, 82), (17, 76)], [(80, 45), (92, 38), (104, 36), (118, 41), (125, 50), (125, 62), (116, 72), (104, 75), (90, 74), (82, 60)]],
        pisca=[[(18, 73), (26, 80), (38, 83.5), (51, 80)], [(83, 60), (94, 68), (108, 69.5), (124, 61)]], ri=[[(18, 79), (27, 71), (39, 70), (52, 79)], [(84, 67), (94, 56.5), (108, 55), (124, 64)]],
        boca=[[(60, 103), (76, 102), (94, 94), (96, 101), (82, 112), (62, 111)]], centro=(78, 105), giro=-13, triste=[(67, 111), (74, 105.5), (83, 103.5), (91, 105)]),
    menina=dict(o=(270, 140, 460, 290), tinta=(34, 18, 20), olhos=[[(25, 46), (31, 28), (48, 19), (67, 18), (82, 31), (82, 48), (76, 64), (64, 73), (48, 73), (32, 62)], [(114, 72), (119, 47), (127, 37), (141, 36), (153, 47), (155, 58), (153, 71), (147, 81), (132, 86), (118, 81)]],
        pisca=[[(27, 48), (38, 60), (56, 64), (76, 54)], [(117, 70), (126, 77), (138, 75), (152, 62)]], ri=[[(28, 60), (40, 47), (58, 45), (76, 57)], [(118, 76), (126, 63), (139, 59), (152, 67)]],
        boca=[[(74, 100), (90, 102), (104, 105), (103, 112), (88, 117), (74, 108)]], centro=(89, 107), giro=8, triste=[(80, 110), (87, 105.5), (95, 106), (101, 111)]),
    mapeiro=dict(o=(90, 620, 250, 760), tinta=(22, 18, 34), olhos=[[(38, 43), (45, 32), (58, 30), (70, 36), (71, 45), (63, 60), (50, 66), (41, 60)], [(108, 61), (113, 48), (122, 38), (133, 36), (132, 50), (126, 70), (117, 79), (108, 78)]], pisca=[[(38, 50), (47, 58), (59, 58), (71, 48)], [(108, 66), (115, 72), (123, 70), (131, 58)]], ri=[[(38, 56), (47, 46), (59, 45), (71, 53)], [(108, 70), (115, 58), (123, 54), (131, 60)]],
        boca=[[(63, 98), (80, 99), (95, 104), (94, 114), (80, 113), (64, 106)]], centro=(80, 106), giro=14, triste=[(71, 109), (78, 104.5), (85, 105), (92, 110)]),
    guardiao=dict(o=(180, 160, 320, 300), pele=(.62, .36), tinta=(30, 22, 34), olhos=[[(27, 38), (34, 33), (44, 33), (49, 38), (50, 47), (44, 52), (33, 53), (27, 46)], [(84, 38), (90, 30), (100, 26), (110, 29), (114, 37), (110, 46), (98, 50), (87, 45)]], pisca=[[(28, 43), (35, 48), (42, 48), (49, 43)], [(85, 40), (94, 45), (104, 44), (113, 37)]], ri=[[(28, 47), (35, 39), (42, 39), (49, 46)], [(85, 44), (94, 34), (104, 33), (113, 41)]],
        apaga=False, tam=.95, boca=[[(50, 100), (62, 97), (76, 100), (74, 116), (62, 120), (52, 114)]], centro=(62, 107), giro=0, triste=[(53, 111), (59, 106), (67, 106), (74, 111)]))
CARAS = ('pisca', 'ri', 'fala_a', 'fala_b', 'triste')
def caras(nome, img):
    """As cinco pinturas trocadas, do tamanho da janela do rosto."""
    R = ROSTO[nome]; x0, y0, x1, y1 = R['o']; c = img[y0:y1, x0:x1].astype(np.float32); sh = c.shape[:2]; o = {}; pl = lambda q: pele_lisa(c, cheia(sh, q), None, *R.get('pele', (.84, .58))); s = pl(R['olhos'])
    for k in ('pisca', 'ri'):
        o[k] = s.copy()
        for t in R[k]: o[k] = risca(o[k], t, [1.2, 3.4, 4.2, 3.6, 1.2], R['tinta'])
    s = pl(R['boca']) if R.get('apaga', True) else c; o['fala_a'] = boca(s, R['centro'], 15 * R.get('tam', 1), 7 * R.get('tam', 1), R['giro']); o['fala_b'] = boca(s, R['centro'], 20 * R.get('tam', 1), 13 * R.get('tam', 1), R['giro']); o['triste'] = risca(s, R['triste'], [1., 1.9, 2.1, 1.8, 1.], (120, 48, 44)); return o

class Folha:
    """Acha lugar livre na folha de cor para os pedaços novos."""
    def __init__(s, img, uv, f):
        s.img = img.copy(); m = np.zeros((L, L), np.uint8); t = np.round(uv[f] * L - .5).astype(np.int32); [cv2.fillPoly(m, [q], 1) for q in t]; s.oc = cv2.dilate(m, np.ones((9, 9), np.uint8)) > 0
    def poe(s, im, borda=4):
        h, w = im.shape[:2]; h2, w2 = h + 2 * borda, w + 2 * borda; S = np.pad(s.oc.astype(np.int32).cumsum(0).cumsum(1), ((1, 0), (1, 0))); y, x = np.where(S[h2:, w2:] - S[:-h2, w2:] - S[h2:, :-w2] + S[:-h2, :-w2] == 0); assert len(y), f'não coube {w}x{h}'
        i = np.argmax(x * 3 + y); y, x = y[i], x[i]; s.oc[y:y + h2, x:x + w2] = True; s.img[y:y + h2, x:x + w2] = cv2.copyMakeBorder(im.clip(0, 255).round().astype(np.uint8), borda, borda, borda, borda, cv2.BORDER_REPLICATE); return np.array([x + borda, y + borda], float)

def tinge(C, sel, uv):
    """Dá uma cor só (um ponto da folha) a triângulos do corpo, com pontos só deles para não puxar os vizinhos."""
    A = C.A; f = A['f'][:len(sel)]; u, i = np.unique(f[sel], return_inverse=True); k = len(u); A['f'] = np.vstack([f[~sel], A['f'][len(sel):], i.reshape(-1, 3) + len(A['p'])])
    for a in ('p', 'n', 'c', 'uv2'): A[a] = np.vstack([A[a], A[a][u]])
    A['uv'] = np.vstack([A['uv'], np.tile(uv, (k, 1))]); C.parte = np.r_[C.parte, C.parte[u]]
    for b in C.W: C.W[b] = np.r_[C.W[b], C.W[b][u]]

class Corpo:
    """O modelo que cresce: pontos, triângulos e pesos por nome de osso; `parte` diz a que grupo cada ponto pertence (0 corpo, 1 braços do desenho, 2 braços soltos, 3 rosto trocado)."""
    def __init__(s, A, W): s.A = {k: v.copy() for k, v in A.items()}; s.W = {k: v.copy() for k, v in W.items()}; s.parte = np.zeros(len(A['p']), int)
    def soma(s, p, f, n, uv, W, parte, ao=1., traco=1.):
        k = len(p); A = s.A; A['f'] = np.vstack([A['f'], f + len(A['p'])]); c = np.tile([1., 1., .30, .5], (k, 1)); c[:, 0] = ao; c[:, 1] = traco
        for a, b in (('p', p), ('n', n), ('uv', uv), ('c', c), ('uv2', np.tile([1., 0.], (k, 1)))): A[a] = np.vstack([A[a], b])
        m = len(s.parte)
        for b in set(s.W) | set(W): s.W[b] = np.r_[s.W.get(b, np.zeros(m)), np.broadcast_to(np.asarray(W.get(b, 0.), float), (k,))]
        s.parte = np.r_[s.parte, np.full(k, parte)]
    def grava(s, nome, ossos, anims, img):
        M = Malha(ossos); A = s.A; ks = [b for b, _, _ in ossos]; X = np.stack([s.W.get(b, np.zeros(len(A['p']))) for b in ks], 1); o = np.argsort(-X, 1)[:, :4]; w = np.take_along_axis(X, o, 1); w /= np.maximum(w.sum(1, keepdims=True), 1e-9); o[w == 0] = 0
        assert abs(w.sum(1) - 1).max() < 1e-6, 'ponto sem osso'; M.p, M.n, M.uv, M.c, M.j, M.w, M.f, M.uv2 = [A['p']], [A['n']], [A['uv']], [A['c']], [o], [w], [A['f']], A['uv2']; os.makedirs(SAI, exist_ok=True); cv2.imwrite(os.path.join(SAI, nome + '_cor.png'), np.dstack([img[..., ::-1], np.full(img.shape[:2], 255, np.uint8)])); grava_glb(os.path.join(SAI, nome + '.glb'), [('tinta', M)], ossos, anims, nome=nome); np.save(os.path.join(PASTA, f'partes_{nome}.npy'), s.parte)

def poe_rosto(C, nome, folha, img, cab, so_frente):
    """Cópias do pedaço do rosto que pisca e do que fala, 1,5 mm à frente; cada uma no seu osso, que villager.gd liga e desliga."""
    R = ROSTO[nome]; A = C.A; x0, y0, x1, y1 = R['o']; q = A['uv'] * L - [x0, y0]; sh = (y1 - y0, x1 - x0); cs = caras(nome, img); r = {}
    for k in CARAS:
        m = cv2.dilate(cheia(sh, R['olhos'] if k in ('pisca', 'ri') else R['boca']).astype(np.uint8), np.ones((5, 5), np.uint8)); f = A['f']; t = q[f]; cand = np.where(cab[f].all(1) & (t.min((1, 2)) >= 1) & (t[..., 0].max(1) < sh[1] - 1) & (t[..., 1].max(1) < sh[0] - 1) & so_frente[f].all(1))[0]; toca = []
        for i in cand: z = np.zeros(sh, np.uint8); cv2.fillPoly(z, [np.round(t[i]).astype(np.int32)], 1); toca.append((z & m).any())
        g = f[cand[np.array(toca)]]; u, i = np.unique(g, return_inverse=True); a = np.floor(q[u].min(0)).astype(int) - 1; b = np.ceil(q[u].max(0)).astype(int) + 2; o = folha.poe(cs[k][a[1]:b[1], a[0]:b[0]], 3); uv = (q[u] - a + o) / L; C.soma(A['p'][u] + A['n'][u] * .0015, i.reshape(-1, 3), A['n'][u], uv, {'r_' + k: 1.}, 3, ao=A['c'][u, 0], traco=0.); r[k] = A['p'][u].mean(0); print('  rosto', k, len(g), 'triângulos', b - a, flush=True); q = C.A['uv'] * L - [x0, y0]; A = C.A; cab = np.r_[cab, np.zeros(len(u), bool)]; so_frente = np.r_[so_frente, np.zeros(len(u), bool)]
    return r


# ================================================================ esqueleto e movimento
def base3(y, z): y = uni(y); z = uni(z - np.sum(z * y, -1, keepdims=True) * y); return np.stack([np.cross(y, z), y, z], -1)          # colunas: dobradiça, para cima no membro, para a frente

class Gente(Mov):
    """Ossos sem giro de repouso. Os membros são pedidos por alvo: a mão em relação ao ombro, no rumo do peito (x para fora, y para cima, z para a frente)."""
    def __init__(s, E, dur, ciclo=False):
        super().__init__(({n: np.array(q, float) for n, _, q in E['j']}, {n: a for n, a, _ in E['j']}, [n for n, _, _ in E['j']], {}), dur, ciclo); s.E = E; s.u = s.t / dur; s.db = {}; s.reto = False
    def fk(s):
        G, P = {}, {}
        for b in s.ordem:
            p = s.pai[b]; d = s.db.get(b, 0)
            if p is None: G[b], P[b] = s.r[b], np.repeat(s.pos[b][None], s.n, 0); continue
            G[b] = G[p] @ s.r[b]; P[b] = P[p] + ap(G[p], s.pos[b] - s.pos[p] + d) + (s.d if b == 'hips' else 0)
        return G, P
    def S(s, k=1, a=0.): return np.sin(2 * np.pi * (k * s.u + a))
    def gira(s, b, x=0, y=0, z=0, atraso=0):
        a = [val(v, s.n) for v in (x, y, z)]
        if atraso: d = atraso; a = [np.roll(v[:-1], d)[np.r_[0:s.n - 1, 0]] if s.ciclo else np.r_[np.repeat(v[0], d), v[:s.n - d]] for v in a]
        if s.reto: a[1] = a[1] + s.E.get('reto', {}).get(b, 0)
        s.r[b] = eul(*a)
    def quadro(s, la): B = s.E['braco'][la]; return B
    def braco(s, la, alvo, polo=None, torce=0, dobra=0, desvia=0, dedos=0, indica=None, ponta=None):
        """alvo do punho; polo do cotovelo; ponta: para onde aponta o que está na mão (x para fora, y, z); mão: torce (palma para baixo +), dobra (para a palma +), desvia (para o polegar +); dedos: 0 aberta, 1 punho."""
        B = s.E['braco'][la]; l = 1 if la == 'L' else -1; a, b, c = B['ossos'][:3]; G, P = s.fk(); pa = s.pai[a]; Q = G[pa] @ ry(np.full(s.n, B['rumo'])); esp = np.array([l, 1, 1.]); S_ = P[a]; X = S_ + ap(Q, vec(alvo, s.n) * esp); po = ap(Q, vec((.45, -.5, -1.) if polo is None else polo, s.n) * esp); A_, C_ = B['ra'], B['rf']; la_, lf = B['la'], B['lf']; D = X - S_; d = np.linalg.norm(D, axis=1); u = D / np.maximum(d, 1e-6)[:, None]; m = .992 * (la_ + lf); s.estica[la] = max(s.estica.get(la, 0), round(float((d / (la_ + lf)).max()), 2)); d = np.clip(d, abs(la_ - lf) + .03, m)
        q = uni(po - np.sum(po * u, 1, keepdims=True) * u); x = (la_**2 - lf**2 + d**2) / (2 * d); h = np.sqrt(np.maximum(la_**2 - x**2, 1e-8)); E = u * x[:, None] + q * h[:, None]; F = u * d[:, None] - E; U = base3(-E, -q); V = base3(-F, -q); GA = U @ A_.T; GF = V @ C_.T; e = C_                                                        # C_: quadro do antebraço em repouso
        tw = val(torce, s.n) * l; loc = lambda M: e @ M @ e.T; GF2 = GF @ loc(ry(tw * .5)); H = loc(ry(tw * .5) @ rx(-val(desvia, s.n)) @ rz(val(dobra, s.n) * -l)); s.r[a] = T_(G[pa]) @ GA; s.r[b] = T_(GA) @ GF2
        if ponta is not None: zp = uni(ap(Q, vec(ponta, s.n) * esp)); yf = GF[:, :, 1]; yp = uni(yf - np.sum(yf * zp, 1, keepdims=True) * zp); H = T_(GF2) @ np.stack([np.cross(yp, zp), yp, zp], -1)
        s.r[c] = H
        dd = val(dedos, s.n); ii = dd if indica is None else val(indica, s.n)
        for o, k in zip(B['ossos'][3:], (ii, ii, dd, dd)): s.r[o] = loc(rz(-l * k * (72 if o[4:5] != '2' else 88)))
    def perna(s, la, alvo, pe=None, polo=(0, .1, 1.)):
        """alvo: tornozelo em metros no espaço do personagem; pe: rotação do pé."""
        a, b, c = f'leg_{la}', f'shin_{la}', f'foot_{la}'; G, P = s.fk(); pa = s.pai[a]; ra, rb = s.pos[b] - s.pos[a], s.pos[c] - s.pos[b]; la_, lb = np.linalg.norm(ra), np.linalg.norm(rb); D = vec(alvo, s.n) - P[a]; d = np.linalg.norm(D, axis=1); u = D / d[:, None]; s.estica['p' + la] = max(s.estica.get('p' + la, 0), round(float((d / (la_ + lb)).max()), 2)); d = np.clip(d, abs(la_ - lb) + .02, .998 * (la_ + lb)); po = vec(polo, s.n); q = uni(po - np.sum(po * u, 1, keepdims=True) * u); x = (la_**2 - lb**2 + d**2) / (2 * d); h = np.sqrt(np.maximum(la_**2 - x**2, 1e-8)); E = u * x[:, None] + q * h[:, None]; F = u * d[:, None] - E; z0 = s.E['joelho'][la]
        GA = base3(-E, q) @ base3(-ra, z0).T; GB = base3(-F, q) @ base3(-rb, z0).T; s.r[a] = T_(G[pa]) @ GA; s.r[b] = T_(GA) @ GB; s.r[c] = T_(GB) @ (np.broadcast_to(np.eye(3), (s.n, 3, 3)) if pe is None else pe)
    def fim(s):
        tr = {b: (s.r[b].copy(), s.d if b == 'hips' else s.db.get(b)) for b in s.ordem if b not in s.E['fixos']}
        if s.ciclo:
            for b, (R, _) in tr.items(): R[-1] = R[0]
            s.d[-1] = s.d[0]
            for v in s.db.values(): v[-1] = v[0]
        return s.t, tr


# ================================================================ Aidan
def sorri(a, b, t): return np.asarray(a, float) * (1 - t) + np.asarray(b, float) * t
def lados(n, y, r, c, giro=0., m=28):
    """Tubo por anéis: y, raios (x, z) por anel, centro por anel. Devolve pontos, triângulos virados para fora, u = |ângulo| / 180 (o lado esquerdo espelha o direito) e v."""
    a = np.linspace(0, 2 * np.pi, m, endpoint=False); g = np.radians(giro); V, U = [], []
    for i in range(len(y)):
        sx, cz = np.sin(a) * r[i][0], np.cos(a) * r[i][1]; V.append(np.stack([sx * np.cos(g) + cz * np.sin(g) + c[i][0], np.full(m, y[i]), -sx * np.sin(g) + cz * np.cos(g) + c[i][1]], 1)); U.append(np.stack([np.minimum(a, 2 * np.pi - a) / np.pi, np.full(m, i / (len(y) - 1))], 1))
    V = np.concatenate(V); U = np.concatenate(U); F = np.array([q for i in range(len(y) - 1) for j in range(m) for q in ([i * m + j, i * m + (j + 1) % m, i * m + m + j], [i * m + (j + 1) % m, i * m + m + (j + 1) % m, i * m + m + j])]); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); ce = np.repeat(np.array([[c[0][0], 0, c[0][1]]]), len(F), 0); F = F if np.einsum('ij,ij->', fn, (V[F].mean(1) - ce) * [1, 0, 1]) > 0 else F[:, ::-1]; return V, F, U
def normais(V, F): fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V); [np.add.at(N, F[:, k], fn) for k in range(3)]; return uni(N)
def vinc(im, pts, cor, larg=(1., 3., 3., 1.)): return risca(im, pts, larg, cor, 4)

PELE = [(255, 214, 178), (246, 187, 146), (214, 140, 108), (150, 80, 66)]                                  # clara, meia, sombra e traço da pele do desenho
def tinta_pele(h, w):
    """Antebraço: a frente (u pequeno) clara, atrás em sombra, com passagem marcada como no desenho."""
    u = (np.arange(w) + .5) / w; a = ss(.42, .56, u)[:, None]; b = ss(.80, .95, u)[:, None]; c = sorri(sorri(PELE[0], PELE[1], ss(.1, .42, u)[:, None]), PELE[2], a); c = c * (1 - .12 * b); im = np.repeat(c[None], h, 0); return im.astype(np.float32)
def tinta_mao(B, w=56, h=72):
    """A mão vista de lado: cor de pele com o vão dos dedos marcado, tirada da própria fórmula."""
    z = np.linspace(-.036, .052, w) * B.m; y = B.pun[1] + np.linspace(.006, -.104, h) * B.m; Z, Y = np.meshgrid(z, y); q = np.stack([np.full(Z.size, .003), Y.ravel(), Z.ravel()], 1); d = (B.sdf(q) / B.m).reshape(h, w); e = ss(-.0045, -.0002, d)[..., None]; f = ss(-.010, -.004, d)[..., None]; c = sorri(PELE[0], PELE[1], ss(0, 1, (np.arange(h) / h)[:, None, None])); c = sorri(c, PELE[2], f * .55); return sorri(c, PELE[3], e * .85).astype(np.float32)

def bracos_soltos(C, folha, B, om, manga_cor, manga_k, punho=None):
    """Braço, mão e manga de cada lado, um espelho do outro, pendurados no ombro `om[la]`."""
    pele = tinta_pele(40, 40); mao = tinta_mao(B); op, om_ = folha.poe(pele), folha.poe(mao); osm = folha.poe(manga_cor) if manga_cor is not None else None; (v, f, n), (v2, f2, n2) = B.pele()
    def bota(la, V, F, N, uv, X, ao=1., traco=1.):
        s = np.array([1 if la == 'R' else -1, 1, 1.]); W = {b: X[:, i] for i, b in enumerate(ossos_braco(la)) if X[:, i].max() > 0}; C.soma(V * s + om[la], F if la == 'R' else F[:, ::-1], N * s, uv, W, 2, ao, traco)
    for la in om:
        H, L_ = mao.shape[:2]; uv = (np.stack([(v[:, 2] / B.m + .036) / .088 * L_, (B.pun[1] + .006 * B.m - v[:, 1]) / (.110 * B.m) * H], 1).clip(.5, [L_ - .5, H - .5]) + om_) / L; bota(la, v, f, n, uv, B.pesos(v, 'mao'), 1., .25)
        a = np.abs(np.degrees(np.arctan2(v2[:, 0] + .4 * v2[:, 2] * 0, v2[:, 2] + 1e-9))) / 180; a = (1 - np.cos(np.arctan2(-v2[:, 0], v2[:, 2]) - .6)) / 2; uv = (np.stack([a * 39 + .5, np.clip(-v2[:, 1] / (B.la + B.lf), 0, 1) * 38 + 1], 1) + op) / L; bota(la, v2, f2, n2, uv, B.pesos(v2, 'braco'), 1 - .35 * ss(-.10, -.06, v2[:, 1]), .6)
        if manga_cor is not None:
            vm, fm, sm = K.manga(**manga_k); H, L_ = manga_cor.shape[:2]; a = np.abs(np.arctan2(vm[:, 0], vm[:, 2])) / np.pi; uv = (np.stack([a * (L_ - 2) + 1, np.clip((sm + .46) / 1.5, 0, 1) * (H - 2) + 1], 1) + osm) / L; X = np.zeros((len(vm), 7)); X[:, 1] = .22 * ss(.5, 1., sm); X[:, 0] = 1 - X[:, 1]; bota(la, vm, fm, normais(vm, fm), uv, X, np.where(sm > 1.01, .45, 1.), np.where(sm > 1.01, 0, 1.))
        if punho is not None:
            yy = B.pun[1] + np.array([.030, .026, .012, .008]); r = np.array([.0215, .0245, .0245, .0205]); V, F, U = lados(0, yy[::-1], [(q, q) for q in r[::-1]], [(0, 0)] * 4, m=10); o = punho; X = np.zeros((len(V), 7)); X[:, 1] = 1; bota(la, V, F, normais(V, F), (U * [30, 10] + [1, 1] + o) / L, X)
ossos_braco = lambda la: [f'ombro_{la}', f'ante_{la}', f'mao_{la}', f'ind1_{la}', f'ind2_{la}', f'ded1_{la}', f'ded2_{la}']
def juntas_braco(B, om, la):
    s = np.array([1 if la == 'R' else -1, 1, 1.]); q = lambda v: np.array(v) * s + om; o = ossos_braco(la); return [(o[0], 'solto', q((0, 0, 0))), (o[1], o[0], q(B.cot)), (o[2], o[1], q(B.pun)), (o[3], o[2], q(B.base[0])), (o[4], o[3], q(B.no2[0])), (o[5], o[2], q(np.mean(B.base[1:], 0))), (o[6], o[5], q(np.mean(B.no2[1:], 0)))]

EX = np.array([(-.25, .945), (-.14, .945), (-.10, .94), (-.06, .948), (-.02, .952), (.02, .958), (.05, .968), (.09, .975), (.12, .965), (.14, .945), (.25, .93)]); CP = np.array([(-.20, -.19), (0., -.165), (.05, -.135), (.09, -.095), (.115, -.05), (.128, .0), (.135, .03)])
def cruzados(p, f, tronco):
    """Triângulos dos braços cruzados do desenho, com as mangas e o peito atrás deles: o que fica de fora é cachecol, capa e costas."""
    x, y, z = p[f].mean(1).T; lz = np.interp(x, CP[:, 0], CP[:, 1]); lx = np.interp(z, CP[:, 1], CP[:, 0]); capa = (x > 0) & (((x > lx) & (z < .03)) | (z < lz)) | (x <= 0) & (x > -.03) & (z < -.165); tras = (z < -.055) & (x > -.097) & ~capa; return tronco[f[:, 0]] & (y < np.interp(x, EX[:, 0], EX[:, 1])) & (y > np.where(np.hypot(x + .02, z + .03) > .128, .75, .785)) & ~capa & ~tras

def separa(A, W, sel):
    """Duplica os pontos da beirada: o que foi escolhido passa a ter pontos só seus. Devolve a máscara desses pontos."""
    f = A['f']; a = np.unique(f[sel]); m = np.zeros(len(A['p']), bool); m[a] = True; dos_dois = np.intersect1d(a, np.unique(f[~sel])); novo = np.arange(len(m)); novo[dos_dois] = len(m) + np.arange(len(dos_dois)); g = f.copy(); g[sel] = novo[f[sel]]
    for k in ('p', 'n', 'uv', 'c', 'uv2'): A[k] = np.vstack([A[k], A[k][dos_dois]])
    for k in W: W[k] = np.r_[W[k], W[k][dos_dois]]
    A['f'] = g; m = np.r_[m, np.ones(len(dos_dois), bool)]; m[dos_dois] = False; return m

def pintura_camisa():
    """Peito do Aidan sem os braços na frente, com as cores do desenho: gola clara em V, camisa azul-petróleo de sombras duras, tira escura com ferragem dourada e a beirada verde-água."""
    h, w = 112, 96; y = np.arange(h)[:, None] / h; u = np.arange(w)[None] / w; X = np.arange(w)[None]; c = sorri(np.array([18, 112, 172.]), np.array([14, 66, 112.]), (.6 * y + .4 * ss(.1, .5, u))[..., None].clip(0, 1)); c = np.where((X > 34 + 6 * y)[..., None], sorri(np.array([66, 178, 178.]), np.array([20, 98, 118.]), (.75 * ss(.4, .85, u) + .35 * y)[..., None].clip(0, 1)), c).astype(np.float32)
    for q, cor in (([(3, 0), (10, 26), (8, 62), (3, 90), (5, 50)], (9, 44, 84)), ([(16, 8), (20, 40), (14, 84), (12, 50)], (8, 38, 76)), ([(9, 4), (14, 24), (12, 46), (10, 24)], (36, 156, 212)), ([(48, 10), (44, 44), (50, 92), (56, 52)], (16, 84, 104)), ([(66, 6), (60, 40), (66, 86), (72, 44)], (12, 66, 88)), ([(82, 20), (78, 60), (84, 100), (90, 56)], (10, 54, 76)), ([(56, 4), (53, 24), (57, 44), (60, 22)], (112, 214, 204))): c = mancha(c, q, cor, 4)
    c = risca(c, [(9, -2), (6, 10), (1, 24)], [3.2] * 3, (246, 214, 176), 4); c = risca(c, [(12.5, -2), (9, 12), (2, 29)], [1.6] * 3, (12, 26, 48), 4)
    c = risca(c, [(30, -2), (32, 40), (30, 80), (31, 114)], [6.5] * 4, (18, 26, 52), 4); c = risca(c, [(28.4, -2), (30.2, 40), (28.4, 80), (29.4, 114)], [1.4] * 4, (52, 110, 170), 4)
    for yy in (18, 62): c = mancha(c, [(26, yy), (36, yy), (36, yy + 9), (26, yy + 9)], (230, 178, 88), 4); c = mancha(c, [(29, yy + 2.5), (34, yy + 2.5), (34, yy + 6.5), (29, yy + 6.5)], (24, 26, 44), 4)
    return (c * sorri(.6, 1., ss(0, .16, y))[..., None]).astype(np.float32)
def pintura_manga():
    """Verde-água por cima, friso alaranjado e a barra azul larga com marcas claras, como as mangas dobradas do desenho."""
    h, w = 72, 64; y = np.arange(h)[:, None] / h; u = np.arange(w)[None] / w; c = sorri(np.array([104, 206, 200.]), np.array([24, 116, 128.]), (.95 * ss(.28, .80, u) + .2 * y)[..., None].clip(0, 1)).astype(np.float32)
    for q, cor in (([(10, 4), (16, 16), (14, 34), (9, 20)], (40, 142, 150)), ([(30, 2), (27, 16), (34, 34), (36, 16)], (22, 96, 112)), ([(47, 6), (52, 20), (48, 35), (43, 20)], (12, 66, 84)), ([(20, 6), (23, 18), (20, 32), (18, 18)], (156, 236, 224))): c = mancha(c, q, cor, 4)
    m = sorri(np.array([34, 116, 200.]), np.array([12, 44, 104.]), ss(.25, .85, u)[..., None]); c[36:] = m; c[35:37] = (12, 34, 62); c[37:41] = sorri(np.array([222, 146, 96.]), np.array([130, 74, 66.]), ss(.25, .85, u)[..., None]); c[41:43] = (12, 34, 62)
    for q, cor in (([(8, 43), (13, 54), (9, 68), (6, 54)], (14, 60, 132)), ([(28, 43), (33, 55), (29, 68), (25, 54)], (12, 48, 112)), ([(50, 43), (54, 56), (50, 68), (46, 54)], (8, 32, 78))): c = mancha(c, q, cor, 4)
    for x, yy in ((3, 50), (19, 57), (22, 48), (40, 52), (37, 61), (58, 55)): c = mancha(c, [(x - 2.6, yy), (x, yy - 2), (x + 3, yy + .5), (x, yy + 2.2)], (238, 220, 150), 4)
    c[66:70] = sorri(np.array([70, 166, 236.]), np.array([22, 74, 148.]), ss(.25, .85, u)[..., None]); c[70:] = (12, 34, 62); return c.astype(np.float32)

def monta_menino():
    A, W0, J = le(os.path.join(PASTA, 'base', 'menino.glb')); img = cv2.imread(os.path.join(PASTA, 'base', 'menino_cor.png'))[..., :3][..., ::-1]; k0 = pedacos(A['p'], A['f']); tr = k0 == 1; m = separa(A, W0, cruzados(A['p'], A['f'], tr)); n = len(A['p']); k = np.r_[k0, np.ones(n - len(k0), int)]; p = A['p']; y = p[:, 1]; Z = lambda: np.zeros(n); W = {b: Z() for b in W0}
    cab = (k != 1) & (k != 2); s = ss(.985, 1.045, y); topo = ss(1.17, 1.44, y) * .55 + .25 * ss(.10, .22, np.hypot(p[:, 0] + .01, p[:, 2] + .02)) * ss(1.04, 1.14, y) * (p[:, 2] < .02); topo = np.clip(topo, 0, .6) * cab; W['cabelo'] = topo; W['head'] = cab * s * (1 - topo); W['chest'] = cab * (1 - s) * (1 - topo)
    t = (k == 1) & ~m; a = ss(.70, .775, y); b = ss(.80, .885, y); r = np.hypot(p[:, 0] + .02, p[:, 2] + .03); q1 = ss(.985, .90, y) * ss(.118, .150, r) * ((p[:, 2] < .0) | (p[:, 0] > .10)) * ss(.72, .76, y); q2 = q1 * ss(.89, .78, y); W['capa2'] = t * q2; W['capa1'] = t * (q1 - q2); R = t * (1 - q1); W['hips'] = R * (1 - a); W['spine'] = R * a * (1 - b); W['chest'] += R * a * b
    br = sum(W0[b] for b in ('arm_R', 'fore_R', 'arm_L', 'fore_L')); [W.__setitem__(b, m * W0[b]) for b in ('arm_R', 'fore_R', 'arm_L', 'fore_L')]; W['cruz'] = m * (1 - br)
    pe = k == 2; [W.__setitem__(b, W[b] + pe * W0[b]) for b in W0]; X = alisa_pesos(np.stack(list(W.values()), 1), np.where(m[:, None], p + 9, p), A['f'], 2); X = {b: X[:, i] for i, b in enumerate(W)}; C = Corpo(A, X); C.parte[m] = 1; fo = Folha(img, A['uv'], A['f'])
    # peito por dentro e braços soltos
    cam = pintura_camisa(); oc = fo.poe(cam); yy = np.array([.735, .765, .80, .84, .88, .915, .945, .972]); rr = [(.104, .112), (.110, .116), (.108, .112), (.106, .108), (.107, .106), (.108, .102), (.098, .090), (.070, .066)]; ce = [(-.026 + .004 * i / 7, -.026 - .012 * i / 7) for i in range(8)]; V, F, U = lados(0, yy[::-1], rr[::-1], ce[::-1], giro=-20, m=26); a, b = ss(.70, .775, V[:, 1]), ss(.80, .885, V[:, 1]); h, w = cam.shape[:2]; C.soma(V, F, normais(V, F), (U * [w - 1, h - 1] + .5 + oc) / L, dict(sai_h=0 * a, solto=a * b, hips=1 - a, spine=a * (1 - b)), 2, .92, .4); C.W.pop('sai_h')
    B = K.Braco(.128, .132, .92, .96); om = dict(R=np.array([-.128, .928, -.078]), L=np.array([.094, .928, .012])); pul = np.zeros((14, 34, 3), np.float32); pul[:] = (28, 74, 150); pul[:3] = (120, 180, 226); pul[11:] = (12, 30, 66); pu = fo.poe(pul); bracos_soltos(C, fo, B, om, pintura_manga(), dict(comp=.100, r0=.046, r1=.058), pu)
    n = len(C.parte); hd = C.W['head'] > .5; fr = C.A['n'][:, 2] > .15; rs = poe_rosto(C, 'menino', fo, fo.img, hd, fr); q = lambda v: np.array(v, float)
    j = [('root', None, J['root']), ('hips', 'root', J['hips']), ('spine', 'hips', J['spine']), ('chest', 'spine', J['chest']), ('head', 'chest', J['head']), ('cabelo', 'head', q((-.01, 1.20, -.03))), ('capa1', 'chest', q((.01, .975, -.13))), ('capa2', 'capa1', q((.02, .86, -.175))), ('cruz', 'chest', J['chest']), ('arm_R', 'cruz', J['arm_R']), ('fore_R', 'arm_R', J['fore_R']), ('arm_L', 'cruz', J['arm_L']), ('fore_L', 'arm_L', J['fore_L']), ('solto', 'chest', J['chest'])]
    for la in 'RL': j += juntas_braco(B, om[la], la)
    for la in 'RL': j += [(f'leg_{la}', 'hips', J[f'leg_{la}']), (f'shin_{la}', f'leg_{la}', J[f'shin_{la}']), (f'foot_{la}', f'shin_{la}', J[f'foot_{la}'])]
    j += [('r_' + c, 'head', rs[c]) for c in CARAS]; g = lambda a: np.array([np.sin(np.radians(a)), 0, np.cos(np.radians(a))])
    return C, fo.img, dict(j=j, fixos=['root', 'cruz', 'solto'] + ['r_' + c for c in CARAS], braco={la: dict(ossos=ossos_braco(la), rumo=-14., ra=np.eye(3), rf=np.eye(3), la=B.la, lf=B.lf) for la in 'RL'}, joelho=dict(R=g(-48), L=g(8)), pe=dict(R=-72., L=12.), frente=16.,
        molas=dict(cabelo=dict(d=(0, .2, 0), f=2.6, z=.22, g=.55, lim=9), capa1=dict(d=(0, -.13, -.03), f=1.7, z=.25, g=.75, lim=22, frente=-3), capa2=dict(d=(0, -.13, -.02), f=1.5, z=.2, g=.8, lim=30, frente=-8)))


# ================================================================ Solveig
def bracos_da_menina(p, f, k, uv, T):
    """Triângulos dos dois braços do desenho (mangas, braço da bolsa e mão do pincel) e da parte da manga que ficava por cima do tronco."""
    x, y, z = p[f].mean(1).T; c0 = k[f[:, 0]] == 0; R = c0 & (y > .80) & (y < 1.02) & (x < np.interp(y, [.80, .86, .90, .96, .985, 1.02], [-.072, -.055, -.045, -.040, -.040, -.05])) | c0 & (y <= .80) & (y > .755) & (x < -.09) & (x > -.17) & (z > -.01) & (z < .09); M = c0 & (y > .795) & ((z < .02) & (x > np.interp(y, [.80, .90, .97, 1.02], [.150, .142, .140, .15])) | (x > .165))
    ang = np.degrees(np.arctan2(x - .06, z - .05)); r = np.hypot(x - .06, z - .05); u = uv[f].mean(1); cor = T[(u[:, 1] * L).astype(int).clip(0, L - 1), (u[:, 0] * L).astype(int).clip(0, L - 1)] / 255.; mn, mx = cor.min(1), cor.max(1); fora = c0 & (y > .805) & (y < .985) & (r > .098)
    R |= fora & (ang < -52) & (ang > -172) | c0 & ((mn > .50) & (mx - mn < .34) | (mn > .33) & (mx - mn < .16)) & (x < .025) & (y > .80) & (y < 1.) & (z < .14); M |= fora & (ang > 62) & (ang < 172) | c0 & (ang > 60) & (r > .085) & (y > .80) & (y < .93) & (z < .02) & (x > .12); solto = c0 & (x > .165) & (x < .22) & (y > .75) & (y <= .80) & (z < .05) & (r > .125); M |= solto; R &= ~M; g = np.flatnonzero(c0 & ~R & ~M); _, i = np.unique(np.round(p, 5), axis=0, return_inverse=True); F = i.ravel()[f[g]]; q = i.max() + 1; _, l = connected_components(coo_matrix((np.ones(2 * len(F)), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (q, q)), False); l = l[F[:, 0]]; t = np.bincount(l)[l]; mi = np.zeros(len(f), bool); mi[g[(t < 60) & (y[g] > .74) & (y[g] < 1.03)]] = True
    cl = c0 & ~R & ~M & (mn > .36) & (mx - mn < .30) & (x < .05) & (y > .80) & (y < .955) & (ang < -20); cl2 = np.zeros(len(p), bool); cl2[f[cl].ravel()] = True; cl |= c0 & ~M & cl2[f].any(1) & (y > .80) & (y < .955) & (x < .03) & (r < .12) & (ang < -25); R |= cl | mi & (x < .06); M |= mi & ~R; return R & ~M, M

def manga_branca():
    h, w = 76, 64; y = np.arange(h)[:, None] / h; u = np.arange(w)[None] / w; c = sorri(np.array([246, 240, 236.]), np.array([186, 184, 206.]), (.85 * ss(.35, .9, u) + .18 * y)[..., None].clip(0, 1)).astype(np.float32)
    for q, cor in (([(12, 8), (16, 24), (13, 40)], (176, 170, 190)), ([(34, 6), (31, 22), (36, 40)], (160, 156, 182)), ([(50, 10), (52, 26), (49, 40)], (138, 136, 168))): c = vinc(c, q, cor)
    c[42:52] = sorri(np.array([214, 48, 46.]), np.array([140, 26, 40.]), ss(.4, .95, u)[..., None]); c[41] = c[52] = (96, 20, 32)
    for x in (6, 17, 28, 39, 50, 61): c = mancha(c, [(x - 2.5, 45), (x + 2.5, 45.5), (x + 2, 49.5), (x - 2, 49)], (246, 236, 230), 4)
    for x, yy, r in ((9, 60, 3.2), (22, 66, 2.6), (33, 58, 2.2), (45, 64, 3.), (56, 59, 2.4), (24, 30, 2.6), (42, 24, 2.)): c = mancha(c, [(x - r, yy), (x, yy - r * .8), (x + r, yy + .4), (x, yy + r)], (58, 108, 206), 4)
    c[71:73] = (150, 140, 170); c[73:] = (66, 52, 92); return c.astype(np.float32)
def forro_azul():
    h, w = 72, 72; y = np.arange(h)[:, None] / h; u = np.arange(w)[None] / w; c = sorri(np.array([30, 92, 200.]), np.array([22, 62, 158.]), (.6 * u + .3 * y)[..., None]).astype(np.float32); c[47:58] = (146, 44, 40); c[46] = c[58] = (70, 18, 26)
    for q in ([(12, 4), (16, 26), (12, 52)], [(34, 4), (30, 28), (35, 52)], [(54, 4), (57, 26), (52, 52)]): c = vinc(c, q, (18, 48, 122))
    return c

def saia_eixo(y): return np.interp(y, [.40, .78], [.085, .055]), np.interp(y, [.40, .78], [.12, .065])
def monta_menina():
    A, W0, J = le(os.path.join(PASTA, 'base', 'menina.glb')); img = cv2.imread(os.path.join(PASTA, 'base', 'menina_cor.png'))[..., :3][..., ::-1]; k0 = pedacos(A['p'], A['f']); R_, L_ = bracos_da_menina(A['p'], A['f'], k0, A['uv'], img); pinc = k0[A['f'][:, 0]] == 4; n0 = len(A['p'])
    m = separa(A, W0, R_ | L_); n = len(A['p']); f = A['f']; esq = np.zeros(n, bool); esq[f[L_].ravel()] = True; k = np.r_[k0, np.zeros(n - len(k0), int)]; p = A['p']; x, y, z = p.T; W = {}
    # cabeça e cabelo comprido
    cab = (k == 1); tr = (k != 1) & (k != 4) & ~m; cz = cab * ss(-.085, -.135, x + .10 * (y - 1.05)) * ss(1.20, 1.10, y) * (z < .12); c2 = cz * ss(1.06, .97, y); W['cab2'] = c2; W['cab1'] = cz - c2; pt = cab * ~(cz > 0) * ss(1.10, 1.0, y) * .35; W['cab1'] += pt * 0; W['head'] = cab - cz
    # pernas, bolsa, saia e tronco
    pern = np.isin(k, (2, 3, 6, 7, 8, 9))
    cx, cz_ = saia_eixo(y); a = np.degrees(np.arctan2(x - cx, z - cz_)); r = np.hypot(x - cx, z - cz_); R = np.interp(y, [.40, .60, .78], [.20, .145, .095]); c = img[(A['uv'][:, 1] * L).astype(int).clip(0, L - 1), (A['uv'][:, 0] * L).astype(int).clip(0, L - 1)].astype(float); mar = (c[:, 0] > c[:, 2] * .85) & (c.max(1) < 190); bol = tr & (k == 0) & (y > .46) & (y < .80) & (x < -.045) & ((r > R + .022) | (mar & (r > R - .02))); bol |= k == 11; bol = bol.astype(float)
    up = {l: 0 for l in 'RL'}
    for l in 'RL': w = pern & np.isin(k, (2, 7, 9) if l == 'R' else (3, 6, 8)); jo, to = J[f'shin_{l}'][1], J[f'foot_{l}'][1]; s1 = ss(jo + .035, jo - .035, y); s2 = ss(to + .030, to - .025, y); W[f'leg_{l}'] = w * (1 - s1); W[f'shin_{l}'] = w * s1 * (1 - s2); W[f'foot_{l}'] = w * s1 * s2
    co = tr & ~pern; q = co * (1 - bol); de = ss(.765, .60, y); ar = np.radians(a); W['bolsa'] = co * bol
    for b, g in (('saia_F', 0), ('saia_L', 90), ('saia_B', 180), ('saia_R', -90)): W[b] = q * de * np.maximum(np.cos(ar - np.radians(g)), 0)**2
    q = q * (1 - de); a1 = ss(.76, .835, y); b1 = ss(.84, .915, y); h1 = ss(1.06, 1.12, y) * (k == 5); W['hips'] = q * (1 - a1); W['spine'] = q * a1 * (1 - b1); W['chest'] = q * a1 * b1 * (1 - h1); W['head'] = W['head'] + q * a1 * b1 * h1
    # braços do desenho, na pose do desenho
    e = m & esq; e2 = ss(.09, .02, z) * 1.; W['arm_R'] = (m & ~esq) * 1.; g = ss(-.03, .05, z + .6 * (.86 - y).clip(0)); W['fore_L'] = e * g + (k == 4); W['arm_L'] = e * (1 - g)
    ks = list(W); X = alisa_pesos(np.stack([W[b] for b in ks], 1), np.where(m[:, None], p + 9, np.where((bol > 0)[:, None], p - 9, p)), A['f'], 2); X /= X.sum(1, keepdims=True); C = Corpo(A, {b: X[:, i] for i, b in enumerate(ks)}); C.parte[m | (k == 4)] = 1; fo = Folha(img, A['uv'], A['f'])
    # tronco por dentro e braços soltos
    cam = forro_azul(); oc = fo.poe(cam); yy = np.array([.765, .80, .84, .88, .92, .96, .995]); rr = list(zip((.076, .084, .083, .085, .088, .082, .062), (.068, .068, .068, .072, .078, .073, .055))); ce = list(zip((.055,) * 7, (.068, .068, .066, .060, .050, .042, .040))); V, F, U = lados(0, yy[::-1], rr[::-1], ce[::-1], m=26); a, b = ss(.76, .835, V[:, 1]), ss(.84, .915, V[:, 1]); h, w = cam.shape[:2]; C.soma(V, F, normais(V, F), (U * [w - 1, h - 1] + .5 + oc) / L, dict(solto=a * b, hips=1 - a, spine=a * (1 - b)), 2, .85, .3)
    t = A['f']; g_ = p[t].mean(1); co = c[t].mean(1); an = np.degrees(np.arctan2(g_[:, 0] - .06, g_[:, 2] - .05)); sujo = (C.parte[t[:, 0]] == 0) & (k[t[:, 0]] == 0) & (g_[:, 1] > .865) & (g_[:, 1] < .975) & (an < -28) & (an > -120) & (g_[:, 0] < .035) & (co.min(1) > 62) & (np.ptp(co, axis=1) < 105); tinge(C, sujo, (oc + [30, 20]) / L); print('  retalhos claros', sujo.sum())   # sobras da manga que só apareciam sem o braço
    B = K.Braco(.130, .130, .86, .88); om = dict(R=np.array([-.040, .982, .022]), L=np.array([.142, .982, -.018])); bracos_soltos(C, fo, B, om, manga_branca(), dict(comp=.118, r0=.047, r1=.071, prega=.0045))
    # o pincel dela de novo, agora na mão solta
    u, i = np.unique(f[pinc], return_inverse=True); q = p[u]; ce = q.mean(0); ex = np.array([.2919355, .95643753, 0.]); peg = ce + ex * ((np.array([.24, .94, .16]) - ce) @ ex); lado = np.array([ex[1], -ex[0], 0.]); M = np.stack([lado, np.cross(ex, lado), ex]); D = np.stack([-(q - peg) @ M[0], (q - peg) @ M[1], (q - peg) @ ex], 1); D[:, 0] *= -1; Nn = A['n'][u] @ M.T; g0 = om['L'] + (B.pun + np.array([.0195, -.054, -.004]) * B.m) * [-1, 1, 1]; C.soma(D * [1, 1, 1] + g0, i.reshape(-1, 3), Nn, A['uv'][u], dict(mao_L=1.), 2, 1., .6)
    hd = C.W['head'] > .5; rs = poe_rosto(C, 'menina', fo, fo.img, hd, C.A['n'][:, 2] > .15); q = lambda *v: np.array(v, float)
    j = [('root', None, J['root']), ('hips', 'root', J['hips']), ('spine', 'hips', J['spine']), ('chest', 'spine', J['chest']), ('head', 'chest', q(.02, 1.055, -.01)), ('cab1', 'head', q(-.10, 1.17, -.03)), ('cab2', 'cab1', q(-.16, 1.04, -.03)), ('cruz', 'chest', J['chest']), ('arm_R', 'cruz', q(-.05, .985, .02)), ('arm_L', 'cruz', q(.142, .985, -.02)), ('fore_L', 'arm_L', q(.195, .855, -.03)), ('solto', 'chest', J['chest']), ('bolsa', 'hips', q(-.10, .765, .09))]
    for b, v in (('F', (.07, .765, .13)), ('L', (.14, .765, .07)), ('B', (.06, .765, .0)), ('R', (-.03, .765, .07))): j.append(('saia_' + b, 'hips', q(*v)))
    for la in 'RL': j += juntas_braco(B, om[la], la)
    for la in 'RL': j += [(f'leg_{la}', 'hips', J[f'leg_{la}']), (f'shin_{la}', f'leg_{la}', J[f'shin_{la}']), (f'foot_{la}', f'shin_{la}', J[f'foot_{la}'])]
    j += [('r_' + c, 'head', rs[c]) for c in CARAS]; g = lambda a: np.array([np.sin(np.radians(a)), 0, np.cos(np.radians(a))])
    return C, fo.img, dict(j=j, fixos=['root', 'cruz', 'solto'] + ['r_' + c for c in CARAS], braco={la: dict(ossos=ossos_braco(la), rumo=4., ra=np.eye(3), rf=np.eye(3), la=B.la, lf=B.lf) for la in 'RL'}, joelho=dict(R=g(14), L=g(36)), pe=dict(R=16., L=57.6), frente=-10., eixo=.055, saia=True,
        molas=dict(cab1=dict(d=(-.05, -.14, 0), f=1.9, z=.24, g=.75, lim=16, v=.5), cab2=dict(d=(-.06, -.14, 0), f=1.6, z=.2, g=.85, lim=24, v=.8), bolsa=dict(d=(-.05, -.16, .05), f=1.8, z=.2, g=.5, lim=10, v=.2)))


# ================================================================ os movimentos
DESC, QUADRIL_, CRUZ_R, CRUZ_L = (.090, -.205, .045), (.072, -.150, .030), (-.150, -.105, .120), (-.120, -.080, .150); PQ = (1., -.05, -.75)
class Cena(Gente):
    """Gente com atalhos: braços por chaves, pés plantados, tronco que respira e panos que seguem sozinhos."""
    def mao(s, la, ch, polo=None, torce=0, dobra=0, desvia=0, dedos=.22, indica=None, ponta=None):
        f = lambda v: s.k(*v) if isinstance(v, list) else v; s.braco(la, vec(f(ch), s.n) * s.E['braco'][la].get('esc', 1.), None if polo is None else f(polo), f(torce), f(dobra), f(desvia), np.clip(f(dedos), 0, 1), None if indica is None else np.clip(f(indica), 0, 1), None if ponta is None else f(ponta))
    def solta(s):
        """Braços soltos num corpo que o desenho torceu para segurar alguma coisa: o tronco volta a olhar para onde os pés olham."""
        s.reto = True; [s.gira(b) for b in ('spine', 'chest', 'head')]; return s
    def lugar(s, la, X):
        """Um ponto do mundo na conta que `braco` usa."""
        B = s.E['braco'][la]; G, P = s.fk(); a = B['ossos'][0]; Q = G[s.pai[a]] @ ry(np.full(s.n, B['rumo'])); return ap(T_(Q), X - P[a]) * np.array([1 if la == 'L' else -1, 1, 1.])
    def rumo(s, la, d): B = s.E['braco'][la]; G, _ = s.fk(); Q = G[s.pai[B['ossos'][0]]] @ ry(np.full(s.n, B['rumo'])); return ap(T_(Q), vec(d, s.n)) * np.array([1 if la == 'L' else -1, 1, 1.])
    def agarra(s, la, X, d, polo=None, dedos=.82, q=None, livre=None, vezes=9):
        """Põe a mão em volta de um ponto X (mundo) de uma vara de direção d. q (0 a 1) mistura com a posição solta `livre`."""
        B = s.E['braco'][la]; l = 1 if la == 'L' else -1; g = np.array([-l * .0195, -.054, -.004]) * B['m']; X = vec(X, s.n); W = X.copy(); dd = s.rumo(la, d); po = None if polo is None else (s.k(*polo) if isinstance(polo, list) else polo)
        for _ in range(vezes):
            s.braco(la, s.lugar(la, W), po, dedos=dedos, ponta=dd); G, P = s.fk(); m = B['ossos'][2]; W = W + (X - (P[m] + ap(G[m], g))) * .7
        s.erro = np.linalg.norm(X - P[m] - ap(G[m], g), axis=1); i = int(s.erro.argmax())
        if s.erro[i] > .015: print(f'  mão {la} não alcança: {s.erro[i] * 100:.1f} cm em {s.t[i]:.2f} de {s.dur:.2f} s')
        s.pegou = P[m] + ap(G[m], g); return s.lugar(la, W), dd
    def dobrados(s): s.mao('R', CRUZ_R, polo=(.8, -.5, .1), torce=60, dedos=.35); s.mao('L', CRUZ_L, polo=(.8, -.5, .1), torce=60, dedos=.35)
    def pes(s, R=None, L=None, giro=(0, 0), ponta=(0, 0)):
        """Pés no lugar do desenho; R e L: deslocamento (x, y, z) do tornozelo no tempo; giro e ponta em graus."""
        for la, d, g, a in (('R', R, giro[0], ponta[0]), ('L', L, giro[1], ponta[1])):
            q = s.pos['foot_' + la]; z0 = s.E['joelho'][la]; g = val(g, s.n); po = ap(ry(g * .7), z0); d = vec((0, 0, 0) if d is None else d, s.n); y = s.E['pe'][la]; s.perna(la, q + d, ry(y + g) @ rx(a) @ ry(np.full(s.n, -y)), po + [0, .05, 0])
    def vivo(s, resp=1., ciclos=None):
        """Respiração por cima do que já foi posto em tronco e ombros."""
        w = ciclos or max(1, round(s.dur / 3.)); b = np.sin(2 * np.pi * w * s.u); s.r['chest'] = s.r['chest'] @ rx(-1.3 * resp * b); s.r['spine'] = s.r['spine'] @ rx(.5 * resp * b); s.r['head'] = s.r['head'] @ rx(.8 * resp * np.sin(2 * np.pi * w * s.u - .5))
    def molas(s, vento=0.):
        for b, q in s.E['molas'].items():
            G, P = s.fk(); pa = s.pai[b]; d = np.array(q['d']); l = np.linalg.norm(d); rep = 4 if s.ciclo else 1; n = s.n - 1 if s.ciclo else s.n; tip = P[b] + ap(G[pa], d); tip = tip[:n]; X = np.tile(tip, (rep, 1)) if s.ciclo else tip; h = 1. / FPS; w = 2 * np.pi * q['f']; x, v = X[0].copy(), np.zeros(3); O = []
            for i in range(len(X)):
                for _ in range(4): a = (X[i] - x) * w * w - 2 * q['z'] * w * v; v = v + a * h / 4; x = x + v * h / 4
                O.append(x - X[i])
            O = np.array(O)[-n:]; O = np.vstack([O, O[:1]]) if s.ciclo else O; o = np.einsum('nji,nj->ni', G[pa], O) * q['g'] / l; c = lambda v, a, b: np.where(v > 0, b * np.tanh(v / b), a * np.tanh(v / a)); g = np.degrees; s_ = -1 if d[1] < 0 else 1
            ax = c(g(o[:, 2]) * s_ + vento * q.get('v', 1.) * (d[1] < 0), q['lim'], q['lim'] if 'frente' not in q else q['lim']); ax = np.maximum(ax, q['frente']) if 'frente' in q else ax; az = c(-g(o[:, 0]) * s_, q['lim'], q['lim']); s.r[b] = eul(ax, 0, az)
    def saia(s, vento):
        """Quatro panos: cada um abre o que o joelho daquele lado pede, não passa do chão e balança atrasado."""
        G, P = s.fk(); H = G['hips']; Hi = T_(H); per = {}
        for b, o in (('F', (0, 0, 1.)), ('L', (1., 0, 0)), ('B', (0, 0, -1.)), ('R', (-1., 0, 0))):
            o = np.array(o); pv = s.pos['saia_' + b] - s.pos['hips']; alto = ap(H, pv) + P['hips']; f = np.full(s.n, -60.)
            for la in 'RL':
                for a_, c_, t, raio in (('leg', 'shin', 1., .062 * s.E.get('saia_g', 1)), ('shin', 'foot', .45, .050 * s.E.get('saia_g', 1))):
                    q = P[f'{a_}_{la}'] * (1 - t) + P[f'{c_}_{la}'] * t; q = ap(Hi, q - P['hips']) - pv; ab = q @ o + raio; ba = -q[:, 1]; f = np.maximum(f, np.where(ba > .02, np.degrees(np.arctan2(ab, np.maximum(ba, .02))), 80.) * (np.hypot(ab, ba) < .46 * s.E.get('saia_l', .375) / .375))
            rep = 19.; l = s.E.get('saia_l', .375); chao = np.degrees(np.arccos(np.clip((alto[:, 1] - .012) / l, 0, 1))) - 8; f = np.maximum(np.maximum(f, chao) - rep, 0); f = np.clip(f, 0, 72); per[b] = f
        v = s.d[:, 1]; w = s.S if s.ciclo else None
        for b, e in (('F', (1., 0, 0)), ('L', (0, 0, 1.)), ('B', (1., 0, 0)), ('R', (0, 0, 1.))):
            f = per[b]; k = np.array([.2, .6, .2]); f = np.convolve(np.r_[f[-2], f, f[1]] if s.ciclo else np.r_[f[0], f, f[-1]], k, 'valid'); sg = -1 if b in 'FR' else 1; s.r['saia_' + b] = eixo(np.array(e), sg * f + (vento * .8 if b in 'FB' else 0) * (b == 'B' or f.max() < 5))
    def fim(s, vento=0.):
        s.molas(vento)
        if s.E.get('saia'): s.saia(vento)
        return super().fim()

def passo(m, meia, apoio, alto, altura_pe, x=.055, fora=8, calc=14, sola=30):
    """Pés que não escorregam: no apoio o tornozelo recua com velocidade constante; no ar sobe, dobra e estica para assentar de calcanhar."""
    for la, fase in (('R', 0.), ('L', .5)):
        t = (m.u + fase) % 1; no = t < apoio; k = np.clip((t - apoio) / (1 - apoio), 0, 1); z = np.where(no, meia - 2 * meia * t / apoio, -meia + 2 * meia * (k + (-np.sin(2 * np.pi * k) / (2 * np.pi)) * .85)); rola = ss(.62, 1., t / apoio); y = np.where(no, altura_pe * rola, altura_pe * (1 - ss(0, .6, k)) + alto * np.sin(np.pi * k)**1.3); a = np.where(no, -calc * (1 - ss(0, .22, t / apoio)) + sola * rola, sola * (1 - ss(.05, .55, k)) - calc * ss(.55, 1., k)); l = 1 if la == 'L' else -1; yq = m.E['pe'][la]; q = m.pos['foot_' + la]; g = np.radians(fora * l); m.perna(la, np.stack([np.full(m.n, x * l + m.E.get('eixo', 0.)), q[1] + y, .0 + z], 1), ry(np.full(m.n, fora * l * 1.)) @ rx(a) @ ry(np.full(m.n, -yq)), (np.sin(g) * .8, .15, 1.))

def anda(E, jeito):
    m = E.get('antes_anda', lambda m: m)(Cena(E, E.get('dura', .76), True)); S, f = m.S, E['frente']; m.quadril(x=.012 * S(1, .02), y=(-.022 + .014 * S(2, .12)) * E.get('meia', .25) / .2, incl=3, giro=f + 7 * S(1, .25), tomba=2.2 * S(1, 0)); m.gira('spine', x=1.5 + S(2, .1), y=-6 * S(1, .24), z=-2 * S(1, 0)); m.gira('chest', x=1.5 + S(2, .02), y=-8 * S(1, .22), z=-1.2 * S(1, -.03)); m.gira('head', x=-3 - 1.6 * S(2, .02), y=6 * S(1, .22), z=1 * S(1, .06)); passo(m, E.get('meia', .25), .58, .078, E.get('ergue', .036), x=E.get('abre', .055))
    if jeito == 'menino':
        for la, a in (('R', .25), ('L', .75)): w = S(1, a); w2 = S(1, a - .06); m.mao(la, np.stack([.090 + .012 * abs(w), -.205 + .030 * abs(w) + .022 * np.maximum(w2, 0), .040 + .110 * w], 1), polo=(.55, -.3, -1), torce=10, dedos=.45, dobra=8 * w2)
    else: E['bracos_de_andar'](m, S, 1.)
    return m.fim(9)

def corre(E, jeito):
    m = E.get('antes_corre', lambda m: m)(Cena(E, E.get('dura_c', .48), True)); S, f = m.S, E['frente']; m.quadril(x=.008 * S(1, .02), y=-.040 + .030 * S(2, .36), incl=9, giro=f + 9 * S(1, .25), tomba=2 * S(1, 0)); m.gira('spine', x=4 + 1.5 * S(2, .1), y=-9 * S(1, .24)); m.gira('chest', x=4, y=-11 * S(1, .23)); m.gira('head', x=-12 - 2 * S(2, .05), y=10 * S(1, .23)); passo(m, E.get('meia_c', .24), .34, E.get('alto_c', .165), .045, calc=6, sola=44, x=E.get('abre', .055))
    for la, a in (('R', .25), ('L', .75)):
        w = S(1, a); w2 = S(1, a - .05); so = la == 'R' and 'direita_correndo' not in E or jeito == 'menino'
        if so: m.mao(la, np.stack([.085 - .045 * np.maximum(w, 0), -.105 + .055 * w2, .085 + .115 * w], 1), polo=(.55, -.35, -1), torce=12, dedos=.95)
        elif la == 'L': E['pincel_correndo'](m, S)
        else: E['direita_correndo'](m, S)
    return m.fim(22)

def parado(E, jeito):
    """Quatro segundos: peso numa perna, depois na outra; olhar que passeia."""
    m = Cena(E, 6., True); k = m.k; px = k((0, 0), (1.4, .014), (3.0, .012), (4.2, -.014), (5.4, -.006), (6, 0)); m.quadril(x=px, y=-.006 - .25 * abs(px), tomba=px * -170, giro=px * 130)
    if jeito == 'menino':
        m.gira('spine', z=px * 120, y=k((0, 0), (1.4, 2), (3, -2), (4.4, 1), (6, 0))); m.gira('chest', z=px * 80, x=-1.5); m.gira('head', x=k((0, 0), (1.2, -2), (2.2, 1.5), (3.2, -3), (4.4, 0), (6, 0)), y=k((0, 0), (1.1, 14), (2.1, 13), (2.9, -9), (4.1, -11), (4.9, 1), (6, 0)), z=k((0, 0), (1.3, 3), (3.1, -3), (6, 0))); m.gira('arm_R', z=k((0, 0), (1.5, -1.5), (3, 0), (4.5, 1), (6, 0))); m.gira('arm_L', z=k((0, 0), (1.5, 1.2), (3, 0), (4.5, -1), (6, 0))); m.dobrados(); d = k((0, 0), (2.4, 0), (2.62, 15), (2.84, 0), (3.06, 15), (3.28, 0), (6, 0)); m.pes(ponta=(0, np.minimum(-d, 0)), L=np.stack([0 * d, 0 * d, 0 * d], 1))
    else: E['parado'](m)
    m.vivo(); return m.fim()

def m_menino(E):
    j = 'menino'; O = {}; O['parado'] = parado(E, j); O['anda'] = anda(E, j); O['corre'] = corre(E, j)
    # descruza, mãos na cintura, sobe na ponta dos pés olhando longe, cruza de novo
    m = Cena(E, 4.4); k = m.k; m.quadril(y=k((0, -.004), (1.4, -.010), (1.8, .026), (2.7, .026), (3.1, -.014), (3.6, -.004)), x=k((0, 0), (1, .008), (3.4, -.004), (4.4, 0))); m.gira('spine', x=k((0, 0), (.4, 4), (1., -3), (3, -2), (3.5, 3), (4.4, 0))); m.gira('chest', x=k((0, -1.5), (.4, 3), (1., -5), (3, -4), (3.5, 2), (4.4, -1.5))); m.gira('head', x=k((0, 0), (.4, 6), (1., -4), (1.8, -8), (2.8, -5), (3.4, 5), (4.4, 0)), y=k((0, 0), (1., 0), (1.7, 24), (2.2, 22), (2.8, -20), (3.2, -12), (4.4, 0)))
    m.mao('R', [(0, CRUZ_R), (.35, (.02, -.14, .16)), (.85, QUADRIL_), (3.1, QUADRIL_), (3.55, (.03, -.12, .17)), (4., CRUZ_R)], polo=[(0, (.8, -.5, .1)), (.85, PQ), (3.1, PQ), (4., (.8, -.5, .1))], torce=[(0, 60), (.85, 50), (3.1, 50), (4., 60)], dedos=[(0, .35), (.4, .1), (.85, .8), (3.1, .8), (4, .35)]); m.mao('L', [(0, CRUZ_L), (.45, (.03, -.12, .17)), (.95, QUADRIL_), (3.2, QUADRIL_), (3.6, (.02, -.10, .18)), (4.1, CRUZ_L)], polo=[(0, (.8, -.5, .1)), (.95, PQ), (3.2, PQ), (4.1, (.8, -.5, .1))], torce=[(0, 60), (.95, 50), (3.2, 50), (4.1, 60)], dedos=[(0, .35), (.45, .1), (.95, .8), (3.2, .8), (4.1, .35)]); c = k((0, 0), (1.35, 0), (1.8, 1), (2.7, 1), (3.1, 0), (4.4, 0)); up = np.stack([0 * c, .034 * c, .004 * c], 1); m.pes(up, up, ponta=(22 * c, 22 * c)); m.vivo(.6); O['parado2'] = m.fim()
    # fala 1: conta gesticulando com a direita, esquerda na cintura
    m = Cena(E, 3.2); k = m.k; pes = lambda m: m.pes(); m.quadril(x=k((0, .010), (1.6, -.008), (3.2, .010)), y=-.008, giro=k((0, 2), (.8, -3), (1.9, 5), (3.2, 2))); m.gira('spine', x=1, y=k((0, 0), (.7, 4), (1.8, -4), (3.2, 0))); m.gira('chest', y=k((0, 0), (.7, 5), (1.9, -5), (3.2, 0)), x=k((0, -2), (.7, 2), (1.6, -3), (2.4, 1), (3.2, -2))); m.gira('head', x=k((0, 0), (.6, 5), (1, -2), (1.6, 3), (2.1, -4), (2.6, 3), (3.2, 0)), y=k((0, 0), (1, -6), (2, 7), (3.2, 0)), z=k((0, 0), (1., 4), (2.1, -4), (3.2, 0)))
    m.mao('R', [(0, (.075, -.165, .11)), (.35, (.05, -.13, .15)), (.75, (.10, -.04, .20)), (1.1, (.09, -.075, .19)), (1.45, (.13, -.03, .17)), (1.9, (.02, -.07, .20)), (2.3, (.06, -.11, .19)), (2.7, (.09, -.13, .15)), (3.2, (.075, -.165, .11))], torce=[(0, 0), (.75, -70), (1.45, -80), (1.9, 10), (2.3, -40), (3.2, 0)], dedos=[(0, .3), (.7, .05), (1.5, .05), (1.9, .45), (2.4, .1), (3.2, .3)], dobra=[(0, 0), (.6, 18), (.85, -12), (1.3, 15), (1.55, -10), (2.2, 5), (3.2, 0)]); m.mao('L', QUADRIL_, polo=PQ, torce=50, dedos=.8); m.pes(); m.vivo(); O['fala1'] = m.fim()
    # fala 2: as duas mãos abertas, dá de ombros
    m = Cena(E, 3.0); k = m.k; o = k((0, 0), (.55, 0), (.95, 1), (1.6, 1), (2.1, 0), (3., 0)); m.quadril(x=k((0, .010), (1.2, 0), (3., .010)), y=-.008 - .010 * o); m.gira('spine', x=1 - 2 * o); m.gira('chest', x=-2 - 3 * o, z=k((0, 0), (1, 2), (3, 0))); m.gira('head', x=k((0, 0), (.4, 5), (1., -5), (1.7, -3), (2.2, 4), (3, 0)), z=k((0, 0), (.5, -2), (1.1, 8), (1.7, 7), (2.3, -2), (3, 0)), y=k((0, 0), (1, 5), (1.8, -8), (3, 0)))
    m.mao('R', [(0, (.075, -.165, .11)), (.45, (.03, -.12, .17)), (.95, (.135, -.055, .155)), (1.6, (.14, -.05, .15)), (2.1, (.07, -.13, .17)), (3., (.075, -.165, .11))], torce=[(0, 0), (.95, -85), (1.6, -85), (2.2, -20), (3, 0)], dedos=[(0, .3), (.9, 0), (1.6, 0), (3, .3)], dobra=-14 * o); m.mao('L', [(0, QUADRIL_), (.5, (.03, -.12, .17)), (1., (.135, -.055, .155)), (1.65, (.14, -.05, .15)), (2.2, (.09, -.12, .10)), (2.7, QUADRIL_)], polo=[(0, PQ), (.5, (.6, -.5, -.8)), (2.1, (.6, -.5, -.8)), (2.7, PQ)], torce=[(0, 50), (.5, 0), (1., -85), (1.65, -85), (2.2, 0), (2.7, 50)], dedos=[(0, .8), (.6, .2), (1, 0), (1.65, 0), (2.7, .8)], dobra=-14 * o); m.pes(); m.vivo(); O['fala2'] = m.fim()
    # fala 3: bate no peito, orgulhoso, e fecha o punho no ar
    m = Cena(E, 3.2); k = m.k; m.quadril(x=k((0, .010), (1.5, .004), (3.2, .010)), y=k((0, -.008), (.6, -.014), (.95, .0), (3.2, -.008))); m.gira('spine', x=k((0, 1), (.55, 3), (.95, -4), (1.5, -3), (3.2, 1))); m.gira('chest', x=k((0, -2), (.55, 3), (.95, -7), (1.6, -5), (2.2, 1), (3.2, -2)), y=k((0, 0), (.95, 5), (2., -8), (3.2, 0))); m.gira('head', x=k((0, 0), (.5, 5), (1, -9), (1.6, -7), (2, 3), (3.2, 0)), y=k((0, 0), (1, 5), (2, -4), (3.2, 0)))
    m.mao('R', [(0, (.075, -.165, .11)), (.45, (.06, -.07, .19)), (.72, (-.075, -.075, .135)), (.86, (-.06, -.07, .15)), (1., (-.075, -.075, .135)), (1.5, (-.07, -.075, .138)), (1.95, (.05, .03, .20)), (2.4, (.05, .01, .20)), (3.2, (.075, -.165, .11))], polo=[(0, (.45, -.5, -1)), (.72, (.9, -.35, -.3)), (1.5, (.9, -.35, -.3)), (1.95, (.4, -.7, -.8)), (3.2, (.45, -.5, -1))], torce=[(0, 0), (.7, 55), (1.5, 55), (1.95, 0), (3.2, 0)], dedos=[(0, .3), (.5, .6), (.72, .9), (1.5, .9), (1.9, 1), (2.5, 1), (3.2, .3)]); m.mao('L', QUADRIL_, polo=PQ, torce=50, dedos=.8); m.pes(); m.vivo(); O['fala3'] = m.fim()
    # ouve de braços cruzados: dois acenos, inclina
    m = Cena(E, 3.6, True); k = m.k; m.quadril(x=k((0, .010), (1.8, -.004), (3.6, .010)), y=-.006); m.gira('chest', x=-1.5, z=k((0, 0), (1.8, 1.2), (3.6, 0))); m.gira('head', x=k((0, 0), (.5, 0), (.72, 9), (.95, -1), (1.17, 8), (1.42, 0), (2.4, -2), (3.6, 0)), z=k((0, 0), (1.4, 0), (2.1, 7), (2.9, 7), (3.6, 0)), y=k((0, 0), (2.1, -6), (2.9, -5), (3.6, 0))); m.dobrados(); m.pes(); m.vivo(ciclos=1); O['ouve'] = m.fim()
    # aponta
    m = Cena(E, 2.4); k = m.k; m.quadril(x=k((0, .010), (.5, .016), (1.8, .016), (2.4, .010)), y=-.010, giro=k((0, 2), (.35, -6), (.7, 14), (1.8, 14), (2.4, 2)), incl=k((0, 0), (.7, 3), (1.8, 3), (2.4, 0))); m.gira('spine', y=k((0, 0), (.35, -5), (.7, 8), (1.8, 8), (2.4, 0))); m.gira('chest', y=k((0, 0), (.35, -6), (.7, 12), (1.8, 12), (2.4, 0)), x=-1); m.gira('head', y=k((0, 0), (.3, 6), (.7, -18), (1.8, -16), (2.4, 0)), x=k((0, 0), (.7, -5), (1.2, -3), (1.8, -5), (2.4, 0)))
    m.mao('R', [(0, (.075, -.165, .11)), (.3, (.09, -.06, .06)), (.62, (.02, .045, .258)), (.85, (.025, .035, .250)), (1.8, (.025, .035, .250)), (2.1, (.07, -.10, .16)), (2.4, (.075, -.165, .11))], torce=[(0, 0), (.6, 70), (1.8, 70), (2.4, 0)], dedos=[(0, .3), (.4, .95), (1.85, .95), (2.4, .3)], indica=[(0, .3), (.3, .5), (.55, 0), (1.85, 0), (2.4, .3)]); m.mao('L', QUADRIL_, polo=PQ, torce=50, dedos=.8); m.pes(); m.vivo(); O['aponta'] = m.fim()
    # susto: encolhe, pula para trás com as mãos abertas
    m = Cena(E, 1.5); k = m.k; hz = k((0, 0), (.12, 0), (.38, -.05), (1.5, -.05)); hy = k((0, -.01), (.12, -.055), (.24, .055), (.40, -.050), (.62, -.022), (1.5, -.020)); m.quadril(y=hy, z=hz, incl=k((0, 0), (.12, 6), (.3, -9), (.6, -6), (1.5, -4))); m.gira('spine', x=k((0, 0), (.12, 6), (.3, -7), (1.5, -3))); m.gira('chest', x=k((0, 0), (.12, 8), (.3, -8), (1.5, -3))); m.gira('head', x=k((0, 0), (.12, 8), (.3, -10), (.7, 2), (1.5, 0)))
    for la in 'RL': m.mao(la, [(0, DESC), (.12, (.06, -.13, .14)), (.30, (.115, .035, .165)), (.6, (.095, .000, .165)), (1.5, (.085, -.020, .16))], torce=[(0, 0), (.3, 80), (1.5, 75)], dobra=[(0, 0), (.3, -45), (1.5, -40)], dedos=[(0, .25), (.12, .5), (.26, 0), (1.5, .08)])
    pz = k((0, 0), (.16, 0), (.38, -.05), (1.5, -.05)); py = np.maximum(k((0, 0), (.15, 0), (.26, .06), (.38, 0), (1.5, 0)), 0); v = np.stack([0 * pz, py, pz], 1); m.pes(v, v); O['susto'] = m.fim()
    # medo: recua a passos curtos, encolhido, mãos na frente
    m = Cena(E, 1.6, True); k = m.k; m.quadril(x=.010 * m.S(1), y=-.026 + .005 * m.S(2, .1), incl=-3, giro=E['frente'] * .6); tre = .5 * m.S(12); m.gira('spine', x=7, y=2 * m.S(1)); m.gira('chest', x=8 + tre, y=-3 * m.S(1)); m.gira('head', x=-4 + tre, y=k((0, 0), (.5, 13), (1.1, -13), (1.6, 0)), z=tre)
    for la, a in (('R', 0), ('L', .3)): m.mao(la, np.stack([.035 + .008 * m.S(1, a), -.055 + .010 * m.S(2, a), .150 + .006 * m.S(12, a)], 1), polo=(.35, -1, -.3), torce=60, dobra=-28, dedos=.25)
    m.t_passo = True; recua(m); O['medo'] = m.fim(-3)
    # triste: ombros caídos, chuta o chão de leve
    m = Cena(E, 4.8, True); k = m.k; m.quadril(x=.013, y=-.012, incl=2, tomba=-2); m.gira('spine', x=6 + .8 * m.S(1)); m.gira('chest', x=6 + 1.2 * m.S(2)); m.gira('head', x=k((0, 9), (1.6, 11), (2.4, 6), (3.6, 12), (4.8, 9)), y=k((0, -8), (1.6, -10), (2.8, 9), (3.8, 7), (4.8, -8)), z=k((0, 3), (2.6, -4), (4.8, 3)))
    for la, a in (('R', 0), ('L', .2)): m.mao(la, np.stack([.062 + .003 * m.S(1, a), np.full(m.n, -.225), .070 + .006 * m.S(2, a)], 1), polo=(.5, -.2, -1), torce=25, dedos=.35)
    c = k((0, 0), (1.9, 0), (2.2, 1), (2.42, -.2), (2.6, 0), (4.8, 0)); m.pes(R=np.stack([-.03 * c, .022 * abs(c), .028 * c], 1), ponta=(16 * np.maximum(c, 0), 0)); O['triste'] = m.fim()
    # comemora: agacha, pula com os dois punhos para o alto
    m = Cena(E, 1.6, True); k = m.k; hy = k((0, -.030), (.18, -.085), (.36, .01), (.58, .115), (.80, .01), (.94, -.075), (1.2, -.020), (1.6, -.030)); m.quadril(y=hy, incl=k((0, 2), (.18, 9), (.5, -5), (.94, 7), (1.6, 2))); m.gira('spine', x=k((0, 1), (.18, 8), (.5, -8), (.94, 6), (1.6, 1))); m.gira('chest', x=k((0, 0), (.18, 7), (.5, -9), (.94, 5), (1.6, 0))); m.gira('head', x=k((0, -2), (.18, 4), (.5, -14), (.94, 2), (1.2, -5), (1.6, -2)), z=k((0, 0), (.6, 5), (1.3, -5), (1.6, 0)))
    for la, a in (('R', 0.), ('L', .05)): m.mao(la, [(0, (.095, -.02, .13)), (.18 + a, (.07, -.13, .10)), (.46 + a, (.105, .195, .050)), (.72 + a, (.120, .205, .035)), (1.02 + a, (.10, .05, .13)), (1.6, (.095, -.02, .13))], polo=(.9, -.4, -.4), dedos=1, torce=10)
    fy = np.maximum(k((0, 0), (.33, 0), (.58, .115), (.82, 0), (1.6, 0)), 0); v = np.stack([0 * fy, fy, 0 * fy], 1); m.pes(v * [1, 1.15, 1], v, ponta=(fy * 260, fy * 200)); O['comemora'] = m.fim()
    O['feliz'] = O['comemora']
    # pula de animado no lugar, pequeno; soca o ar
    m = Cena(E, 1.8); k = m.k; hy = k((0, -.008), (.15, -.045), (.36, .055), (.55, -.045), (.76, .055), (.95, -.045), (1.2, -.008), (1.8, -.008)); m.quadril(y=hy, giro=k((0, 0), (.36, 6), (.76, -6), (1.2, 0), (1.8, 0))); m.gira('spine', x=k((0, 0), (.15, 4), (.36, -3), (.55, 4), (.76, -3), (.95, 4), (1.4, 0), (1.8, 0))); m.gira('head', x=k((0, 0), (.36, -7), (.55, 2), (.76, -7), (1.2, 0), (1.8, 0)))
    for la in 'RL': m.mao(la, [(0, DESC), (.15, (.08, -.13, .13)), (.36, (.085, -.075, .165)), (.55, (.08, -.12, .14)), (.76, (.085, -.075, .165)), (1., (.085, -.13, .13)), (1.5, DESC), (1.8, DESC)], dedos=[(0, .25), (.2, 1), (1., 1), (1.5, .25), (1.8, .25)], polo=(.8, -.5, -.6))
    fy = np.maximum(k((0, 0), (.22, 0), (.36, .05), (.51, 0), (.62, 0), (.76, .05), (.91, 0), (1.8, 0)), 0); v = np.stack([0 * fy, fy, 0 * fy], 1); m.pes(v, v, ponta=(fy * 380, fy * 380)); O['pula'] = m.fim()
    m = Cena(E, 1.8); k = m.k; m.quadril(x=k((0, 0), (.3, -.018), (.52, .012), (1.8, 0)), y=k((0, -.008), (.3, -.045), (.54, -.004), (1.1, -.012), (1.8, -.008)), giro=k((0, 0), (.3, -16), (.54, 16), (1.0, 13), (1.8, 0))); m.gira('spine', y=k((0, 0), (.3, -8), (.54, 9), (1., 7), (1.8, 0)), x=k((0, 0), (.3, 6), (.54, -5), (1.8, 0))); m.gira('chest', y=k((0, 0), (.32, -10), (.55, 12), (1., 9), (1.8, 0)), z=k((0, 0), (.3, -4), (.55, 7), (1., 6), (1.8, 0))); m.gira('head', y=k((0, 0), (.3, 16), (.55, -14), (1., -10), (1.8, 0)), x=k((0, 0), (.3, 4), (.55, -14), (1.1, -10), (1.8, 0)))
    m.mao('R', [(0, DESC), (.3, (.08, -.13, .02)), (.42, (.07, .02, .14)), (.55, (.035, .235, .075)), (.75, (.04, .215, .085)), (1.05, (.04, .220, .085)), (1.45, (.09, -.08, .14)), (1.8, DESC)], polo=[(0, (.45, -.5, -1)), (.55, (.9, -.3, -.3)), (1.05, (.9, -.3, -.3)), (1.8, (.45, -.5, -1))], dedos=[(0, .25), (.25, 1), (1.2, 1), (1.8, .25)]); m.mao('L', [(0, DESC), (.3, (.07, -.08, .15)), (.55, (.085, -.13, .06)), (1.05, (.085, -.13, .06)), (1.8, DESC)], dedos=[(0, .25), (.25, 1), (1.2, 1), (1.8, .25)], polo=(.7, -.4, -1)); m.pes(ponta=(k((0, 0), (.4, 0), (.6, 14), (1., 12), (1.5, 0), (1.8, 0)), 0)); O['soca'] = m.fim()
    comuns(E, O, dict(R=(.105, -.150, .115), L=(.105, -.150, .115))); return O

def recua(m):
    """Passinhos para trás: no apoio o pé vai para a frente em relação ao corpo."""
    for la, f in (('R', 0.), ('L', .5)):
        t = (m.u + f) % 1; no = t < .62; k = np.clip((t - .62) / .38, 0, 1); z = np.where(no, -.05 + .10 * t / .62, .05 - .10 * ss(0, 1, k)); y = np.where(no, 0, .026 * np.sin(np.pi * k)); l = 1 if la == 'L' else -1; m.perna(la, np.stack([np.full(m.n, .062 * l + m.E.get('eixo', 0.)), m.pos['foot_' + la][1] + y, z - .01], 1), ry(np.full(m.n, 12. * l - m.E['pe'][la])), (.35 * l, .1, 1.))

def comuns(E, O, senta):
    """Virar com um passo, sair andando, frear, sentar, ficar sentado e levantar."""
    Cena = lambda E, d, c=False: E.get('antes', lambda m: m)(globals()['Cena'](E, d, c))
    solta = lambda m, d=.3: [m.mao(la, DESC, dedos=d) for la in 'RL'] if 'segura' not in E else E['segura'](m)
    m = globals()['Cena'](E, .55); k = m.k; m.quadril(y=k((0, -.008), (.2, -.030), (.36, -.006), (.55, -.008)), x=k((0, 0), (.2, .012), (.55, 0)), giro=k((0, 0), (.18, 9), (.55, 0))); m.gira('chest', y=k((0, 0), (.16, 8), (.55, 0))); m.gira('head', y=k((0, 0), (.14, 16), (.55, 0)), x=k((0, 0), (.2, 4), (.55, 0))); solta(m) if 'segura' in E else m.dobrados(); a = np.maximum(k((0, 0), (.05, 0), (.17, .040), (.30, 0), (.55, 0)), 0); b = np.maximum(k((0, 0), (.24, 0), (.37, .036), (.50, 0), (.55, 0)), 0); m.pes(R=np.stack([0 * a, a, 0 * a], 1), L=np.stack([0 * b, b, 0 * b], 1), giro=(k((0, 0), (.05, 0), (.30, 0), (.55, 0)), 0)); O['vira'] = m.fim()
    m = Cena(E, .6); k = m.k; m.quadril(z=k((0, .035), (.18, .050), (.6, 0)), y=k((0, -.030), (.16, -.050), (.36, -.004), (.6, -.008)), incl=k((0, 4), (.14, -5), (.35, 2), (.6, 0))); m.gira('spine', x=k((0, 3), (.16, 7), (.4, -2), (.6, 0))); m.gira('chest', x=k((0, 2), (.18, 7), (.42, -2), (.6, 0))); m.gira('head', x=k((0, -4), (.18, 4), (.42, -2), (.6, 0))); a = np.maximum(k((0, .03), (.16, .035), (.32, 0), (.6, 0)), 0); solta(m); m.pes(L=np.stack([0 * a, a, -2.2 * a], 1)); O['freia'] = m.fim()
    # sentar no chão, joelhos para cima
    base = E.get("chao", -.468); f = E['frente']; pose = dict(y=base, z=-.05, incl=-12, giro=f)
    def perna_s(m, q):
        for la, l in (('R', -1), ('L', 1)):
            p0 = m.pos['foot_' + la]; p1 = np.array([.085 * l * E.get('pe_z', .245) / .245 + E.get('eixo', 0.), p0[1] - .004, E.get('pe_z', .245) + .02 * l]); a = q[:, None]; y = E['pe'][la]; al = p0 * (1 - a) + p1 * a; al[:, 1] += .02 * np.sin(np.pi * q); m.perna(la, al, ry((14. * l) * q + y * (1 - q)) @ ry(np.full(m.n, -y)), m.E['joelho'][la] * (1 - a) + np.array([.28 * l, .9, .55]) * a)
    if E.get('saia'):
        pose = dict(y=E.get('chao', -.385), z=.0, incl=4, giro=f)
        def perna_s(m, q):
            for la, l in (('R', -1), ('L', 1)):
                p0 = m.pos['foot_' + la]; p1 = np.array([E.get('joelhos', .048) * l + E['eixo'], E.get('sola', .075), E.get('pe_z', -.085)]); a = q[:, None]; y = E['pe'][la]; al = p0 * (1 - a) + p1 * a; al[:, 1] += .05 * np.sin(np.pi * q); m.perna(la, al, ry(-6. * l * q + y * (1 - q)) @ rx(158 * ss(.25, 1, q)) @ ry(np.full(m.n, -y)), m.E['joelho'][la] * (1 - a) + np.array([.05 * l, -.3, 1.]) * a)
    def tronco(m, q, extra=0.): m.quadril(y=-.008 + (pose['y'] + .008) * q, z=pose['z'] * q - .10 * np.sin(np.pi * q), incl=pose['incl'] * q + 26 * np.sin(np.pi * q), giro=f * q); m.gira('spine', x=9 * q + 6 * np.sin(np.pi * q)); m.gira('chest', x=6 * q); m.gira('head', x=-4 * q - 8 * np.sin(np.pi * q) + extra)
    apoio = lambda m, q: [m.mao(la, sorri(DESC, senta[la], q[:, None]), torce=55 * q, dedos=.3, polo=(.8, -.25, -.7)) for la in 'RL'] if 'segura' not in E else E['segura_sentada'](m, q)
    ds = E.get('dura_s', 1.); m = Cena(E, ds); q = ss(.05, .88, m.u) if ds == 1 else m.k(*[(x * ds, v) for x, v in ((0, 0), (.08, 0), (.30, .28), (.42, .30), (.70, .82), (.76, .82), (.88, 1), (1, 1))]); tronco(m, q); apoio(m, q); perna_s(m, q); O['senta'] = m.fim(); m = Cena(E, ds); q = 1 - (ss(.10, .95, m.u) if ds == 1 else m.k(*[(x * ds, v) for x, v in ((0, 0), (.12, .06), (.20, .0), (.45, .45), (.58, .48), (.88, 1), (1, 1))])); tronco(m, q); apoio(m, q); perna_s(m, q); O['levanta'] = m.fim()
    m = Cena(E, 4.8, True); q = np.ones(m.n); k = m.k; tronco(m, q); m.gira('head', x=-4 + k((0, 0), (1.2, -5), (2.6, 3), (3.8, -2), (4.8, 0)), y=k((0, 0), (1.2, 16), (2.2, 14), (3.4, -13), (4.2, -8), (4.8, 0)), z=k((0, 0), (1.6, 4), (3.6, -4), (4.8, 0))); m.gira('chest', x=6, z=1.5 * m.S(1)); apoio(m, q); perna_s(m, q); m.vivo(); O['sentado'] = m.fim()

PINC = (.070, -.100, .150); UP = (.29, .95, .12); BOLSA = (.085, -.205, .035); PB = (.8, -.2, -.9)
def segura(m, d=0.): m.mao('L', np.array(PINC) + (d if np.ndim(d) else 0), polo=(.75, -.8, -.5), torce=0, dedos=.82, ponta=UP); m.mao('R', BOLSA, polo=PB, torce=25, dedos=.45)
def segura_sentada(m, q): a = q[:, None]; m.mao('L', sorri(PINC, (.045, -.105, .150), a), polo=(.75, -.8, -.5), dedos=.82, ponta=UP); m.mao('R', sorri(BOLSA, (.010, -.185, .150), a), polo=(.8, -.4, -.8), torce=25 + 45 * q, dedos=.3)
def bracos_menina(m, S, k): m.mao('L', np.stack([.060 + .006 * S(1), -.090 + .012 * S(2, .05), .145 - .026 * S(1, .25)], 1), polo=(.75, -.8, -.5), dedos=.82, ponta=UP); w = S(1, .25); m.mao('R', np.stack([.090 + .010 * abs(w), -.196 + .028 * abs(w), .035 + .100 * w], 1), polo=(.5, -.3, -1), dedos=.4, torce=12)
def pincel_correndo(m, S): m.mao('L', np.stack([.055 + 0 * m.t, -.075 + .022 * S(2, .05), .145 - .045 * S(1, .25)], 1), polo=(.75, -.8, -.5), dedos=.82, ponta=UP)
def parado_menina(m): k = m.k; m.gira('spine', z=k((0, 0), (1.4, 1.5), (3, 1), (4.4, -1.5), (6, 0))); m.gira('chest', x=-1, y=k((0, 0), (1.5, -3), (3.4, 3), (6, 0))); m.gira('head', x=k((0, 0), (1.2, 2), (2.4, 1), (3.4, -4), (4.6, -2), (6, 0)), y=k((0, 0), (1.2, -13), (2.4, -12), (3.3, 12), (4.5, 11), (5.3, 2), (6, 0)), z=k((0, 0), (1.3, -5), (2.6, -4), (3.5, 6), (4.7, 5), (6, 0))); m.gira('fore_L', x=1.5 * m.S(2)); segura(m); m.pes()

def m_menina(E):
    E.update(segura=segura, segura_sentada=segura_sentada, bracos_de_andar=bracos_menina, pincel_correndo=pincel_correndo, parado=parado_menina); j = 'menina'; O = {}; O['parado'] = parado(E, j); O['anda'] = anda(E, j); O['corre'] = corre(E, j); PL = (.75, -.8, -.5)
    # parado 2: levanta o pincel, olha a ponta de perto, com a cabeça inclinada
    m = Cena(E, 4.2); k = m.k; m.quadril(x=k((0, 0), (1.2, -.010), (3, -.008), (4.2, 0)), y=-.004); m.gira('spine', x=k((0, 0), (1, 2), (3, 2), (4.2, 0))); m.gira('chest', x=k((0, -1), (1, 3), (3, 3), (4.2, -1)), y=k((0, 0), (1, 6), (3, 7), (4.2, 0))); m.gira('head', x=k((0, 0), (1, 4), (2, 6), (3, 3), (4.2, 0)), y=k((0, 0), (1, 16), (3, 14), (4.2, 0)), z=k((0, 0), (1, -7), (2, -9), (2.6, 5), (3.1, 6), (4.2, 0))); m.mao('L', [(0, PINC), (.9, (.050, -.045, .175)), (1.6, (.045, -.040, .172)), (2.4, (.055, -.035, .176)), (3.1, (.050, -.045, .172)), (4.2, PINC)], polo=PL, torce=[(0, 0), (.9, 22), (1.6, -25), (2.4, 30), (3.1, 0), (4.2, 0)], dedos=.82, ponta=[(0, UP), (.9, (-.25, .9, .3)), (1.6, (.25, .95, .1)), (2.4, (-.3, .9, .35)), (3.1, (0, .95, .2)), (4.2, UP)]); m.mao('R', BOLSA, polo=PB, torce=25, dedos=.45); m.pes(); m.vivo(.7); O['parado2'] = m.fim()
    # fala 1: a mão livre sai da bolsa e explica
    m = Cena(E, 3.2); k = m.k; m.quadril(x=k((0, 0), (1.5, -.010), (3.2, 0)), y=-.004, giro=k((0, 0), (.9, 4), (2, -3), (3.2, 0))); m.gira('spine', y=k((0, 0), (.8, -3), (2, 3), (3.2, 0))); m.gira('chest', y=k((0, 0), (.8, -4), (2, 4), (3.2, 0)), x=k((0, -1), (.8, 2), (1.8, -2), (3.2, -1))); m.gira('head', x=k((0, 0), (.6, 4), (1.1, -2), (1.7, 4), (2.3, -2), (3.2, 0)), y=k((0, 0), (1, 5), (2.1, -6), (3.2, 0)), z=k((0, 0), (1, 5), (2.1, -5), (3.2, 0)))
    m.mao('R', [(0, BOLSA), (.35, (.10, -.13, .10)), (.75, (.070, -.075, .185)), (1.15, (.095, -.095, .175)), (1.6, (.110, -.055, .175)), (2.05, (.030, -.080, .185)), (2.6, (.100, -.140, .110)), (3.2, BOLSA)], polo=[(0, PB), (.75, (.6, -.6, -.8)), (2.1, (.6, -.6, -.8)), (3.2, PB)], torce=[(0, 25), (.75, -65), (1.6, -75), (2.05, -20), (3.2, 25)], dedos=[(0, .45), (.6, .05), (2.1, .1), (3.2, .45)], dobra=[(0, 0), (.75, 14), (1.1, -10), (1.6, 12), (2.1, 0), (3.2, 0)]); m.mao('L', PINC, polo=PL, dedos=.82, ponta=UP); m.pes(); m.vivo(); O['fala1'] = m.fim()
    # fala 2: mostra com o pincel
    m = Cena(E, 3.); k = m.k; m.quadril(x=k((0, 0), (1.2, .010), (3, 0)), y=-.004); m.gira('chest', y=k((0, 0), (.7, 7), (1.7, -7), (3, 0)), x=-1); m.gira('spine', y=k((0, 0), (.7, 4), (1.7, -4), (3, 0))); m.gira('head', y=k((0, 0), (.7, -6), (1.7, 7), (3, 0)), x=k((0, 0), (.5, 4), (1, -2), (1.5, 4), (2, -2), (3, 0)), z=k((0, 0), (.9, -5), (1.9, 4), (3, 0))); m.mao('L', [(0, PINC), (.6, (.110, -.060, .165)), (1.05, (.075, -.020, .200)), (1.5, (.020, -.045, .200)), (1.95, (.090, -.035, .190)), (3, PINC)], polo=PL, torce=[(0, 0), (.6, -30), (1.1, 15), (1.5, 45), (2, -20), (3, 0)], dobra=[(0, 0), (.6, -12), (1.1, 14), (1.5, -8), (2.1, 8), (3, 0)], dedos=.82, ponta=[(0, UP), (.6, (.55, .75, .35)), (1.05, (.1, .75, .65)), (1.5, (-.35, .8, .5)), (1.95, (.4, .8, .5)), (3, UP)]); m.mao('R', BOLSA, polo=PB, torce=25, dedos=.45); m.pes(); m.vivo(); O['fala2'] = m.fim()
    # fala 3: mão no peito, sincera
    m = Cena(E, 3.2); k = m.k; m.quadril(y=-.004, x=k((0, 0), (1.4, .008), (3.2, 0))); m.gira('chest', x=k((0, -1), (.9, 4), (2, 3), (3.2, -1))); m.gira('spine', x=k((0, 0), (.9, 3), (2, 2), (3.2, 0))); m.gira('head', x=k((0, 0), (.9, 6), (1.6, 1), (2.1, 5), (3.2, 0)), z=k((0, 0), (1, 8), (2.1, 7), (3.2, 0)), y=k((0, 0), (1.2, -4), (3.2, 0))); m.mao('R', [(0, BOLSA), (.4, (.080, -.12, .130)), (.85, (-.055, -.070, .150)), (2.0, (-.055, -.068, .150)), (2.5, (.085, -.120, .140)), (3.2, BOLSA)], polo=[(0, PB), (.8, (.9, -.5, -.3)), (2., (.9, -.5, -.3)), (3.2, PB)], torce=[(0, 25), (.8, 65), (2, 65), (3.2, 25)], dedos=[(0, .45), (.6, .1), (2, .12), (3.2, .45)]); m.mao('L', PINC, polo=PL, dedos=.82, ponta=UP); m.pes(); m.vivo(); O['fala3'] = m.fim()
    m = Cena(E, 3.6, True); k = m.k; m.quadril(x=k((0, .004), (1.8, -.006), (3.6, .004)), y=-.004); m.gira('chest', x=k((0, 0), (1.8, 2), (3.6, 0))); m.gira('head', x=k((0, 0), (.55, 1), (.8, 9), (1.05, 0), (1.3, 8), (1.6, 1), (3.6, 0)), z=k((0, 2), (1.5, 2), (2.2, 9), (3, 8), (3.6, 2)), y=k((0, 0), (2.2, -5), (3.6, 0))); segura(m); m.pes(); m.vivo(ciclos=1); O['ouve'] = m.fim()
    # aponta com o pincel
    m = Cena(E, 2.4); k = m.k; m.quadril(y=-.006, giro=k((0, 0), (.35, 5), (.7, -10), (1.8, -10), (2.4, 0)), incl=k((0, 0), (.7, 3), (1.8, 3), (2.4, 0))); m.gira('chest', y=k((0, 0), (.35, 5), (.7, -11), (1.8, -11), (2.4, 0))); m.gira('head', y=k((0, 0), (.7, 14), (1.8, 13), (2.4, 0)), x=k((0, 0), (.7, -5), (1.8, -4), (2.4, 0)), z=k((0, 0), (.9, -4), (2.4, 0))); m.mao('L', [(0, PINC), (.3, (.090, -.070, .085)), (.65, (.040, -.020, .165)), (.85, (.042, -.028, .158)), (1.8, (.042, -.028, .158)), (2.4, PINC)], polo=(.7, -.8, -.4), desvia=[(0, 0), (.3, -10), (.65, -62), (1.8, -62), (2.4, 0)], dedos=.85, ponta=[(0, UP), (.3, (.2, .9, -.1)), (.62, (0, .16, 1)), (1.8, (0, .22, 1)), (2.4, UP)]); m.mao('R', BOLSA, polo=PB, torce=25, dedos=.45); m.pes(); m.vivo(); O['aponta'] = m.fim()
    m = Cena(E, 1.5); k = m.k; hz = k((0, 0), (.12, 0), (.38, -.045), (1.5, -.045)); m.quadril(y=k((0, -.004), (.12, -.045), (.24, .040), (.40, -.042), (.62, -.018), (1.5, -.016)), z=hz, incl=k((0, 0), (.12, 5), (.3, -7), (.6, -5), (1.5, -3))); m.gira('spine', x=k((0, 0), (.12, 6), (.3, -6), (1.5, -2))); m.gira('chest', x=k((0, 0), (.12, 7), (.3, -7), (1.5, -2))); m.gira('head', x=k((0, 0), (.12, 7), (.3, -9), (.7, 2), (1.5, 0)))
    m.mao('L', [(0, PINC), (.12, (.03, -.10, .14)), (.32, (.040, -.030, .125)), (1.5, (.035, -.050, .125))], polo=PL, dedos=.85, torce=[(0, 0), (.3, 20), (1.5, 15)], ponta=UP); m.mao('R', [(0, BOLSA), (.12, (.07, -.13, .11)), (.32, (.045, .010, .150)), (.6, (.010, .015, .155)), (1.5, (.005, .010, .155))], polo=[(0, PB), (.3, (.8, -.6, -.4)), (1.5, (.8, -.6, -.4))], torce=[(0, 25), (.3, 80), (1.5, 80)], dobra=[(0, 0), (.3, -38), (1.5, -20)], dedos=[(0, .45), (.26, 0), (1.5, .12)]); pz = hz; py = np.maximum(k((0, 0), (.15, 0), (.26, .045), (.38, 0), (1.5, 0)), 0); v = np.stack([0 * pz, py, pz], 1); m.pes(v, v); O['susto'] = m.fim()
    m = Cena(E, 1.6, True); k = m.k; tre = .5 * m.S(12); m.quadril(x=.008 * m.S(1), y=-.035 + .005 * m.S(2, .1), incl=-2, giro=E['frente'] * .6); m.gira('spine', x=6, y=2 * m.S(1)); m.gira('chest', x=7 + tre, y=-3 * m.S(1)); m.gira('head', x=-3 + tre, y=k((0, 0), (.5, 12), (1.1, -12), (1.6, 0)), z=tre); m.mao('L', np.stack([.010 + .004 * m.S(1), -.075 + .008 * m.S(2), .135 + .004 * m.S(12)], 1), polo=(.5, -1, -.3), dedos=.9, torce=15, ponta=UP); m.mao('R', np.stack([-.010 + .004 * m.S(1), -.085 + .008 * m.S(2, .1), .145 + .004 * m.S(12, .2)], 1), polo=(.5, -1, -.3), dedos=.75, torce=30); recua(m); O['medo'] = m.fim(-3)
    m = Cena(E, 4.8, True); k = m.k; m.quadril(x=.008, y=-.008, incl=1, tomba=-1.5); m.gira('spine', x=6 + .8 * m.S(1)); m.gira('chest', x=6 + 1.2 * m.S(2)); m.gira('head', x=k((0, 11), (1.6, 14), (2.4, 8), (3.6, 14), (4.8, 11)), y=k((0, 7), (1.6, 9), (2.8, -7), (3.8, -5), (4.8, 7)), z=k((0, 4), (2.6, -3), (4.8, 4))); m.mao('L', np.stack([.050 + .003 * m.S(1), -.165 + .004 * m.S(2), np.full(m.n, .140)], 1), polo=(.7, -.6, -.8), dedos=.82, torce=20, desvia=-18, ponta=(.05, .8, .55)); m.mao('R', np.stack([-.045 + .003 * m.S(1), -.150 + .004 * m.S(2), np.full(m.n, .150)], 1), polo=(.7, -.6, -.8), dedos=.4, torce=50); m.pes(); O['triste'] = m.fim()
    # comemora: pulinho com o pincel no alto
    m = Cena(E, 1.6, True); k = m.k; hy = k((0, -.022), (.18, -.065), (.36, .008), (.58, .085), (.80, .008), (.94, -.058), (1.2, -.014), (1.6, -.022)); m.quadril(y=hy, incl=k((0, 1), (.18, 7), (.5, -4), (.94, 5), (1.6, 1)), giro=5 * m.S(1)); m.gira('spine', x=k((0, 1), (.18, 6), (.5, -6), (.94, 5), (1.6, 1))); m.gira('chest', x=k((0, 0), (.18, 6), (.5, -7), (.94, 4), (1.6, 0))); m.gira('head', x=k((0, -2), (.18, 3), (.5, -11), (.94, 2), (1.2, -4), (1.6, -2)), z=k((0, 0), (.6, -6), (1.3, 5), (1.6, 0))); m.mao('L', [(0, (.105, -.020, .150)), (.18, (.080, -.100, .140)), (.48, (.165, .140, .080)), (.74, (.170, .145, .070)), (1.05, (.115, .030, .150)), (1.6, (.105, -.020, .150))], polo=(.9, -.4, -.4), dedos=.85, ponta=(.10, 1., .10)); m.mao('R', [(0, (.100, -.040, .150)), (.22, (.085, -.13, .10)), (.50, (.130, .165, .090)), (.76, (.140, .175, .075)), (1.05, (.115, .010, .145)), (1.6, (.100, -.040, .150))], polo=(.9, -.4, -.4), dedos=[(0, .3), (.5, .0), (.8, .0), (1.6, .3)], torce=20)
    fy = np.maximum(k((0, 0), (.33, 0), (.58, .085), (.82, 0), (1.6, 0)), 0); v = np.stack([0 * fy, fy, 0 * fy], 1); m.pes(v, v * [1, 1.25, 1], ponta=(fy * 300, fy * 260)); O['comemora'] = m.fim(); O['feliz'] = O['comemora']
    # pinta no ar: arco, curva e ponto
    m = Cena(E, 3.8); k = m.k; m.quadril(x=k((0, 0), (.6, -.012), (1.8, .012), (2.8, 0), (3.8, 0)), y=-.006); m.gira('chest', y=k((0, 0), (.5, 8), (1.2, -10), (1.9, 7), (2.7, -4), (3.8, 0)), x=-1); m.gira('spine', y=k((0, 0), (.5, 5), (1.2, -6), (1.9, 4), (3.8, 0))); m.gira('head', y=k((0, 0), (.5, 6), (1.2, -8), (1.9, 7), (2.7, -2), (3.8, 0)), x=k((0, 0), (.6, -5), (1.2, -2), (1.9, 2), (2.6, 1), (3.8, 0)), z=k((0, 0), (1.2, 4), (2.2, -4), (3, -7), (3.8, 0)))
    m.mao('L', [(0, PINC), (.5, (.130, .050, .180)), (.85, (.060, .095, .205)), (1.2, (-.030, .040, .215)), (1.55, (.030, -.050, .215)), (1.9, (.125, -.040, .185)), (2.2, (.075, .015, .215)), (2.45, (.050, .000, .195)), (2.6, (.050, .000, .232)), (2.8, (.055, -.010, .190)), (3.8, PINC)], polo=(.8, -.8, -.4), torce=[(0, 0), (.5, -20), (1.2, 40), (1.9, -20), (2.6, 10), (3.8, 0)], desvia=[(0, 0), (.45, -35), (1.2, -50), (1.9, -35), (2.6, -55), (3.1, -10), (3.8, 0)], dedos=.82, ponta=[(0, UP), (.45, (.45, .75, .6)), (.85, (.1, .75, .75)), (1.2, (-.45, .55, .8)), (1.55, (-.05, .30, 1.)), (1.9, (.55, .45, .8)), (2.25, (.1, .5, .85)), (2.6, (0, .25, 1.)), (3., (.1, .7, .6)), (3.8, UP)]); m.mao('R', [(0, BOLSA), (.6, (.105, -.130, .080)), (2.8, (.105, -.130, .080)), (3.8, BOLSA)], polo=PB, torce=[(0, 25), (.6, -10), (2.8, -10), (3.8, 25)], dedos=.3); m.pes(); m.vivo(.6); O['pinta'] = m.fim()
    # ajeita a bolsa: olha para ela, puxa a alça, volta
    m = Cena(E, 3.); k = m.k; o = k((0, 0), (.5, 1), (2., 1), (3, 0)); m.quadril(x=-.012 * o, y=-.004, tomba=k((0, 0), (.9, -3), (1.2, 2), (1.5, -3), (1.8, 1), (3, 0))); m.gira('spine', z=3 * o, y=-4 * o); m.gira('chest', x=4 * o, y=-6 * o); m.gira('head', x=k((0, 0), (.5, 13), (1.9, 12), (2.4, 0), (3, 0)), y=k((0, 0), (.5, -22), (1.9, -20), (2.5, 0), (3, 0)), z=5 * o); m.mao('R', [(0, BOLSA), (.45, (.085, -.150, .100)), (.9, (.090, -.185, .100)), (1.2, (.095, -.140, .085)), (1.5, (.090, -.185, .100)), (1.8, (.095, -.140, .085)), (2.2, (.100, -.175, .060)), (3, BOLSA)], polo=PB, torce=[(0, 25), (.5, 45), (2, 45), (3, 25)], dedos=[(0, .45), (.45, .2), (.8, .85), (1.9, .85), (2.3, .3), (3, .45)]); m.mao('L', PINC, polo=PL, dedos=.82, ponta=UP); m.pes(); m.r['bolsa_x'] = None; m.r.pop('bolsa_x'); m.vivo(.5); O['ajeita'] = m.fim()
    # inclina para olhar de perto, curiosa
    m = Cena(E, 3.2); k = m.k; o = k((0, 0), (.6, 1), (2.4, 1), (3.2, 0)); m.quadril(z=-.030 * o, y=-.004 - .030 * o, incl=11 * o); m.gira('spine', x=9 * o); m.gira('chest', x=7 * o); m.gira('head', x=-15 * o, z=k((0, 0), (.7, 11), (1.3, 11), (1.7, -10), (2.3, -10), (3.2, 0)), y=k((0, 0), (.7, 6), (1.7, -7), (2.4, -5), (3.2, 0))); m.mao('R', [(0, BOLSA), (.6, (.020, -.170, .140)), (2.4, (.020, -.170, .140)), (3.2, BOLSA)], polo=PB, torce=[(0, 25), (.6, 55), (2.4, 55), (3.2, 25)], dedos=.35); m.mao('L', [(0, PINC), (.6, (.070, -.095, .130)), (2.4, (.070, -.095, .130)), (3.2, PINC)], polo=PL, dedos=.82, ponta=UP); m.pes(); m.vivo(.5); O['inclina'] = m.fim()
    comuns(E, O, None); return O


# ================================================================ ver
def pele_na_pose(C, E, tr, i):
    """Pontos do corpo no quadro i."""
    pos = {b: np.array(q, float) for b, _, q in E['j']}; G, P = {}, {}; O = np.zeros_like(C.A['p'])
    for b, pai, _ in E['j']:
        R, D = tr.get(b, (None, None)); r = np.eye(3) if R is None else R[i]; d = 0 if D is None else D[i]
        if pai is None: G[b], P[b] = r, pos[b] + d
        else: G[b] = G[pai] @ r; P[b] = P[pai] + G[pai] @ (pos[b] - pos[pai] + d)
        w = C.W.get(b)
        if w is not None and w.any(): O += w[:, None] * ((C.A['p'] - pos[b]) @ G[b].T + P[b])
    return O
def foto(p, f, uv, T, g, s, c, al, W, H):
    from pincel import raster; from retrato import Janela
    j = Janela(g, s, c, al, W, H); X, Y, Z = j.tela(p); zb, t, b = raster(X, Y, Z, f, H, W); m = t >= 0; F_ = f[t[m]]; B = b[m].astype(float); im = np.ones((H, W, 3)) * [.55, .62, .68]; u = np.einsum('ij,ijk->ik', B, uv[F_]); c_ = T[np.clip((u[:, 1] * L).astype(int), 0, L - 1), np.clip((u[:, 0] * L).astype(int), 0, L - 1)]; N = uni(np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]))[t[m]]; l = .72 + .28 * np.clip(N @ uni(j.d * .5 + j.c * .7 + j.r * .3) * 2, 0, 1); im[m] = c_ * l[:, None]; return im
def visiveis(C, cruz, cara=()):
    a = C.A['f'][:, 0]; q = C.parte[a]; s = (q == 0) | (q == (1 if cruz else 2))
    for c in cara: s |= C.W['r_' + c][a] > .5
    return C.A['f'][s]


# ================================================================ gravar
def clipe_antigo(arq, nome):
    """Trilhas de um movimento que já existia: {osso: (rotações, deslocamento)} no ritmo em que foram gravadas."""
    b = open(arq, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); D = b[28 + n:]
    def ac(i): a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = dict(SCALAR=1, VEC3=3, VEC4=4)[a['type']]; curto = a['componentType'] == 5122; return np.frombuffer(D, '<i2' if curto else '<f4', a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k).astype(float) / (32767. if curto else 1.)
    from scipy.spatial.transform import Rotation
    an = next(a for a in g['animations'] if a['name'] == nome); R, t = {}, None
    for c in an['channels']:
        s = an['samplers'][c['sampler']]; t = ac(s['input'])[:, 0]; no = g['nodes'][c['target']['node']]; o = ac(s['output']); q = R.setdefault(no['name'], [None, None])
        if c['target']['path'] == 'rotation': q[0] = Rotation.from_quat(o).as_matrix()
        else: q[1] = o - np.array(no['translation'])
    return t, {k: tuple(v) for k, v in R.items()}

def sombra_leve(C, nome, ossos, alvo=(1000, 240, 460)):
    """Corpo só para a sombra: cada grupo (corpo, braços do desenho, braços soltos) emagrece sozinho, para sumir e aparecer junto com o dele."""
    import fast_simplification; M = Malha(ossos); ks = [b for b, _, _ in ossos]; X = np.stack([C.W.get(b, np.zeros(len(C.parte))) for b in ks], 1); V, N, F, J, W, k = [], [], [], [], [], 0
    for g, a in enumerate(alvo):
        f = C.A['f'][C.parte[C.A['f'][:, 0]] == g]; u, i = np.unique(f, return_inverse=True); p = C.A['p'][u]; i = i.reshape(-1, 3); e = 4e-3; v = p
        while True:                                              # retalhos: cola os pontos vizinhos até conseguir emagrecer
            _, a0, l = np.unique(np.round(p / e).astype(int), axis=0, return_index=True, return_inverse=True); t = l.ravel()[i]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; v, t = fast_simplification.simplify((p[a0] * 100).astype(np.float32), t.astype(np.int32), target_count=a, agg=7); v = v.astype(float) / 100
            if len(t) < a * 1.15 or e > .02: break
            e *= 1.3
        j = u[cKDTree(p).query(v)[1]]; o = np.argsort(-X[j], 1)[:, :4]; w = np.take_along_axis(X[j], o, 1); w /= w.sum(1, keepdims=True); o[w == 0] = 0; V.append(v); N.append(normais(v, t)); F.append(t + k); J.append(o); W.append(w); k += len(v)
    V = np.concatenate(V); M.p, M.n, M.uv, M.c, M.j, M.w, M.f = [V], [np.concatenate(N)], [np.zeros((k, 2))], [np.ones((k, 4))], [np.concatenate(J)], [np.concatenate(W)], [np.concatenate(F)]; grava_glb(os.path.join(SAI, nome + '_sombra.glb'), [('sombra', M)], ossos, None, nome='Sombra')

def esconde(arq, ossos):
    """O que começa escondido nasce com tamanho zero no próprio arquivo: quem usar o modelo sem villager.gd vê a pessoa do desenho."""
    b = open(arq, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n])
    for q in g['nodes']:
        if q['name'] in ossos: q['scale'] = [1e-4] * 3
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); open(arq, 'wb').write(struct.pack('<4sII', b'glTF', 2, 20 + len(js) + len(b) - 20 - n) + struct.pack('<II', len(js), 0x4E4F534A) + js + b[20 + n:])

def grava_tudo(nome, monta, faz, bracos_no_acorda=()):
    C, img, E = monta(); O = faz(E); O.pop('feliz'); t, tr = clipe_antigo(os.path.join(PASTA, 'base', nome + '.glb'), 'acorda'); fica = ('hips', 'spine', 'chest', 'head') + bracos_no_acorda; O['acorda'] = (t, {b: v for b, v in tr.items() if b in fica}); an = {}
    for c, (t, tr) in O.items():                                 # trilha que não sai do repouso não é gravada
        q = {}
        for b, (R, D) in tr.items():
            D = D if D is not None and abs(D).max() > 1e-4 else None; R = R if R is not None and abs(R - np.eye(3)).max() > 1e-3 else None
            if R is not None or D is not None: q[b] = (R if R is not None else np.repeat(np.eye(3)[None], len(t), 0), D)
        an[c] = (t, q)
    os_ = [(b, a, tuple(map(float, q))) for b, a, q in E['j']]; C.grava(nome, os_, an, img); esconde(os.path.join(SAI, nome + '.glb'), ['solto'] + ['r_' + c for c in CARAS]); sombra_leve(C, nome, os_); print(nome, {c: round(float(t[-1]), 2) for c, (t, _) in an.items()})

if __name__ == '__main__': nome = sys.argv[1]; grava_tudo(nome, globals()['monta_' + nome], globals()['m_' + nome], ('arm_R', 'fore_R', 'arm_L', 'fore_L') if nome == 'menino' else ())
