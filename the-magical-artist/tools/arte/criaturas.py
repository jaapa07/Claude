"""Do volume gerado (TripoSG) à peça do jogo: limpa, reduz, abre uv, alinha o desenho do autor à frente do modelo e pinta.
uso: python3 criaturas.py nome [nome...]     (volumes em $VOLUMES/<nome>.npz, desenho em $VOLUMES/<nome>_entrada.png)"""
import json, os, sys, time
import numpy as np
from PIL import Image
from numba import njit, prange
from scipy import ndimage as nd
from scipy.optimize import minimize
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
import fast_simplification, xatlas
from malha import *

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); VOL = os.environ.get('VOLUMES', '/tmp/claude-0/s/288039608917/scratchpad/tsg/saida')
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# altura em metros, triângulos, lado da textura, giro para a frente do bicho ficar em +Z, olhos a não repetir nas costas (x, y, raio na imagem 0..1)
PECAS = dict(mancha_viva=dict(alt=1.05, tri=6500, tex=1024, giro=0, olhos=[(.5, .52, .2)], solto=.10), olho=dict(alt=1.45, tri=8500, tex=1024, giro=0, olhos=[(.5, .5, .24)], solto=.10), golem=dict(alt=3.7, tri=14000, tex=1024, giro=0, olhos=[(.34, .36, .12), (.53, .36, .10)], solto=.10),
             onca=dict(alt=1.42, tri=18000, tex=1024, giro=-90, olhos=[], solto=.07), defensor=dict(alt=5.2, tri=20000, tex=2048, giro=0, olhos=[], solto=.10, cristal=True), espada=dict(alt=2.3, tri=5000, tex=1024, giro=0, olhos=[], solto=.06), lanca_cabeca=dict(alt=.95, tri=5000, tex=1024, giro=0, olhos=[], solto=.06), escudo_p1=dict(alt=1.5, tri=6000, tex=1024, giro=0, olhos=[], solto=.06))


@njit(fastmath=True)
def profundidade(X, Y, Z, F, H, W):
    zb = np.full((H, W), -1e9)
    for t in range(len(F)):
        a, b, c = F[t]; x0, x1, x2, y0, y1, y2 = X[a], X[b], X[c], Y[a], Y[b], Y[c]; ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(ar) < 1e-12: continue
        for y in range(max(0, int(np.floor(min(y0, y1, y2)))), min(H - 1, int(max(y0, y1, y2)) + 1) + 1):
            for x in range(max(0, int(np.floor(min(x0, x1, x2)))), min(W - 1, int(max(x0, x1, x2)) + 1) + 1):
                w1 = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / ar; w2 = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / ar; w0 = 1 - w1 - w2
                if w0 < -1e-6 or w1 < -1e-6 or w2 < -1e-6: continue
                z = w0 * Z[a] + w1 * Z[b] + w2 * Z[c]
                if z > zb[y, x]: zb[y, x] = z
    return zb

@njit(fastmath=True)
def raster_uv(UV, F, L):
    """Para cada texel: triângulo e baricêntricas."""
    tri = np.full((L, L), -1, np.int32); ba = np.zeros((L, L, 3), np.float32)
    for t in range(len(F)):
        a, b, c = F[t]; x0, x1, x2, y0, y1, y2 = UV[a, 0], UV[b, 0], UV[c, 0], UV[a, 1], UV[b, 1], UV[c, 1]; ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(ar) < 1e-12: continue
        for y in range(max(0, int(min(y0, y1, y2)) - 1), min(L - 1, int(max(y0, y1, y2)) + 1) + 1):
            for x in range(max(0, int(min(x0, x1, x2)) - 1), min(L - 1, int(max(x0, x1, x2)) + 1) + 1):
                px, py = x + .5, y + .5; w1 = ((px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)) / ar; w2 = ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)) / ar; w0 = 1 - w1 - w2
                if w0 < 0 or w1 < 0 or w2 < 0: continue
                tri[y, x] = t; ba[y, x, 0] = w0; ba[y, x, 1] = w1; ba[y, x, 2] = w2
    return tri, ba

def normais(V, F):
    n = np.zeros_like(V); f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for k in range(3): np.add.at(n, F[:, k], f)
    return uni(n)

def vizinhos(F, n):
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]]); M = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); M.data[:] = 1; return M

def limpa(V, F, minimo=.045):
    n, c = connected_components(vizinhos(F, len(V)), directed=False); lo = np.full((n, 3), 9.); hi = np.full((n, 3), -9.)
    np.minimum.at(lo, c, V); np.maximum.at(hi, c, V); fica = np.linalg.norm(hi - lo, axis=1) > minimo; k = fica[c]; F = F[k[F[:, 0]]]; novo = np.cumsum(k) - 1; return V[k], novo[F], int(fica.sum()), n

def curvatura(V, N, F, passos=3):
    M = vizinhos(F, len(V)); C = M.tocoo(); d = V[C.col] - V[C.row]; k = np.einsum('ij,ij->i', N[C.col] - N[C.row], d) / np.maximum(np.einsum('ij,ij->i', d, d), 1e-12); g = np.maximum(np.asarray(M.sum(1)).ravel(), 1); r = np.bincount(C.row, k, len(V)) / g
    for _ in range(passos): r = .4 * r + .6 * (M @ r) / g
    return r

def le_desenho(arq, L=1024):
    im = np.asarray(Image.open(arq).convert('RGB').resize((L, L), Image.LANCZOS)).astype(float) / 255; claro = im.min(-1) > .93; lb, n = nd.label(claro); b = np.unique(np.r_[lb[0], lb[-1], lb[:, 0], lb[:, -1]]); fora = np.isin(lb, b[b > 0]); dentro = nd.binary_opening(~fora, iterations=1)
    firme = nd.binary_erosion(dentro, iterations=2); i = nd.distance_transform_edt(~firme, return_distances=False, return_indices=True); return im[i[0], i[1]], dentro

def alinha(V, F, dentro, L=1024):
    """Acha para onde cada ponto (x,y) do modelo vai no desenho: afim pela silhueta e depois uma deformação suave."""
    s = 4; l = L // s; m1 = nd.zoom(dentro.astype(float), 1 / s, order=1) > .5; px = lambda x, y: ((x * .5 + .5) * l, (.5 - y * .5) * l); X, Y = px(V[:, 0], V[:, 1]); m0 = nd.binary_closing(profundidade(X, Y, V[:, 2], F, l, l) > -1e8)
    d1 = nd.distance_transform_edt(~m1) - nd.distance_transform_edt(m1); b0 = np.argwhere(m0 ^ nd.binary_erosion(m0))[:, ::-1].astype(float); b1 = np.argwhere(m1 ^ nd.binary_erosion(m1))[:, ::-1].astype(float); bb = lambda m: (np.argwhere(m).min(0)[::-1], np.argwhere(m).max(0)[::-1])
    (a0, a1), (c0, c1) = bb(m0), bb(m1); e = (c1 - c0) / np.maximum(a1 - a0, 1); x0 = np.array([e[0], 0, c0[0] - e[0] * a0[0], 0, e[1], c0[1] - e[1] * a0[1]]); esc = np.array([1, 1, l, 1, 1, l])
    T1 = cKDTree(b1)
    def custo(p):
        p = (p * esc).reshape(2, 3); q = b0 @ p[:, :2].T + p[:, 2]; a = np.minimum(np.abs(nd.map_coordinates(d1, q[:, ::-1].T, order=1, mode='nearest')), 25); inv = np.linalg.inv(p[:, :2]); r = (b1 - p[:, 2]) @ inv.T; b = np.minimum(np.abs(nd.map_coordinates(d0, r[:, ::-1].T, order=1, mode='nearest')), 25); return a.mean() + b.mean()
    d0 = nd.distance_transform_edt(~m0) - nd.distance_transform_edt(m0); r = minimize(custo, x0 / esc, method='Powell', options=dict(maxiter=40, xtol=1e-4, ftol=1e-4)); A = (r.x * esc).reshape(2, 3)
    q = b0 @ A[:, :2].T + A[:, 2]; W = np.zeros((l, l, 2))                                     # deformação: cada ponto da borda procura a borda do desenho, espalhado com suavidade
    for sig in (14, 9, 6, 4):
        qq = q + np.stack([nd.map_coordinates(W[..., k], b0[:, ::-1].T, order=1) for k in (0, 1)], 1); dist, i = T1.query(qq); ok = dist < 14; D = np.where(ok[:, None], b1[i] - qq, 0) * np.minimum(1, 8 / np.maximum(dist, 1e-6))[:, None]; H = np.zeros((l, l, 2)); P = np.zeros((l, l)); ij = b0.astype(int); np.add.at(H, (ij[:, 1], ij[:, 0]), D); np.add.at(P, (ij[:, 1], ij[:, 0]), 1.)
        g = nd.gaussian_filter(P, sig) + 2e-3; W += np.stack([nd.gaussian_filter(H[..., k], sig) / g for k in (0, 1)], -1) * .8
    def leva(P):
        X, Y = px(P[:, 0], P[:, 1]); q = np.stack([X, Y], 1); r = q @ A[:, :2].T + A[:, 2] + np.stack([nd.map_coordinates(W[..., k], [Y, X], order=1, mode='nearest') for k in (0, 1)], 1); return r * s
    m2 = np.zeros((l, l), bool); r = leva(V) / s; Xr, Yr = r[:, 0], r[:, 1]; m2 = profundidade(Xr, Yr, V[:, 2], F, l, l) > -1e8; iou = lambda a, b: (a & b).sum() / (a | b).sum(); return leva, iou(m0, m1), iou(m2, m1)

def solto(V, F, P, raio=.10, g=.016):
    """Quanto cada ponto está longe do miolo grosso (chamas, caudas, respingos)."""
    lo = V.min(0) - 6 * g; n = np.ceil((V.max(0) + 6 * g - lo) / g).astype(int) + 1; O = np.zeros(n, bool); r = np.random.default_rng(1).random((len(F), 6, 2)); r = np.where(r.sum(-1, keepdims=True) > 1, 1 - r, r); T = V[F]; q = T[:, None, 0] + r[..., :1] * (T[:, None, 1] - T[:, None, 0]) + r[..., 1:] * (T[:, None, 2] - T[:, None, 0]); i = np.round((np.vstack([q.reshape(-1, 3), V]) - lo) / g).astype(int); O[tuple(i.T)] = True
    O = nd.binary_fill_holes(nd.binary_closing(O)); d = nd.distance_transform_edt(O) * g; nucleo = d > raio * .62; k = nd.distance_transform_edt(~nucleo) * g; i = (P - lo) / g; return np.clip((nd.map_coordinates(nd.gaussian_filter(k, 1.2), i.T, order=1) - raio * 1.1) / .28, 0, 1)

def tinta_de(k, P, r=np.random.default_rng(3)):
    """Cor de tinta onde o desenho não alcança: quase preta, com quinas azuis e manchas violeta."""
    s = lambda f, a: .5 + .5 * np.sin(P @ np.array([[3.1, 1.7, 2.3], [-1.9, 4.2, 1.1], [2.2, -1.3, 3.7]])[a] * f + 1.7 * np.sin(P @ np.array([1.3, 2.9, -2.1]) * f * .7 + a)); m = s(1.6, 0) * .6 + s(3.7, 1) * .4
    c = np.array([.022, .030, .125]) + m[:, None]**2 * np.array([.035, .040, .22]); q = ss(.0, 1., k)[:, None]; return c * (1 - q) + q * np.array([.10, .24, .95])


def cristal(k, q, nq, V, r=np.random.default_rng(11)):
    """Armadura do Defensor: placas violeta-azuladas, trincas claras e quinas acesas."""
    sem = V[r.choice(len(V), 420, replace=False)] + r.normal(0, .02, (420, 3)); d, i = cKDTree(sem).query(q, k=2); trinca = ss(.016, .004, d[:, 1] - d[:, 0]); tom = r.random(420)[i[:, 0]]; h = (q[:, 1] - V[:, 1].min()) / np.ptp(V[:, 1])
    a, b = np.array([.075, .080, .42]), np.array([.24, .28, .92]); C = a + (b - a) * (.15 + .55 * tom[:, None] * (.4 + .6 * h[:, None])); C = C + np.array([.12, .05, .16]) * ss(.5, 1, tom)[:, None] * .5; e = ss(.15, 1.0, k); C = C * (1 - .85 * e[:, None]) + .85 * e[:, None] * np.array([.62, .74, 1.0]); C = C * (1 - .6 * trinca[:, None]) + .6 * trinca[:, None] * np.array([.45, .55, 1.0]); C *= (1 - .5 * ss(.2, 1.2, -k))[:, None]
    return C, np.clip(.75 * e + .40 * trinca, 0, 1)

def projeta(V, F, q, nq, borda, im, leva, K):
    """Pinta com o desenho do autor o que está de frente (e, espelhado, o que está de costas); o resto vira tinta."""
    R = 1024; X, Y = (V[:, 0] * .5 + .5) * R, (.5 - V[:, 1] * .5) * R; zf = profundidade(X, Y, V[:, 2], F, R, R); zb = profundidade(X, Y, -V[:, 2], F, R, R); xi, yi = np.clip(((q[:, 0] * .5 + .5) * R).astype(int), 0, R - 1), np.clip(((.5 - q[:, 1] * .5) * R).astype(int), 0, R - 1); vf = q[:, 2] > zf[yi, xi] - .035; vb = -q[:, 2] > zb[yi, xi] - .035
    a = leva(q); pega = lambda I: np.stack([nd.map_coordinates(I[..., k], [a[:, 1], a[:, 0]], order=1, mode='nearest') for k in range(3)], 1); cor_ = pega(im); sem = im.copy()
    for x, y, r in K['olhos']:                                                                  # nas costas, o olho vira pele de tinta
        yy, xx = np.mgrid[0:1024, 0:1024] / 1024.; w = ss(r * 1.15, r * .95, np.hypot(xx - x, yy - y))[..., None]; sem = sem * (1 - w) + w * np.array([.03, .045, .17])
    cos_ = pega(sem); tin = tinta_de(borda, q); wf = (ss(.10, .42, nq[:, 2]) * vf)[:, None]; wb = (ss(.10, .42, -nq[:, 2]) * vb)[:, None] * .92; C = tin * (1 - wf) * (1 - wb) + cor_ * wf + cos_ * wb * (1 - wf); q_ = ss(.55, 1.3, borda)[:, None] * .45 * (1 - .5 * wf); C = C * (1 - q_) + q_ * np.array([.16, .36, 1.0]); C *= (1 - .45 * ss(.2, 1.2, -borda))[:, None]
    lu = C @ [.30, .59, .11]; sat = C.max(1) - C.min(1); br = ss(.34, .80, lu) * (.55 + .45 * ss(.15, .5, sat)); bra = ss(.78, .95, lu); C = C / np.maximum(1, C.max(1, keepdims=True)); br = np.maximum(br, bra)
    return C, br

# Defensor: o volume saiu de frente e o desenho está de três quartos, então cada parte é casada por pontos de referência (modelo x,y -> desenho u,v)
MARCOS = dict(frente=[(.07, .83, .583, .165), (.135, .95, .604, .097), (-.025, .875, .560, .137), (-.13, .74, .526, .185), (.25, .81, .640, .142), (.07, .685, .581, .229), (.075, .54, .581, .267), (-.005, .68, .558, .224), (.150, .68, .607, .224), (.07, .47, .578, .300),
                      (.07, .37, .575, .318), (.07, .24, .575, .398), (-.12, .20, .525, .470), (.27, .20, .662, .466), (-.105, .02, .549, .520), (.235, .02, .675, .518), (.07, .06, .578, .500), (-.22, .25, .483, .372), (.36, .28, .700, .362), (.06, -.10, .575, .565), (.07, -.27, .576, .632), (-.22, -.03, .498, .545), (.34, -.03, .705, .535),
                      (-.47, -.50, .360, .735), (-.53, -.70, .305, .800), (.60, -.50, .800, .700), (.70, -.70, .845, .800), (.07, -.60, .580, .760), (.07, -.92, .580, .895), (-.40, -.92, .360, .895), (.50, -.92, .800, .895), (-.33, .86, .437, .175), (-.15, .52, .502, .288), (-.46, .30, .403, .420), (-.80, .73, .300, .265), (-.72, .85, .325, .212), (-.60, .62, .365, .290),
                      (.36, .86, .695, .100), (.30, .37, .670, .310), (.62, .34, .800, .310), (.85, .71, .922, .200), (.76, .86, .850, .102), (.62, .79, .800, .145), (-.56, .34, .388, .430), (-.59, .00, .325, .570), (-.30, .12, .468, .515), (-.52, -.20, .352, .632), (.45, .20, .735, .355), (.52, .02, .700, .470)],
              escudo=[(.20, .47, .850, .250), (-.17, .21, .697, .372), (-.17, -.24, .720, .590), (.22, -.60, .887, .747), (.665, .16, .940, .405), (.665, -.24, .942, .580), (.20, -.05, .878, .490), (-.10, .145, .752, .385), (.55, .13, .905, .420), (.02, -.05, .800, .480), (.45, -.05, .915, .490)],
              lamina=[(-.73, -.78, .048, .892), (.05, -.42, .300, .705), (-.35, -.505, .150, .785), (-.30, -.665, .175, .848), (-.55, -.63, .095, .835), (-.02, -.50, .285, .745)])

def projeta_defensor(V, F, q, nq, borda, im):
    from scipy.interpolate import RBFInterpolator
    f = {k: RBFInterpolator(np.array(v)[:, :2], np.array(v)[:, 2:] * 1024, kernel='thin_plate_spline', smoothing=2e-4) for k, v in MARCOS.items()}; pega = lambda uv: np.stack([nd.map_coordinates(im[..., k], [uv[:, 1], uv[:, 0]], order=1, mode='nearest') for k in range(3)], 1)
    R = 1024; X, Y = (V[:, 0] * .5 + .5) * R, (.5 - V[:, 1] * .5) * R; zf = profundidade(X, Y, V[:, 2], F, R, R); zb = profundidade(X, Y, -V[:, 2], F, R, R); xi, yi = np.clip(((q[:, 0] * .5 + .5) * R).astype(int), 0, R - 1), np.clip(((.5 - q[:, 1] * .5) * R).astype(int), 0, R - 1); vf = q[:, 2] > zf[yi, xi] - .05; vb = -q[:, 2] > zb[yi, xi] - .05
    base, br = cristal(borda, q, nq, V); base = base * .55 + .45 * np.array([.09, .09, .46]); F_ = pega(f['frente'](q[:, :2])); qs = q.copy(); costas = (q[:, 1] > .42) & (np.abs(q[:, 0] - .07) < .17); qs[costas, 1] = .42 - (q[costas, 1] - .42) * .4; B_ = pega(f['frente'](qs[:, :2])); lado = np.stack([-q[:, 2], q[:, 1]], 1); E_ = pega(f['escudo'](lado)); S_ = pega(f['lamina'](lado))
    wf = (ss(.05, .38, nq[:, 2]) * vf)[:, None]; wb = (ss(.05, .38, -nq[:, 2]) * vb)[:, None] * .9; C = base * (1 - np.maximum(wf, wb)) + F_ * wf + B_ * wb * (1 - wf)
    d_ = lambda a, b: np.linalg.norm(lado - (a + np.clip(((lado - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)[:, None] * (b - a)), axis=1); plano = .575 + .235 * np.clip(1 - np.abs(lado[:, 0] - .2) / .37, 0, 1)      # o escudo é uma quilha: mais longe do corpo no meio
    esc = (q[:, 0] > plano - .10) & (q[:, 0] > .555) & (q[:, 1] < .5) & (q[:, 1] > -.62); wE = (ss(.25, .6, np.abs(nq[:, 0])) * esc)[:, None]; C = C * (1 - wE) + E_ * wE; lam = (q[:, 0] < -.45) & (q[:, 1] < -.30) & (q[:, 1] > -.83) & (q[:, 2] > -.10) & (np.abs(q[:, 0] + .585) < .055) & (d_(np.array([-.73, -.78]), np.array([.02, -.44])) < .115) & (q[:, 2] > .03); wL = (ss(.2, .5, np.abs(nq[:, 0])) * lam)[:, None]; C = C * (1 - wL) + S_ * wL
    lu = C @ [.30, .59, .11]; olhos = np.exp(-(((q[:, 0] - .105) / .022)**2 + ((q[:, 1] - .688 - (q[:, 0] - .105) * .25) / .013)**2)) + np.exp(-(((q[:, 0] - .035) / .022)**2 + ((q[:, 1] - .688 + (q[:, 0] - .035) * .25) / .013)**2)); w = (np.clip(olhos * 2.2, 0, 1) * (nq[:, 2] > .2) * vf)[:, None]; C = C * (1 - w) + w * np.array([.9, 1, 1]); return C, np.clip(ss(.52, .95, lu) * .8 + w[:, 0], 0, 1)

def faz(nome, guarda=True):
    t0 = time.time(); K = PECAS[nome]; d = np.load(os.path.join(VOL, nome + '.npz')); V, F = d['V'].astype(float), d['F'].astype(np.int64); V, F, nc, nt = limpa(V, F); N = normais(V, F)
    if np.einsum('ij,ij->', N, V - V.mean(0)) < 0: F = F[:, ::-1]; N = -N
    if K.get('cristal'): i0 = i1 = 0; im, _ = le_desenho(os.path.join(VOL, nome + '_entrada.png'))
    else: im, dentro = le_desenho(os.path.join(VOL, nome + '_entrada.png')); leva, i0, i1 = alinha(V, F, dentro)
    cv = curvatura(V, N, F, 4)
    Vs = V.copy(); viz = vizinhos(F, len(V)); gr = np.maximum(np.asarray(viz.sum(1)), 1)
    for w in (.5, -.52, .5, -.52, .5): Vs = Vs + w * (viz @ Vs / gr - Vs)                         # tira o serrilhado do volume sem encolher
    v, f = fast_simplification.simplify(Vs.astype(np.float32), F.astype(np.int32), target_count=K['tri'], agg=4); v = v.astype(float); f = f.astype(np.int64); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; T = cKDTree(V); _, i = T.query(v, k=8); nn = uni(N[i].mean(1))                    # normais do volume fino no modelo leve
    g = normais(v, f); nn = np.where((np.einsum('ij,ij->i', nn, g) < .2)[:, None], g, nn)
    at = xatlas.Atlas(); at.add_mesh(v.astype(np.float32), f.astype(np.uint32), nn.astype(np.float32)); co = xatlas.ChartOptions(); co.max_iterations = 2; co.normal_deviation_weight = 1.2; po = xatlas.PackOptions(); L = K['tex']; po.resolution = L; po.padding = 4; po.bilinear = True; at.generate(co, po); vm, fi, uv = at[0]; fi = fi.astype(np.int64)
    P, Nn = v[vm], nn[vm]; tri, ba = raster_uv(uv * L, fi, L); M = tri >= 0; B = ba[M].astype(float); q = np.einsum('ij,ijk->ik', B, P[fi[tri[M]]]); nq = uni(np.einsum('ij,ijk->ik', B, Nn[fi[tri[M]]])); _, j = T.query(q, k=4); c = cv[j].mean(1); e = np.quantile(np.abs(cv), .90); borda = np.clip(c / e, -1.5, 1.5)
    if K.get('cristal'): C, br = projeta_defensor(V, F, q, nq, borda, im)
    else: C, br = projeta(V, F, q, nq, borda, im, leva, K)
    out = np.zeros((L, L, 4)); out[M] = np.column_stack([C, br]); i = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); out = out[i[0], i[1]]; img = (np.clip(out, 0, 1) * 255).round(); img[..., 3] = 24 + img[..., 3] * 231 / 255
    from sakray import oclusao
    ao = oclusao(v, nn, v[f], 40, .45); so = solto(V, F, v, K['solto'])
    esc = K['alt'] / (V[:, 1].max() - V[:, 1].min()); base = np.array([0, V[:, 1].min(), 0]); gi = np.radians(K['giro']); G = np.array([[np.cos(gi), 0, np.sin(gi)], [0, 1, 0], [-np.sin(gi), 0, np.cos(gi)]]); p = (P - base) @ G.T * esc; n = Nn @ G.T
    print(f'{nome}: {nc}/{nt} partes, encaixe do desenho {i0:.2f} -> {i1:.2f}, {len(fi)} triângulos, {len(p)} vértices, {time.time() - t0:.0f}s', flush=True)
    r = dict(p=p, n=n, uv=uv, f=fi, ao=np.clip(ao[vm] * 1.25, 0, 1), solto=so[vm], img=img.astype(np.uint8), leva=(base, G, esc))
    if guarda: os.makedirs(os.path.join(VOL, 'prontas'), exist_ok=True); np.savez(os.path.join(VOL, 'prontas', nome + '.npz'), **{k: r[k] for k in ('p', 'n', 'uv', 'f', 'ao', 'solto', 'img')})
    return r

def exporta(nome, r, pasta, ossos=None, pesos=None, anims=None):
    os.makedirs(pasta, exist_ok=True); Image.fromarray(r['img'], 'RGBA').save(os.path.join(pasta, nome + '_cor.png'), optimize=True); M = Malha(ossos); M.soma(r['p'], r['f'], r['uv'], pesos, ao=r['ao'], traco=r['traco'] if 'traco' in r else np.clip(1 - .45 * r['solto'], .3, 1), livre=r['solto'], N=r['n']); M.c[-1][:, 3] = r.get('caco', 1.); M.uv2 = r.get('uv2'); grava_glb(os.path.join(pasta, nome + '.glb'), [('tinta', M)], ossos, anims, nome=nome)


if __name__ == '__main__':
    for n in sys.argv[1:]:
        r = faz(n)
        if n not in ('espada', 'lanca_cabeca', 'escudo_p1'): exporta(n, r, os.path.join(RAIZ, 'assets', 'creatures'))      # as armas são montadas em armas.py
