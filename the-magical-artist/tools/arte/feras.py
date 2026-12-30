"""O Lobo e o Uivo de Tinta: do volume gerado a partir do desenho à fera pintada, com ossos e movimentos.
As juntas são medidas em metros sobre o volume já em pé (frente em +Z, esquerda do bicho em +X); os dois lados podem ser diferentes.
A pata direita da frente do Lobo sai em três pedaços separados (o jogo os faz nascer do traço) e tem um rascunho de linhas soltas no lugar.
uso: python3 feras.py lobo uivo [--so-anima]      (refaz só os movimentos; volumes em $VOLUMES/<nome>.npz)"""
import os, pickle, sys, time
import numpy as np
from PIL import Image, ImageDraw
from scipy.signal import fftconvolve
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage.graph import MCP_Geometric
import fast_simplification
from criaturas import RAIZ, VOL, raster_uv, normais, vizinhos, curvatura, ss, limpa
from malha import Malha, curva, grava_glb, uni
import quadrupede as Q
A = lambda *v: np.array(v, float)
E_ = lambda p, l: A(p[0] * l, p[1], p[2])                      # espelha para o lado l

# ================================================================ juntas (sem lado = esquerdo, espelhado; com _R = medida própria)
LOBO = dict(vol='lobo_pe', esc=1.31, giro=90, tri=17000, tex=1024, cor='azul',
    j=dict(hips=(0, 1.22, -.50), spine=(0, 1.26, -.15), chest=(0, 1.26, .20), neck=(0, 1.40, .46), neck2=(0, 1.54, .62), head=(0, 1.62, .78), jaw=(0, 1.50, .88), ear=(.175, 1.82, .80), scap=(.15, 1.38, .32), arm=(.20, 1.10, .54), fore=(.215, .88, .38), hand=(.25, .25, .51), toe=(.305, .075, .66), fore_R=(-.20, .86, .31), hand_R=(-.235, .24, .41), toe_R=(-.30, .075, .50), leg=(.14, 1.20, -.50), shin=(.21, .80, -.50), foot=(.24, .42, -.89), paw=(.305, .075, -.86), shin_R=(-.20, .82, -.36), foot_R=(-.235, .34, -.73), paw_R=(-.30, .075, -.64),
           tail=[(.02, 1.36, -.70), (.07, 1.12, -.84), (.12, .88, -.93), (.16, .69, -.99), (.19, .54, -1.07)]), ponta=dict(jaw=(0, 1.38, 1.07), head=(0, 1.50, 1.20), ear=(.22, 1.99, .85), toe=(.31, .04, .77), toe_R=(-.30, .04, .59), paw=(.31, .04, -.76), paw_R=(-.30, .04, -.52), tail=(.21, .47, -1.20)),
    boca=[(.84, 1.462), (.98, 1.474), (1.04, 1.445), (1.12, 1.405)], fecha=(.80, .97), olho=(.098, 1.655), oraio=(.042, .018, .016), corte=(.80, .52, .20))

_U = .76
def _k(d): return {n: [tuple(np.multiply(q, _U)) for q in v] if isinstance(v, list) else tuple(np.multiply(v, _U)) for n, v in d.items()}
UIVO = dict(vol='uivo', esc=_U, giro=90, tri=9500, tex=768, cor='roxo', torce=-24,
    j=_k(dict(hips=(0, 1.28, -.52), spine=(0, 1.32, -.25), chest=(0, 1.28, -.03), neck=(0, 1.32, .13), neck2=(0, 1.42, .34), head=(.04, 1.46, .54), jaw=(.07, 1.33, .64), ear=(.17, 1.58, .58), ear_R=(-.05, 1.55, .68), scap=(.12, 1.36, -.02), arm=(.17, 1.12, .08), fore=(.19, .86, .03), hand=(.205, .33, -.07), toe=(.25, .04, .07), fore_R=(-.19, .84, .08), hand_R=(-.20, .32, -.14), toe_R=(-.24, .04, -.04), leg=(.10, 1.22, -.55), shin=(.14, .88, -.52), foot=(.125, .60, -.68), paw=(.17, .05, -.67), shin_R=(-.11, .82, -.43), foot_R=(-.16, .62, -.75), paw_R=(-.22, .05, -.85),
           tail=[(0, 1.24, -.70), (0, 1.30, -.85), (0, 1.47, -.94), (0, 1.64, -.92), (0, 1.78, -.84)])), ponta=_k(dict(jaw=(.15, 1.17, .82), head=(.20, 1.25, .92), ear=(.28, 1.74, .74), ear_R=(0, 1.72, .92), toe=(.28, .02, .15), toe_R=(-.28, .02, .02), paw=(.20, .02, -.55), paw_R=(-.25, .02, -.76), tail=(-.01, 1.75, -.70))),
    boca=[tuple(np.multiply(q, _U)) for q in ((.58, 1.305), (.70, 1.275), (.80, 1.215), (.92, 1.195))], fecha=(.60 * _U, .70 * _U), olho=[(.205 * _U, 1.43 * _U), (.055 * _U, 1.435 * _U)], oraio=(.030, .024, .013))


class Volume:
    """O volume denso posto em pé, em metros, e a grade cheia dele (por onde o peso dos ossos caminha)."""
    def __init__(s, D):
        d = np.load(os.path.join(VOL, D['vol'] + '.npz')); V, F, s.nc, s.nt = limpa(d['V'].astype(float), d['F'].astype(np.int64)); a = np.radians(D['giro']); G = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); V = (V - [0, V[:, 1].min(), 0]) @ G.T * D['esc'] + np.array(D.get('desl', (0, 0, 0))); N = normais(V, F)
        if np.einsum('ij,ij->', N, V - V.mean(0)) < 0: F = F[:, ::-1]; N = -N
        s.V, s.F, s.N, s.g = V, F, N, .011 * D['esc'] / 1.31; s.lo = V.min(0) - 4 * s.g; n = np.ceil((V.max(0) + 4 * s.g - s.lo) / s.g).astype(int) + 1; S = np.zeros(n, bool); T = V[F]; q = np.vstack([V, T.mean(1), (T[:, 0] + T[:, 1]) / 2, (T[:, 1] + T[:, 2]) / 2, (T[:, 2] + T[:, 0]) / 2]); S[tuple(np.round((q - s.lo) / s.g).astype(int).T)] = True; s.S = nd.binary_fill_holes(S)
    def frente(s, x, y):
        """Ponto da pele mais à frente em (x, y) e a normal ali."""
        m = np.where(np.hypot(s.V[:, 0] - x, s.V[:, 1] - y) < .012 * s.g / .011)[0]; i = m[s.V[m, 2] > s.V[m, 2].max() - .03]; return s.V[i].mean(0), uni(s.N[i].mean(0))


# ================================================================ ossos e pele
def lado(d, n, l):
    """Medida de um lado: a própria, se houver, ou a esquerda espelhada."""
    return tuple(np.array(d[n + '_R'], float)) if l < 0 and n + '_R' in d else tuple(E_(d[n], l))

def ossos(D):
    j, o = D['j'], [('root', None, (0, 0, 0)), ('hips', 'root', D['j']['hips'])]
    for n, p in (('spine', 'hips'), ('chest', 'spine'), ('neck', 'chest'), ('neck2', 'neck'), ('head', 'neck2'), ('jaw', 'head')): o.append((n, p, j[n]))
    for L, l in Q.LADOS:
        for n, p in (('ear', 'head'), ('scap', 'chest')): o.append((f'{n}_{L}', p, lado(j, n, l)))
        for n, p in (('arm', 'scap'), ('fore', 'arm'), ('hand', 'fore'), ('toe', 'hand')): o.append((f'{n}_{L}', f'{p}_{L}', lado(j, n, l)))
        for n, p in (('leg', None), ('shin', 'leg'), ('foot', 'shin'), ('paw', 'foot')): o.append((f'{n}_{L}', f'{p}_{L}' if p else 'hips', lado(j, n, l)))
    for i, p in enumerate(j['tail']): o.append((f'tail_{i + 1}', f'tail_{i}' if i else 'hips', p))
    return o

def pontas(D):
    p = {}
    for n in ('jaw', 'head'): p[n] = D['ponta'][n]
    for L, l in Q.LADOS:
        for n in ('ear', 'toe', 'paw'): p[f'{n}_{L}'] = lado(D['ponta'], n, l)
    p[f"tail_{len(D['j']['tail'])}"] = D['ponta']['tail']; return p

def pele(D, C, p, f, macio):
    """Peso por caminho dentro do volume: a pata encostada na outra não gruda."""
    O = ossos(D); pos = {n: A(*q) for n, _, q in O}; pai = {n: a for n, a, _ in O}; pt = pontas(D); S = C.S; g = C.g; lo = C.lo; n = np.array(S.shape); custo = np.where(S, 1., -1); per = nd.distance_transform_edt(~S, return_distances=False, return_indices=True); vox = lambda q: np.clip(np.round((np.asarray(q) - lo) / g).astype(int), 0, n - 1)
    nomes = [b for b in pos if b not in ('root', 'jaw')]; seg = {b: [] for b in nomes}
    for b in nomes:
        for c in nomes:
            if pai[c] == b and not (b in ('hips', 'chest', 'head') and c[:4] in ('scap', 'leg_', 'tail', 'ear_')): seg[b].append((pos[b], pos[c]))
        if b in pt: seg[b].append((pos[b], A(*pt[b])))
    for L, l in Q.LADOS: seg['scap_' + L] = [(pos['scap_' + L] + A(0, .05, -.05), pos['arm_' + L] + A(0, .10, -.06))]
    W = np.zeros((len(nomes), len(p))); v = vox(p); v = per[:, v[:, 0], v[:, 1], v[:, 2]]; dist = np.zeros_like(W)
    for i, b in enumerate(nomes): q = np.vstack([a + (c - a) * np.linspace(.05, .95, 30)[:, None] for a, c in seg[b]]); q = vox(q); q = np.unique(per[:, q[:, 0], q[:, 1], q[:, 2]].T, axis=0); d = MCP_Geometric(custo, fully_connected=True).find_costs([tuple(x) for x in q])[0] * g; d[~np.isfinite(d)] = 9; dist[i] = d[v[0], v[1], v[2]]
    w = np.exp(-(dist - dist.min(0)) / macio).T; w /= w.sum(1, keepdims=True); M = vizinhos(f, len(p)); gr = np.maximum(np.asarray(M.sum(1)), 1)
    for _ in range(5): w = .45 * w + .55 * (M @ w) / gr
    return {b: w[:, i] for i, b in enumerate(nomes)}


# ================================================================ pintura
def riscos(D):
    """Linhas de luz no perfil: (pontos (z, y), largura, lado: 0 os dois). As das pernas seguem as juntas de cada lado."""
    J, L = D['j'], []
    if D['cor'] == 'azul':
        L += [([(-.12, 1.375), (-.32, 1.405), (-.50, 1.355), (-.62, 1.22), (-.665, 1.03), (-.645, .84)], .011, 0), ([(-.22, 1.305), (-.36, 1.265), (-.43, 1.11), (-.41, .95), (-.47, .76)], .009, 0), ([(-.52, 1.25), (-.565, 1.10), (-.53, .95), (-.565, .80)], .007, 0), ([(.26, 1.33), (.40, 1.345), (.53, 1.25), (.555, 1.11), (.47, 1.03), (.40, 1.09), (.435, 1.18)], .010, 0), ([(.18, 1.40), (.03, 1.41), (-.11, 1.34), (-.05, 1.24), (.07, 1.19), (.20, 1.22)], .007, 0), ([(.12, 1.10), (.02, 1.05), (-.10, 1.10), (-.18, 1.17)], .006, 0), ([(.62, 1.42), (.56, 1.52), (.45, 1.56)], .006, 0), ([(.62, 1.60), (.53, 1.68), (.42, 1.66)], .006, 0)]
        L += [([(1.165, 1.530), (1.10, 1.565), (1.045, 1.605)], .0055, 0), ([(.985, 1.625), (.93, 1.585), (.885, 1.53), (.90, 1.49)], .0065, 0), ([(1.00, 1.715), (.93, 1.765), (.87, 1.80)], .0055, 0), ([(.93, 1.585), (.85, 1.60), (.78, 1.56)], .005, 0)]
    for l in (1, -1):
        e, h, t = [lado(J, n, l) for n in ('fore', 'hand', 'toe')]; k, f, p = [lado(J, n, l) for n in ('shin', 'foot', 'paw')]; m = lambda a, b, u, d: (a[2] + (b[2] - a[2]) * u + d, a[1] + (b[1] - a[1]) * u); w = .008 if D['cor'] == 'azul' else .005; q = w * 1.6
        L += [([m(e, h, .02, q), m(e, h, .25, -q), m(e, h, .50, q), m(e, h, .78, 0)], w, l), ([m(h, t, .0, 0), m(h, t, .5, q), m(h, t, .95, 0)], w * .8, l), ([m(k, f, .15, 0), m(k, f, .45, -q), m(k, f, .72, q * .5), m(k, f, 1., 0), m(f, p, .5, 0), m(f, p, .85, 0)], w * .85, l)]
    return L

def dist_linha(q, L):
    c = curva(np.array(L, float), 400); d, i = cKDTree(c).query(q); return d, i / 399.

def nd_media(k, q, raio=.035):
    """Quanto há de quina em volta: crista comprida fica, calombo sozinho apaga."""
    c = np.floor(q / raio).astype(int); _, i = np.unique(c, axis=0, return_inverse=True); i = i.ravel(); m = np.bincount(i, np.maximum(k, 0)) / np.bincount(i); return np.clip(m[i] * 2.2, 0, 1)

def pinta(D, q, nq, borda, r):
    """q: ponto na pele. Devolve cor e brilho."""
    az = D['cor'] == 'azul'; N = len(q); per = ss(.95, .75, q[:, 1])[:, None]                       # fios de tinta: células compridas no sentido do pelo (para trás no corpo, para baixo nas pernas)
    def fios(eixo_, comp, larg, sem_):
        e = uni(A(*eixo_)); u = q + .02 * np.stack([np.sin(q[:, 1] * 17 + q[:, 2] * 5), np.sin(q[:, 2] * 13), np.sin(q[:, 1] * 11 + 2)], 1); L_ = (u @ e)[:, None]; w = np.hstack([L_ / comp, (u - L_ * e) / larg]); g = np.random.default_rng(sem_); c = w[g.choice(N, min(9000, N), replace=False)]; T_ = cKDTree(c); k, i = T_.query(w, k=2); return g.random(len(c))[i[:, 0]], np.exp(-((k[:, 1] - k[:, 0]) / .22)**2)
    ta, ba = fios((0, -.42, -1), .16, .017, 3); tb, bb = fios((0, 1, 0), .13, .012, 5); tom = ta * (1 - per[:, 0]) + tb * per[:, 0]; liso = ss(1.0, .86, q[:, 2]) if az else 1.; tom = tom * liso + .4 * (1 - liso)
    e0, e1, e2, vv = (A(.018, .024, .095), A(.058, .078, .34), A(.15, .33, 1.), A(.22, .62, 1.)) if az else (A(.022, .010, .050), A(.070, .026, .20), A(.42, .13, .98), A(.86, .45, 1.))
    alto = np.clip(nq[:, 1] * .5 + .5, 0, 1); C = e0 + (e1 - e0) * (1.25 * tom**2.0 * (.3 + .7 * alto))[:, None]; C = C + (e2 - C) * (.62 * ss(.84, .97, tom) * liso * (.35 + .65 * alto))[:, None]                            # facetas de tinta
    cr = ss(.12, 1.15, borda) * (1 - .8 * per[:, 0]) * (.35 + .65 * ss(.25, .8, nd_media(borda, q))); C = C + (e2 - C) * (.78 * cr**1.3 * (.45 + .55 * alto))[:, None]; C = C + (e1 - C) * (.55 * ss(.62, .95, alto))[:, None] * (1 - cr[:, None]); C *= (1 - .75 * ss(.12, 1.0, -borda))[:, None]; br = .16 * ss(.9, 1.5, borda) * alto
    perf = q[:, [2, 1]] + np.stack([np.sin(q[:, 1] * 38) + .7 * np.sin(q[:, 2] * 61), np.sin(q[:, 2] * 33 + 1) + .7 * np.sin(q[:, 1] * 57)], 1) * .004
    for L, w, l in riscos(D):
        d, t = dist_linha(perf, L); w_ = w * .72 * (.12 + 1.05 * np.sin(np.pi * np.clip(t * .92 + .04, 0, 1))**1.5) * (.8 + .35 * np.sin(t * 19 + w * 900)); la = ss(.20, .50, np.abs(nq[:, 0])) * (1 if l == 0 else q[:, 0] * l > 0); m = ss(1.15, .55, d / w_) * la; h = np.exp(-(d / (w * 3.2))**2) * la; C = C + (e2 * .8 - C) * (.45 * h)[:, None]; C = C + (vv - C) * m[:, None]; br = np.maximum(br, .50 * m + .07 * h)
    if az:
        nar = np.exp(-(np.linalg.norm((q - A(0, 1.492, 1.225)) / A(.050, .040, .045), axis=1))**4); C *= (1 - .75 * nar)[:, None]
    return np.clip(C, 0, 1), np.clip(br, 0, 1)


# ================================================================ o rascunho da pata: contornos, voltas e círculos de quem ainda não terminou
def rascunho(D, r):
    j = D['j']; P = [A(*lado(j, k, -1)) for k in ('arm', 'fore', 'hand', 'toe')] + [A(*lado(D['ponta'], 'toe', -1))]; raio = [.100, .082, .050, .062, .035]; nomes = ['arm_R', 'fore_R', 'hand_R', 'toe_R']; P[0] = P[0] * .35 + P[1] * .65; raio[0] = .078
    eixo_ = curva(np.array(P), 80); rr = np.interp(np.linspace(0, 1, 80), np.linspace(0, 1, 5), raio); tg = uni(np.gradient(eixo_, axis=0)); la = np.tile(A(1., 0, 0), (80, 1)); fr = uni(np.cross(tg, la)); L = []; u = np.linspace(0, 1, 80); pt = lambda a, k=1.: eixo_ + (np.cos(a)[:, None] * fr + np.sin(a)[:, None] * la) * (rr * k)[:, None]
    for a, k in ((0, 1.), (.25, 1.12), (np.pi, 1.), (np.pi + .3, 1.10), (np.pi / 2, .95), (-np.pi / 2, .95)):                    # contornos riscados mais de uma vez
        i0, i1 = int(r.uniform(0, 10)), int(r.uniform(66, 80)); L.append((pt(a + .10 * np.sin(u * 9 + r.uniform(0, 6)), k)[i0:i1], .0100))
    v = 7.5 * 2 * np.pi * u; L.append((pt(v + .5 * np.sin(u * 13), 1.02), .0062)); L.append((pt(-v * .62 + 2, 1.05)[8:70], .0054))                                                            # voltas de rabisco
    for c, q in zip(P[1:4], (.075, .058, .062)): a = np.linspace(0, 4.6 * np.pi, 44); L.append((c + np.stack([0 * a + r.uniform(-.01, .01), np.sin(a) * q * (1 + .05 * a / 9), np.cos(a) * q * (1 - .04 * a / 9)], 1), .0076))      # juntas: círculos de estudo
    dedo = P[3]
    for dx in (-.05, -.017, .017, .05): L.append((curva(np.array([dedo + A(dx * .5, .02, .02), dedo + A(dx, .015, .09), dedo + A(dx * 1.1, -.03, .155), dedo + A(dx, -.055, .10)]), 14), .0072))
    Pv, F, U, W = [], [], [], []; base = 0; seg = np.array(P); TT = cKDTree(eixo_)
    for k, (c, g) in enumerate(L):
        n = len(c); t = uni(np.gradient(c, axis=0)); a = uni(np.cross(t, A(.3, .5, .8))); b = np.cross(t, a); s = np.linspace(0, 1, n); w = g * (.35 + .65 * np.sin(np.pi * np.clip(s * .94 + .03, 0, 1))**.6) * (1 + .35 * np.sin(s * 17 + k)); an = np.arange(3) * 2 * np.pi / 3
        Pv.append((c[:, None] + (np.cos(an)[None, :, None] * a[:, None] + np.sin(an)[None, :, None] * b[:, None]) * w[:, None, None]).reshape(-1, 3)); _, ei = TT.query(c); al = u[ei]; U.append(np.stack([np.repeat(s * 3 + k * 1.37, 3), np.repeat(al, 3)], 1))
        for i in range(n - 1):
            for q in range(3): x, y = base + i * 3 + q, base + i * 3 + (q + 1) % 3; F += [(x, y, y + 3), (x, y + 3, x + 3)]
        base += n * 3; pp = np.repeat(al, 3) * 4; w_ = np.zeros((len(pp), 4))
        for q in range(4): w_[:, q] = np.clip(1.5 - np.abs(np.clip(pp, .5, 3.5) - .5 - q) * 1.5, 0, 1) if q else np.clip(1.5 - pp * 1.0, 0, 1) if False else np.clip(1 - np.abs(np.clip(pp - .5, 0, 3) - q), 0, 1)
        W.append(w_)
    W = np.vstack(W); return np.vstack(Pv), np.array(F), np.vstack(U), {n: W[:, i] for i, n in enumerate(nomes)}


# ================================================================ montagem
def corta_pata(p, f, W, D):
    """Em que pedaço cai cada triângulo: 0 corpo, 1 antebraço, 2 canela, 3 pata."""
    y = p[f].mean(1); s = sum(W[k + '_R'] for k in ('fore', 'hand', 'toe'))[f].mean(1) + .5 * W['arm_R'][f].mean(1); k = np.zeros(len(f), int); m = (y[:, 0] < -.06) & (y[:, 2] > .1) & (s > .45); on = .02 * np.sin(y[:, 2] * 60) + .015 * np.sin(y[:, 0] * 90); h = y[:, 1] + on
    for i, c in enumerate(D['corte']): k[m & (h < c)] = i + 1
    return k

def queixo(D, p, W):
    """O que fica abaixo da linha da boca, à frente da dobradiça, é da mandíbula."""
    z, y = np.array(D['boca']).T; k = ss(.012, -.010, p[:, 1] - np.interp(p[:, 2], z, y)) * ss(D['fecha'][0], D['fecha'][1], p[:, 2]); W['jaw'] = k
    for b in W:
        if b != 'jaw': W[b] = W[b] * (1 - k)
    return W

def esculpe(nome):
    t0 = time.time(); D = FERAS[nome]; C = Volume(D); V, F, N = C.V, C.F, C.N; cv = curvatura(V, N, F, 7); e = np.quantile(np.abs(cv), .90); viz = vizinhos(F, len(V)); gr = np.maximum(np.asarray(viz.sum(1)), 1); Vs = V.copy()
    for w in (.5, -.52, .5, -.52): Vs = Vs + w * (viz @ Vs / gr - Vs)                         # tira o serrilhado do volume sem encolher
    v, f = fast_simplification.simplify(Vs.astype(np.float32), F.astype(np.int32), target_count=D['tri'], agg=4); v = v.astype(float); f = f.astype(np.int64); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; T = cKDTree(V); _, i = T.query(v, k=8); n = uni(N[i].mean(1)); g = normais(v, f); n = np.where((np.einsum('ij,ij->i', n, g) < .2)[:, None], g, n)
    W = queixo(D, v, pele(D, C, v, f, .020 * D['esc'] / 1.31)); K = corta_pata(v, f, W, D) if 'corte' in D else np.zeros(len(f), int); L = D['tex']
    vm, fi, uv = desdobra(v, f, n, L)
    tri, ba = raster_uv(uv * L, fi, L); M = tri >= 0; B = ba[M].astype(float); I = vm[fi[tri[M]]]; q = np.einsum('ij,ijk->ik', B, v[I]); nq = uni(np.einsum('ij,ijk->ik', B, n[I])); _, j = T.query(q, k=4); bo = np.clip(cv[j].mean(1) / e, -1.5, 1.5); C_, br = pinta(D, q, nq, bo, np.random.default_rng(7)); img = np.zeros((L, L, 4)); img[M] = np.column_stack([C_, br]); i = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); img = img[i[0], i[1]]; img = (np.clip(img, 0, 1) * 255).round(); img[..., 3] = 24 + img[..., 3] * 231 / 255
    from sakray import oclusao
    ao = oclusao(v, n, v[f], 40, .40); so = np.clip(sum(W[b] * k for b, k in (('tail_3', .3), ('tail_4', .7), ('tail_5', 1.))), 0, 1); print(f'{nome}: {C.nc}/{C.nt} partes, {len(fi)} triângulos, {len(vm)} vértices, {time.time() - t0:.0f}s', flush=True)
    return dict(p=v[vm], n=n[vm], uv=uv, f=fi, ao=np.clip(ao[vm] * 1.2, 0, 1), solto=so[vm], traco=1 - .5 * ss(.3, 1.3, bo_v(cv, T, v, e))[vm], img=img.astype(np.uint8), k=K, W={b: w[vm] for b, w in W.items()}, D=D, C=C)

def desdobra(v, f, n, L, folga=4):
    """Poucas ilhas grandes: cada pedaço da pele é visto do lado para o qual está virado. Devolve vértice de origem, faces e uv (0..1)."""
    M = vizinhos(f, len(v)); g = np.maximum(np.asarray(M.sum(1)), 1); m = n.copy()
    for _ in range(14): m = uni(.3 * m + .7 * (M @ m) / g)
    nf = uni(m[f].mean(1)); nota = np.hstack([nf * [1.35, 1, .9], -nf * [1.35, 1, .9]]); ar = {}
    for t, (a, b, c) in enumerate(f):
        for x, y in ((a, b), (b, c), (c, a)): ar.setdefault((min(x, y), max(x, y)), []).append(t)
    pa = np.array([(t[0], t[1]) for t in ar.values() if len(t) == 2]); A_ = coo_matrix((np.ones(2 * len(pa)), (np.r_[pa[:, 0], pa[:, 1]], np.r_[pa[:, 1], pa[:, 0]])), (len(f), len(f))).tocsr(); q = nota.copy()
    for _ in range(10): q = .5 * nota + .5 * (A_ @ q) / 3
    r = q.argmax(1)
    for _ in range(30):                                                           # retalho pequeno entra no vizinho
        k = r[pa[:, 0]] == r[pa[:, 1]]; nc, c = connected_components(coo_matrix((np.ones(k.sum()), (pa[k, 0], pa[k, 1])), (len(f), len(f))), directed=False); tam = np.bincount(c); peq = tam[c] < 90
        if not peq.any(): break
        viz = np.zeros((nc, 6))
        for a, b in ((0, 1), (1, 0)): np.add.at(viz, (c[pa[:, a]], r[pa[:, b]]), (~k) * (1. + (tam[c[pa[:, b]]] >= 90)))
        novo = viz.argmax(1); troca = peq & (viz.max(1)[c] > 0)
        if not troca.any(): break
        r = np.where(troca, novo[c], r)
    P2 = [(2, 1), (0, 2), (0, 1)]; ilhas = []
    for c_ in range(nc): t = np.where(c == c_)[0]; e = r[t[0]] % 3; ilhas.append((t, v[f[t]][..., P2[e]]))
    ilhas.sort(key=lambda x: -np.prod(np.ptp(x[1].reshape(-1, 2), 0))); esc = L * .52; R = 4                               # empacota testando posições numa grade de 1/4
    while True:
        O = np.zeros((L // R, L // R), bool); pos = []
        for t, p in ilhas:
            lo = p.reshape(-1, 2).min(0); X = (p - lo) * esc; w, h = (np.ptp(X.reshape(-1, 2), 0) / R).astype(int) + 4
            if w >= L // R or h >= L // R: break
            im = Image.new('1', (w, h)); dr = ImageDraw.Draw(im)
            for a in X / R + 2: dr.polygon([tuple(z) for z in a], fill=1)
            B = nd.binary_dilation(np.asarray(im), iterations=1); H = np.round(fftconvolve(O.astype(np.float32), B[::-1, ::-1].astype(np.float32), 'valid')) < .5; livre = np.argwhere(H)
            if not len(livre): break
            y, x = livre[0]; O[y:y + h, x:x + w] |= B; pos.append((t, (X / R + 2 + [x, y]) * R / L))
        if len(pos) == len(ilhas): break
        esc *= .95
    chave = {}; vm, uv, fi = [], [], np.zeros_like(f)
    for c_, (t, u) in enumerate(pos):
        for a, uu in zip(t, u):
            for k in range(3):
                q = (f[a, k], c_)
                if q not in chave: chave[q] = len(vm); vm.append(f[a, k]); uv.append(uu[k])
                fi[a, k] = chave[q]
    print(f'{len(pos)} ilhas, {esc:.0f} px por metro'); return np.array(vm), fi, np.array(uv)

def bo_v(cv, T, v, e): return cv[T.query(v, k=4)[1]].mean(1) / e

def olhos(D, C):
    """Dois gomos de luz inclinados, pousados na pele da órbita."""
    P, F = [], []; n, m = 12, 7; a_, b_, c_ = D['oraio']
    for l in (1, -1):
        c, nn = C.frente(*(D['olho'][0 if l > 0 else 1] if isinstance(D['olho'], list) else (D['olho'][0] * l, D['olho'][1]))); ex = uni(np.cross(A(0, 1, 0), nn)); ey = np.cross(nn, ex); g = np.radians(16) * l; ex, ey = ex * np.cos(g) + ey * np.sin(g), ey * np.cos(g) - ex * np.sin(g); a, b = np.meshgrid(np.linspace(0, 2 * np.pi, n, endpoint=False), np.linspace(0, np.pi, m)); x, y, z = np.sin(b) * np.cos(a), np.sin(b) * np.sin(a), np.cos(b); y = np.where(y > 0, y * .55, y) * (1 - .5 * x**4); q = c + (x * a_).reshape(-1, 1) * ex + (y * b_).reshape(-1, 1) * ey + (z * c_).reshape(-1, 1) * nn; base = sum(map(len, P)); P.append(q)
        for i in range(m - 1):
            for k in range(n): x, y = base + i * n + k, base + i * n + (k + 1) % n; F += [(x, y + n, y), (x, x + n, y + n)]
    return np.vstack(P), np.array(F)

def grava(nome, r, anims):
    D = r['D']; O = ossos(D); pasta = os.path.join(RAIZ, 'assets', 'creatures'); im = Image.fromarray(r['img'], 'RGBA'); im.save(os.path.join(pasta, nome + '_cor.png'), optimize=True); sup = []
    for k, nm in enumerate(('tinta', 'pata1', 'pata2', 'pata3')):
        f = r['f'][r['k'] == k]
        if not len(f): continue
        u, i = np.unique(f, return_inverse=True); M = Malha(O); M.soma(r['p'][u], i.reshape(-1, 3), r['uv'][u], {b: w[u] for b, w in r['W'].items()}, ao=r['ao'][u], traco=r['traco'][u], livre=r['solto'][u], N=r['n'][u]); sup.append((nm, M))
    p, f = r['olhos']; M = Malha(O); M.soma(p, f, np.zeros((len(p), 2)) + .5, 'head', traco=.2); sup.append(('olhos', M))
    if nome == 'lobo': p, f, u, w = rascunho(D, np.random.default_rng(4)); M = Malha(O); M.soma(p, f, u, w); sup.append(('rascunho', M))
    grava_glb(os.path.join(pasta, nome + '.glb'), sup, O, anims, nome=nome)


FERAS = dict(lobo=LOBO, uivo=UIVO)

if __name__ == '__main__':
    for nome in [a for a in sys.argv[1:] if a in FERAS]:
        guarda = os.path.join(VOL, 'prontas', nome + '_fera.pkl')
        if '--so-anima' in sys.argv: r = pickle.load(open(guarda, 'rb')); r['D'] = FERAS[nome]
        else: r = esculpe(nome); r['olhos'] = olhos(r['D'], r.pop('C')); pickle.dump(r, open(guarda, 'wb'))
        E = ossos(r['D']); grava(nome, r, Q.todos(E) if nome == 'lobo' else Q.do_uivo(E, r['D']['torce']))
