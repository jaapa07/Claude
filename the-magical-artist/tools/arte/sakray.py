"""Sakray: parte do modelo enviado pelo autor do jogo (fonte/sakray_tripo.glb, uma malha única sem esqueleto).

Este script separa as regiões da malha, monta o esqueleto completo, calcula o peso de cada vértice, arredonda a silhueta,
troca os punhos fechados por mãos articuladas, redesenha o rosto em alta resolução e grava o GLB do jogo com os movimentos.
"""
import io, os, sys, json, struct, colorsys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from malha import *

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, '..', '..', 'assets', 'characters', 'sakray')
ESC, ORIG = 1.80, np.array([-.022, 0., .075])                # unidades do arquivo -> metros, com o corpo no centro
mt = lambda p: (np.asarray(p, float) - ORIG) * ESC
suave = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


def le_glb(arq):
    b = open(arq, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 28 + n
    T = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; K = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
        return np.frombuffer(b, T[a['componentType']], a['count'] * K[a['type']], o + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, K[a['type']])
    def img(i):
        v = j['bufferViews'][j['images'][i]['bufferView']]; q = o + v.get('byteOffset', 0); return Image.open(io.BytesIO(b[q:q + v['byteLength']])).convert('RGB')
    p = j['meshes'][0]['primitives'][0]; at = p['attributes']
    return acc(at['POSITION']).astype(float), acc(at['NORMAL']).astype(float), acc(at['TEXCOORD_0']).astype(float), acc(p['indices']).reshape(-1, 3).astype(int), [img(i) for i in range(3)]


# ================================================================ regiões
NADA, CABELO, PANO, BRACO_R, BRACO_L, TRONCO, SAIA, PERNA_R, PERNA_L, ROLO, TIRA, CABECA = range(12)
ESCURO, C_PANO, C_CABELO, PELE, BRANCO, OURO = range(6)

def classes(UV, F, cor):
    """Classe de cor de cada triângulo, pela mediana de sete amostras da textura."""
    T = np.asarray(cor).astype(float) / 255; L = T.shape[0]
    bar = np.array([[1/3, 1/3, 1/3], [.6, .2, .2], [.2, .6, .2], [.2, .2, .6], [.45, .45, .1], [.1, .45, .45], [.45, .1, .45]])
    px = np.clip((np.einsum('kb,fbi->fki', bar, UV[F]) * L).astype(int), 0, L - 1); med = np.median(T[px[..., 1], px[..., 0]], 1)
    h, s, v = np.array([colorsys.rgb_to_hsv(*c) for c in med]).T; h = h * 360; cl = np.zeros(len(F), int)
    cl[(h > 172) & (h < 205) & (s > .45) & (v > .22)] = C_PANO; cl[(h >= 214) & (h < 240) & (s > .55) & (v > .42)] = C_CABELO
    cl[(h < 40) & (s > .12) & (s < .50) & (v > .62)] = PELE; cl[(s <= .16) & (v > .5)] = BRANCO; cl[(h > 18) & (h < 55) & (s >= .30) & (v > .16) & (cl == 0)] = OURO
    return cl

def lacos(u, W, y):
    """Contornos fechados da malha na altura y: lista de (mínimo, máximo, triângulos)."""
    s = u[:, 1] > y; c = s[W].sum(1); viz, seg = {}, []
    for t in np.where((c > 0) & (c < 3))[0]:
        a = [(min(W[t, i], W[t, j]), max(W[t, i], W[t, j])) for i, j in ((0, 1), (1, 2), (2, 0)) if s[W[t, i]] != s[W[t, j]]]
        for e in a: viz.setdefault(e, []).append(len(seg))
        seg.append((t, a))
    pt = lambda e: u[e[0]] + (u[e[1]] - u[e[0]]) * (y - u[e[0], 1]) / (u[e[1], 1] - u[e[0], 1])
    vis, out = set(), []
    for i in range(len(seg)):
        if i in vis: continue
        pilha, g = [i], []; vis.add(i)
        while pilha:
            a = pilha.pop(); g.append(a)
            for e in seg[a][1]:
                for b in viz[e]:
                    if b not in vis: vis.add(b); pilha.append(b)
        q = np.array([pt(e) for a in g for e in seg[a][1]]); out.append((q.min(0), q.max(0), np.array([seg[a][0] for a in g])))
    return out

def rotulos(u, W, cl):
    """Vota a região de cada triângulo fatiando o corpo de baixo para cima (unidades do arquivo)."""
    V = np.zeros((len(W), 12))
    for y in np.arange(.004, .992, .004):
        for a, b, tt in lacos(u, W, y):
            n = np.bincount(cl[tt], minlength=6); c = (a + b) / 2; t = b - a; N = n.sum(); r = NADA
            if n[C_CABELO] > .6 * N and y > .55: r = CABELO
            elif y < .655:
                if .13 < c[0] + .245 < .13: pass
                if c[0] < -.140 and .055 < c[2] < .125 and y > .395 and t[0] < .095 and t[2] < .095: r = BRACO_R
                elif c[0] > .068 and -.005 < c[2] < .10 and y > .385 and t[0] < .095 and t[2] < .095 and y > .385 + .0 * t[0]: r = BRACO_L
                elif n[C_PANO] > .5 * N and y < .50 and a[0] > -.225 and b[0] < -.030 and b[2] < .03 and a[2] > -.068: r = TIRA
                elif n[C_PANO] > .5 * N: r = PANO
                elif y > .395 and b[0] < -.09 and b[2] < .088 and t[0] < .06 and t[2] < .06: r = ROLO
                elif y > .468: r = TRONCO
                elif y > .32:
                    perna = a[2] > .018 and t[2] < .135 and t[2] > .09
                    r = SAIA if not perna else (PERNA_R if c[0] < -.02 else PERNA_L)
                    if perna and t[0] > .17: V[tt[u[W[tt]].mean(1)[:, 0] < -.011], PERNA_R] += 1; V[tt[u[W[tt]].mean(1)[:, 0] >= -.011], PERNA_L] += 1; continue
                elif c[0] < -.02 and a[2] > -.02: r = PERNA_R
                elif c[0] >= -.02 and a[2] > -.02: r = PERNA_L
            else:
                if n[C_PANO] > .85 * N: r = PANO
            if r: V[tt, r] += 1
            else:
                cen = u[W[tt]].mean(1); k = cl[tt]
                q = np.where(k == C_CABELO, CABELO, np.where(k == C_PANO, PANO, np.where((cen[:, 1] > .735) & (cen[:, 2] > -.03), CABECA, TRONCO))); V[tt, q] += 1
    lab = V.argmax(1); lab[V.max(1) == 0] = NADA
    # vizinhança por arestas
    e = {}; viz = [[] for _ in W]
    for t, (a, b, c) in enumerate(W):
        for x in ((a, b), (b, c), (c, a)): e.setdefault((min(x), max(x)), []).append(t)
    for ts in e.values():
        for i in ts:
            for k in ts:
                if i != k: viz[i].append(k)
    for _ in range(12):
        for t in np.where(lab == NADA)[0]:
            q = [lab[k] for k in viz[t] if lab[k]]
            if q: lab[t] = max(set(q), key=q.count)
    # ilhas pequenas (bordados e joias) assumem a região que as cerca
    for _ in range(2):
        vis = np.zeros(len(W), bool)
        for t0 in range(len(W)):
            if vis[t0]: continue
            g, pilha, bo = [], [t0], []; vis[t0] = True
            while pilha:
                t = pilha.pop(); g.append(t)
                for k in viz[t]:
                    if lab[k] == lab[t0]:
                        if not vis[k]: vis[k] = True; pilha.append(k)
                    else: bo.append(lab[k])
            if len(g) < 45 and bo: lab[g] = max(set(bo), key=bo.count)
    return lab, viz


# ================================================================ esqueleto (posições no arquivo original)
J = [('root', None, (-.022, 0, .075)), ('hips', 'root', (-.022, .500, .085)), ('spine', 'hips', (-.022, .565, .088)), ('chest', 'spine', (-.021, .635, .078)),
     ('neck', 'chest', (-.036, .745, .040)), ('head', 'neck', (-.043, .795, .045)), ('hair_top', 'head', (-.045, .945, .020)),
     ('clav_R', 'chest', (-.055, .722, .060)), ('arm_R', 'clav_R', (-.130, .705, .068)), ('fore_R', 'arm_R', (-.166, .585, .080)), ('hand_R', 'fore_R', (-.1745, .480, .102)),
     ('clav_L', 'chest', (.012, .722, .045)), ('arm_L', 'clav_L', (.060, .702, .036)), ('fore_L', 'arm_L', (.094, .588, .046)), ('hand_L', 'fore_L', (.1315, .480, .079)),
     ('leg_R', 'hips', (-.068, .475, .092)), ('shin_R', 'leg_R', (-.110, .270, .100)), ('foot_R', 'shin_R', (-.147, .068, .082)), ('toe_R', 'foot_R', (-.168, .022, .148)),
     ('leg_L', 'hips', (.036, .475, .080)), ('shin_L', 'leg_L', (.076, .270, .086)), ('foot_L', 'shin_L', (.094, .068, .070)), ('toe_L', 'foot_L', (.112, .022, .138)),
     ('flap_FR', 'hips', (-.095, .505, .140)), ('flap_FL', 'hips', (.055, .505, .130)), ('flap_BR', 'hips', (-.095, .505, .025)), ('flap_BL', 'hips', (.050, .505, .015)),
     ('tail_1', 'hips', (-.078, .470, .020)), ('tail_2', 'tail_1', (-.100, .330, -.045)),
     ('cape_R1', 'chest', (-.165, .690, -.010)), ('cape_R2', 'cape_R1', (-.235, .540, -.030)), ('cape_R3', 'cape_R2', (-.285, .380, -.005)),
     ('cape_C1', 'chest', (-.035, .690, -.040)), ('cape_C2', 'cape_C1', (-.025, .530, -.068)), ('cape_C3', 'cape_C2', (-.010, .370, -.075)),
     ('cape_L1', 'chest', (.095, .690, -.010)), ('cape_L2', 'cape_L1', (.170, .540, -.035)), ('cape_L3', 'cape_L2', (.250, .380, -.030)),
     ('hair_R1', 'head', (-.115, .830, -.020)), ('hair_R2', 'hair_R1', (-.185, .755, -.075)), ('hair_R3', 'hair_R2', (-.245, .690, -.100)),
     ('hair_C1', 'head', (-.045, .830, -.030)), ('hair_C2', 'hair_C1', (-.040, .745, -.095)), ('hair_C3', 'hair_C2', (-.040, .675, -.140)),
     ('hair_L1', 'head', (.025, .830, -.020)), ('hair_L2', 'hair_L1', (.095, .755, -.075)), ('hair_L3', 'hair_L2', (.160, .690, -.100)),
     ('lock_R', 'head', (-.088, .860, .070)), ('lock_L', 'head', (.000, .860, .070))]
OSSOS = [(n, p, tuple(mt(q))) for n, p, q in J]
POS = {n: np.array(q) for n, _, q in OSSOS}

# Mão em repouso: referencial próprio (d = dedos, n = palma, z = polegar), alinhado ao antebraço
KM = 1.12                                                    # as mãos do modelo são um pouco maiores que as reais
DEDO = [(.0300, .0900, .072, .0100, 3.5), (.0102, .0940, .080, .0104, .5), (-.0096, .0915, .074, .0101, -3), (-.0282, .0840, .059, .0090, -8)]   # lado, início, comprimento, raio, abertura
MAO = {}
for s, lado in (('L', 1), ('R', -1)):
    d = uni(POS[f'hand_{s}'] - POS[f'fore_{s}']); z = uni(np.array([0, 0, 1.]) - d * d[2]); n = np.cross(d, z)
    if n[0] * lado > 0: n = -n                                # n aponta para a coxa
    MAO[s] = (d, n, z); o = POS[f'hand_{s}']; g = lambda a, b, c, o=o, d=d, n=n, z=z: tuple(o + (d * a + n * b + z * c) * KM)
    OSSOS += [(f'idx_{s}1', f'hand_{s}', g(.090, .001, .0300)), (f'idx_{s}2', f'idx_{s}1', g(.122, .004, .0320)), (f'fin_{s}1', f'hand_{s}', g(.091, .001, -.006)), (f'fin_{s}2', f'fin_{s}1', g(.126, .004, -.007)),
              (f'thb_{s}1', f'hand_{s}', g(.030, .008, .027)), (f'thb_{s}2', f'thb_{s}1', g(.062, .018, .054)), (f'prop_{s}', f'hand_{s}', g(.080, .030, .006))]
POS = {n: np.array(q) for n, _, q in OSSOS}


def coluna(x, y, tab):
    """Pesos (direita, centro, esquerda) de um ponto entre três colunas cujos eixos mudam com a altura."""
    t = np.asarray(tab, float); o = np.argsort(t[:, 0]); r, c, l = (np.interp(y, t[o, 0], t[o, i]) for i in (1, 2, 3))
    R = np.clip((c - x) / (c - r), 0, 1); L = np.clip((x - c) / (l - c), 0, 1); R, L = suave(R, 0, 1), suave(L, 0, 1); return R, 1 - R - L, L

def pesos(p, lab):
    """Pesos de um conjunto de pontos (unidades do arquivo) que pertencem à mesma região."""
    x, y, z = p.T; um = np.ones(len(p)); w = {}
    def soma(**k):
        for b, v in k.items(): w[b] = w.get(b, 0) + v
    if lab in (TRONCO, SAIA, ROLO):
        a, b, c = suave(y, .535, .595), suave(y, .600, .665), suave(y, .735, .765); alto = suave(y, .625, .665)
        sR, sL = suave(-x, .098, .142) * alto, suave(x, .030, .074) * alto; kR, kL = suave(-x, .045, .10) * suave(y, .66, .71) * .7 * (1 - sR), suave(x, -.005, .045) * suave(y, .66, .71) * .7 * (1 - sL)
        r = 1 - sR - sL - kR - kL; f = suave(y, .515, .385) * (0 if lab == ROLO else 1); fr = suave(z, .055, .115); le = suave(x, -.065, .020)
        soma(arm_R=sR, arm_L=sL, clav_R=kR, clav_L=kL, hips=r * (1 - a) * (1 - f), spine=r * a * (1 - b), chest=r * b * (1 - c), neck=r * c)
        for n, v in (('flap_FR', fr * (1 - le)), ('flap_FL', fr * le), ('flap_BR', (1 - fr) * (1 - le)), ('flap_BL', (1 - fr) * le)): soma(**{n: r * (1 - a) * f * v})
    elif lab in (BRACO_R, BRACO_L):
        s = 'R' if lab == BRACO_R else 'L'; b = suave(y, .610, .562); soma(**{f'arm_{s}': 1 - b, f'fore_{s}': b})
    elif lab in (PERNA_R, PERNA_L):
        s = 'R' if lab == PERNA_R else 'L'; az = dict((n, q) for n, _, q in J)[f'foot_{s}'][2]
        a, b, c = suave(y, .490, .415), suave(y, .305, .232), suave(y, .112, .058); d = suave(z - az, .050, .085) * suave(y, .075, .045)
        soma(**{'hips': 1 - a, f'leg_{s}': a * (1 - b), f'shin_{s}': a * b * (1 - c), f'foot_{s}': c * (1 - d), f'toe_{s}': c * d})
    elif lab == TIRA:
        a, b = suave(y, .500, .440), suave(y, .370, .270); soma(hips=1 - a, tail_1=a * (1 - b), tail_2=a * b)
    elif lab == CABECA:
        h = suave(y, .772, .806); n = suave(y, .735, .765); soma(head=h, neck=(1 - h) * n, chest=(1 - h) * (1 - n))
    elif lab == PANO:
        k = np.where(y < .640, 1, suave(y, .705, .640) * suave(z, .060, .010)); n = .45 * suave(y, .700, .770); q = 1 - k
        sR, sL = .40 * suave(-x, .11, .17), .40 * suave(x, .04, .09); soma(neck=q * n, clav_R=q * (1 - n) * sR, clav_L=q * (1 - n) * sL, chest=q * (1 - n) * (1 - sR - sL))
        cR, cC, cL = coluna(x, y, [(.70, -.170, -.035, .100), (.54, -.250, -.025, .180), (.38, -.290, -.010, .270), (.20, -.260, .0, .260)]); a, b = suave(y, .600, .490), suave(y, .440, .330)
        for n_, v in (('R', cR), ('C', cC), ('L', cL)): soma(**{f'cape_{n_}1': k * v * (1 - a), f'cape_{n_}2': k * v * a * (1 - b), f'cape_{n_}3': k * v * a * b})
    elif lab == CABELO:
        d = np.linalg.norm(p - [-.046, .875, .020], axis=1); k = suave(d, .105, .170) * suave(z, .045, -.005); t = suave(y, .945, .985) * .8 * (1 - k)
        m = suave(z, .025, .055) * suave(y, .862, .812) * np.maximum(suave(-x, .074, .084), suave(x, -.020, -.010)); q = (1 - k) * (1 - t) * (1 - m)
        cR, cC, cL = coluna(x, y, [(.86, -.110, -.045, .020), (.75, -.190, -.043, .100), (.65, -.260, -.040, .180)]); a, b = suave(d, .175, .235), suave(d, .250, .320)
        soma(head=q, hair_top=t, lock_R=(1 - k) * (1 - t) * m * (x < -.045), lock_L=(1 - k) * (1 - t) * m * (x >= -.045))
        for n_, v in (('R', cR), ('C', cC), ('L', cL)): soma(**{f'hair_{n_}1': k * v * (1 - a), f'hair_{n_}2': k * v * a * (1 - b), f'hair_{n_}3': k * v * a * b})
    return {b: um * v for b, v in w.items()}

def pele(u, W, lab):
    """Matriz vértice x osso: média das regiões vizinhas, alisada sobre a malha."""
    from scipy.sparse import coo_matrix, diags
    nm = [b[0] for b in OSSOS]; ix = {n: i for i, n in enumerate(nm)}; S = np.zeros((len(u), len(nm))); C = np.zeros(len(u))
    for r in np.unique(lab):
        vs, ct = np.unique(W[lab == r], return_counts=True); M = pesos(u[vs], r)
        for b, v in M.items(): S[vs, ix[b]] += v * ct
        C[vs] += ct
    S /= np.maximum(C, 1)[:, None]; e = np.vstack([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]); A = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(u),) * 2).tocsr(); A.data[:] = 1
    A = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
    for _ in range(3): S = .55 * S + .45 * (A @ S)
    return S / np.maximum(S.sum(1, keepdims=True), 1e-9)


# ================================================================ malha: arredondamento, normais e oclusão
def normais(P, W):
    fn = np.cross(P[W[:, 1]] - P[W[:, 0]], P[W[:, 2]] - P[W[:, 0]]); N = np.zeros_like(P)
    for k in range(3):                                                         # peso pelo ângulo do canto
        a, b = uni(P[W[:, (k + 1) % 3]] - P[W[:, k]]), uni(P[W[:, (k + 2) % 3]] - P[W[:, k]]); np.add.at(N, W[:, k], uni(fn) * np.arccos(np.clip(np.einsum('ij,ij->i', a, b), -1, 1))[:, None])
    return uni(N)

def arredonda(u, W, UVf, S, lab, forca=1.0):
    """Divide cada triângulo em quatro, com o meio das arestas empurrado pela curvatura (triângulos PN)."""
    N = normais(u, W); e = np.sort(np.vstack([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]), 1); ue, iv = np.unique(e, axis=0, return_inverse=True); iv = iv.reshape(-1)
    a, b = u[ue[:, 0]], u[ue[:, 1]]; na, nb = N[ue[:, 0]], N[ue[:, 1]]; d = -(np.einsum('ij,ij->i', b - a, na)[:, None] * na + np.einsum('ij,ij->i', a - b, nb)[:, None] * nb) / 8 * forca
    L = np.linalg.norm(b - a, axis=1, keepdims=True); d *= np.minimum(1, .16 * L / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9))
    n, m = len(u), len(W); u2 = np.vstack([u, (a + b) / 2 + d]); S2 = np.vstack([S, (S[ue[:, 0]] + S[ue[:, 1]]) / 2]); ab, bc, ca = (n + iv[k * m:(k + 1) * m] for k in range(3)); A, B, C = W.T
    W2 = np.vstack([np.stack(t, 1) for t in ((A, ab, ca), (ab, B, bc), (ca, bc, C), (ab, bc, ca))]); q = UVf; qa, qb, qc = q[:, 0], q[:, 1], q[:, 2]; mab, mbc, mca = (qa + qb) / 2, (qb + qc) / 2, (qc + qa) / 2
    UV2 = np.vstack([np.stack(t, 1) for t in ((qa, mab, mca), (mab, qb, mbc), (mca, mbc, qc), (mab, mbc, mca))]); return u2, W2, UV2, S2, np.tile(lab, 4)

def oclusao(P, N, V, n=56, alc=.35):
    """Quanto cada ponto enxerga do entorno (0 = fechado, 1 = aberto)."""
    from numba import njit, prange
    k = np.arange(n) + .5; f = np.arccos(1 - k / n); t = np.pi * (1 + 5**.5) * k; D = np.stack([np.sin(f) * np.cos(t), np.cos(f), np.sin(f) * np.sin(t)], 1)
    @njit(parallel=True, fastmath=True)
    def roda(P, N, A, E1, E2, D, alc):
        o = np.zeros(len(P))
        for i in prange(len(P)):
            nx, ny, nz = N[i]; ax, ay, az = (0., 0., 1.) if abs(ny) > .9 else (0., 1., 0.); tx, ty, tz = ay * nz - az * ny, az * nx - ax * nz, ax * ny - ay * nx; l = (tx * tx + ty * ty + tz * tz)**.5; tx, ty, tz = tx / l, ty / l, tz / l; bx, by, bz = ny * tz - nz * ty, nz * tx - nx * tz, nx * ty - ny * tx
            px, py, pz = P[i, 0] + nx * .004, P[i, 1] + ny * .004, P[i, 2] + nz * .004; liv = 0.; tot = 0.
            for k in range(len(D)):
                a, c, b = D[k]; dx, dy, dz = tx * a + nx * c + bx * b, ty * a + ny * c + by * b, tz * a + nz * c + bz * b; bate = 0.
                for f in range(len(A)):
                    e1, e2 = E1[f], E2[f]; hx, hy, hz = dy * e2[2] - dz * e2[1], dz * e2[0] - dx * e2[2], dx * e2[1] - dy * e2[0]; de = e1[0] * hx + e1[1] * hy + e1[2] * hz
                    if abs(de) < 1e-12: continue
                    iv = 1 / de; sx, sy, sz = px - A[f, 0], py - A[f, 1], pz - A[f, 2]; u = iv * (sx * hx + sy * hy + sz * hz)
                    if u < 0 or u > 1: continue
                    qx, qy, qz = sy * e1[2] - sz * e1[1], sz * e1[0] - sx * e1[2], sx * e1[1] - sy * e1[0]; v = iv * (dx * qx + dy * qy + dz * qz)
                    if v < 0 or u + v > 1: continue
                    t = iv * (e2[0] * qx + e2[1] * qy + e2[2] * qz)
                    if 1e-4 < t < alc: bate = max(bate, 1 - t / alc)
                liv += (1 - bate) * c; tot += c
            o[i] = liv / tot
        return o
    return roda(P, N, V[:, 0].copy(), V[:, 1] - V[:, 0], V[:, 2] - V[:, 0], D, alc)


# ================================================================ mãos enluvadas e articuladas
borda = {}
CORTE = .472                                                  # altura do pulso no arquivo original, dentro do bracelete

def corta_punhos(u, W, lab, UVf, rt):
    """Remove os punhos fechados do modelo, alisa a borda do corte e fecha o furo que a mão esquerda deixa na saia."""
    u = u.copy(); fora = np.zeros(len(W), bool)
    for s, L in (('R', BRACO_R), ('L', BRACO_L)):
        d = MAO[s][0]; o = np.array(dict((n, q) for n, _, q in J)[f'hand_{s}']); o = o + d * ((CORTE - o[1]) / d[1]); T = np.where(lab == L)[0]; h = (u[W[T]].mean(1) - o) @ d; f = T[h > 0]; fora[f] = True
        fica = np.setdiff1d(T, f); bo = np.intersect1d(np.unique(W[f]), np.unique(W[fica])); u[bo] -= ((u[bo] - o) @ d)[:, None] * d
        q = u[bo] - o; b, c = q @ MAO[s][1], q @ MAO[s][2]; k = .0220 / np.maximum(np.hypot(b, c * .0220 / .0252), 1e-6); u[bo] = o + (b * k)[:, None] * MAO[s][1] + (c * k)[:, None] * MAO[s][2]; borda[s] = u[bo]           # borda regular do bracelete
    furo = np.array([3912, 3916, 3937]); t = np.where(fora & np.array([len(np.intersect1d(w, furo)) == 3 for w in W]))[0]
    W2, lab2, UV2, rt2 = W[~fora], lab[~fora], UVf[~fora], rt[~fora]
    if len(t) == 0:                                            # triângulo que tampa a saia, com a cor do pano ao lado
        viz = np.where((np.isin(W2, furo).sum(1) == 2) & (lab2 == SAIA))[0][0]; e = [i for i in range(3) if W2[viz, i] in furo]; ord_ = [W2[viz, e[1]], W2[viz, e[0]], [k for k in furo if k not in W2[viz]][0]]
        if (e[0] + 1) % 3 != e[1]: ord_[0], ord_[1] = ord_[1], ord_[0]
        W2 = np.vstack([W2, [ord_]]); lab2 = np.r_[lab2, SAIA]; UV2 = np.concatenate([UV2, np.repeat(UV2[viz, :1], 3, 0)[None]]); rt2 = np.r_[rt2, False]
    return u, W2, lab2, UV2, rt2

def maos(M, UVA):
    """Acrescenta as duas mãos à malha M. UVA(nome, uv) converte para o atlas."""
    for s in ('R', 'L'):
        d, n, z = MAO[s]; o = POS[f'hand_{s}']; H = f'hand_{s}'; loc = lambda q: o + (np.asarray(q)[..., :1] * d + np.asarray(q)[..., 1:2] * n + np.asarray(q)[..., 2:] * z) * KM
        def poe(P, uv, C, nome, pele, **k): nv, nu = P.shape[:2]; M.soma(loc(P.reshape(-1, 3)), faces_grade(nv, nu), UVA(nome, uv.reshape(-1, 2)), pele, orienta=loc(C.reshape(-1, 3)), **k)
        def tubo_l(cam, ra, rb, seg, quina=2.0, frente=(0, -1, 0), mod=None):                                                                                  # u = .5 no dorso da mão
            C = np.asarray(cam, float); m = len(C); ra, rb = np.broadcast_to(ra, m), np.broadcast_to(rb, m); t = uni(np.gradient(C, axis=0)); f = np.broadcast_to(np.asarray(frente, float), (m, 3)); l = uni(np.cross(t, f)); f = uni(np.cross(l, t))
            U, V = np.meshgrid(np.linspace(0, 1, seg + 1), np.linspace(0, 1, m)); a = (U - .5) * 2 * np.pi; e = 2 / quina; sx, cz = np.sign(np.sin(a)) * np.abs(np.sin(a))**e, np.sign(np.cos(a)) * np.abs(np.cos(a))**e; k = mod(U, V) if mod else 1.0
            return C[:, None] + l[:, None] * (ra[:, None] * sx * k)[..., None] + f[:, None] * (rb[:, None] * cz * k)[..., None], np.stack([U, V], -1), np.repeat(C[:, None], seg + 1, 1)
        # palma, do punho aos nós dos dedos, com o volume do polegar
        a = np.linspace(-.022, .097, 15); cam = np.stack([a, .0015 * np.sin(np.clip(a / .097, 0, 1) * np.pi), interp(a, [(-.022, 0), (.03, .0015), (.097, .0006)])], 1); la = interp(a, [(-.022, .031), (0, .0300), (.022, .0335), (.055, .0395), (.082, .0405), (.092, .0375), (.097, .030)]); al = interp(a, [(-.022, .030), (0, .0225), (.022, .0195), (.055, .0180), (.082, .0150), (.092, .0128), (.097, .0085)])
        P, uv, C = tubo_l(cam, la, al, 24, 2.35); bx, cz = P[..., 1] - cam[:, None, 1], P[..., 2] - cam[:, None, 2]; mo = np.exp(-((P[..., 0] - .034) / .024)**2) * np.exp(-((cz - .020) / .018)**2) * (bx > -.004); P[..., 1] += mo * .0085; P[..., 2] += mo * .004                 # base do polegar
        P[..., 1] -= .0022 * np.exp(-((P[..., 0] - .088) / .010)**2) * (bx < 0) * (.5 + .5 * np.cos(cz / .0192 * 2 * np.pi - .6))                                          # nós dos dedos
        w = suave(P[..., 0], .080, .104).ravel() * .6; ind = suave(P[..., 2], .008, .030).ravel(); poe(P, uv, C, 'luva', {H: 1 - w, f'idx_{s}1': w * ind, f'fin_{s}1': w * (1 - ind)}, ao=np.clip(.80 + .20 * suave(-bx, -.012, .010), 0, 1).ravel(), traco=.8)
        q = loc(np.vstack([[[.0975, .0006, .0006]], P[-1]])); M.soma(q, [[0, i + 1, i + 2] for i in range(24)], UVA('luva', np.full((26, 2), .97)), {H: .4, f'fin_{s}1': .6}, orienta=loc(np.array([.08, 0, 0])), ao=.6, traco=.3)
        for i, (c, a0, L, r, ab) in enumerate(DEDO):
            nm = 'idx' if i == 0 else 'fin'; t = np.linspace(0, 1, 15)**.92; ang = np.radians(np.interp(t, [0, .42, .5, .74, .80, 1], [4, 4, 13, 13, 24, 24])); st = np.r_[0, np.diff(t)] * L
            cam = np.stack([a0 - .010 + np.cumsum(np.cos(ang) * st), .0012 + np.cumsum(np.sin(ang) * st), c + np.sin(np.radians(ab)) * L * t], 1)
            rr = r * np.interp(t, [0, .10, .30, .44, .60, .74, .86, .95, .985, 1], [1.02, 1.05, .98, 1.02, .91, .93, .87, .70, .46, .12]); rr = rr + .0017 * np.exp(-((t - .355) / .030)**2)                                              # barra da luva sem dedo
            P, uv, C = tubo_l(cam, rr, rr * .96, 12); x = P[..., 0].ravel(); b2 = {'idx': .122, 'fin': .126}[nm] - (.0 if i < 2 else (.002 if i == 2 else .011)); w1 = suave(x, a0 - .012, a0 + .006); w2 = suave(x, b2 - .007, b2 + .008)
            poe(P, uv, C, 'dedo', {H: 1 - w1, f'{nm}_{s}1': w1 * (1 - w2), f'{nm}_{s}2': w1 * w2}, ao=np.clip(.82 + .18 * suave(cam[:, None, 1] - P[..., 1], -.008, .006), 0, 1).ravel(), traco=.7)
        t = np.linspace(0, 1, 13); cam = curva([(.020, .004, .008), (.036, .009, .030), (.058, .0165, .051), (.077, .019, .061), (.092, .020, .066)], 13); rr = .0128 * np.interp(t, [0, .10, .20, .36, .48, .62, .74, .86, .95, .985, 1], [.45, .85, 1.14, 1.0, 1.0, .86, .90, .84, .66, .42, .1]) + .0018 * np.exp(-((t - .52) / .035)**2)
        P, uv, C = tubo_l(cam, rr, rr * .93, 12, frente=(.35, -.75, .55)); uv = uv * [1, 1]; uv[..., 1] = np.interp(uv[..., 1], [0, .52, 1], [0, .355, 1]); x = np.broadcast_to(t[:, None], P.shape[:2]).ravel(); w1, w2 = suave(x, .06, .30), suave(x, .46, .60)
        poe(P, uv, C, 'dedo', {H: 1 - w1, f'thb_{s}1': w1 * (1 - w2), f'thb_{s}2': w1 * w2}, ao=.95, traco=.7)
        # joia no dorso da luva
        def joia(cx, cz, r, h, nome, y0, pele=H, esc=(1.35, 1)):                                                                                              # pirâmide facetada de quatro lados
            q = np.array([(cx + r * esc[0], y0, cz), (cx, y0, cz + r * esc[1]), (cx - r * esc[0], y0, cz), (cx, y0, cz - r * esc[1])]); k = np.array([cx, y0, cz]); q2 = k + (q - k) * .56 - [0, h, 0]; F = []; P = []; U = []; ton = [.10, .38, .85, .55]
            for i in range(4):
                a_, b_ = i, (i + 1) % 4; F += [[len(P), len(P) + 1, len(P) + 2], [len(P), len(P) + 2, len(P) + 3]]; P += [q[a_], q[b_], q2[b_], q2[a_]]; U += [(ton[i], .3)] * 4
            F += [[len(P), len(P) + 1, len(P) + 2], [len(P), len(P) + 2, len(P) + 3]]; P += list(q2); U += [(.25, .8)] * 4; M.soma(loc(np.array(P)), F, UVA(nome, np.array(U)), pele, orienta=loc(k + [0, .01, 0]), ao=1, traco=.8)
        dorso = -np.interp(.050, a, al) + .0015; joia(.050, .0008, .0205, .0050, 'ouro', dorso); joia(.050, .0008, .0138, .0085, 'gema', dorso)


# ================================================================ rosto em alta resolução (projeção de frente)
# triângulos do rosto no arquivo original; as mechas de cabelo que passam na frente ficam de fora
ROSTO = [3297, 3298, 3299, 3300, 3301, 3302, 4499, 4500, 4501, 4574, 4706, 4707, 4711, 4712, 4713, 4996, 4997, 4998, 4999, 5000, 5002, 5003, 5004, 5005, 5006, 5008, 5009, 5010, 5011, 5016,
         5018, 5020, 5021, 5022, 5023, 5024, 5025, 5027, 5031, 5032, 5033, 5034, 5035]
RX, RY, RW = -.1095, .9085, .124                              # canto e lado do quadro do rosto, no arquivo original
PL, PL_L, PL_S, PL_E, TR = '#f3cfb4', '#fbe0c8', '#dea58c', '#b9705c', '#17142a'

def rosto(t, modo, sombra=None):
    fx, fy = (lambda x: (x - RX) / RW), (lambda y: (RY - y) / RW)
    t.grad((0, '#e3b196'), (.36, PL), (.70, PL), (.80, '#ecc0a5'), (1, PL_S))
    for x, y, r, c in ((-.047, .842, .019, PL_L + '70'), (-.044, .833, .008, PL_L + '60'), (-.077, .838, .010, '#f0a890' + '48'), (-.018, .838, .009, '#f0a890' + '48')):                # bochechas e luz
        for k in (1, .8, .6, .4): t.elipse(fx(x), fy(y), r * k / RW, r * k * .72 / RW, c)
    if sombra is not None:                                     # sombra da franja, calculada com a própria malha
        a = np.asarray(t.im).astype(float); m = np.asarray(Image.fromarray((np.clip(sombra, 0, 1) * 255).astype('u1')).resize(t.im.size, Image.BICUBIC)).astype(float)[..., None] / 255; a[..., :3] = a[..., :3] * (1 - m) + a[..., :3] * [.90, .76, .76] * m; t.im = Image.fromarray(a.astype('u1'), 'RGBA'); t.d = ImageDraw.Draw(t.im)
    for cx, cy, lado, ex in ((-.0712, .8567, -1, 1.0), (-.0235, .8567, 1, .90)):
        g = lambda pts, cx=cx, cy=cy, lado=lado, ex=ex: [(fx(cx + lado * ex * px / 1000), fy(cy + py / 1000)) for px, py in pts]
        ab = {'normal': 1.0, 'grito': 1.12, 'fechado': 1}[modo]
        cima = curva([(-13.0, -3.9), (-10.2, .4), (-4, 3.6), (4, 5.6), (10.2, 5.2), (13.6, 2.8)], 26) * [1, ab]; baixo = curva([(13.6, 2.8), (11.2, -2.2), (5, -6.4), (-3, -7.2), (-9.4, -5.8), (-13.0, -3.9)], 22) * [1, ab]
        t.poli(g(np.vstack([curva([(-14, 0), (-8, 6.5), (4, 9.2), (14, 8.2), (17, 3)], 20), cima[::-1]])), '#c98a78' + '50')                                                             # cavidade do olho
        if modo == 'fechado':
            t.linha(g(curva([(-12.5, -1.2), (-7, -4.6), (1, -5.8), (9, -4.0), (14.5, .2)], 24)), TR, 15, .55); [t.linha(g([(a, b), (a + 2.2, b - 2.6)]), TR, 6, .8) for a, b in ((8, -4.4), (11, -2.8), (4.4, -5.6))]; t.linha(g(curva([(-10, 1.5), (0, 0), (11, 2.5)], 14)), PL_E, 5, .8)
        else:
            olho = np.vstack([cima, baixo]); t.poli(g(olho), '#f3f6ff'); lay = Tela(t.w, t.h, ss=t.ss); ix = {'normal': -.6, 'grito': -.6}[modo]; k = {'normal': 1.0, 'grito': .90}[modo]
            def q(cx_, cy_, rx, ry, c): lay.poli(g([(ix + (cx_ + rx * np.cos(a)) * k, (cy_ + .2 + ry * np.sin(a)) * k) for a in np.linspace(0, 2 * np.pi, 44)]), c)
            q(0, 0, 7.7, 8.2, '#0b1348'); q(0, -.1, 6.9, 7.4, '#1c50cc'); q(0, -1.5, 6.2, 5.8, '#2f8af2'); q(0, -3.0, 5.2, 4.2, '#5fcbff'); q(0, -4.5, 3.8, 2.4, '#c2f6ff'); q(0, .6, 3.0, 3.9, '#0a1140')
            for a in np.linspace(3.6, 5.8, 5): lay.linha(g([(ix + 3.8 * np.cos(a) * k, 3.8 * np.sin(a) * k), (ix + 6.2 * np.cos(a) * k, 6.2 * np.sin(a) * k)]), '#0f2f98' + '60', 3)
            q(-2.5 * lado, 2.4, 2.2, 2.0, '#ffffff'); q(2.7 * lado, -3.4, 1.2, 1.2, '#ffffff')
            ma = Image.new('L', t.im.size, 0); ImageDraw.Draw(ma).polygon(t._p(g(olho)), fill=255); a_ = np.asarray(lay.im).copy(); a_[..., 3] = np.minimum(a_[..., 3], np.asarray(ma)); t.im.alpha_composite(Image.fromarray(a_, 'RGBA')); t.d = ImageDraw.Draw(t.im)
            t.poli(g(np.vstack([cima, (cima - [0, 2.0])[::-1]])), '#1c1f5a' + '78')                                                                                                       # sombra da pálpebra
            t.poli(g(np.vstack([[(-14.0, -4.9)], cima[1:], [(17.4, 5.6)], curva([(15.2, 6.9), (10.4, 7.9), (4, 7.7), (-4, 5.4), (-10.6, 1.7), (-14.0, -4.9)], 24) * [1, 1 if ab == 1 else ab * .99]])), TR)                      # cílios
            t.linha(g(baixo[1:17]), '#6a3f4c', 5, .7); t.linha(g(curva([(-7, 7.4), (2, 10.2), (11, 10.2)], 14)), PL_E + 'b0', 4, .8)
        so = {'normal': (7.6, 11.4, 16.6, 16.4), 'grito': (7.6, 12.4, 19.0, 18.6), 'fechado': (12.2, 15.2, 17.4, 15.6)}[modo]                                                               # sobrancelha
        c = curva([(-14.5, so[0]), (-5, so[1]), (7, so[2]), (17.5, so[3])], 26); e = np.interp(np.linspace(0, 1, 26), [0, .12, .5, 1], [1.0, 1.75, 1.45, .12])[:, None] * [0, 1]; t.poli(g(np.vstack([c + e, (c - e)[::-1]])), '#1b2560')
    P_ = lambda pts: [(fx(x), fy(y)) for x, y in pts]
    t.linha(P_(curva([(-.0374, .8400), (-.0390, .8362), (-.0418, .8334)], 10)), PL_E, 6, .6); t.linha(P_([(-.0425, .8320), (-.0455, .8323)]), PL_S, 5, .8)                                   # nariz
    if modo == 'grito':
        b = np.array(curva([(-.0590, .8272), (-.0450, .8296), (-.0325, .8276), (-.0350, .8180), (-.0450, .8138), (-.0560, .8178), (-.0590, .8272)], 40)); t.poli(P_(b), '#4c0f1d', TR, 7)
        t.poli(P_([(-.0572, .8268), (-.0450, .8287), (-.0342, .8271), (-.0350, .8246), (-.0450, .8258), (-.0562, .8242)]), '#ffffff'); t.elipse(fx(-.0452), fy(.8172), .0082 / RW, .0030 / RW, '#e2736f')
    else:
        c = (.0020, .0009) if modo == 'fechado' else (-.0006, -.0002); t.linha(P_(curva([(-.0545, .8236 + c[0]), (-.0500, .8240 - .0002), (-.0450, .8238 - (.0012 if modo == 'fechado' else 0)), (-.0395, .8246 + c[1]), (-.0372, .8248 + c[0])], 20)), '#7c3a34', 7, .6); t.linha(P_([(-.0488, .8192), (-.0416, .8195)]), PL_S, 6, .7)

def sombra_rosto(u, W, fora, n=150):
    """Quais pontos do rosto ficam atrás da franja para uma luz de frente e de cima."""
    from numba import njit, prange
    T = u[W]; A, E1, E2 = T[:, 0].copy(), T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]; tr = np.array(sorted(fora)); D = uni([.10, .60, .80]); G = np.stack(np.meshgrid(RX + (np.arange(n) + .5) / n * RW, RY - (np.arange(n) + .5) / n * RW), -1).reshape(-1, 2)
    @njit(parallel=True, fastmath=True)
    def bate(O, D, A, E1, E2, zmax):
        r = np.full(len(O), -1e9)
        for i in prange(len(O)):
            for f in range(len(A)):
                e1, e2 = E1[f], E2[f]; hx, hy, hz = D[1] * e2[2] - D[2] * e2[1], D[2] * e2[0] - D[0] * e2[2], D[0] * e2[1] - D[1] * e2[0]; de = e1[0] * hx + e1[1] * hy + e1[2] * hz
                if abs(de) < 1e-14: continue
                iv = 1 / de; sx, sy, sz = O[i, 0] - A[f, 0], O[i, 1] - A[f, 1], O[i, 2] - A[f, 2]; a = iv * (sx * hx + sy * hy + sz * hz)
                if a < 0 or a > 1: continue
                qx, qy, qz = sy * e1[2] - sz * e1[1], sz * e1[0] - sx * e1[2], sx * e1[1] - sy * e1[0]; v = iv * (D[0] * qx + D[1] * qy + D[2] * qz)
                if v < 0 or a + v > 1: continue
                t = iv * (e2[0] * qx + e2[1] * qy + e2[2] * qz)
                if zmax or (t > 3e-3 and t < .055): r[i] = max(r[i], -t if zmax else 1.)
        return r
    O = np.c_[G, np.full(len(G), 1.)]; z = -bate(O, np.array([0, 0, -1.]), A[tr], E1[tr], E2[tr], True); ok = z < 1e8; O[:, 2] = np.where(ok, 1 - np.where(ok, z, 0) + .0015, 0); s = (bate(O, D, A, E1, E2, False) > 0) & ok
    from scipy.ndimage import gaussian_filter
    s = gaussian_filter(s.reshape(n, n).astype(float), 2.2) / np.maximum(gaussian_filter(ok.reshape(n, n).astype(float), 2.2), 1e-3); return np.clip((s - .30) / .40, 0, 1)

def pinta_extra():
    """Atlas das luvas: couro escuro com luz de pincel, dedo (couro e depois pele), ouro e joia."""
    A = Atlas(512, 5); t = A.nova('luva', 330, 300).grad((0, '#3b3a55'), (.30, '#2b2a42'), (1, '#1f1e33')); t.aquarela(.14, 46, 3)
    t.linha([(.0, .13), (1, .13)], '#c79a4e', 9); t.linha([(.0, .115), (1, .115)], '#f0d08a', 3)
    for x in (.36, .435, .565, .64): t.linha([(x, .99), (.5 + (x - .5) * .75, .66)], '#4b4a6a', 6, .8)
    t.linha([(.30, .20), (.34, .55), (.31, .95)], '#17162a', 4, n=14); t.linha([(.70, .20), (.66, .55), (.69, .95)], '#17162a', 4, n=14)
    t = A.nova('dedo', 130, 190).grad((0, '#2b2a42'), (.30, '#34334d'), (.345, '#4a4868'), (.372, '#17162a'), (.385, '#17162a'), (.392, PL_S), (.46, PL), (.93, PL_L), (1, PL))
    for y in (.60, .615): t.linha([(.40, y), (.60, y)], PL_S, 3, .8)
    t.poli([(.41, .86), (.59, .86), (.60, .955), (.5, .985), (.40, .955)], '#fbd9cc', '#d79a86', 3)                                                                                      # unha
    t = A.nova('ouro', 120, 60).grad((0, '#f7df9d'), (.35, '#d6a652'), (.75, '#a8742f'), (1, '#7b4f22')); t = A.nova('gema', 120, 60)
    for i, c in enumerate(('#bdf3ff', '#4db4ff', '#1746b4', '#2a78e8')): t.ret(i / 4, 0, (i + 1) / 4, .62, c)
    t.ret(0, .62, 1, 1, '#6fd0ff'); A.arruma(); return A


# ================================================================ montagem
def cantos(W, UVf):
    """Um vértice novo para cada par (posição, uv)."""
    ch = np.concatenate([W.reshape(-1, 1), np.round(UVf.reshape(-1, 2) * 262144).astype(int)], 1); _, k, iv = np.unique(ch, axis=0, return_index=True, return_inverse=True)
    return W.reshape(-1)[k], UVf.reshape(-1, 2)[k], iv.reshape(-1, 3)

def monta(cor_limpa=True):
    P, _, UV, F, (cor, orm, nrm) = le_glb(os.path.join(AQUI, 'fonte', 'sakray_tripo.glb'))
    u, inv = np.unique(np.round(P, 6), axis=0, return_inverse=True); W = inv.reshape(-1)[F]; lab, _ = rotulos(u, W, classes(UV, F, cor)); rt = np.isin(np.arange(len(F)), ROSTO); lab[rt] = CABECA
    so = sombra_rosto(u, W, ROSTO); u, W, lab, UVf, rt = corta_punhos(u, W, lab, UV[F], rt); us = np.unique(W); S = pele(u, W, lab); N = normais(u, W); ao = np.ones(len(u)); ao[us] = oclusao(u[us], N[us], u[W])
    u, W, UVf, S, lab = arredonda(u, W, UVf, np.c_[S, ao], lab); rt = np.tile(rt, 4); ao = np.clip(S[:, -1] / S[:, :-1].sum(1).clip(1e-6), 0, 1); S = S[:, :-1]; N = normais(u, W); nm = [b[0] for b in OSSOS]; sup = []
    esc = np.clip(.34 + .86 * ao, 0, 1)
    M = Malha(OSSOS); vi, uv, f = cantos(W[~rt], UVf[~rt]); M.soma(mt(u[vi]), f, uv, {n: S[vi, i] for i, n in enumerate(nm)}, ao=esc[vi], N=N[vi]); sup.append(('corpo', M))
    q = np.unique(W[rt]); Nf = uni((u - [-.045, .855, -.055]) * [1, .8, 1]); UVr = np.stack([(u[W[rt]][..., 0] - RX) / RW / 4, (RY - u[W[rt]][..., 1]) / RW], -1); R = Malha(OSSOS); vi, uv, f = cantos(W[rt], UVr)
    R.soma(mt(u[vi]), f, uv, {n: S[vi, i] for i, n in enumerate(nm)}, ao=1.0, traco=.45, N=Nf[vi]); sup.append(('rosto', R))
    A = pinta_extra(); H = Malha(OSSOS); aj = lambda n, uv: A.uv(n, uv) * [.25, 1] + [.75, 0]; maos(H, aj)
    for s in ('R', 'L'):                                       # borda real do corte, no referencial da mão
        d, n, z = MAO[s]; q = (mt(borda[s]) - POS[f'hand_{s}']) / KM; q = q[np.linalg.norm(q - np.median(q, 0), axis=1) < .062]; a, b, c = q @ d, q @ n, q @ z; cb, cc = (b.max() + b.min()) / 2, (c.max() + c.min()) / 2
        T = np.linspace(0, 2 * np.pi, 29); k = np.stack([np.stack([np.full(29, a.mean() + e), cb + np.ptp(b) / 2 * f * np.cos(T), cc + np.ptp(c) / 2 * f * np.sin(T)], -1) for e, f in ((.0, 1.), (.0025, .55))]); o = POS[f'hand_{s}']
        H.soma(o + (k.reshape(-1, 3) @ np.stack([d, n, z])) * KM, faces_grade(2, 29), aj('luva', np.full((58, 2), .95)), f'fore_{s}', orienta=o - d * .05, ao=.45, traco=0)
    sup.append(('maos', H)); os.makedirs(SAIDA, exist_ok=True)
    if cor_limpa: cor = Image.blend(cor, cor.filter(ImageFilter.MedianFilter(5)), .7)
    cor.save('/tmp/_sakray_base.png'); fr = Image.new('RGB', (2048, 512))
    for i, m in enumerate(('normal', 'fechado', 'grito')):
        t = Tela(512, 512, (0, 0, 0, 255), ss=3); rosto(t, m, so); fr.paste(t.final().convert('RGB'), (i * 512, 0))
    A.salva('/tmp/_luva.png'); fr.paste(Image.open('/tmp/_luva.png').convert('RGB'), (1536, 0)); fr.save(os.path.join(SAIDA, 'sakray_rosto.png'), optimize=True); os.remove('/tmp/_luva.png')
    return sup

# ================================================================ molas de cabelo, capa e faixa (simuladas no jogo)
PONTAS = dict(hair_top=(-.030, .995, .035), hair_R3=(-.300, .645, -.115), hair_C3=(-.040, .605, -.175), hair_L3=(.215, .645, -.115), lock_R=(-.092, .775, .078), lock_L=(.004, .775, .078),
              cape_R3=(-.270, .215, .0), cape_C3=(.0, .215, -.070), cape_L3=(.300, .215, -.030), tail_2=(-.115, .175, -.075))
def dados_molas():
    pos = dict((n, np.array(q)) for n, _, q in J); d = lambda a, b: ((np.array(b) - pos[a]) * ESC).round(4).tolist(); L = []
    for nome, el, rig, arr, gr, raio in (('hair_top', 1, 9., .30, .0, 0), ('lock_R', 1, 7., .32, .3, 0), ('lock_L', 1, 7., .32, .3, 0), ('hair_R', 3, 3.4, .26, .35, .05), ('hair_C', 3, 3.6, .26, .45, .05), ('hair_L', 3, 3.4, .26, .35, .05),
                                         ('cape_R', 3, 1.7, .20, 1.0, .05), ('cape_C', 3, 1.5, .20, 1.1, .05), ('cape_L', 3, 1.7, .20, 1.0, .05), ('tail_', 2, 1.4, .20, 1.0, .03)):
        os_ = [nome] if el == 1 else [f'{nome}{i + 1}' for i in range(el)]; L.append(dict(ossos=os_, pontas=[d(o, pos[os_[i + 1]] if i + 1 < len(os_) else PONTAS[o]) for i, o in enumerate(os_)], rigidez=rig, arrasto=arr, gravidade=gr, raio=raio))
    corpo = [['chest', [0, .06, .0], .165], ['spine', [0, .03, .0], .165], ['hips', [0, -.03, .0], .175]] + [[f'{o}_{s}', [0, 0, 0], r] for s in 'RL' for o, r in (('fore', .062), ('hand', .070))] + [[f'{o}_{s}', q, r] for s in 'RL' for o, q, r in (('leg', [0, -.17, .0], .125), ('shin', [0, .0, .0], .115), ('shin', [0, -.20, .0], .095), ('foot', [0, -.02, .02], .10))]
    return dict(cadeias=L, corpo=corpo)

if __name__ == '__main__':
    os.makedirs(os.path.join(AQUI, '..', '..', 'data'), exist_ok=True); json.dump(dados_molas(), open(os.path.join(AQUI, '..', '..', 'data', 'sakray_molas.json'), 'w'), indent=1)
    if '--dados' in sys.argv: sys.exit()
    sup = monta(); an = {}
    if '--parado' not in sys.argv:
        from animar import movimentos; an = movimentos(OSSOS, MAO)
    grava_glb(os.path.join(SAIDA, 'sakray.glb'), sup, OSSOS, an, 'Sakray')
    if '--pintura' in sys.argv or not os.path.exists(os.path.join(SAIDA, 'sakray_mapa.png')):      # a pintura só muda quando se pede (uns 2 min): luz do luz.py + realce do realca.py
        import realca; realca.sakray('/tmp/_sakray_base.png', SAIDA)
