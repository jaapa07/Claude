"""Kellan e o Copiador (mundo 2), pela receita do Aidan e do elenco: o volume sai do desenho aprovado e a pintura da frente é o próprio desenho.
Cada um tem corpo e cabeça em volumes separados, no mesmo quadro (o do desenho inteiro, 832 x 1216). Os desenhos são recortados e coloridos em copista_desenhos/.
uso: PASTA=<rascunho> python3 copista.py kellan|copiador [malha] [foto]
precisa em PASTA: <peça>_cor.png (desenho recortado, com alfa), vol/<peça>.npz e vol/<peça>_entrada.png (TripoSG).
foto: guarda as vistas para o pintor (pinta_cn.py) fazer costas e lados; sem ela, usa o que o pintor já fez."""
import os, sys, time
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import aidan as A, elenco as E
from aidan import normais, raster, raster_uv, ss, uni, arq
from retrato import Janela, Modelo
L = A.L = E.L = 2048

# peça: n nome, z aumento do desenho dela, o onde começa no quadro, tri triângulos, fica/sai contorno (no quadro) que vale ou não vale nela,
# costas: (contorno, ponto do desenho que dá a cor), rosto: o que é liso e só pintado
FICHA = dict(
    kellan=dict(alt=1.78, vistas=(395, 830, dict(cima=-390, baixo=-830)),
        diz=dict(cima='a young man with messy navy blue hair, long open indigo purple haori coat with thin gold trim, wide sleeves, large gold ink dragon emblem on the back', baixo='a young man from the waist down, long indigo purple haori coat tails, lilac hakama trousers, dark leather shoes'),
        pecas=[dict(n='kellan2', z=2, o=(0, 0), tri=12500, fecha=(2.4, 3, 830, 9), sai=[(325, -9), (535, -9), (535, 158), (480, 158), (462, 150), (396, 150), (384, 158), (325, 158)],
                    costas=[([(300, 165), (560, 165), (585, 860), (290, 860)], (290, 400)), ([(318, 860), (530, 860), (520, 1050), (325, 1050)], (365, 930))]),
               dict(n='k2cab', z=4, o=(335, 0), tri=8000, fecha=(.9, 2), fica=[(335, 0), (525, 0), (525, 166), (476, 163), (459, 158), (455, 152), (441, 166), (427, 175), (413, 166), (402, 152), (399, 164), (386, 164), (335, 166)], costas=[([(388, 80), (476, 80), (476, 165), (388, 165)], (400, 60))],
                    rosto=[(396, 112), (412, 96), (446, 78), (464, 104), (463, 136), (446, 160), (429, 172), (412, 158), (398, 136)], cabelo=(400, 60))]),
    copiador=dict(alt=2.85, vistas=(418, 860, dict(cima=-410, baixo=-800)),
        diz=dict(cima='a dark sorcerer in a pointed purple hood with two bone horns, layered violet shoulder mantle embroidered with gold runes, wide navy sleeves, red sash', baixo='a dark sorcerer from the waist down, long flowing purple robe with deep folds, gold embroidered trim, tattered cape strips'),
        pecas=[dict(n='copiador2', z=2, o=(0, 0), tri=15500, fecha=(2.4, 3), sai=[(290, -9), (550, -9), (550, 190), (486, 198), (484, 242), (354, 242), (350, 198), (290, 190)],
                    costas=[([(290, 195), (550, 195), (560, 380), (280, 380)], (320, 290)), ([(325, 430), (510, 430), (510, 500), (325, 500)], (350, 470)), ([(300, 505), (530, 505), (600, 1160), (250, 1160)], (330, 720))]),
               dict(n='c2cab', z=4, o=(300, 10), tri=8000, fecha=(1.1, 2), fica=[(290, -9), (550, -9), (550, 193), (490, 201), (489, 250), (349, 250), (346, 201), (290, 193)], costas=[([(360, 140), (476, 140), (476, 330), (360, 330)], (372, 150))], cabelo=(372, 150), chifre=([(458, 132), (478, 122), (491, 98), (489, 68), (474, 42), (455, 24)], [13, 13, 11, 8.5, 5.5, .8], 418, [(442, -9), (560, -9), (560, 138), (479, 138), (467, 118), (454, 92), (438, 62)]))]))


def le(I, q):
    f = lambda c: nd.map_coordinates(c, [q[:, 1], q[:, 0]], order=1, mode='nearest')
    return np.stack([f(I[..., i]) for i in range(I.shape[2])], 1) if I.ndim == 3 else f(I)
def no_quadro(p, q): return q + p['o']
def ponto(D, p, xy): x, y = [int((a - b) * p['z']) for a, b in zip(xy, p['o'])]; return np.median(D[y - 5:y + 6, x - 5:x + 6].reshape(-1, 3), 0)

def desenho(p):
    """O desenho sem o contorno de fora, a distância até a borda e a versão das costas: só as cores largas, sem o que é da frente."""
    im = np.asarray(Image.open(arq(p['n'] + '_cor.png')).convert('RGBA')).astype(np.float32) / 255; z = p['z']; d = cv2.distanceTransform((im[..., 3] > .6).astype(np.uint8), cv2.DIST_L2, 5)
    i = nd.distance_transform_edt(d < 2.2 * z, return_distances=False, return_indices=True); D = im[..., :3][i[0], i[1]]; c = (D * 255).astype(np.uint8).copy()
    for pol, onde in p.get('costas', []): cv2.fillPoly(c, [((np.array(pol) - p['o']) * z).astype(np.int32)], tuple(float(a) * 255 for a in ponto(D, p, onde)))
    c = cv2.resize(c, None, fx=.5 / z, fy=.5 / z, interpolation=cv2.INTER_AREA)
    for _ in range(3): c = cv2.medianBlur(c, 11)
    return D, d / z, cv2.resize(cv2.GaussianBlur(c, (0, 0), 2.), (D.shape[1], D.shape[0])).astype(np.float32) / 255

def frente(v, f, lado=1, e=2):
    return raster(v[:, 0] * e, -v[:, 1] * e, v[:, 2] * lado, f, 1240 * e, 840 * e)[0]

PERNAS_K = dict(R=[(372, 545, 74, 62), (364, 800, 80, 52), (378, 1095, 40, 44)], L=[(468, 545, 80, 62), (470, 810, 90, 52), (468, 1120, 68, 44)])            # eixo e raio de cada perna do Kellan: x, y, z, r
def na_perna(l, x, y, z):
    """Distância ao eixo da perna em raios (1 = na calça). Na frente vale a largura inteira: lá só existe a calça."""
    e = np.array(PERNAS_K[l], float); cx, cz, ra = [np.interp(y, e[:, 1], e[:, i]) for i in (0, 2, 3)]; dx, dz = (x - cx) / ra, (z - cz) / ra; return np.where(dz > .35, np.maximum(np.abs(dx) / 1.06, .35), np.hypot(dx, dz)), ra
def manga(x, y, z):
    """Do Kellan: positivo é manga ou mão, negativo é casaco. Lá embaixo a mão só tem o casaco atrás dela."""
    m = np.maximum(np.interp(y, [330, 520, 660], [324, 316, 298]) - x, x - np.interp(y, [330, 440, 560, 650], [508, 516, 520, 556])); return np.where(y > 585, np.minimum(m, z - np.where(x < 425, -6, 8)), m)
def cajado(x, y, z): return (np.abs(x - np.interp(y, [596, 1200], [142, 194])) < 25) & (z > 82) & (y > 598)
def talha(nome, x, y, z, g):
    """O que sai do volume para as partes se mexerem sozinhas: um vão fino entre manga e casaco, entre perna e casaco, e o cajado (refeito em copista_pecas)."""
    if nome == 'copiador2': return cajado(x, y, z)
    if nome != 'kellan2': return np.zeros(x.shape, bool)
    o = (np.abs(manga(x, y, z)) < 1.1 * g) & (y > 345) & (y < 715)
    for l in 'RL': d, ra = na_perna(l, x, y, z); o |= (d > 1) & (d < 1 + 2.3 * g / ra) & (y > 600) & (y < 1105)
    o |= (np.minimum(na_perna('R', x, y, z)[0], na_perna('L', x, y, z)[0]) > 1) & (y > 868) & (y < 1092) & (x > 316) & (x < 532)      # retalhos presos atrás das calças
    o |= (y > 585) & (y < 800) & (x < np.interp(y, [640, 800], [318, 262])) & (manga(x, y, z) < 0)                                   # a ponta da cauda que ficava solta no ar
    return o

def fecha(V, F, q, g, voltas=3, desde=0, mais=0, nome=''):
    """Pano fino sai do volume furado: refeito em quadradinhos com os furos fechados, sem perder o encaixe no desenho."""
    from skimage.measure import marching_cubes
    r = np.random.default_rng(1).random((len(F), 16, 2)); r = np.where(r.sum(-1, keepdims=True) > 1, 1 - r, r); T = V[F]; P = np.concatenate([V, (T[:, None, 0] + r[..., :1] * (T[:, None, 1] - T[:, None, 0]) + r[..., 1:] * (T[:, None, 2] - T[:, None, 0])).reshape(-1, 3)])
    lo = V.min(0) - 8 * g; n = np.ceil((V.max(0) + 8 * g - lo) / g).astype(int) + 1; S = np.zeros(n, bool); S[tuple(np.round((P - lo) / g).astype(int).T)] = True; S = nd.binary_fill_holes(nd.binary_closing(S, nd.generate_binary_structure(3, 1), iterations=voltas))
    if mais: a = int((-desde - lo[1]) / g); B = np.pad(S[:, :a], 12); B = nd.binary_closing(B, nd.generate_binary_structure(3, 1), iterations=mais)[12:-12, 12:-12, 12:-12]; lx = np.arange(n[0]) * g + lo[0]; fora = (lx < 312) | (lx > 530); S[fora, :a] = B[fora]          # a cauda fina do casaco
    for y in range(S.shape[1]): S[:, y] = nd.binary_fill_holes(S[:, y])                                  # roupa é casca: sem a parede de dentro, a frente e as costas não se misturam
    X, Y, Z = np.meshgrid(*[np.arange(m) * g + l for m, l in zip(n, lo)], indexing='ij', sparse=True); S &= ~talha(nome, *np.broadcast_arrays(X, -Y, Z), g); lb, m = nd.label(S); t = np.bincount(lb.ravel()); t[0] = 0; S = (t > 900)[lb]              # migalhas do corte saem
    v, f, _, _ = marching_cubes(nd.gaussian_filter(S.astype(np.float32), .75), .42); v = v * g + lo; f = f[:, ::-1].astype(np.int64); f = f if np.einsum('ij,ij->', normais(v, f), v - v.mean(0)) > 0 else f[:, ::-1]
    d, i = cKDTree(V).query(v, k=8); w = 1 / (d + g); return v, f, np.c_[v[:, 0], -v[:, 1]] + ((q - np.c_[V[:, 0], -V[:, 1]])[i] * w[..., None]).sum(1) / w.sum(1)[:, None]

def monta(nome):
    o = [[], [], [], [], []]; n = 0; A.NUVEM.clear(); base = None
    for i, p in enumerate(FICHA[nome]['pecas']):
        V, F, q, _ = A.parte(arq(f'vol/{p["n"]}.npz'), arq(f'vol/{p["n"]}_entrada.png'), arq(p['n'] + '_cor.png'), p['z'], (0, 0)); V, F, q = fecha(V, F, q, **dict(zip(('g', 'voltas', 'desde', 'mais'), p['fecha'])), nome=p['n']); V = V + [p['o'][0], -p['o'][1], 0]; q = no_quadro(p, q)
        if i:                                                  # a cabeça de perto fica onde estava a do corpo inteiro
            za, zb = frente(V, F), frente(*base); m = (za > -1e8) & (zb > -1e8); m[int(2 * 170):] = False; dz = np.median((zb - za)[m]); V[:, 2] += dz; print('  profundidade', round(dz, 1))
        else: base = (V.copy(), F.copy())
        V = A.suave(V, F, 5)
        if 'rosto' in p:                                       # quem desenha olhos e boca é a pintura, não o relevo
            a = E.cv2_dentro(p['rosto'], q); r = (a & (V[:, 2] > np.percentile(V[a, 2], 55) - 14)).astype(float); m = A.vizinhos(F, len(V)); g = np.maximum(np.asarray(m.sum(1)).ravel(), 1)
            for _ in range(8): r = r * .5 + .5 * (m @ r) / g
            V = A.suave(V, F, 45, .5, 0, np.clip(r * 1.6 - .6, 0, 1)[:, None])
        if 'molda' in p: V = p['molda'](V, q)                 # acerto de relevo próprio da peça
        if 'sai' in p: V, F, q = A.corta(V, F, q, ~E.cv2_dentro(p['sai'], q), .004)
        if 'fica' in p: V, F, q = A.corta(V, F, q, E.cv2_dentro(p['fica'], q))
        if 'chifre' in p:                                      # o volume abre a ponta do chifre em dedos: ele é um tubo liso, no lugar do desenho
            pts, larg, meio, fora = p['chifre']; esp = lambda P: [(2 * meio - x, y) for x, y in P]; zs = np.median(V[np.abs(q[:, 1] - 125) < 8, 2]); V, F, q = A.corta(V, F, q, ~(E.cv2_dentro(fora, q) | E.cv2_dentro(np.maximum(esp(fora), [[0, -9]]), q)))
            for P in (pts, esp(pts)):
                m = 26; t = np.linspace(0, 1, m); k = np.linspace(0, 1, len(P)); c = A.C.__dict__.get('curva') or __import__('malha').curva; e = c(np.array(P, float), m); w = np.interp(t, k, larg) * (1 + .05 * np.sin(t * 60)); d = uni(np.gradient(e, axis=0)); l_ = np.stack([-d[:, 1], d[:, 0]], 1); b = np.arange(10) * np.pi / 5
                h = np.concatenate([np.c_[e[j, 0] + l_[j, 0] * w[j] * np.cos(b), -(e[j, 1] + l_[j, 1] * w[j] * np.cos(b)), zs + 6 + 26 * np.sin(t[j] * 2.6) + w[j] * np.sin(b)] for j in range(m)]); hf = np.array([x for j in range(m - 1) for a in range(10) for x in ([j * 10 + a, j * 10 + (a + 1) % 10, j * 10 + 10 + a], [j * 10 + (a + 1) % 10, j * 10 + 10 + (a + 1) % 10, j * 10 + 10 + a])])
                hn = normais(h, hf); hf = hf if np.einsum('ij,ij->', hn, h - np.repeat(h.reshape(m, 10, 3).mean(1), 10, 0)) > 0 else hf[:, ::-1]
                for l, a in zip(o, (h, hf + n, np.c_[h[:, 0], -h[:, 1]], normais(h, hf), np.full(len(h), i))): l.append(a)
                n += len(h)
        v, f, q2, nn = A.enxuga(V, F, q, p['tri'], i)[:4]
        for l, a in zip(o, (v, f + n, q2, nn, np.full(len(v), i))): l.append(a)
        n += len(v)
    return [np.concatenate(a) for a in o]

def enfeite(nome, q, n, c):
    """Costas: o círculo de tinta dourado (igual nos dois; só o do Copiador tem o olho) e, nele, a faixa vermelha que dá a volta."""
    cx, cy, R = dict(kellan=(432, 318, 62), copiador=(418, 318, 50))[nome]; X = np.zeros((1000, 1000), np.float32); k = 400
    for t in np.linspace(0, 1, 900): a = -1.2 + t * 5.75; cv2.circle(X, (int(500 + k * np.cos(a)), int(500 + k * np.sin(a))), int(8 + 46 * np.sin(np.pi * min(1, t * 1.25 + .08)) ** 1.6), 1., -1, cv2.LINE_AA)
    if nome == 'copiador': cv2.ellipse(X, (500, 500), (250, 118), 0, 0, 360, 1., 26, cv2.LINE_AA); cv2.circle(X, (500, 500), 72, 1., -1, cv2.LINE_AA)
    else: cv2.polylines(X, [np.array([(500 + int(b * np.sin(b / 60)), 250 + int(j)) for j, b in zip(np.linspace(0, 500, 60), np.linspace(10, 120, 60))])], False, 1., 34, cv2.LINE_AA)
    X = cv2.GaussianBlur(X, (0, 0), 2.); tras = ss(.15, .4, -n[:, 2]); g = nd.map_coordinates(X, [(q[:, 1] - cy) / R * k + 500, (q[:, 0] - cx) / R * k + 500], order=1) * tras; luz = np.clip(.75 + .4 * n[:, 1], .5, 1.1)
    if nome == 'copiador':
        y = q[:, 1] - 434 - 5 * np.sin((q[:, 0] - 330) / 175 * np.pi); f = ss(0, 2, y) * ss(78, 76, y) * ss(94, 90, np.abs(q[:, 0] - 418)) * tras; tira = .55 + .45 * np.abs(np.sin(y / 78 * np.pi * 4 + (q[:, 0] - 418) * .012)) ** .5; v = np.array([.44, .10, .14]) * (tira * luz * 1.1)[:, None]; c = c * (1 - f[:, None]) + v * f[:, None]
    g = np.clip(g, 0, 1)[:, None] * .92; return c * (1 - g) + np.array([.83, .60, .24]) * luz[:, None] * g

def pinta(nome, r, vm, fi, uv, nuvem, es, com=True):
    v, f, q, n, k = r; X = uv * L; vista = np.delete(fi, es, 0); tri, ba = raster_uv(X, vista, L); M = tri >= 0; F = vista[tri[M]]; b = ba[M].astype(np.float32); I = lambda a: np.einsum('ij,ij...->i...', b, a[vm[F]])
    p, nn, qd, kk = I(v), uni(I(n)), I(q), np.rint(I(k.astype(float))).astype(int); d, i = cKDTree(nuvem[0]).query(p, k=6, workers=4); w = 1 / (d + .3); cu = (nuvem[1][i] * w).sum(1) / w.sum(1); c = np.zeros((len(p), 3)); W = np.zeros(len(p))
    for j, pc in enumerate(FICHA[nome]['pecas']):
        a = kk == j; D, bo, co = desenho(pc); z = frente(v, f[k[f[:, 0]] == j]); x, y = np.clip((p[a, 0] * 2).astype(int), 0, z.shape[1] - 1), np.clip((-p[a, 1] * 2).astype(int), 0, z.shape[0] - 1); qz = (qd[a] - pc['o']) * pc['z']; pz = p[a, 2]
        wf = ss(.08, .30, nn[a, 2]) * (pz > z[y, x] - 4) * ss(1.5, 5, le(bo, qz)); longe = nd.maximum_filter(z, 9)[y, x] > pz + 18; wf = np.where(longe, 0, wf)                      # atrás da borda de outra peça o desenho é o da outra peça
        if 'rosto' in pc: wf = np.where(E.cv2_dentro(pc['rosto'], qd[a]) & (nn[a, 2] > .02) & (pz > np.percentile(pz, 97) - 58), 1., wf)                                    # rosto: sempre o desenho
        certo = np.where((wf > .85) & ~longe)[0]; certo = certo[::max(1, len(certo) // 300000)]; dd, ii = cKDTree(p[a][certo]).query(p[a], k=12, workers=4); g = 1 / (dd + 1.)**2; perto = (le(D, qz[certo])[ii] * g[..., None]).sum(1) / g.sum(1)[:, None]
        costa = ss(.05, .30, -nn[a, 2]); at = perto * (1 - costa[:, None]) + le(co, qz) * costa[:, None]
        if 'cabelo' in pc: zc = np.percentile(pz, 97); g = ss(zc - 58, zc - 80, pz)[:, None] * ss(150, 132, qd[a, 1:]); at = at * (1 - g) + ponto(D, pc, pc['cabelo']) * g
        if 'chifre' in pc:                                     # osso com anéis, escuro na raiz
            pts, _, meio, fora = pc['chifre']; e = __import__('malha').curva(np.array(pts, float), 600); qe = qd[a].copy(); qe[:, 0] = np.where(qe[:, 0] < meio, 2 * meio - qe[:, 0], qe[:, 0]); ch = E.cv2_dentro(fora, qe); _, ie = cKDTree(e).query(qe); t = ie / 599
            osso = np.array([.80, .73, .60]) * (.42 + .62 * ss(0, .5, t))[:, None] * (1 - .20 * ss(.55, 1, np.sin(t * 75)) * ss(.9, .5, t))[:, None]; at = np.where(ch[:, None], osso, at); wf = np.where(ch, 0, wf)
        tom = 1 + .14 * nn[a, 1] + .45 * np.tanh(cu[a] * 2.2) - .30 * ss(.10, .45, -cu[a]); at = np.clip(at * tom[:, None], 0, 1); c[a] = le(D, qz) * wf[:, None] + at * (1 - wf[:, None]); W[a] = wf
    if com: fu = A.pintadas(p, nn, v, f, c); w = W * ss(.12, .36, nn[:, 2]); fixo = np.zeros(len(p), bool)
    if com and nome == 'copiador': fixo = (qd[:, 1] < 138) & (np.abs(qd[:, 0] - 418) > 52)
    if com: w = np.where(fixo, 1, w); c = fu * (1 - w[:, None]) + c * w[:, None]
    c = enfeite(nome, qd, nn, c)
    if nome == 'kellan':                                       # ele usa máscara: a pele da testa e os pontos claros viram cabelo
        g = (kk == 1) & ((qd[:, 1] < 114) | ((nn[:, 2] < .25) & (qd[:, 1] < 168))); g = (ss(.62, .80, c[:, 0] / np.maximum(c[:, 2], .02)) * g)[:, None]; c = c * (1 - g) + np.array([.075, .10, .25]) * (1 + .5 * nn[:, 1:2]) * g
    o = np.zeros((L, L, 3), np.float32); o[M] = c; i = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); return o[i[0], i[1]]

def esconde(r, vm, fi, uv, lb):
    """O triângulo tapado nas quatro vistas ganha um quadradinho só dele na beira da folha: é pintado pelo lugar que ocupa, e não vira caco de outra cor."""
    k = .925; c = 10; a = np.where(uv[fi[:, 0], 0] < 0)[0]; F = r[1][a]; uv = np.where(uv < 0, uv, uv * k); m0 = int(L * k) + 3; n = L // c; m = (L - m0) // c
    cel = [(m0 + i * c, j * c) for j in range(n) for i in range(m)] + [(j * c, m0 + i * c) for i in range(m) for j in range(m0 // c)]; assert len(cel) * 2 >= len(a), (len(cel) * 2, len(a))
    o = np.array(cel, float)[np.arange(len(a)) // 2]; q = np.array([[(1, 1), (7.5, 1), (1, 7.5)], [(9, 9), (2.5, 9), (9, 2.5)]])[np.arange(len(a)) % 2]; novo = (o[:, None] + q) / L; b = len(vm); fi = fi.copy(); fi[a] = np.arange(F.size).reshape(-1, 3) + b
    vm, uv = np.concatenate([vm, F.ravel()]), np.vstack([uv, novo.reshape(-1, 2)]); usa = np.zeros(len(vm), bool); usa[fi] = True; return vm[usa], (np.cumsum(usa) - 1)[fi], uv[usa], a[:0]

def vistas(nome):
    x, al, ys = FICHA[nome]['vistas']; A.FOTOS = {f'{nome}2_{n}_{g}': Janela(g, 2, (x, y, 0), al) for g in (180, 90, -90) for n, y in ys.items()}; T = {f'{nome}2_{n}_{g}': ('Back' if g == 180 else 'Side') + ' view of ' + FICHA[nome]['diz'][n] for g in (180, 90, -90) for n in ys}
    A.DIZ = type('D', (dict,), dict(__getitem__=lambda s, k: T.get(k) or T[k.replace('_90', '_-90')]))()

def foto(nome, r, vm, fi, uv, img, giros=(0, 40, 90, 180, -90, -40), perto=None):
    v, _, _, n, _ = r; m = Modelo([('t', dict(p=v[vm], n=n[vm], uv=uv, c=np.ones((len(vm), 4)), f=fi))], [img.astype(np.float32)]); c = (v.min(0) + v.max(0)) / 2; al = np.ptp(v[:, 1]) * 1.05; o = []
    if perto: c = c * [0, 0, 1] + [perto[2], perto[0], 0]; al = perto[1]
    for g in giros: x = m.foto(Janela(g, 4, c, al, 700, 1000)); o.append(np.where(x['M'][..., None] > .02, x['cor'] * (.55 + .45 * x['luz'][..., None]) + .75 * (1 - x['M'][..., None]), .75))
    Image.fromarray((np.clip(np.hstack(o), 0, 1) * 255).astype('u1')).save(arq(f'ver_{nome}{"_perto" if perto else ""}.jpg'), quality=90)


if __name__ == '__main__':
    t0 = time.time(); nome = sys.argv[1]; cam = arq(f'malha_{nome}.npz'); E.ESC.update({('cab', 0): .75, ('tor', 0): 1.7})
    if 'malha' in sys.argv: r = monta(nome); nu = [np.concatenate([a[i] for a in A.NUVEM]) for i in (0, 1)]; vm, fi, uv, lb = E.abre(r[0], r[1], r[4]); vm, fi, uv, es = esconde(r, vm, fi, uv, lb); np.savez(cam, *r, *nu, vm, fi, uv, es); print(len(r[1]), 'triângulos', round(time.time() - t0), 's', flush=True)
    d = np.load(cam); d = [d[f'arr_{i}'] for i in range(11)]; r, nu, (vm, fi, uv, es) = d[:5], d[5:7], d[7:]; vistas(nome); img = pinta(nome, r, vm, fi, uv, nu, es, 'foto' not in sys.argv); print('pintado', round(time.time() - t0), 's', flush=True)
    if 'foto' in sys.argv: A.fotografa(img, uv, (*r, None), vm, fi); os.replace(arq('pintor.json'), arq(f'pintor_{nome}.json'))
    Image.fromarray((img * 255).astype('u1')).save(arq(f'pele_{nome}.png')); foto(nome, r, vm, fi, uv, img); foto(nome, r, vm, fi, uv, img, (0, 35, -35), (-230, 460, FICHA[nome]['vistas'][0] + 20)); print('pronto', round(time.time() - t0), 's')
