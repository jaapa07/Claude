"""O Escorpião de Nanquim (chefe do capítulo 13): esculpido em campos de distância, casca por casca, porque bicho de armadura é feito de peças duras que se encaixam.
Cada peça anda com um osso só. O lado direito é o espelho do esquerdo e usa a mesma pintura.
uso: PASTA=<rascunho> python3 mundo2_escorpiao.py [malha] [grava]"""
import os, sys, time
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.optimize import least_squares
from scipy.spatial import cKDTree
import mundo2 as M2
from mundo2 import Gente, ss, uni, normais, val, vec, eul, T_, ap
A = lambda *x: np.array(x, float)
arq = lambda n: os.path.join(os.environ.get('PASTA', '.'), n)

# ================================================================ juntas (metros; +Z = frente, +X = esquerda dele)
PERNA = {1: ((.30, .66, .44), (.80, 1.04, .82), (1.24, .56, 1.20), (1.44, .0, 1.40)), 2: ((.33, .66, .18), (.95, 1.12, .34), (1.48, .60, .50), (1.76, .0, .58)), 3: ((.33, .66, -.08), (.95, 1.14, -.26), (1.48, .60, -.52), (1.76, .0, -.66)), 4: ((.30, .68, -.34), (.82, 1.14, -.82), (1.24, .62, -1.38), (1.44, .0, -1.70))}
BRACO = dict(a=(.34, .72, .78), b=(.92, .84, 1.02), c=(1.04, .88, 1.52), d=(1.00, .88, 1.98), p=(.66, .84, 2.66))
CAUDA = [(0, .80, -1.26), (0, 1.00, -1.80), (0, 1.46, -2.20), (0, 2.02, -2.24), (0, 2.50, -1.92), (0, 2.76, -1.40), (0, 2.36, -.66)]
def ossos():
    j = [('hips', 'root', (0, .74, -.10)), ('cab', 'hips', (0, .74, .20)), ('abd', 'hips', (0, .76, -.52))]; p = dict(root=(0, .05, 0), cab=(0, .74, .95), abd=(0, .8, -1.2))
    for i in range(6): j.append((f't{i + 1}' if i < 5 else 'fer', 'abd' if i == 0 else f't{i}', CAUDA[i]))
    p['fer'] = CAUDA[6]
    for l, s in (('L', 1), ('R', -1)):
        m = lambda q: (q[0] * s, q[1], q[2])
        j += [('a1_' + l, 'cab', m(BRACO['a'])), ('a2_' + l, 'a1_' + l, m(BRACO['b'])), ('mao_' + l, 'a2_' + l, m(BRACO['c'])), ('dedo_' + l, 'mao_' + l, m((1.13, .88, 2.05))), ('quel_' + l, 'cab', m((.10, .66, .84)))]; p['mao_' + l] = m((.94, .87, 2.35)); p['dedo_' + l] = m((.76, .85, 2.75)); p['quel_' + l] = m((.08, .58, 1.10))
        for i, (a, b, c, d) in PERNA.items(): j += [(f'p{i}a_{l}', 'hips', m(a)), (f'p{i}b_{l}', f'p{i}a_{l}', m(b)), (f'p{i}c_{l}', f'p{i}b_{l}', m(c))]; p[f'p{i}c_{l}'] = m(d)
    M2.B.ESQ['escorpiao'] = dict(desl=(0, 0, 0), j=[('root', None, (0., 0., 0.))] + j, p=p, extra={}); M2.SOLO['escorpiao'] = dict(esc=1., base=A(0, 0, 0), pano=[], alt=1.75)

# ================================================================ campos de distância
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def cone(P, a, b, ra, rb): a, b = A(*a), A(*b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def fio(P, pts, rs, k=.03):
    o = None
    for a, b, ra, rb in zip(pts[:-1], pts[1:], rs[:-1], rs[1:]): c = cone(P, a, b, ra, rb); o = c if o is None else smin(o, c, k)
    return o
def casca(P, a, b, perfil, up=(0, 1, 0), pot=2.3, quilha=(), forca=.014, bico=0.):
    """Peça comprida de a até b. perfil: [(t, meia largura, meia altura de cima, meia altura de baixo)]. quilha: ângulos (graus, 0 = para cima) com crista de dentinhos."""
    a, b = A(*a), A(*b); d = b - a; L = np.linalg.norm(d); w = d / L; u = uni(A(*up) - A(*up) @ w * w); r = np.cross(u, w); Q = P - a; t = Q @ w / L; x, y = Q @ r, Q @ u; pr = np.array(perfil, float); tc = np.clip(t, 0, 1); W, C, B_ = [np.interp(tc, pr[:, 0], pr[:, i]) for i in (1, 2, 3)]; H = np.where(y > 0, C, B_)
    rho = (np.abs(x / W)**pot + np.abs(y / H)**pot)**(1 / pot); s = (rho - 1) * np.minimum(W, H); an = np.degrees(np.arctan2(x / W, y / H))
    for q in quilha: s = s - forca * np.exp(-((np.abs(an) - q) / 9.)**2) * (.55 + .45 * np.cos(tc * L / .055 * 2 * np.pi)) * ss(0, .2, tc)
    fora = np.maximum(-t, t - 1) * L; return smax(s, fora, .03)
def ruido(P, e, sem=0): r = np.random.default_rng(sem); R = nd.gaussian_filter(r.normal(size=(24, 24, 24)), 1., mode='wrap'); R /= R.std(); c = (P / e) % 24; return nd.map_coordinates(R, [c[..., i] for i in range(3)], order=1, mode='wrap')

def pecas():
    """[(nome, osso, campo, caixa lo, hi, triângulos, espelha)]: só o lado esquerdo e o meio."""
    o = []; add = lambda *a: o.append(a)
    # carapaça da cabeça: escudo em cunha, com dois chifres de sobrancelha e a testa rachada
    def cab(P):
        X = np.abs(P[..., 0]); s = casca(P, (0, .70, .06), (0, .68, 1.02), [(0, .44, .25, .17), (.35, .47, .27, .20), (.7, .39, .22, .18), (.92, .26, .14, .13), (1, .17, .09, .09)], pot=2.5, quilha=(38, 78), forca=.018); Pm = np.stack([X, P[..., 1], P[..., 2]], -1)
        s = smin(s, fio(Pm, [(.12, .84, .62), (.19, .92, .80), (.24, .99, 1.02), (.23, 1.10, 1.20)], [.075, .062, .042, .004]), .05); s = smin(s, fio(Pm, [(.36, .80, .50), (.48, .86, .62), (.55, .94, .80)], [.07, .05, .004]), .05); s = smin(s, fio(Pm, [(.42, .74, .22), (.55, .80, .22), (.64, .88, .12)], [.06, .045, .004]), .05)
        s = smax(s, -(cone(P, (0, .97, .1), (0, .90, .75), .035, .03)), .03); return smax(s, -cone(Pm, (.13, .80, .98), (.20, .81, .80), .055, .05), .02) - .004 * ruido(P, .05)
    add('cab', 'cab', cab, (-.75, .40, -.05), (.75, 1.2, 1.3), 1250, 0)
    add('olhos', 'cab', lambda P: np.minimum(np.minimum(cone(np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1), (.135, .795, .915), (.185, .81, .84), .040, .036), cone(np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1), (.30, .755, .76), (.305, .755, .755), .028, .028)), cone(np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1), (.355, .755, .64), (.36, .755, .635), .024, .024)), (-.42, .70, .55), (.42, .87, 1.0), 150, 0)
    add('ventre', 'hips', lambda P: casca(P, (0, .62, -.95), (0, .60, .80), [(0, .22, .12, .10), (.3, .34, .14, .14), (.7, .36, .14, .15), (1, .20, .10, .09)]) - .006 * ruido(P, .06, 2), (-.45, .38, -1.05), (.45, .82, .9), 300, 0)
    # costas: seis placas que se cobrem, cada uma com a beirada de trás levantada em espinhos
    for i in range(6):
        z = .16 - i * .245; w = (.47, .50, .50, .47, .41, .32)[i]; h = (.27, .30, .31, .30, .27, .23)[i]; y = .72 + .01 * i
        def f(P, z=z, w=w, h=h, y=y, i=i):
            s = casca(P, (0, y, z + .10), (0, y + .035, z - .26), [(0, w * .84, h * .80, .11), (.45, w * .97, h * .95, .13), (.80, w * 1.05, h * 1.05, .12), (1, w * 1.03, h * 1.0, .08)], pot=2.4, quilha=(0, 34), forca=.016); X = np.abs(P[..., 0]); Pm = np.stack([X, P[..., 1], P[..., 2]], -1)
            for a, c in ((0, .15), (34, .12), (66, .13)): an = np.radians(a); b0 = A(np.sin(an) * w * .92, y + np.cos(an) * h * .93, z - .17); s = smin(s, fio(Pm, [b0, b0 + A(np.sin(an) * .05, np.cos(an) * .055, -.08), b0 + A(np.sin(an) * c * .75, np.cos(an) * c * .75, -.21)], [.052, .034, .003]), .035)
            return smax(s, y - .12 - P[..., 1], .02) - .004 * ruido(P, .05, i)
        add(f'costa{i}', 'hips' if i < 3 else 'abd', f, (-.72, y - .2, z - .46), (.72, y + .52, z + .14), 360 if i < 5 else 330, 0)
    # cauda: cinco gomos com quilhas, mais finos e compridos até o ferrão
    for i in range(5):
        a, b = A(*CAUDA[i]), A(*CAUDA[i + 1]); d = uni(b - a); u = uni(np.cross(d, A(1, 0, 0))); u = u if u @ A(0, .3, -1) > 0 else -u; w = (.215, .20, .19, .18, .175)[i]
        def f(P, a=a, b=b, d=d, u=u, w=w, i=i):
            s = casca(P, a - d * .05, b + d * .02, [(0, w * .55, w * .55, w * .5), (.14, w * .86, w * .86, w * .8), (.55, w, w * 1.02, w * .9), (.86, w * 1.12, w * 1.12, w * .95), (1, w * .80, w * .80, w * .7)], up=u, pot=2.6, quilha=(24, 72, 125), forca=.018); Pm = np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1); e = b - d * .07
            for q, c in ((18, .17), (72, .11)): an = np.radians(q); n = A(np.sin(an), 0, 0) + u * np.cos(an); s = smin(s, fio(Pm, [e + n * w * .85, e + n * (w + .06) + d * .04, e + n * (w + c) + d * .12], [.048, .030, .003]), .035)
            return s - .004 * ruido(P, .05, 9 + i)
        add(f't{i + 1}', f't{i + 1}', f, np.minimum(a, b) - .36, np.maximum(a, b) + .36, 360, 0)
    a, b = A(*CAUDA[5]), A(*CAUDA[6])
    add('fer', 'fer', lambda P: smin(casca(P, a + A(0, .02, -.03), a + A(0, -.02, .46), [(0, .08, .08, .08), (.2, .16, .15, .16), (.55, .205, .18, .21), (.85, .13, .12, .14), (1, .06, .06, .06)], quilha=(30, 90), forca=.014), fio(P, [a + A(0, -.01, .34), a + A(0, .02, .56), a + A(0, -.06, .72), a + A(0, -.22, .79), b + A(0, -.05, -.02)], [.10, .078, .055, .034, .003], .04), .05), (-.28, 2.2, -1.5), (.28, 3.0, -.5), 480, 0)
    add('gota', 'fer', lambda P: smin(np.linalg.norm(P - (b + A(0, -.08, -.02)), axis=-1) - .036, cone(P, b + A(0, .04, 0), b + A(0, -.06, -.02), .01, .03), .02), b - .15, b + .1, 90, 0)
    # braços e pinças
    q = {k: A(*v) for k, v in BRACO.items()}
    add('a1', 'a1_L', lambda P: smin(casca(P, q['a'] - A(.10, 0, .04), q['b'] + A(.02, 0, .01), [(0, .09, .09, .09), (.2, .115, .12, .11), (.75, .135, .14, .12), (1, .07, .07, .07)], quilha=(40, 140)), fio(P, [q['b'] + A(-.08, .10, -.03), q['b'] + A(-.05, .18, -.07), q['b'] + A(-.01, .27, -.15)], [.05, .032, .003]), .04) - .004 * ruido(P, .05, 21), (.08, .5, .60), (1.12, 1.2, 1.24), 230, 1)
    add('a2', 'a2_L', lambda P: smin(casca(P, q['b'] - A(.01, 0, .06), q['c'] + A(0, 0, .03), [(0, .08, .08, .08), (.2, .13, .13, .12), (.65, .16, .165, .14), (1, .08, .08, .08)], quilha=(30, 95)), fio(P, [q['c'] + A(.10, .06, -.16), q['c'] + A(.19, .11, -.15), q['c'] + A(.29, .16, -.24)], [.05, .032, .003]), .04) - .004 * ruido(P, .05, 22), (.68, .58, .85), (1.42, 1.18, 1.66), 250, 1)
    gros = lambda P: (P - A(1.0, .88, 1.5)) / A(1.30, 1.38, 1.06) + A(1.0, .88, 1.5)
    def mao(P):
        P = gros(P)
        s = casca(P, q['c'] - A(0, 0, .03), q['d'] + A(-.02, 0, .14), [(0, .08, .09, .08), (.14, .17, .15, .14), (.45, .27, .20, .18), (.78, .25, .19, .17), (1, .13, .11, .10)], quilha=(22, 62, 100), forca=.020); s = smin(s, fio(P, [(.90, .87, 2.00), (.78, .86, 2.24), (.70, .845, 2.44), (.70, .84, 2.60), (.76, .835, 2.72)], [.135, .105, .078, .046, .004], .05), .06)
        for z, x in ((2.18, .885), (2.30, .835), (2.41, .800), (2.51, .775)): s = smin(s, cone(P, (x - .04, .855, z), (x + .035, .853, z + .015), .034, .008), .015)
        for k, (z, c) in enumerate(((1.68, .13), (1.86, .16), (2.02, .12))): s = smin(s, fio(P, [(1.19 - .02 * k, .97, z), (1.24 - .02 * k, 1.03, z - .04), (1.28 - .02 * k, 1.03 + c, z - .13)], [.055, .036, .003]), .04)
        return s - .005 * ruido(P, .06, 23)
    add('mao', 'mao_L', mao, (.40, .48, 1.34), (1.56, 1.46, 2.90), 760, 1)
    def dedo(P):
        P = gros(P)
        s = fio(P, [(1.09, .88, 2.02), (1.10, .875, 2.20), (1.045, .865, 2.40), (.95, .855, 2.56), (.83, .845, 2.68)], [.12, .098, .078, .048, .004], .05)
        for z, x in ((2.20, 1.02), (2.31, 1.00), (2.41, .965), (2.50, .925)): s = smin(s, cone(P, (x + .045, .86, z), (x - .03, .858, z + .02), .032, .008), .015)
        return s - .004 * ruido(P, .05, 24)
    add('dedo', 'dedo_L', dedo, (.62, .62, 1.84), (1.40, 1.14, 2.84), 230, 1)
    add('quel', 'quel_L', lambda P: smin(casca(P, (.10, .67, .78), (.10, .62, 1.06), [(0, .05, .06, .05), (.4, .075, .08, .07), (1, .045, .05, .05)]), smin(fio(P, [(.13, .62, 1.02), (.14, .57, 1.12), (.085, .49, 1.16)], [.042, .030, .003]), fio(P, [(.07, .62, 1.02), (.045, .58, 1.10), (.05, .51, 1.13)], [.036, .024, .003]), .02), .03), (-.02, .42, .72), (.24, .78, 1.24), 150, 1)
    for i, (a_, b_, c_, d_) in PERNA.items():
        a_, b_, c_, d_ = [A(*x) for x in (a_, b_, c_, d_)]; up = (0, 1, 0)
        add(f'p{i}a', f'p{i}a_L', lambda P, a=a_, b=b_: casca(P, a - uni(b - a) * .10, b + uni(b - a) * .02, [(0, .07, .07, .07), (.25, .075, .10, .08), (.7, .068, .105, .08), (.92, .062, .085, .07), (1, .04, .045, .04)], up=up, quilha=(0,), forca=.02), np.minimum(a_, b_) - .22, np.maximum(a_, b_) + .22, 84, 1)
        add(f'p{i}b', f'p{i}b_L', lambda P, a=b_, b=c_: smin(casca(P, a - uni(b - a) * .03, b + uni(b - a) * .02, [(0, .045, .05, .045), (.2, .062, .085, .062), (.6, .052, .070, .055), (.9, .046, .056, .046), (1, .03, .035, .03)], up=up, quilha=(0,), forca=.018), fio(P, [a + A(0, .05, 0), a + A(.03, .13, 0), a + A(.09, .23, 0)], [.045, .03, .003]), .03), np.minimum(b_, c_) - .28, np.maximum(b_, c_) + .28, 96, 1)
        add(f'p{i}c', f'p{i}c_L', lambda P, a=c_, b=d_: fio(P, [a, a * .62 + b * .38 + A(.035, .03, 0), b + A(-.03, .07, 0), b + A(0, .004, 0)], [.046, .040, .026, .003], .03), np.minimum(c_, d_) - .12, np.maximum(c_, d_) + .12, 64, 1)
    return o

def esculpe(campo, lo, hi, tri):
    from skimage.measure import marching_cubes
    import fast_simplification
    lo, hi = np.array(lo, float), np.array(hi, float); g = max(np.prod(hi - lo) / 420000, 1e-9)**(1 / 3); g = min(g, .0125); n = np.ceil((hi - lo) / g).astype(int) + 1; X = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * g for i in range(3)], indexing='ij'), -1); S = campo(X); S = np.pad(S, 1, constant_values=.05); v, f, _, _ = marching_cubes(nd.gaussian_filter(S, .5), 0.); v = (v - 1) * g + lo; f = f[:, ::-1].astype(np.int64)
    n0 = normais(v, f); f = f if np.einsum('ij,ij->', n0, v - v.mean(0)) > 0 else f[:, ::-1]; n0 = normais(v, f); w, h = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_count=tri, agg=4); w, h = w.astype(float), h.astype(np.int64); d, i = cKDTree(v).query(w, k=6); gn = normais(w, h); ok = np.einsum('ijk,ik->ij', n0[i], gn) > .2; nn = uni((n0[i] * ok[..., None]).sum(1) + gn * 1e-3)
    m = M2.vizinhos(f, len(v)); c = -np.einsum('ij,ij->i', n0, (m @ v) / np.maximum(np.asarray(m.sum(1)).reshape(-1, 1), 1) - v) / g
    for _ in range(6): c = .4 * c + .6 * (m @ c) / np.maximum(np.asarray(m.sum(1)).ravel(), 1)
    return w, h, nn, (v, c)

def malha():
    import xatlas
    L = pecas(); o = []; nuv = []; atlas = xatlas.Atlas()
    for i, (nome, osso, f, lo, hi, tri, esp) in enumerate(L):
        v, F, n, (dv, dc) = esculpe(f, lo, hi, tri); nuv.append((dv, dc / max(np.percentile(np.abs(dc), 97), 1e-6), np.full(len(dv), i))); o.append((v, F, n)); at = dict(olhos=.35, ventre=.45, gota=.5, cab=1.25, mao=1.1).get(nome, .75 if nome[0] == 'p' else 1.); atlas.add_mesh((v * at).astype(np.float32), F.astype(np.uint32), n.astype(np.float32))
    po = xatlas.PackOptions(); po.resolution = 1024; po.padding = 3; po.bilinear = True; co = xatlas.ChartOptions(); co.max_cost = 4.; co.normal_deviation_weight = 1.2; co.normal_seam_weight = 1.; atlas.generate(co, po); print('folha', atlas.width, atlas.height, 'uso', round(float(atlas.utilization), 2), 'páginas', atlas.atlas_count); k = max(atlas.width, atlas.height); r = [[] for _ in range(5)]; n0 = 0
    for i, (v, F, n) in enumerate(o): vm, f2, uv = atlas[i]; [a.append(b) for a, b in zip(r, (v[vm], n[vm], uv * atlas.width / k if uv.max() <= 1 else uv / k, f2.astype(np.int64) + n0, np.full(len(vm), i)))]; n0 += len(vm)
    r = [np.concatenate(a) for a in r]; nu = [np.concatenate([a[j] for a in nuv]) for j in range(3)]; np.savez(arq('malha_escorpiao.npz'), *r, *nu); return r, nu

# ================================================================ pintura
def pinta(r, nu, L_=2048):
    from aidan import raster_uv
    from sakray import oclusao
    p, n, uv, f, k = r; nomes = [a[0] for a in pecas()]; tri, ba = raster_uv(uv * L_, f, L_); M = tri >= 0; F = f[tri[M]]; b = ba[M].astype(np.float32); I = lambda a: np.einsum('ij,ij...->i...', b, a[F]); P, N, K = I(p), uni(I(n)), k[F[:, 0]]; esp = [a[6] for a in pecas()]
    pm = np.concatenate([p] + [p * [-1, 1, 1]]); fm = np.concatenate([f, f[np.isin(k[f[:, 0]], [i for i, e in enumerate(esp) if e])][:, ::-1] + len(p)]); ao = oclusao(p, n, pm[fm], 48, .45); ao = I(np.clip(ao * 1.2, 0, 1))
    cu = np.zeros(len(P)); T = {i: cKDTree(nu[0][nu[2] == i]) for i in range(len(nomes))}
    for i in T: a = K == i; d, j = T[i].query(P[a], k=4); cu[a] = nu[1][nu[2] == i][j].mean(1)
    rg = lambda e, s: ruido(P, e, s); traco = ruido(P * [1, 1, .22], .012, 5); luz = np.clip(.5 + .5 * N[:, 1] + .12 * N[:, 2], 0, 1) * (.35 + .65 * ao) + .05 * rg(.05, 6) + .035 * traco
    tons = A((9, 8, 20), (17, 15, 38), (30, 26, 66), (50, 42, 104), (84, 70, 156)) / 255; q = np.clip(luz * 3.1 - .15, 0, 3.999); i0 = q.astype(int); fr = ss(.30, .70, q - i0)[:, None]; C = tons[i0] * (1 - fr) + tons[np.minimum(i0 + 1, 4)] * fr
    ar = ss(.35, .95, cu + .10 * rg(.03, 7)) * ss(.25, .6, luz + .15); C = C * (1 - .75 * ar[:, None]) + A(128, 106, 214) / 255 * .75 * ar[:, None]; fu = ss(-.30, -1., cu); C = C * (1 - .80 * fu[:, None])               # beirada raspada, fundo de nanquim
    # veios acesos: rachaduras finas nas cascas, mais fortes perto das juntas
    rd = np.random.default_rng(4); sem = p[rd.integers(0, len(p), 700)] + rd.normal(0, .03, (700, 3)); D, _ = cKDTree(sem).query(P + .018 * np.stack([rg(.05, 11), rg(.05, 12), rg(.05, 13)], 1), k=2); fenda = D[:, 1] - D[:, 0]; onde = ss(.35, 1.3, rg(.22, 14) + .25); cheia = ss(.0075, .0025, fenda) * onde; halo = ss(.028, .004, fenda) * onde
    br = np.zeros(len(P)); C = C * (1 - .6 * halo[:, None]) + A(70, 30, 170) / 255 * .6 * halo[:, None]; C = C * (1 - cheia[:, None]) + A(170, 104, 255) / 255 * cheia[:, None]; br = np.maximum(br, .85 * cheia + .15 * halo)
    e = lambda s: np.isin(K, [i for i, a in enumerate(nomes) if a.startswith(s)])
    for i in range(6): a = e(f'costa{i}'); z = .16 - i * .245; m = ss(z - .262, z - .285, P[:, 2] + .012 * rg(.04, 20)) * 0 + ss(.018, .004, np.abs(P[:, 2] - (z - .225) - .008 * rg(.04, 20))) * (P[:, 1] > .74); m = m * a; C = C * (1 - m[:, None]) + A(140, 78, 246) / 255 * m[:, None]; br = np.maximum(br, .7 * m)
    a = e('olhos'); C[a] = A(226, 190, 255) / 255; br[a] = 1.
    a = e('gota'); C[a] = A(176, 110, 255) / 255; br[a] = .9
    pt = np.linalg.norm(P - A(*CAUDA[6]), axis=1); m = e('fer') * ss(.42, .05, pt); C = C * (1 - m[:, None]) + A(158, 92, 255) / 255 * m[:, None]; br = np.maximum(br, .8 * m * m)
    pc = np.where(e('mao'), np.linalg.norm(P - A(.76, .835, 2.72), axis=1), np.where(e('dedo'), np.linalg.norm(P - A(.83, .845, 2.68), axis=1), 9)); m = ss(.42, .0, pc) * .75; C = C * (1 - m[:, None]) + A(150, 128, 226) / 255 * m[:, None]; PQ = P; P = np.where((e('mao') | e('dedo'))[:, None], (P - A(1.0, .88, 1.5)) / A(1.30, 1.38, 1.06) + A(1.0, .88, 1.5), P); dt = (e('mao') & (P[:, 0] > .77 + .30 * np.clip(2.6 - P[:, 2], 0, .5)) & (P[:, 2] > 2.13) & (P[:, 0] < 1.0)) | (e('dedo') & (P[:, 0] < 1.02) & (P[:, 2] > 2.13) & (P[:, 2] < 2.56) & (N[:, 0] < -.3)); C[dt] = C[dt] * .35 + A(190, 170, 240) / 255 * .65; P = PQ
    o = np.zeros((L_, L_, 4), np.float32); o[M] = np.c_[np.clip(C, 0, 1), np.clip(br, 0, 1)]; i = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); o = cv2.resize(o[i[0], i[1]], (1024, 1024), interpolation=cv2.INTER_AREA); return o[..., :3], o[..., 3], ao

def corpo(r):
    from sakray import oclusao
    L = pecas(); p, n, uv, f, k = r; l = []; ao = np.clip(.35 + .65 * np.clip(oclusao(p, n, np.concatenate([p, p * [-1, 1, 1]])[np.concatenate([f, f[:, ::-1] + len(p)])], 40, .40) * 1.25, 0, 1), 0, 1)
    for i, (nome, osso, _, _, _, _, esp) in enumerate(L):
        F = f[k[f[:, 0]] == i]; u, j = np.unique(F, return_inverse=True); j = j.reshape(-1, 3); q = dict(p=p[u], n=n[u], uv=uv[u], f=j, W={osso: np.ones(len(u))}, ao=ao[u], traco=np.full(len(u), .25 if nome in ('olhos', 'gota') else .7)); l.append(q)
        if esp: l.append(dict(q, p=q['p'] * [-1, 1, 1], n=q['n'] * [-1, 1, 1], f=j[:, ::-1], W={osso.replace('_L', '_R'): np.ones(len(u))}))
    return M2.cola(*l)

# ================================================================ movimentos
class Esc(Gente):
    def __init__(s, dur, ciclo=False): super(Gente, s).__init__('escorpiao', dur, ciclo); s.u = s.t / s.dur; s.h = 1.; s.db = {}; s.nome = 'escorpiao'; s.vento = 0.; s.cauda0 = (0, 0, 0, 0, 0, 0)
    def fim(s): return Gente.fim(s)
    def cauda(s, *a): [s.gira(b, x=v) for b, v in zip(('t1', 't2', 't3', 't4', 't5', 'fer'), a)]
    def rabo(s, pontas, y=0.):
        """Leva o ferrão a cada ponto: [(t, (x, y, z), direção da ponta)]; entre eles, curva suave nos ângulos."""
        G, P = s.fk(); an = []; x0 = np.zeros(7)
        for t, alvo, d in pontas:
            i = int(round(t * (s.n - 1))); R0, O_ = G['abd'][i], P['abd'][i]; b = ('t1', 't2', 't3', 't4', 't5', 'fer'); pos = [s.pos['abd']] + [s.pos[c] for c in b] + [s.ponta['fer']]
            def onde(a):
                R = R0 @ np.eye(3); X = O_ + R @ (pos[1] - pos[0])
                for j in range(6): R = R @ eul(a[j], a[6] if j == 0 else 0, 0)[0]; X = X + R @ (pos[j + 2] - pos[j + 1])
                return X, R @ uni(pos[7] - pos[7 - 1] - A(0, .0, .3))
            if alvo is None: an.append((t * s.dur, np.r_[np.array(d, float), 0][:7])); x0 = an[-1][1]; continue
            f = lambda a: (lambda X, D: np.r_[(X - A(*alvo)) * 6, (D - uni(A(*d))) * .8, (a[:6] - 0) * .008, np.maximum(np.abs(a[:6]) - 62, 0) * .1])(*onde(a)); x0 = least_squares(f, x0, method='trf').x; an.append((t * s.dur, x0))
        a = s.k(*an); [s.gira(b, x=a[:, j], y=a[:, 6] if j == 0 else 0) for j, b in enumerate(('t1', 't2', 't3', 't4', 't5', 'fer'))]
    def pernas(s, d=None, anda=None):
        """Pés plantados no lugar (o corpo é que se mexe) ou no compasso de andar. d(i, l): desvio do pé."""
        for l, sg in (('L', 1), ('R', -1)):
            for i in (1, 2, 3, 4):
                c = s.pos[f'p{i}c_{l}']; D = s.ponta[f'p{i}c_{l}'] - c; q = vec(c, s.n) + (0 if d is None else vec(d(i, sg), s.n)); 
                if anda:
                    meia, apoio, alto = anda; t = (s.u + (0 if (i + (l == 'R')) % 2 else .5) + .06 * i) % 1; no = t < apoio; k = np.clip((t - apoio) / (1 - apoio), 0, 1); z = np.where(no, meia - 2 * meia * t / apoio, -meia + 2 * meia * ss(0, 1, k)); q = q + np.stack([0 * z, np.where(no, 0, alto * np.sin(np.pi * k)**1.2), z], 1); s.metros = 2 * meia / (apoio * s.dur)
                s.membro(f'p{i}a_{l}', f'p{i}b_{l}', f'p{i}c_{l}', q, polo=(.25 * sg, 1, 0), fim=D)
    def pinca(s, l, d=(0, 0, 0), dire=None, abre=0., rola=0.):
        """d: desvio do punho a partir do repouso, no rumo da cabeça; dire: para onde a pinça aponta (x para fora); abre: graus do dedo."""
        sg = 1 if l == 'L' else -1; G, P = s.fk(); R = G['cab']; w = P['cab'] + ap(R, (s.pos['mao_' + l] - s.pos['cab']) + vec(d, s.n) * [sg, 1, 1]); kw = {}
        kw['fim'] = ap(R, uni(vec((-.10, -.02, 1) if dire is None else dire, s.n) * [sg, 1, 1])); s.membro('a1_' + l, 'a2_' + l, 'mao_' + l, w, polo=ap(R, vec((.8 * sg, .7, -.2), s.n)), **kw); s.gira('dedo_' + l, y=sg * val(abre, s.n))

def anima():
    O, V = {}, {}; DE = (0, 0, 0, 0, 0, 0)
    def ok(m, nome): O[nome] = m.fim()
    def vivo(m, a=1.): S = m.S; m.gira('quel_L', x=5 * S(3) * a, y=4 * S(3, .1) * a); m.gira('quel_R', x=5 * S(3, .3) * a, y=-4 * S(3, .4) * a)
    m = Esc(3.2, True); S = m.S; m.corpo(x=.015 * S(1, .2), y=-.03 + .028 * S(), incl=-2 + 1.2 * S(1, .1), tomba=1. * S(1, .3)); m.gira('cab', x=-2 + 2 * S(1, .15), y=3 * S(1, .4)); m.gira('abd', x=1.5 * S(1, .2)); m.cauda(3 * S(1, .0), 3 * S(1, -.08), 4 * S(1, -.16), 4 * S(1, -.24), 5 * S(1, -.32), 6 * S(1, -.4)); vivo(m); m.pinca('L', np.stack([.03 * S(1, .1), .05 * S(1, .05), .03 * S(1, .3)], 1), abre=9 + 9 * S(1, .2)); m.pinca('R', np.stack([.03 * S(1, .5), .05 * S(1, .45), .03 * S(1, .7)], 1), abre=9 + 9 * S(1, .6)); m.pernas(); ok(m, 'parado')
    m = Esc(.8, True); S = m.S; m.corpo(x=.02 * S(1, .1), y=-.05 + .022 * S(2, .1), incl=1, giro=2.5 * S(1, .2), tomba=1.6 * S(1, .1)); m.gira('cab', x=1 + S(2), y=-2 * S(1, .2)); m.gira('abd', y=-4 * S(1, .15)); m.cauda(-4 + 2 * S(2), 2 * S(2, -.1), 3 * S(2, -.2), 3 * S(2, -.3), 4 * S(2, -.4), 4 * S(2, -.5)); m.gira('t1', x=-4 + 2 * S(2), y=5 * S(1, 0)); vivo(m); m.pinca('L', np.stack([-.05 + 0 * m.u, .10 + .03 * S(2, .2), -.10 + .05 * S(1, .1)], 1), abre=12 + 5 * S(2)); m.pinca('R', np.stack([-.05 + 0 * m.u, .10 + .03 * S(2, .4), -.10 - .05 * S(1, .1)], 1), abre=12 + 5 * S(2, .5)); m.pernas(anda=(.36, .60, .20)); V['anda'] = m.metros; ok(m, 'anda')
    # pinça: recolhe a direita aberta (aviso até 0,55), atira e fecha (0,68 a 0,84)
    m = Esc(1.5); e = (0, .20, .36, .46, .56, .72, 1); k = lambda *a: m.K(*a, em=e); ch = lambda *a: m.k(*[(t * m.dur, A(*y)) for t, y in zip(e, a)]); m.corpo(y=k(-.03, -.08, -.08, -.02, -.05, -.05, -.03), z=k(0, -.20, -.22, .34, .36, .22, 0), giro=k(0, -13, -15, 13, 14, 8, 0), incl=k(-2, -5, -5, 4, 4, 2, -2)); m.gira('cab', x=k(-2, -7, -7, 3, 3, 0, -2), y=k(0, 9, 10, -4, -4, -2, 0)); m.cauda(k(0, -10, -11, 9, 7, 3, 0), k(0, -8, -9, 8, 6, 2, 0), k(0, -5, -6, 8, 6, 2, 0), 0, k(0, 0, 0, 8, 2, 0, 0), k(0, 0, 0, 8, 0, 0, 0)); vivo(m)
    m.pinca('R', ch((0, 0, 0), (.20, .22, -.34), (.24, .26, -.40), (-.52, .02, .36), (-.62, -.02, .30), (-.25, 0, .1), (0, 0, 0)), dire=ch((-.10, -.02, 1), (.15, .25, 1), (.2, .3, 1), (-.45, -.05, 1), (-.8, -.08, .8), (-.4, 0, 1), (-.10, -.02, 1)), abre=k(8, 44, 50, 46, -9, -7, 8)); m.pinca('L', ch((0, 0, 0), (0, .1, .05), (0, .1, .05), (.18, .12, -.18), (.18, .12, -.18), (.08, .05, 0), (0, 0, 0)), abre=k(8, 14, 14, 20, 20, 12, 8)); m.pernas(); ok(m, 'pinca')
    # ferrão: recua com a cauda armada (aviso até 0,80), crava o chão a 2,6 m do centro em 0,96, fica preso, arranca
    m = Esc(2.6); e = (0, .15, .30, .37, .56, .68, 1); k = lambda *a: m.K(*a, em=e); m.corpo(y=k(-.03, -.12, -.16, .10, .06, .08, -.03), z=k(0, -.22, -.28, .30, .28, .10, 0), incl=k(-2, -9, -11, 15, 14, 2, -2)); m.gira('cab', x=k(-2, -8, -10, -12, -11, -6, -2)); m.gira('abd', x=k(0, 6, 7, 5, 5, 0, 0)); vivo(m); m.rabo([(0, None, DE), (.15, None, (-14, -10, -4, 8, 14, 12)), (.30, None, (-20, -14, -6, 10, 18, 16)), (.37, (0, .10, 2.55), (0, -.95, .35)), (.56, (0, .12, 2.52), (0, -.95, .3)), (.68, (0, 1.9, 1.0), (0, -.6, .8)), (1, None, DE)])
    for l in 'LR': m.pinca(l, m.k(*[(t * m.dur, A(*y)) for t, y in zip(e, ((0, 0, 0), (.16, .10, -.10), (.22, .14, -.14), (.42, .06, -.10), (.42, .04, -.10), (.2, .05, 0), (0, 0, 0)))]), dire=(.12, .05, 1), abre=k(8, 26, 32, 22, 16, 12, 8))
    m.pernas(); ok(m, 'ferrao')
    # cospe: a cauda sobe, incha e chicoteia; a tinta sai em 0,98 s
    m = Esc(1.9); e = (0, .22, .42, .52, .62, .78, 1); k = lambda *a: m.K(*a, em=e); m.corpo(y=k(-.03, -.10, -.13, .02, 0, 0, -.03), z=k(0, -.10, -.14, .12, .10, .04, 0), incl=k(-2, -8, -10, 5, 4, 0, -2)); m.gira('cab', x=k(-2, -4, -5, -6, -5, -3, -2)); vivo(m); m.cauda(k(0, -14, -18, 14, 10, 4, 0), k(0, -12, -15, 14, 9, 3, 0), k(0, -10, -12, 12, 8, 2, 0), k(0, -8, -10, 6, 4, 1, 0), k(0, -10, -14, -8, -4, 0, 0), k(0, -14, -20, -34, -20, -6, 0))
    for l in 'LR': m.pinca(l, m.k(*[(t * m.dur, A(*y)) for t, y in zip(e, ((0, 0, 0), (.12, .10, -.05), (.16, .13, -.08), (.05, -.02, .06), (.05, 0, .05), (0, 0, 0), (0, 0, 0)))]), abre=k(8, 24, 28, 12, 10, 8, 8))
    m.pernas(); ok(m, 'cospe')
    cava = lambda f0: (lambda i, sg: np.stack([sg * .10 * m.S(f0, .2 * i), .16 * np.maximum(m.S(f0, .23 * i + (.5 if sg > 0 else 0)), 0), .16 * m.S(f0, .23 * i + .25)], 1) + m.d * .92)
    m = Esc(1.8); k = lambda *a: m.K(*a, em=(0, .18, .42, .70, 1)); m.corpo(y=k(-.03, .06, -.75, -2.2, -3.4), z=k(0, -.10, .45, 1.0, 1.3), incl=k(-2, -10, 28, 40, 40), tomba=2.5 * m.S(6) * k(0, 1, 1, 0, 0)); m.gira('cab', x=k(-2, -8, 12, 14, 14)); m.cauda(*[k(0, -6, -10 + 3 * j, -8, -8) for j in range(6)]); vivo(m)
    for l, f0 in (('L', 0), ('R', .5)): m.pinca(l, np.stack([.10 + .10 * m.S(6, f0), .10 * m.S(6, f0 + .25), .12 * m.S(6, f0)], 1), dire=(.1, -.5, 1), abre=14 + 12 * m.S(6, f0))
    m.pernas(cava(6)); ok(m, 'enterra')
    m = Esc(1.6); k = lambda *a: m.K(*a, em=(0, .30, .46, .68, .84, 1)); m.corpo(y=k(-3.4, -.9, .50, -.18, .0, -.03), z=k(-.4, -.35, -.05, .05, 0, 0), incl=k(-42, -40, -20, 5, -3, -2)); m.gira('cab', x=k(-8, -12, -14, 4, -3, -2)); m.cauda(*[k(-16, -14, -10, 9, -3, 0) for j in range(6)]); vivo(m)
    for l in 'LR': m.pinca(l, m.k(*[(t * m.dur, A(*y)) for t, y in zip((0, .30, .46, .68, 1), ((-.1, .1, .1), (0, .25, .2), (.35, .42, -.1), (.2, -.05, .05), (0, 0, 0)))]), dire=m.k(*[(t * m.dur, A(*y)) for t, y in zip((0, .4, .7, 1), ((0, .8, 1), (.3, .7, 1), (0, -.1, 1), (-.10, -.02, 1)))]), abre=k(5, 30, 46, 20, 10, 8))
    m.pernas(lambda i, sg: np.stack([0 * m.u, np.maximum(m.d[:, 1], -3.4) * (m.d[:, 1] < 0) * ss(-.25, -.6, m.d[:, 1]) + .8 * np.maximum(m.d[:, 1], 0), m.d[:, 2]], 1)); ok(m, 'sai')
    m = Esc(2.2, True); S = m.S; m.corpo(x=.05 * S(), y=-.30 + .015 * S(2), incl=5 + S(2), giro=3 * S(1, .2), tomba=5 * S(1, .1)); m.gira('cab', x=12 + 3 * S(2, .1), y=9 * S(1, .3), z=6 * S(1, .4)); m.cauda(-22 + 3 * S(1), -20 + 3 * S(1, -.1), -16 + 4 * S(1, -.2), -6 + 4 * S(1, -.3), 8 + 5 * S(1, -.4), 16 + 6 * S(1, -.5)); m.gira('t1', x=-22 + 3 * S(1), y=10 * S(1, .1)); vivo(m, .5); m.pinca('L', np.stack([.12 + .03 * S(1), -.36 + .02 * S(2), -.05 + 0 * m.u], 1), dire=(.1, -.35, 1), abre=4 + 3 * S(1)); m.pinca('R', np.stack([.16 + .03 * S(1, .5), -.38 + .02 * S(2, .5), .02 + 0 * m.u], 1), dire=(.25, -.35, 1), abre=24 + 5 * S(1, .5)); m.pernas(); ok(m, 'tonto')
    m = Esc(.6); k = lambda *a: m.K(*a, em=(0, .2, .5, 1)); m.corpo(y=k(-.03, .06, -.06, -.03), z=k(0, -.20, -.10, 0), incl=k(-2, -11, -4, -2), tomba=k(0, 5, 2, 0)); m.gira('cab', x=k(-2, -14, -2, -2), y=k(0, 12, 4, 0)); m.cauda(*[k(0, 9, -5, 0)] * 6); [m.pinca(l, m.k(*[(t * m.dur, A(*y)) for t, y in zip((0, .2, .5, 1), ((0, 0, 0), (.22, .16, -.14), (.1, .02, 0), (0, 0, 0)))]), abre=k(8, 34, 14, 8)) for l in 'LR']; m.pernas(); ok(m, 'dano')
    # morre: empina, a cauda chicoteia, as pernas cedem e ele se enrola de lado
    m = Esc(2.8); k = lambda *a: m.K(*a, em=(0, .14, .32, .50, .66, 1)); g = k(0, 0, .15, .8, 1, 1); m.corpo(y=k(-.03, .10, .05, -.36, -.47, -.47), z=k(0, -.14, -.10, 0, .02, .02), incl=k(-2, -18, -12, 4, 2, 2), tomba=k(0, 4, -8, 6, 9, 9)); m.gira('cab', x=k(-2, -18, -10, 14, 18, 18), z=k(0, 8, -8, 8, 10, 10)); m.cauda(k(0, 12, -14, -34, -40, -40), k(0, 12, -10, -26, -34, -34), k(0, 14, -4, -18, -26, -26), k(0, 14, 6, -6, -14, -14), k(0, 14, 14, 6, 4, 4), k(0, 14, 14, 14, 16, 16))
    for l in 'LR': m.pinca(l, m.k(*[(t * m.dur, A(*y)) for t, y in zip((0, .14, .32, .5, .66, 1), ((0, 0, 0), (.3, .34, -.2), (.2, .2, -.1), (.02, -.2, -.02), (-.05, -.28, -.06), (-.05, -.28, -.06)))]), dire=m.k(*[(t * m.dur, A(*y)) for t, y in zip((0, .2, .66, 1), ((-.1, 0, 1), (.3, .5, 1), (-.2, -.25, 1), (-.2, -.25, 1)))]), abre=k(8, 48, 30, 10, 3, 3))
    m.pernas(lambda i, sg: np.stack([-sg * (.42 if i in (2, 3) else .28) * g, .10 * np.sin(np.pi * np.clip(m.u * 2 + .1 * i, 0, 1)) * m.S(5, .2 * i) * (1 - g), 0 * g], 1)); ok(m, 'morre')
    return O, V

if __name__ == '__main__':
    t0 = time.time(); ossos()
    if 'malha' in sys.argv: malha(); print('esculpido', round(time.time() - t0), 's', flush=True)
    d = np.load(arq('malha_escorpiao.npz')); d = [d[f'arr_{i}'] for i in range(8)]; r, nu = d[:5], d[5:]; cam = arq('pele_escorpiao.npy')
    if 'malha' in sys.argv or 'tinta' in sys.argv: im, br, _ = pinta(r, nu); np.save(cam, np.dstack([im, br])); print('pintado', round(time.time() - t0), 's', flush=True)
    I = np.load(cam); im, br = I[..., :3], I[..., 3]; c = corpo(r); O, V = anima(); print({a: round(b, 2) for a, b in V.items()}, len(c['f']), 'triângulos', round(time.time() - t0), 's', flush=True); pecs = [('corpo', c)]
    if 'grava' in sys.argv: M2.grava('escorpiao', M2.BICHOS, pecs, im, O, br)
    ve = np.clip(im + br[..., None] * A(.25, .12, .5), 0, 1); q = [(None, 0, 30), (None, 0, 90), (None, 0, 180), (None, 0, 0)] + [(n, u) for n in O for u in ((.05, .30, .55, .80) if n in ('anda', 'morre', 'enterra', 'sai') else (.30, .37, .62) if n == 'ferrao' else (.36, .54) if n in ('pinca', 'cospe') else (.4,))]; M2.folha('escorpiao', pecs, ve, O, q, arq('folha_escorpiao.jpg'), giro=50, W=420, H=330, alt=4.1, cols=4, meio=(0, 1.35, 0)); print(round(time.time() - t0), 's')
