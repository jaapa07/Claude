"""A raposa branca de nove caudas: a forma de bicho da amiga. Esculpida aqui (campo de distância), com as cores dela: branco, laço vermelho com o floco de neve, olhos vermelhos e azul nas patas.
Os passos são os do lobo (quadrupede.py); as nove caudas têm ossos e balanço próprios, abrem em leque quando ela para e se juntam para trás quando ela corre.
Medidas em unidades do lobo; ESC leva para metros.
uso: python3 raposa_nove.py [grava] [foto=arquivo.jpg]      depois: leve.py --sombra e --lod"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2
import numpy as np
import fast_simplification
from scipy import ndimage as nd
from skimage.measure import marching_cubes
import bichos as B, mundo2 as M2, quadrupede as Q
from animar import rx, ry, rz, val
from criaturas import RAIZ, raster_uv, normais, vizinhos, ss
from malha import uni
from mundo2_escorpiao import fio, smin, smax
A = lambda *x: np.array(x, float); ESC = .42; LADO = (('R', -1), ('L', 1)); NOME = 'raposa_nove'

# ================================================================ juntas (lado esquerdo; o direito é o espelho)
J = dict(hips=(0, 1.04, -.42), spine=(0, 1.07, -.12), chest=(0, 1.06, .16), neck=(0, 1.22, .33), neck2=(0, 1.38, .42), head=(0, 1.53, .49), jaw=(0, 1.47, .66))
JL = dict(ear=('head', (.135, 1.74, .47)), scap=('chest', (.09, 1.20, .24)), arm=('scap', (.115, .95, .32)), fore=('arm', (.12, .70, .22)), hand=('fore', (.12, .24, .28)), toe=('hand', (.125, .055, .35)),
          leg=('hips', (.10, 1.00, -.42)), shin=('leg', (.145, .68, -.32)), foot=('shin', (.14, .36, -.585)), paw=('foot', (.14, .055, -.52)))
TRAS, LEQUE, CONE = 32., (0, 36, 72, 106, 138), 56.                       # o eixo do leque sobe para trás; ângulo de cada cauda em volta dele; abertura
RABO = A(0, 1.13, -.545); COMP = 1.22; CAUDAS = {}
for i, a in enumerate(LEQUE): CAUDAS['abdfh'[i]] = a; CAUDAS['acegi'[i]] = -a if i else 0
NOMES = 'abcdefghi'
def rumo(a, abre=1., centro=TRAS):
    """Direção de uma cauda no leque."""
    c, e = np.radians(centro), np.radians(CONE * abre); a = np.radians(a); U, E = A(0, np.cos(c), np.sin(c)), A(0, np.sin(c), -np.cos(c)); return uni((np.cos(a) * U + np.sin(a) * A(1, 0, 0)) * np.sin(e) + E * np.cos(e))
def fio_cauda(b, n=24):
    """O meio da cauda: sai reta, cede com o peso e vira a ponta para cima e para fora."""
    a = CAUDAS[b]; d = rumo(a); k = COMP * (1. if b == 'a' else 1 - .05 * ('bdfh'.find(b) if b in 'bdfh' else 'cegi'.find(b))); cima = A(.35 * np.sign(a), 1, 0) if b != 'a' else A(0, .3, 1); nn = uni(cima - cima @ d * d); t = np.linspace(0, 1, n)[:, None]
    return RABO + d * .03 + k * (t * d + nn * (-.10 * np.sin(np.pi * t) + .17 * t**3))
def esqueleto():
    O = [('root', None, A(0, 0, 0)), ('hips', 'root', A(*J['hips']))] + [(b, a, A(*J[b])) for b, a in (('spine', 'hips'), ('chest', 'spine'), ('neck', 'chest'), ('neck2', 'neck'), ('head', 'neck2'), ('jaw', 'head'))]
    for L, l in LADO: O += [(f'{b}_{L}', a if a in J else f'{a}_{L}', A(*p) * [l, 1, 1]) for b, (a, p) in JL.items()]
    for L, l in LADO: O.append(('fita_' + L, 'neck', A(.10 * l, 1.36, .20)))
    for b in NOMES: c = fio_cauda(b); O += [('cauda_' + b, 'hips', c[1]), ('caudb_' + b, 'cauda_' + b, c[11])]
    return O

# ================================================================ o corpo
def elip(P, c, r): q = (P - A(*c)) / A(*r); k = np.linalg.norm(q, axis=-1); return (k - 1) * min(r) * np.clip(.6 + .4 * k, .6, 1)
def mecha(a, b, r): return ('m', a, b, r)
MECHAS = [  # (raiz, ponta, grossura) do lado esquerdo; x = 0 fica no meio
    ((.13, 1.47, .50), (.285, 1.335, .40), .062), ((.15, 1.53, .46), (.315, 1.445, .33), .055), ((.11, 1.41, .52), (.215, 1.235, .45), .055),                       # bochecha
    ((0, 1.24, .42), (0, .87, .545), .088), ((.07, 1.26, .40), (.085, .93, .52), .075), ((.12, 1.24, .34), (.165, .95, .43), .070), ((.05, 1.12, .40), (.045, .80, .44), .070), ((.13, 1.15, .26), (.185, .90, .31), .06),       # peito
    ((.05, 1.38, .30), (.075, 1.275, .085), .060), ((.09, 1.30, .27), (.145, 1.17, .07), .062), ((0, 1.48, .36), (0, 1.395, .13), .062),                               # nuca
    ((.12, .80, .24), (.135, .66, .115), .040), ((.15, .74, -.40), (.165, .57, -.55), .052), ((.14, .86, -.50), (.155, .70, -.66), .058),                                            # cotovelo e coxa
    ((.03, 1.75, .56), (.025, 1.835, .60), .030), ((.045, 1.76, .52), (.085, 1.85, .53), .026)]                                                                         # topete
def campo(P):
    X = P.copy(); X[..., 0] = np.abs(X[..., 0]); f = lambda p, r, k=.03: fio(X, [A(*q) for q in p], r, k)
    d = f([(0, 1.05, .25), (0, 1.075, -.06), (0, 1.05, -.40)], [.178, .142, .158], .08); d = smin(d, elip(X, (0, 1.02, .24), (.165, .215, .20)), .05)
    d = smin(d, f([(0, 1.13, .26), (0, 1.30, .37), (0, 1.48, .46)], [.165, .130, .125], .05), .06)
    tr = f([(.105, .97, -.43), (.145, .69, -.335), (.14, .37, -.58), (.14, .085, -.53)], [.145, .088, .046, .048], .05); tr = smin(tr, elip(X, (.14, .05, -.475), (.064, .058, .098)), .03); d = smin(d, tr, .045)
    fr = f([(.095, 1.04, .28), (.118, .71, .225), (.12, .25, .28), (.122, .09, .325)], [.110, .070, .050, .050], .04); fr = smin(fr, elip(X, (.123, .05, .375), (.066, .058, .098)), .03); d = smin(d, fr, .045)
    cab = smin(elip(X, (0, 1.585, .50), (.205, .190, .215)), elip(X, (.085, 1.525, .54), (.125, .110, .13)), .05); foc = f([(0, 1.535, .62), (0, 1.492, .80), (0, 1.478, .885)], [.118, .062, .036], .04); foc = smin(foc, elip(X, (0, 1.505, .905), (.026, .022, .020)), .012); cab = smin(cab, foc, .06)
    for a, b, r in MECHAS: d2 = fio(X, [A(*a), (A(*a) * .45 + A(*b) * .55) + A(0, .012, 0), A(*b)], [r, r * .62, .004], .01); (k := .030); d = smin(d, d2, k)
    O, T = A(.128, 1.70, .47), A(.235, 2.165, .405); e = uni(T - O); lad = uni(np.cross(e, A(.35, 0, 1.))); fre = np.cross(lad, e); q = X - O; t = (q @ e) / np.linalg.norm(T - O); u = q @ lad; v = q @ fre; lar = np.interp(t, [-.2, 0, .25, .6, 1.], [.085, .108, .104, .062, .0]); ore = np.maximum(np.maximum(np.abs(u) - lar, np.abs(v + 1.6 * u * u) - np.interp(t, [0, .3, 1.], [.055, .034, .010])), np.maximum(t - 1, -t - .25) * .45) * .85
    cab = smin(cab, ore, .022)
    return smin(d, cab, .035)
def ao_campo(p, d, longe=.6):
    """Anda de p na direção d até sair da pele, de fora para dentro."""
    s = np.linspace(longe, 0, 400); q = p + s[:, None] * d; f = campo(q); i = np.argmax(f < 0); return q[max(i - 1, 0)] + d * 0

def corpo(tri=4700, g=.0115):
    lo, hi = A(-.44, -.02, -.86), A(.44, 2.24, .98); n = np.ceil((hi - lo) / g).astype(int); ax = [lo[k] + g * np.arange(n[k]) for k in range(3)]; C = np.empty(n, np.float32)
    for i in range(0, n[0], 8): C[i:i + 8] = campo(np.stack(np.meshgrid(ax[0][i:i + 8], ax[1], ax[2], indexing='ij'), -1))
    V, F, _, _ = marching_cubes(C, 0.); V = V * g + lo; F = F[:, ::-1].astype(np.int64); N = normais(V, F)
    if np.einsum('ij,ij->', N, V - V.mean(0)) < 0: F = F[:, ::-1]; N = -N
    v, f = fast_simplification.simplify(V.astype(np.float32), F.astype(np.int32), target_count=tri, agg=4); v = v.astype(float); f = f.astype(np.int64); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; e = 2e-3
    n_ = uni(np.stack([campo(v + e * A(*a)) - campo(v - e * A(*a)) for a in np.eye(3)], 1)); g_ = normais(v, f); n_ = np.where((np.einsum('ij,ij->i', n_, g_) < .2)[:, None], g_, n_); return v, f, n_

def pele(p, f):
    """Cada ponto cede ao osso mais perto, medido da grossura do membro."""
    X = A(1, 1, 1); W = {}; seg = [('hips', J['hips'], J['spine'], .15), ('spine', J['spine'], J['chest'], .14), ('chest', J['chest'], J['neck'], .17), ('neck', J['neck'], J['neck2'], .14), ('neck2', J['neck2'], J['head'], .125), ('head', (0, 1.58, .46), (0, 1.50, .86), .17)]
    for L, l in LADO:
        m = lambda q: A(*q) * [l, 1, 1]; k = {b: m(q) for b, (_, q) in JL.items()}; seg += [(f'ear_{L}', m((.155, 1.82, .46)), m((.235, 2.165, .405)), .07), (f'scap_{L}', k['scap'], k['arm'] + A(0, .12, -.03), .07), (f'arm_{L}', k['arm'], k['fore'], .07), (f'fore_{L}', k['fore'], k['hand'], .045), (f'hand_{L}', k['hand'], k['toe'] + A(0, .045, -.02), .04), (f'toe_{L}', k['toe'] - A(0, .01, 0), m((.125, .045, .42)), .05),
            (f'leg_{L}', k['leg'] - A(0, .06, 0), k['shin'], .11), (f'shin_{L}', k['shin'], k['foot'], .055), (f'foot_{L}', k['foot'], k['paw'] + A(0, .05, 0), .035), (f'paw_{L}', k['paw'], m((.14, .045, -.41)), .05)]
    nm = [s[0] for s in seg]; D = np.zeros((len(p), len(seg)))
    for i, (b, a, c, r) in enumerate(seg):
        a, c = A(*a), A(*c); d = c - a; t = np.clip((p - a) @ d / (d @ d), 0, 1); D[:, i] = np.linalg.norm(p - a - t[:, None] * d, axis=1) - r
        if b[-2:] in ('_L', '_R'): D[:, i] += 2. * np.maximum(0, -p[:, 0] * (1 if b[-1] == 'L' else -1) + .01)
    tras = ss(-.02, -.12, p[:, 2]); baixo = ss(.90, .78, p[:, 1])
    for i, b in enumerate(nm):
        if b[:3] in ('arm', 'for', 'han', 'toe', 'sca'): D[:, i] += .5 * tras
        if b[:3] in ('leg', 'shi', 'foo', 'paw'): D[:, i] += .5 * (1 - tras)
        if b in ('hips', 'spine', 'chest'): D[:, i] += .25 * baixo * (np.abs(p[:, 0]) > .05)
        if b == 'neck': D[:, i] += .06 * ss(1.10, .95, p[:, 1])
    w = np.exp(-(D - D.min(1, keepdims=True)) / .020); w /= w.sum(1, keepdims=True); M = vizinhos(f, len(p)); gr = np.maximum(np.asarray(M.sum(1)), 1)
    for _ in range(4): w = .45 * w + .55 * (M @ w) / gr
    cab = ss(1.44, 1.50, p[:, 1] - .18 * (p[:, 2] - .45)) * (p[:, 2] > .30)                                          # a cabeça é dura: focinho e olhos não esticam
    o = [i for i, b in enumerate(nm) if b[:3] != 'ear' and b != 'head']; h = nm.index('head'); t = w[:, o].sum(1) * cab; w[:, o] *= (1 - cab)[:, None]; w[:, h] += t; return {b: w[:, i] for i, b in enumerate(nm)}

# ================================================================ pintura
BRANCO, FRIO, AZUL = A(.905, .918, .975), A(.69, .745, .925), A(.24, .33, .80); ROSA, VERM, VINHO = A(.97, .70, .72), A(.70, .045, .105), A(.40, .02, .07)
def pelo(q, comp, larg, eixo, sem):
    """Fios: manchas compridas no sentido do pelo."""
    from scipy.spatial import cKDTree
    e = uni(A(*eixo)); u = q + .02 * np.stack([np.sin(q[:, 1] * 17 + q[:, 2] * 5), np.sin(q[:, 2] * 13), np.sin(q[:, 1] * 11 + 2)], 1); l = (u @ e)[:, None]; w = np.hstack([l / comp, (u - l * e) / larg]); g = np.random.default_rng(sem); c = w[g.choice(len(w), min(7000, len(w)), replace=False)]; k, i = cKDTree(c).query(w, k=2); return g.random(len(c))[i[:, 0]], np.exp(-((k[:, 1] - k[:, 0]) / .25)**2)
def pinta(q, n):
    x, y, z = np.abs(q[:, 0]), q[:, 1], q[:, 2]; ta, ba = pelo(q, .15, .022, (0, -.45, -1), 3); tb, bb = pelo(q, .12, .018, (0, 1, .1), 5); pr = ss(.95, .75, y); tom = ta * (1 - pr) + tb * pr; cabe = ss(1.40, 1.50, y) * ss(.28, .40, z)
    k = .42 * ss(.70, .98, tom) * (1 - .75 * cabe) + .50 * ss(.15, -.75, n[:, 1]) + .25 * ss(.98, .86, y) * ss(.16, .02, x); C = BRANCO + (FRIO - BRANCO) * np.clip(k, 0, 1)[:, None]
    fr = ss(.0, .1, z); az = ss(.36, .02, y + .06 * (tom - .5)) ** 1.2 * .72; C = C + (AZUL - C) * az[:, None]
    u = ss(1.97, 2.15, y + .03 * (tom - .5)); C = C + (AZUL - C) * (.75 * u)[:, None]                                                                     # ponta da orelha
    O, T = A(.128, 1.70, .47), A(.235, 2.165, .405); e = uni(T - O); lad = uni(np.cross(e, A(.35, 0, 1.))); fre = np.cross(lad, e); p = np.stack([x, y, z], 1) - O; t = p @ e / np.linalg.norm(T - O); a = p @ lad; m = (n * np.stack([np.sign(q[:, 0]) + (q[:, 0] == 0), 0 * x + 1, 0 * x + 1], 1)) @ fre; lar = np.interp(t, [-.2, 0, .25, .6, 1.], [.085, .108, .104, .062, .0]); r = ss(.15, .45, m) * ss(-.012, -.034, np.abs(a) - lar) * ss(.06, .22, t) * ss(.90, .74, t); C = C + (ROSA - C) * (.90 * r)[:, None]; r2 = r * ss(.030, .075, lar - np.abs(a)) * ss(.72, .30, t); C = C + (A(.80, .42, .50) - C) * (.75 * r2)[:, None]
    for xc, zc, z0 in ((.123, .375, .405), (.14, -.475, -.445)): de = ss(.0075, .003, np.abs(np.abs(x - xc) - .020)) * ss(.085, .06, y) * ss(z0, z0 + .02, z) * (z < zc + .3); C = C + (A(.26, .30, .62) - C) * (.8 * de)[:, None]                  # dedos
    nar = ss(1.25, .85, np.linalg.norm((np.stack([x, y, z], 1) - A(0, 1.510, .918)) / A(.030, .023, .030), axis=1)); C = C + (A(.16, .07, .13) - C) * nar[:, None]
    yb = np.interp(z, [.70, .78, .85, .90], [1.462, 1.470, 1.462, 1.478]) ; bo = ss(.0075, .002, np.abs(y - yb)) * ss(.70, .74, z) * ss(.915, .90, z); C = C + (A(.36, .22, .36) - C) * (.9 * bo)[:, None]
    bl = np.exp(-(((z - .66) / .05)**2 + ((y - 1.505) / .030)**2)) * (x > .06); C = C + (A(1., .80, .82) - C) * (.45 * bl)[:, None]; return np.clip(C, 0, 1)

def olho(L=256, fechado=False):
    """O olho dela: vermelho, grande, com a linha de cima escura e um risco vermelho atrás, como a pintura do rosto."""
    s = 4; I = np.zeros((L * s, L * s, 3), np.float32); I[:] = BRANCO; P = lambda l: np.round(np.array(l, float) * L * s).astype(np.int32); cor = lambda c: tuple(float(v) for v in c)
    from malha import curva
    cv2_ = lambda l, n=60: curva(np.array(l, float), n)
    cima = cv2_([(.13, .60), (.26, .40), (.47, .285), (.68, .31), (.85, .43)]); baixo = cv2_([(.85, .43), (.78, .60), (.60, .715), (.38, .72), (.13, .60)])                       # canto de dentro à esquerda (focinho), canto de fora à direita, mais alto
    amen = np.vstack([cima, baixo])
    if not fechado:
        M = np.zeros(I.shape[:2], np.uint8); cv2.fillPoly(M, [P(amen)], 1, cv2.LINE_AA); M = M.astype(bool); yy, xx = np.mgrid[0:L * s, 0:L * s] / (L * s); iris = np.hypot((xx - .505) / .215, (yy - .485) / .255); c = A(.99, .96, .98) * np.ones(I.shape); g = np.clip((yy - .28) / .42, 0, 1)[..., None]; c2 = A(.50, .01, .06) * (1 - g) + A(1., .20, .22) * g; c = np.where((iris < 1)[..., None], c2, c); c = np.where(((iris < 1) & (iris > .88))[..., None], A(.34, .01, .05), c); c = np.where((np.hypot((xx - .505) / .070, (yy - .475) / .135) < 1)[..., None], A(.12, .0, .04), c)
        c = np.where((np.hypot((xx - .41) / .060, (yy - .385) / .062) < 1)[..., None], A(1, 1, 1), c); c = np.where((np.hypot((xx - .60) / .030, (yy - .61) / .032) < 1)[..., None], A(1, .80, .80), c); som = np.clip((.40 - yy) / .10, 0, 1)[..., None] * .35; I = np.where(M[..., None], c * (1 - som), I).astype(np.float32).copy()
        for l, w0, w1 in ((baixo, .010, .012),): [cv2.line(I, tuple(P([a])[0]), tuple(P([b])[0]), cor((.45, .16, .24)), int(L * s * w0), cv2.LINE_AA) for a, b in zip(l[:-1], l[1:])]
        t = np.linspace(0, 1, 60)[:, None]; linha = np.vstack([cima + [0, -.002], [[.97, .33]], (cima - np.stack([0 * t[:, 0], .018 + .050 * np.sin(np.pi * np.clip(t[:, 0] * .8 + .15, 0, 1))], 1))[::-1]])
    else: l = cv2_([(.13, .55), (.32, .66), (.55, .68), (.75, .60), (.90, .44)]); t = np.linspace(0, 1, 60)[:, None]; linha = np.vstack([l, (l - np.stack([0 * t[:, 0], .050 * np.sin(np.pi * np.clip(t[:, 0] * .8 + .1, 0, 1))], 1))[::-1]])
    cv2.fillPoly(I, [P(linha)], cor((.13, .045, .11)), cv2.LINE_AA); r = cv2_([(.90, .475), (.955, .44), (1.0, .375)]); return cv2.resize(I, (L, L), interpolation=cv2.INTER_AREA)

def floco(I, c, R, cor=(1., 1., 1.), g=.10):
    """O floco de neve da roupa dela: seis braços com galhos."""
    for k in range(6):
        a = np.radians(60 * k + 90); d = A(np.cos(a), -np.sin(a)); pt = lambda u, s=0.: tuple(int(round(v)) for v in (A(*c) + R * (u * d + s * A(-d[1], d[0]))) * 16); w = max(1, int(round(R * g))); cv2.line(I, pt(0), pt(1.), cor, w, cv2.LINE_AA, 4)
        for u, l in ((.45, .24), (.70, .20)):
            for s in (-1, 1): cv2.line(I, pt(u), pt(u + l * .8, s * l), cor, max(1, int(round(w * .8))), cv2.LINE_AA, 4)
    return I
def tiras():
    """olho, pisca, cauda (ao longo na vertical), pano do laço e medalha com o floco."""
    r = np.random.default_rng(4); h = 256; y = np.linspace(0, 1, h)[:, None]; xx = np.linspace(0, 1, 192)[None]
    f = cv2.GaussianBlur(r.normal(size=(h, 192)).astype(np.float32), (0, 0), sigmaX=1.6, sigmaY=22); f /= f.std(); k = .55 * ss(.7, 1.7, f) * ss(.05, .3, y) + .55 * ss(.30, .0, y) + .30 * ss(.62, .95, np.abs(xx - .5) * 2); cau = BRANCO + (FRIO - BRANCO) * np.clip(k, 0, 1)[..., None]; q = ss(.80, 1.0, y + .035 * f); cau = cau + (AZUL * .7 + BRANCO * .3 - cau) * (.62 * q)[..., None]
    pano = np.zeros((h, 160, 3), np.float32); pano[:] = VERM; f = cv2.GaussianBlur(r.normal(size=(h, 160)).astype(np.float32), (0, 0), sigmaX=5, sigmaY=40); f /= f.std(); pano += (VINHO - VERM) * np.clip(.55 * ss(.2, 1.5, f) + .8 * ss(.16, .0, y), 0, 1)[..., None]; pano = pano.astype(np.float32); pano[int(h * .90):] = BRANCO; fl = cv2.resize(floco(np.zeros((320, 320, 3), np.float32), (160, 160), 150, g=.13), (124, 64), interpolation=cv2.INTER_AREA); pano[int(h * .67) - 32:int(h * .67) + 32, 18:142] += (BRANCO - pano[int(h * .67) - 32:int(h * .67) + 32, 18:142]) * fl
    red = np.zeros((h, 32, 3), np.float32); red[:] = VERM; red += (VINHO - VERM) * (.75 * ss(.5, 1, np.abs(y - .5) * 2) )[..., None]
    med = np.zeros((h, 128, 3), np.float32); med[:] = VERM; med[:128] = A(.56, .03, .09); med = med.copy(); cv2.circle(med, (64, 64), 60, (.80, .10, .15), -1, cv2.LINE_AA); floco(med, (64, 64), 52, g=.15); med[128:] = A(.16, .07, .13)
    return dict(olho=olho(), pisca=olho(fechado=True), cauda=np.clip(cau, 0, 1).astype(np.float32), pano=pano, liso=red.astype(np.float32), med=med.astype(np.float32))

# ================================================================ peças: caudas, olhos e laço
def tubo_cauda(b, seg=10, an=11):
    c = fio_cauda(b, 200); t = np.r_[0, .07, .17, .29, .42, .55, .67, .78, .87, .945, 1.][:an]; i = np.round(t * 199).astype(int); tg = uni(np.gradient(c, axis=0))[i]; c = c[i]; lado = uni(np.cross(tg, A(0, 1, .2))) if b != 'a' else uni(np.cross(tg, A(0, 0, 1.))); cim = np.cross(lado, tg); ra = .205 * np.interp(t, [0, .07, .17, .29, .42, .55, .67, .78, .87, .945, 1], [.26, .36, .56, .78, .95, 1., .93, .74, .50, .24, .0]); a = np.arange(seg + 1) / seg * 2 * np.pi
    gom = 1 + .07 * np.cos(3 * a) * 1.; p = c[:, None] + (np.cos(a)[None, :, None] * lado[:, None] * 1.0 + np.sin(a)[None, :, None] * cim[:, None] * .90) * (ra[:, None] * gom)[..., None]; f = []
    for y in range(an - 1):
        for x in range(seg): q = y * (seg + 1) + x; f += [(q, q + seg + 1, q + 1), (q + 1, q + seg + 1, q + seg + 2)]
    p = p.reshape(-1, 3); f = np.array(f); T = np.repeat(t, seg + 1); u = np.tile(np.abs(np.linspace(-1, 1, seg + 1)), an); n = uni(p - np.repeat(c, seg + 1, 0) + np.repeat(tg, seg + 1, 0) * (np.interp(T, [0, .5, 1], [-.5, 0, 1.2]) * .2)[:, None]); gn = normais(p, f)
    if (gn * n).sum() < 0: f = f[:, ::-1]
    k1, k2 = ss(.0, .16, T), ss(.34, .66, T); return dict(p=p, n=n, f=f, uv=np.stack([.03 + .94 * u, np.clip(T, .01, .99)], 1), W={'hips': 1 - k1, 'cauda_' + b: k1 * (1 - k2), 'caudb_' + b: k1 * k2}, traco=.25 + .35 * np.sin(np.pi * T), ao=.62 + .38 * ss(.02, .30, T))

def adesivo(c, h, v, larg, alt, nx=11, ny=10, fora=.004):
    """Uma folha pequena encostada na pele: cada ponto desce até ela, e a curva é alisada (sem pular para a mecha da bochecha)."""
    h, v = uni(A(*h)), uni(A(*v)); d = uni(np.cross(h, v)); d = d if d[0] > 0 else -d; c = ao_campo(A(*c), d, .12); e = []
    for j in range(ny):
        for i in range(nx): q = c + h * (i / (nx - 1) - .5) * larg - v * (j / (ny - 1) - .5) * alt; u = np.linspace(.02, -.07, 180); f = campo(q + u[:, None] * d); e.append(u[np.argmax(f < 0)] if (f < 0).any() else -.07)
    e = nd.gaussian_filter(np.array(e).reshape(ny, nx), .7, mode='nearest'); uv = np.array([(i / (nx - 1), j / (ny - 1)) for j in range(ny) for i in range(nx)]); p = c + h * ((uv[:, :1] - .5) * larg) - v * ((uv[:, 1:] - .5) * alt) + d * (e.ravel()[:, None] + fora); f = []
    for j in range(ny - 1):
        for i in range(nx - 1): q = j * nx + i; f += [(q, q + 1, q + nx), (q + 1, q + nx + 1, q + nx)]
    f = np.array(f); m = uv[f].mean(1); f = f[((m[:, 0] - .54) / .50)**2 + ((m[:, 1] - .48) / .40)**2 < 1]; n = normais(p, f)
    if (n @ d).mean() < 0: f = f[:, ::-1]; n = -n
    return p, n, uv, f, d
OLHO = dict(c=(.140, 1.585, .650), h=(.58, .10, -.80), v=(0, 1, 0), larg=.170, alt=.150)
def olhos(conta, tira='olho', fora=.003):
    p, n, uv, f, d = adesivo(**OLHO, fora=fora); o = []
    for l in (1, -1): o.append(dict(p=p * [l, 1, 1], n=n * [l, 1, 1], uv=conta(np.clip(uv, .01, .99)), f=f if l > 0 else f[:, ::-1], W={'head': np.ones(len(p))}, traco=np.zeros(len(p)), ao=np.ones(len(p))))
    return o

def laco(ct):
    """Fita em volta do pescoço, medalha com o floco na frente, laço na nuca e duas pontas caídas, uma de cada lado."""
    o = []; C, up = A(0, 1.335, .385), uni(A(0, .86, .50)); fr = uni(np.cross(A(1, 0, 0), up)); fr = fr if fr[2] > 0 else -fr; n = 40; pt = []
    for a in np.arange(n + 1) / n * 2 * np.pi:
        d = np.sin(a) * A(1, 0, 0) + np.cos(a) * fr; s = np.linspace(.05, .32, 110); f = np.stack([campo(C + up * y_ + s[:, None] * d) for y_ in (-.035, 0, .035)]); pt.append(max(s[np.argmax(g_ > 0)] for g_ in f))
    r = nd.gaussian_filter1d(nd.maximum_filter1d(np.minimum(np.array(pt[:-1]), .24), 7, mode='wrap'), 1.6, mode='wrap'); r = np.r_[r, r[0]] + .016; p, N_, uv, F = [], [], [], []
    for i, a in enumerate(np.arange(n + 1) / n * 2 * np.pi):
        d = np.sin(a) * A(1, 0, 0) + np.cos(a) * fr
        for j, (y_, e) in enumerate(((-.036, -.016), (-.030, .006), (.030, .006), (.036, -.016))): p.append(C + up * y_ + d * (r[i] + e)); N_.append(uni(d + up * (-.8, -.25, .25, .8)[j])); uv.append((.5, (j + .5) / 4))
    for i in range(n):
        for j in range(3): q = i * 4 + j; F += [(q, q + 1, q + 4), (q + 1, q + 5, q + 4)]
    p, N_, F = np.array(p), np.array(N_), np.array(F); F = F if (normais(p, F) * N_).sum() > 0 else F[:, ::-1]; sp = ss(-.1, .1, (p - C) @ fr); o.append(dict(p=p, n=N_, uv=ct['liso'](np.array(uv)), f=F, W={'neck': np.full(len(p), .6), 'neck2': np.full(len(p), .4)}, traco=np.full(len(p), .3)))
    W0 = {'neck': .6, 'neck2': .4}; peso = lambda q, w=W0: {b: np.full(len(q), v) for b, v in w.items()}
    m0 = C + fr * (r[0] + .020) - up * .035                                # a medalha
    a = np.linspace(0, 2 * np.pi, 19)[:-1]; h, v = A(1, 0, 0), up; R = .066; aro = np.stack([np.cos(a), np.sin(a)], 1); frente = np.vstack([[m0 + fr * .020], m0 + fr * .012 + (aro[:, :1] * h + aro[:, 1:] * v) * R]); tr = m0 - fr * .020 + (aro[:, :1] * h + aro[:, 1:] * v) * R * 1.04; q = np.vstack([frente, frente[1:], tr]); nn = np.vstack([np.tile(fr, (19, 1)), np.tile(aro[:, :1] * h + aro[:, 1:] * v, (2, 1))]); uv = np.vstack([[[.5, .25]], np.stack([.5 + .49 * aro[:, 0], .25 - .245 * aro[:, 1]], 1), np.tile([.02, .02], (36, 1))]); k = 18; F = [(0, 1 + i, 1 + (i + 1) % k) for i in range(k)] + [x for i in range(k) for x in ((19 + i, 37 + i, 19 + (i + 1) % k), (19 + (i + 1) % k, 37 + i, 37 + (i + 1) % k))]; F = np.array(F); F[:k] = F[:k] if normais(q, F[:k])[0] @ fr > 0 else F[:k, ::-1]; F[k:] = F[k:] if (normais(q, F[k:])[19:] * nn[19:]).sum() > 0 else F[k:, ::-1]; o.append(dict(p=q, n=nn, uv=ct['med'](uv), f=F, W=peso(q), traco=np.full(len(q), .35)))
    no = C - fr * (r[n // 2] + .012) + up * .012                              # o nó, na nuca
    def almofada(c, d, comp, L0, L1, esp, lar, tira, w, seg=10, an=7, v0=0., v1=.55):
        d = uni(d); la = uni(lar - lar @ d * d); es = np.cross(d, la); t = np.linspace(0, 1, an); me = np.interp(t, [0, .25, .6, .85, 1], [L0, .6 * L1 + .4 * L0, L1, .86 * L1, .25 * L1]); ep = esp * np.interp(t, [0, .3, .7, 1], [.7, .8, 1, .35]); a = np.arange(seg + 1) / seg * 2 * np.pi; q = c + (t[:, None] * d * comp)[:, None] + np.cos(a)[None, :, None] * la * me[:, None, None] + np.sin(a)[None, :, None] * es * ep[:, None, None]; q = q.reshape(-1, 3); F = np.array([x for y in range(an - 1) for z in range(seg) for i in [y * (seg + 1) + z] for x in ((i, i + seg + 1, i + 1), (i + 1, i + seg + 1, i + seg + 2))]); nn = uni(np.cos(a)[None, :, None] * la / L1 + np.sin(a)[None, :, None] * es / esp + d * ss(.6, 1, t)[:, None, None] / L1).reshape(-1, 3); F = F if (normais(q, F) * nn).sum() > 0 else F[:, ::-1]
        return dict(p=q, n=nn, uv=ct[tira](np.stack([np.tile(.5 + .30 * np.cos(a), an), np.repeat(v0 + (v1 - v0) * t, seg + 1)], 1)), f=F, W=peso(q, w), traco=np.full(len(q), .45))
    tras = -fr
    for L, l in LADO:
        o.append(almofada(no + tras * .01, A(.88 * l, .50, 0) + tras * .35, .225, .022, .088, .032, up + tras * .3, 'pano', W0, v0=.05, v1=.40))
        ini = no + A(.018 * l, -.008, 0) + tras * .012; cam = np.array([ini, ini + A(.090 * l, -.005, -.075), ini + A(.155 * l, -.110, -.150), ini + A(.185 * l, -.240, -.200), ini + A(.195 * l, -.365, -.225)]); from malha import curva; c = curva(cam, 9); tg = uni(np.gradient(c, axis=0)); fo = uni(A(.9 * l, .30, -.1) - (tg @ A(.9 * l, .30, -.1))[:, None] * tg); la = np.cross(tg, fo); t = np.linspace(0, 1, 9); me = np.interp(t, [0, .3, 1], [.022, .052, .074]); q, nn, uv, F = [], [], [], []
        for s in (1, -1):
            b0 = len(q)
            for i in range(9):
                for j, x in enumerate((-1, 0, 1)): corte = .045 * (x == 0) * (i == 8); q.append(c[i] - tg[i] * corte + la[i] * x * me[i] + fo[i] * .005 * s); nn.append(fo[i] * s); uv.append((.5 + .48 * x, np.clip(.10 + .88 * t[i] , 0, .985)))
            G = [x for i in range(8) for j in range(2) for a in [b0 + i * 3 + j] for x in ((a, a + 3, a + 1), (a + 1, a + 3, a + 4))]; G = np.array(G); g0 = np.cross(np.array(q)[G[0, 1]] - np.array(q)[G[0, 0]], np.array(q)[G[0, 2]] - np.array(q)[G[0, 0]]); F.append(G if g0 @ (fo[0] * s) > 0 else G[:, ::-1])
        q = np.array(q); k = np.tile(np.repeat(ss(.05, .5, t), 3), 2); o.append(dict(p=q, n=np.array(nn), uv=ct['pano'](np.array(uv)), f=np.vstack(F), W={'neck': (1 - k) * .6, 'neck2': (1 - k) * .4, 'fita_' + L: k}, traco=np.full(len(q), .40)))
    o.append(almofada(no - A(.040, 0, 0), A(1, 0, 0), .080, .030, .040, .030, up, 'pano', W0, v0=.15, v1=.35, an=5)); return o

# ================================================================ movimentos
JEITO = dict(parado=(0, 1.), anda=(-10, .88), trota=(-26, .62), corre=(-34, .40), salto=(-30, .46), bote=(-22, .60), sentado=(-20, 1.02), senta=(-20, 1.02), deitado=(6, .80), deita=(6, .80), fareja=(0, .9), carinho=(4, 1.05))
SOBE = dict(corre=.25, salto=.35, bote=.35, trota=.6)
def _senta(m, k, r=0):
    e = lambda a, b: a + (b - a) * k; m.tronco_(py=e(-.045, -.60) + .004 * r, pz=e(0, .10), x=e(0, -42), sx=e(1, 6), cx=e(0, 16 - r), px=0); m.cabeca(x=e(7, 5), pesc=e(2, 14 + r), pesc2=e(2, 8))
    for L, l in LADO: m.frente(L, m.j(0, 0, e(.02, -.34)), scap=e(0, 12)); m.tras(L, m.j(l * .13 * k, .02 * k, e(0, .46)), pit=e(0, -50), giro=l * 18 * k)
QUAIS = ('parado', 'anda', 'trota', 'corre', 'salto', 'bote', 'senta', 'sentado', 'deita', 'deitado', 'fareja', 'carinho', 'levanta'); _qual = ['']
_rabo, _fim = Q.Quad.rabo, Q.Quad.fim
def rabo(s, x=0, y=0, curva=0, onda=0, vezes=1, fase=0):
    if 'cauda_a' in s.pos: s.cauda_ = (val(x, s.n), val(curva, s.n), val(onda, s.n), vezes)
    else: _rabo(s, x, y, curva, onda, vezes, fase)
def entre(a, b):
    """O giro que leva a direção a até a direção b."""
    from scipy.spatial.transform import Rotation as Ro; v = np.cross(a, b); s = np.linalg.norm(v); return np.eye(3) if s < 1e-6 else Ro.from_rotvec(v / s * np.arctan2(s, a @ b)).as_matrix()
def fim(s):
    if 'cauda_a' in s.pos:
        q = _qual[0]; x, cu, on, _ = s.cauda_; c, ab = JEITO.get(q, (0, 1.)); x = x * SOBE.get(q, 1.); k = max(1, round(s.dur / 1.9)); S = lambda f, v=1: np.sin(2 * np.pi * (v * s.f - f)); am = .7 + .25 * on
        for i, b in enumerate(NOMES):
            R = entre(rumo(CAUDAS[b]), rumo(CAUDAS[b], ab, TRAS + c)); f = (i * .381) % 1; k2 = k + (i % 3 == 1) * (s.dur > 2); s.r['cauda_' + b] = rx(x + .5 * cu + 1.5 * am * S(f, k)) @ ry(2.3 * am * S(f + .25, k2)) @ rz(0 * x) @ R; s.r['caudb_' + b] = rx(1.6 * cu + 3.0 * am * S(f + .14, k)) @ ry(4.6 * am * S(f + .39, k2))
        co = {'corre': -46, 'trota': -26, 'salto': -40, 'bote': -30}.get(q, -3)
        for L, l in LADO: s.r['fita_' + L] = rx(-co + (3 + .12 * abs(co)) * S(.2 * l, 2 * k)) @ rz(l * (4 + 3 * S(.3, k)))
    return _fim(s)
Q.Quad.rabo, Q.Quad.fim = rabo, fim
def movimentos(E):
    o = {}; velho, Q._senta = Q._senta, _senta
    for q in QUAIS: _qual[0] = q; o[q] = Q.LOBO[q](E)
    Q._senta = velho; return o

CAB = 1.15
def forma(p, w=0.):
    """Por último: as pernas encurtam e a cabeça cresce em volta da junta dela."""
    c = A(*J['head']) - A(0, .03, .02); p = p + (p - c) * ((CAB - 1) * np.asarray(w))[..., None]; y = p[..., 1]; return p - np.stack([0 * y, .15 * ss(.16, .72, y), 0 * y], -1)
def monta():
    from feras import desdobra
    from sakray import oclusao
    L = 1024; v, f, n = corpo(); W = pele(v, f); vm, fi, uv = desdobra(v, f, n, L); tri, ba = raster_uv(uv * L, fi, L); M = tri >= 0; b = ba[M].astype(float); I = vm[fi[tri[M]]]; q = np.einsum('ij,ijk->ik', b, v[I]); nq = uni(np.einsum('ij,ijk->ik', b, n[I])); im = np.zeros((L, L, 3), np.float32); im[M] = pinta(q, nq); i = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); im = im[i[0], i[1]]
    img, ct = M2.folha_unica(im, tiras(), L); pc = [dict(p=v[vm], n=n[vm], uv=ct['corpo'](uv), f=fi, W={k: w[vm] for k, w in W.items()}, traco=np.full(len(vm), .42))]
    pc += [tubo_cauda(b_) for b_ in NOMES] + laco(ct)
    from scipy.spatial import cKDTree
    ix = cKDTree(v).query(pc[10]['p'], k=6)[1]; pc[10]['W'] = {b_: w[ix].mean(1) for b_, w in W.items()}                                # a fita do pescoço anda com o pelo embaixo dela
    an = pc[10]['p']; nu, fr = (an[:, 2] < an[:, 2].min() + .05), (an[:, 2] > an[:, 2].max() - .05)                                # o laço segue a nuca; a medalha, a garganta
    for k, pz in enumerate(pc[11:]): q = {b_: w[fr if k == 0 else nu].mean() for b_, w in pc[10]['W'].items()}; f_ = next((b_ for b_ in pz['W'] if b_[:4] == 'fita'), None); r_ = 1 - pz['W'][f_] if f_ else np.ones(len(pz['p'])); pz['W'] = dict({b_: w * r_ for b_, w in q.items()}, **({f_: 1 - r_} if f_ else {}))
    for k in range(1, 10): pc[k]['uv'] = ct['cauda'](pc[k]['uv'])
    pc += olhos(ct['olho']); r = M2.cola(*pc); ao = oclusao(r['p'], r['n'], r['p'][r['f']], 40, .35); nb = len(vm); a = np.clip(.45 + .55 * np.clip(ao * 1.3, 0, 1), 0, 1); r['ao'] = np.minimum(r['ao'], a); r['ao'][-len(pc[-1]['p']) * 2:] = 1.
    r['p'] = forma(r['p'], r['W']['head'] + r['W']['ear_R'] + r['W']['ear_L']) * ESC; E = [(b_, a_, forma(p, float(b_[:3] in ('ear', 'jaw'))) * ESC) for b_, a_, p in esqueleto()]; B.ESQ[NOME] = dict(j=[(b_, a_, tuple(p)) for b_, a_, p in E], p={}); return r, img, movimentos(E)

if __name__ == '__main__':
    r, img, O = monta(); print('triângulos', len(r['f']), 'pontos', len(r['p']), 'ossos', len(B.ESQ[NOME]['j']), 'altura', r['p'].max(0).round(3))
    if 'grava' in sys.argv: M2.grava(NOME, os.path.join(RAIZ, 'assets/creatures') if os.path.isdir(os.path.join(RAIZ, 'assets')) else RAIZ, [('corpo', r)], img, O)
    for x in sys.argv:
        if x.startswith('perto='): M2.folha(NOME, [('corpo', r)], img, O, [('parado', 0, g) for g in (25, 55, 90, 0, 150, -130)], x[6:], W=620, H=520, alt=.62, cols=3, meio=(0, .60, .12))
        if x.startswith('foto='): M2.folha(NOME, [('corpo', r)], img, O, [(None, 0, 30), (None, 0, 90), (None, 0, 180), (None, 0, 0), ('anda', .1, 60), ('anda', .5, 60), ('corre', .1, 70), ('corre', .5, 70), ('sentado', .3, 30), ('sentado', .3, 90), ('trota', .3, 60), ('salto', .4, 70)], x[5:], W=420, H=380, alt=1.35, cols=4, meio=(0, .47, 0))
