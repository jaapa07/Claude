"""Moradores da vila: do volume gerado ao personagem com ossos, pintura no traço do jogo e movimentos.
uso: VOLUMES=<pasta dos npz> python3 moradores.py lia cema bento tome"""
import os, sys, time
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import fast_simplification, xatlas
import criaturas as C, bichos as B
from criaturas import VOL, RAIZ, limpa, le_desenho, alinha, profundidade, raster_uv, curvatura, exporta, vizinhos, ss
from animar import val, rx, ry, rz
from malha import uni
from criaturas import normais

# altura (m), juntas marcadas no desenho (400 px), rosto a esconder nas costas (x, y, rx, ry em 0..1) e a cor que fica no lugar
GENTE = dict(
    lia=dict(alt=1.12, j=dict(head=(192, 170), topo=(190, 40), chest=(190, 212), spine=(188, 245), hips=(187, 280), pe=(187, 350), arm_R=(162, 188), fore_R=(143, 222), hand_R=(120, 262), arm_L=(218, 188), fore_L=(240, 212), hand_L=(262, 168)), rosto=(.47, .335, .155, .125), cabelo=(92, 58, 48)),
    cema=dict(alt=1.42, j=dict(head=(198, 176), topo=(205, 45), chest=(200, 222), spine=(200, 255), hips=(202, 295), pe=(195, 350), arm_R=(168, 200), fore_R=(148, 240), hand_R=(115, 235), arm_L=(248, 200), fore_L=(285, 262), hand_L=(255, 238)), rosto=(.50, .34, .140, .115), cabelo=(44, 38, 52)),
    bento=dict(alt=1.62, j=dict(head=(200, 172), topo=(210, 40), chest=(200, 205), spine=(203, 240), hips=(205, 285), pe=(190, 350), arm_R=(165, 190), fore_R=(152, 222), hand_R=(142, 236), arm_L=(235, 190), fore_L=(262, 252), hand_L=(226, 222)), rosto=(.485, .40, .105, .175), cabelo=(196, 192, 198)),
    tome=dict(alt=1.08, j=dict(head=(214, 180), topo=(205, 40), chest=(219, 212), spine=(220, 238), hips=(219, 270), pe=(215, 350), arm_R=(194, 190), fore_R=(190, 222), hand_R=(206, 246), arm_L=(245, 192), fore_L=(249, 222), hand_L=(214, 238)), rosto=(.525, .345, .150, .120), cabelo=(38, 42, 62)))
L = 1024


def a_tinta(arq):
    """O desenho do morador no traço do jogo: cores chapadas em poucos tons e contorno de pena."""
    im, dentro = le_desenho(arq); base = Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)); q = base.quantize(56, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').filter(ImageFilter.ModeFilter(5)).filter(ImageFilter.GaussianBlur(.8)); c = np.asarray(q).astype(float) / 255; c = .75 * c + .25 * im
    l = im @ [.30, .59, .11]; d = nd.gaussian_filter(l, 1.3) - .985 * nd.gaussian_filter(l, 2.4); traco = ss(.004, -.010, d) * dentro; g = c @ [.30, .59, .11]; c = g[..., None] + (c - g[..., None]) * 1.18; c = np.clip((c - .5) * 1.06 + .5, 0, 1); c = c * (1 - .72 * traco[..., None]) + .72 * traco[..., None] * np.array([.13, .08, .16]); return np.clip(c, 0, 1), dentro


def pinta(nome, K, V, F, q, nq, leva, im):
    R = 1024; X, Y = (V[:, 0] * .5 + .5) * R, (.5 - V[:, 1] * .5) * R; zf = profundidade(X, Y, V[:, 2], F, R, R); zb = profundidade(X, Y, -V[:, 2], F, R, R); xi, yi = np.clip(((q[:, 0] * .5 + .5) * R).astype(int), 0, R - 1), np.clip(((.5 - q[:, 1] * .5) * R).astype(int), 0, R - 1); vf = q[:, 2] > zf[yi, xi] - .03; vb = -q[:, 2] > zb[yi, xi] - .03
    a = leva(q); pega = lambda I: np.stack([nd.map_coordinates(I[..., k], [a[:, 1], a[:, 0]], order=1, mode='nearest') for k in range(3)], 1); frente = pega(im); sem = im.copy(); yy, xx = np.mgrid[0:L, 0:L] / L; x, y, ex, ey = K['rosto']; r = np.random.default_rng(4); fio = nd.gaussian_filter(r.random((L, L)), (22, 2.2)); fio = (fio - fio.min()) / np.ptp(fio)
    w = ss(1.12, .92, np.hypot((xx - x) / ex, (yy - y) / ey))[..., None]; cab = np.array(K['cabelo']) / 255 * (.80 + .45 * fio[..., None]); sem = sem * (1 - w) + w * cab; costas = pega(sem)
    wf = ss(.12, .38, nq[:, 2]) * vf; wb = ss(.12, .38, -nq[:, 2]) * vb; bom = np.maximum(wf, wb) > .55; T = cKDTree(q[bom][::7]); cb = np.where((wf > wb)[:, None], frente, costas)[bom][::7]; d, i = T.query(q, k=6); p = 1 / (d + .004)**2; perto = (cb[i] * p[..., None]).sum(1) / p.sum(1)[:, None]; s = np.maximum(wf + wb, 1e-6); m = np.clip(wf + wb, 0, 1)[:, None]; return (frente * wf[:, None] + costas * wb[:, None]) / s[:, None] * m + perto * (1 - m)


def corpo(nome):
    t0 = time.time(); K = GENTE[nome]; d = np.load(os.path.join(VOL, nome + '.npz')); V, F, a, b = limpa(d['V'].astype(float), d['F'].astype(np.int64), .10); N = normais(V, F)
    if np.einsum('ij,ij->', N, V - V.mean(0)) < 0: F = F[:, ::-1]; N = -N
    im, dentro = a_tinta(os.path.join(VOL, nome + '_entrada.png')); leva, i0, i1 = alinha(V, F, dentro); Vs = V.copy(); viz = vizinhos(F, len(V)); gr = np.maximum(np.asarray(viz.sum(1)), 1)
    for w in (.5, -.52, .5, -.52, .5): Vs = Vs + w * (viz @ Vs / gr - Vs)
    v, f = fast_simplification.simplify(Vs.astype(np.float32), F.astype(np.int32), target_count=11000, agg=4); v = v.astype(float); f = f.astype(np.int64); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; T = cKDTree(V); _, i = T.query(v, k=8); nn = uni(N[i].mean(1)); g = normais(v, f); nn = np.where((np.einsum('ij,ij->i', nn, g) < .2)[:, None], g, nn)
    at = xatlas.Atlas(); at.add_mesh(v.astype(np.float32), f.astype(np.uint32), nn.astype(np.float32)); co = xatlas.ChartOptions(); co.max_iterations = 2; po = xatlas.PackOptions(); po.resolution = L; po.padding = 4; po.bilinear = True; at.generate(co, po); vm, fi, uv = at[0]; fi = fi.astype(np.int64); P, Nn = v[vm], nn[vm]; tri, ba = raster_uv(uv * L, fi, L); M = tri >= 0; Ba = ba[M].astype(float); q = np.einsum('ij,ijk->ik', Ba, P[fi[tri[M]]]); nq = uni(np.einsum('ij,ijk->ik', Ba, Nn[fi[tri[M]]]))
    cor = pinta(nome, K, V, F, q, nq, leva, im); out = np.zeros((L, L, 3)); out[M] = cor; i = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); out = out[i[0], i[1]]; img = np.dstack([(np.clip(out, 0, 1) * 255).round(), np.full((L, L), 255)]).astype(np.uint8)
    from sakray import oclusao
    ao = oclusao(v, nn, v[f], 40, .30); lo, hi = V.min(0), V.max(0); esc = K['alt'] / (hi[1] - lo[1]); meio = np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]); p = (P - meio) * esc
    ys, xs = np.where(dentro); bx = (xs.min(), xs.max(), ys.min(), ys.max()); j = {}                                                                                    # juntas: do desenho para o volume, no meio da espessura
    for k, (u, w) in K['j'].items():
        x = lo[0] + (u / 400 * L - bx[0]) / (bx[1] - bx[0]) * (hi[0] - lo[0]); y = hi[1] - (w / 400 * L - bx[2]) / (bx[3] - bx[2]) * (hi[1] - lo[1]); n_ = np.argsort((V[:, 0] - x)**2 + (V[:, 1] - y)**2)[:60]; z = (V[n_, 2].min() + V[n_, 2].max()) / 2; j[k] = tuple((np.array([x, y, z]) - meio) * esc)
    print(f'{nome}: {a}/{b} partes, encaixe {i0:.2f} -> {i1:.2f}, {len(fi)} triângulos, {time.time() - t0:.0f}s', flush=True); return dict(p=p, n=Nn, uv=uv, f=fi, ao=np.clip(ao[vm] * 1.2, 0, 1), solto=np.zeros(len(p)), img=img), j


def esqueleto(nome, j):
    B.ESQ[nome] = dict(desl=(0, 0, 0), j=[('root', None, (0, 0, 0)), ('hips', 'root', j['hips']), ('spine', 'hips', j['spine']), ('chest', 'spine', j['chest']), ('head', 'chest', j['head']), ('arm_R', 'chest', j['arm_R']), ('fore_R', 'arm_R', j['fore_R']), ('arm_L', 'chest', j['arm_L']), ('fore_L', 'arm_L', j['fore_L'])],
                       p=dict(head=j['topo'], fore_R=j['hand_R'], fore_L=j['hand_L'], root=(0, .02, 0)), extra=dict(hips=[(j['hips'], j['pe'])], head=[((j['topo'][0] - .16, (j['topo'][1] + j['head'][1]) / 2, j['head'][2]), (j['topo'][0] + .16, (j['topo'][1] + j['head'][1]) / 2, j['head'][2]))]))
    C.PECAS[nome] = dict(alt=GENTE[nome]['alt'], giro=0)


S = lambda n, f=1, fase=0: np.sin(2 * np.pi * (f * np.linspace(0, 1, n) + fase))
def m_parado(N):
    m = B.Bicho(N, 3.2, True); n = m.n; m.gira('spine', x=.8 * S(n, 1, .1)); m.gira('chest', x=1.7 * S(n), z=.5 * S(n, 1, .25)); m.gira('head', x=-1.6 * S(n, 1, -.06), y=2.2 * S(n, 1, .3), z=-.8 * S(n, 1, .2)); m.gira('arm_R', z=-1.4 * S(n, 1, -.1)); m.gira('arm_L', z=1.4 * S(n, 1, -.1)); return m.fim()
def m_fala(N):
    m = B.Bicho(N, 2.6, True); n = m.n; m.gira('spine', y=1.6 * S(n, 1, .2)); m.gira('chest', x=1.2 * S(n, 2), y=2.4 * S(n)); m.gira('head', x=2.0 + 4.2 * S(n, 3, .1) * (.6 + .4 * S(n, 1)), y=5.0 * S(n, 1, .15), z=2.4 * S(n, 2, .3)); m.gira('arm_L', x=-7 - 6 * S(n, 2, .1), z=2 * S(n, 1)); m.gira('fore_L', x=-8 * (.5 + .5 * S(n, 2, .2)), y=5 * S(n, 1)); m.gira('arm_R', x=-2 * S(n, 1, .4)); return m.fim()
def m_acorda(N):
    m = B.Bicho(N, 2.2); m.gira('spine', x=m.k((0, 7), (.5, 8), (1.0, -3), (1.5, 0), (2.2, 0))); m.gira('chest', x=m.k((0, 8), (.5, 9), (1.05, -5), (1.6, 0), (2.2, 0))); m.gira('head', x=m.k((0, 24), (.55, 25), (1.1, -9), (1.5, 0), (2.2, 0)), y=m.k((0, 0), (.9, 0), (1.25, 24), (1.7, -20), (2.2, 0)), z=m.k((0, 5), (.6, 5), (1.2, 0), (2.2, 0))); m.gira('arm_L', x=m.k((0, 6), (.6, 6), (1.1, -10), (2.2, 0))); m.gira('arm_R', x=m.k((0, 6), (.6, 6), (1.1, -6), (2.2, 0))); return m.fim()
def m_feliz(N):
    m = B.Bicho(N, .72, True); n = m.n; u = np.linspace(0, 1, n); m.d[:, 1] = .11 * np.maximum(0, np.sin(np.pi * np.clip((u - .22) / .56, 0, 1))) - .012 * np.cos(2 * np.pi * u); m.gira('spine', x=3 * S(n, 1, .25)); m.gira('chest', x=-4 * S(n, 1, .05)); m.gira('head', x=-5 * S(n, 1, 0), z=4 * S(n, 1, .3)); m.gira('arm_L', x=-16 - 12 * S(n, 1, -.1), z=8); m.gira('arm_R', x=-10 - 10 * S(n, 1, -.1), z=-8); return m.fim()
MOVS = dict(parado=m_parado, fala=m_fala, acorda=m_acorda, feliz=m_feliz)

if __name__ == '__main__':
    for nome in sys.argv[1:]:
        cam = os.path.join(VOL, 'prontas', nome + '_corpo.npz'); os.makedirs(os.path.dirname(cam), exist_ok=True); r, j = corpo(nome); esqueleto(nome, j); W = B.pele(nome, r['p'], r['f']); oss = [(n, a, tuple(np.array(q, float))) for n, a, q in B.ESQ[nome]['j']]; r['img'][..., 3] = 255
        exporta(nome, r, os.path.join(RAIZ, 'assets', 'characters', 'moradores'), oss, W, {k: fn(nome) for k, fn in MOVS.items()}); print(nome, 'pronto', flush=True)
