"""Texturas do mundo, pintadas a pinceladas (todas se repetem sem emenda), numa grade 6x4 que o jogo usa como lista de camadas.
A ordem é a de cenario.CAMADAS. uso: python3 texturas.py [pasta das pinturas de base]   (sem a pasta, usa só o que é feito por código)"""
import os, sys
import numpy as np
from numba import njit
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter
from malha import ruido
AQUI = os.path.dirname(os.path.abspath(__file__)); N = 512
hexa = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float) / 255
esc = lambda a: (a - a.min()) / max(np.ptp(a), 1e-9)
mix = lambda a, b, t: a + (b - a) * (t[..., None] if np.ndim(t) == 2 else t)
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


@njit(fastmath=True)
def _pinta(img, X, Y, A, L, R, C, F, S):
    H, W = img.shape[:2]
    for i in range(len(X)):
        ca, sa = np.cos(A[i]), np.sin(A[i]); e = int(max(L[i], R[i]) + 2); s = S[i]
        for dy in range(-e, e + 1):
            for dx in range(-e, e + 1):
                u = (dx * ca + dy * sa) / L[i]; v = (-dx * sa + dy * ca) / R[i] + .22 * u * u * (1 if s % 2 else -1)
                if abs(u) >= 1 or abs(v) >= 1: continue
                k = int((v + 1) * 5.5); h = np.sin((k + s) * 12.9898) * 43758.5453; h -= np.floor(h); h2 = np.sin((k + s) * 78.233) * 9631.17; h2 -= np.floor(h2)       # cada cerda tem a sua carga de tinta e termina em um ponto
                a = F[i] * min(1., (1 - abs(v)) * 3.2) * min(1., (u + 1) * 6) * (.55 + .45 * h) * (1. if u < .25 + .75 * h2 else max(0., 1 - (u - .25 - .75 * h2) * 5))
                if a <= 0: continue
                y = (int(Y[i]) + dy) % H; x = (int(X[i]) + dx) % W
                for c in range(3): img[y, x, c] += (C[i, c] - img[y, x, c]) * a


def pintura(guia, ang, passes, sem=1, tremor=.035, quente=.02):
    """Repinta a guia com pinceladas que seguem o campo de direção `ang` (radianos). passes: (quantas, comprimento, largura, força)."""
    g = np.random.default_rng(sem); im = np.stack([np.asarray(Image.fromarray((np.tile(guia[..., c], (3, 3)) * 255).clip(0, 255).astype('u1')).filter(ImageFilter.GaussianBlur(5)), float)[N:2 * N, N:2 * N] / 255 for c in range(3)], -1)
    for n, L, R, f in passes:
        X, Y = g.integers(0, N, n), g.integers(0, N, n); C = guia[Y, X] + g.normal(0, tremor, (n, 1)) + g.normal(0, quente, (n, 1)) * [1, .1, -1]; an = (ang[Y, X] if np.ndim(ang) == 2 else np.full(n, float(ang))) + g.normal(0, .16, n) + np.pi * g.integers(0, 2, n)
        _pinta(im, X.astype(float), Y.astype(float), an, L * g.uniform(.6, 1.3, n), R * g.uniform(.6, 1.3, n), C, np.full(n, f), g.integers(0, 9999, n))
    return im.clip(0, 1)

def celulas(n, sem, achata=(1., 1.), relaxa=3):
    """Pedras: distância à borda, centro e número de cada célula (repete nas bordas)."""
    from scipy.spatial import cKDTree
    g = np.random.default_rng(sem); P = g.random((n, 2)) * N; yy, xx = np.mgrid[0:N, 0:N]; Q = np.stack([xx.ravel(), yy.ravel()], 1).astype(float); q = ruido(N, N, 60, sem + 5, 3) * 26 - 13; q2 = ruido(N, N, 60, sem + 9, 3) * 26 - 13; Q2 = Q + np.stack([q.ravel(), q2.ravel()], 1); off = np.array([[i, j] for i in (-N, 0, N) for j in (-N, 0, N)])
    for _ in range(relaxa):
        T = cKDTree((P[None] + off[:, None]).reshape(-1, 2) * achata); _, i = T.query(Q * achata); base = i % n; d = Q - (P[None] + off[:, None]).reshape(-1, 2)[i]; P = P + np.stack([np.bincount(base, d[:, k], n) / np.maximum(np.bincount(base, minlength=n), 1) for k in (0, 1)], 1)
    V = (P[None] + off[:, None]).reshape(-1, 2); d, i = cKDTree(V * achata).query(Q2 * achata, k=2); return (d[:, 1] - d[:, 0]).reshape(N, N), (i[:, 0] % n).reshape(N, N), (Q2 - V[i[:, 0]]).reshape(N, N, 2)

def pedras(n, sem, base, luz, escura, junta, achata=(1., 1.), musgo=None, rach=0.):
    b, k, d = celulas(n, sem, achata); g = np.random.default_rng(sem); r = np.sqrt(N * N / n); al = np.clip(.5 - (d[..., 0] * .35 + d[..., 1] * .8) / r, 0, 1); tom = g.uniform(-.09, .09, n)[k]; q = g.uniform(-.03, .03, (n, 3))[k]; m = ruido(N, N, 90, sem + 2, 4); c = mix(mix(escura, base, suave(.05, .55, al)), luz, suave(.62, .98, al) * .8) + tom[..., None] + q + (m[..., None] - .5) * .10
    if rach: f = np.abs(ruido(N, N, 120, sem + 20, 5) - .5); c = mix(c, escura * .6, (1 - suave(.0, .012, f)) * rach)
    if musgo is not None: t = suave(.52, .66, ruido(N, N, 130, sem + 31, 4) + .12 * (1 - suave(3, 16, b))); c = mix(c, musgo * (.8 + .5 * ruido(N, N, 14, sem + 8, 2))[..., None], t * .8)
    c = mix(c, junta, 1 - suave(1.6, 5.5, b)); an = np.arctan2(d[..., 1], d[..., 0]) + np.pi / 2; o = pintura(c, an, [(2600, 26, 7, .55), (4200, 13, 3.4, .62), (4200, 7, 1.9, .6)], sem); return mix(o, junta * .7, (1 - suave(.4, 2.6, b)) * .85)

def rocha(sem, base, luz, escura, musgo, n=13, achata=(1.45, 1.), verde=.62):
    """Pedra talhada em planos: cada plano com o seu tom, aresta de cima acesa, fenda só em algumas emendas e musgo ralo."""
    g = np.random.default_rng(sem); t = np.full((N, N), .47); ar = np.zeros((N, N)); fe = np.zeros((N, N)); an = np.zeros((N, N))
    for q, (nn, f, larg) in enumerate(((n, 1., 7.), (n * 5, .42, 3.4))):
        b, k, d = celulas(nn, sem + q * 7, achata); r = np.sqrt(N * N / nn); gy, gx = np.gradient(gaussian_filter(b, 1.6, mode='wrap')); cima = np.clip((gy * .85 + gx * .45) / (np.hypot(gy, gx) + 1e-6), -1, 1)
        t = t + f * (g.uniform(-.27, .27, nn)[k] - (d[..., 1] * .9 + d[..., 0] * .35) / r * .30); viva = suave(.50, .62, ruido(N, N, 90, sem + 11 + q, 3)); ar = np.maximum(ar, (1 - suave(larg * .25, larg, b)) * np.clip(cima, 0, 1) * f * (.45 + .55 * viva)); fe = np.maximum(fe, (1 - suave(larg * .10, larg * .62, b)) * np.clip(.25 - cima, 0, 1) * viva * (.95 if q == 0 else .55)); an = np.where(q == 0, g.uniform(-.9, .9, nn)[k], an)
    t = np.clip(t + (ruido(N, N, 150, sem + 3, 4) - .5) * .22, 0, 1); t = t * .45 + .55 * (np.floor(t * 5) + suave(.35, .65, t * 5 % 1)) / 5; c = mix(mix(escura, base, suave(.10, .50, t)), luz, suave(.56, .92, t) * .85) + (ruido(N, N, 120, sem + 6, 3)[..., None] - .5) * np.array([.09, .02, .07])
    m = suave(.57, .68, ruido(N, N, 150, sem + 5, 4) + .10 * ar - .06 * fe); c = mix(c, musgo * (.72 + .6 * ruido(N, N, 18, sem + 7, 2))[..., None], m * verde); c = mix(c, luz * 1.10, ar * .62 * (1 - m * .7)); c = mix(c, escura * .62, fe * .85)
    return pintura(c, an, [(1500, 26, 8, .42), (3400, 14, 3.4, .52), (4600, 7, 1.7, .55)], sem, .026)

def pintada(nome):
    """Textura pintada por cima de um relevo (paredes.py), já sem emenda; None se ainda não existe."""
    a = os.path.join(AQUI, 'fontes', nome + '.webp'); return np.asarray(Image.open(a).convert('RGB').resize((N, N), Image.LANCZOS), float) / 255 if os.path.exists(a) else None

def riscos(cores, sem, vert=True, fibra=30, forca=.5, det=1., comp=46, larg=4.5):
    """Veios compridos (madeira, casca, tecido, papiro). cores: do escuro ao claro."""
    yy = ruido(N, N, 160, sem, 3); a = ruido(N, N, 200, sem + 1, 4); x = np.linspace(0, 1, N, False); w = ruido(N, 8, fibra // 2 + 2, sem + 2, 3)[:, 0]; w2 = ruido(N, 8, 5, sem + 3, 2)[:, 0]; pos = (np.arange(N)[None, :] + (yy - .5) * 34) % N; t = np.interp(pos, np.arange(N + 1), np.r_[w, w[0]]) * .6 + np.interp(pos, np.arange(N + 1), np.r_[w2, w2[0]]) * .28 * det + a * .3; t = esc(t); C = np.array(cores); c = np.stack([np.interp(t, np.linspace(0, 1, len(C)), C[:, i]) for i in range(3)], -1); an = np.pi / 2 + (np.gradient(yy, axis=0) * 34 * -1); o = pintura(c, an, [(2200, comp, larg, forca), (3600, comp * .7, larg * .5, forca), (2600, comp * .4, larg * .3, forca)], sem, .03)
    return o if vert else o.transpose(1, 0, 2)

def tom(im, base, contraste=.5, sat=.5):
    """Leva uma pintura para a cor desejada, guardando o desenho."""
    m = im.mean((0, 1)); l = im.mean(-1, keepdims=True) - m.mean(); return (base + l * contraste + (im - im.mean(-1, keepdims=True) - (m - m.mean())) * sat).clip(0, 1)

def carrega(p, n):
    a = os.path.join(p, n) if p else ''
    return np.asarray(Image.open(a).convert('RGB').resize((N, N), Image.LANCZOS), float) / 255 if a and os.path.exists(a) else None

def tudo(p=None):
    T = {}; h = hexa; nz = lambda c, s, o=4: ruido(N, N, c, s, o)
    T['pedra'] = pedras(26, 3, h('8d7f9d'), h('cdb6bd'), h('4f466f'), h('2b2546'), (1., 1.25))
    T['madeira'] = riscos([h('33202c'), h('5a3a35'), h('7d5140'), h('a06a4a'), h('c08a5c')], 4)
    r = carrega(p, 'tx_reboco_5.png'); base = tom(r, h('ecd9b8'), .75, .55) if r is not None else mix(h('d9c29c'), h('f6e8cc'), nz(140, 5)); T['reboco'] = pintura(base, nz(180, 6) * 6.28, [(1400, 34, 9, .35), (2200, 14, 4, .4)], 6, .022)
    f1 = riscos([h('9a6b35'), h('c99a55'), h('e0b970'), h('f2d797')], 7, True, 9, .5, 1.4, 60, 3.); f2 = riscos([h('a87a3d'), h('d2a660'), h('e8c67f'), h('f5dfa6')], 8, False, 9, .5, 1.4, 60, 3.); T['papiro'] = mix(f1, f2, (suave(.42, .58, nz(12, 9, 2)) * .8 + .1)) * (.86 + .24 * nz(150, 10))[..., None]
    a = T['papiro'].mean(-1); a = esc(a); T['papiro_azul'] = np.stack([np.interp(a, [0, .45, .8, 1], [h('1d2558')[i], h('31489a')[i], h('5478c4')[i], h('9dbbe6')[i]]) for i in range(3)], -1)
    # pano carmim com ondas de tinta creme
    y, x = np.mgrid[0:N, 0:N] / N; o = mix(h('8f2438'), h('c43f4c'), nz(120, 12)); onda = np.zeros((N, N))
    for i in range(-1, 5):
        for j in range(-1, 9):
            cx, cy = (i + .5 * (j % 2)) / 4, (j + 1) / 8; dd = np.hypot(x - cx, (y - cy)); v = (y <= cy); onda = np.where(v & (dd < .125), 0, onda)
            for k in (.030, .062, .096): onda = np.where(v & (np.abs(dd - k) < .0052 + .0035 * np.sin(8 * np.arctan2(y - cy, x - cx) + k * 60)), 1, onda)
    T['pano'] = pintura(mix(o, h('f1d9b0'), onda * .82), nz(200, 13) * 1.2 + .8, [(2600, 9, 2.4, .5), (4200, 5, 1.5, .5)], 13, .03)
    T['rocha'] = rocha(21, h('83769a'), h('cbb6c2'), h('463d6c'), h('7d9a5e')); T['ruina'] = rocha(29, h('6f7799'), h('b3b8cc'), h('383b64'), h('5b8f80'), 11, (1., 1.3), .5)
    T['casca'] = riscos([h('1f1530'), h('3b2742'), h('5b3d50'), h('7b5560'), h('a07a74')], 31, True, 18, .55, 1.6, 40, 5.)
    T['laca'] = riscos([h('5e1524'), h('97262c'), h('c23c34'), h('dc5d43')], 33, True, 60, .4, .5, 70, 7.)
    T['ouro'] = riscos([h('8a4f22'), h('c98a2c'), h('edbb4b'), h('ffe59a')], 35, False, 50, .45, .7, 40, 6.)
    T['papel'] = pintura(mix(h('e3d5ba'), h('fbf3e2'), nz(110, 37)), nz(150, 38) * 6.28, [(1500, 30, 8, .3), (2400, 12, 2.5, .3)], 38, .015)
    # tinta viva: azul quase preto com redemoinhos elétricos
    f = nz(170, 41, 3); g_ = np.stack(np.gradient(f), -1); an = np.arctan2(g_[..., 0], g_[..., 1]) + np.pi / 2; s = np.abs(np.sin(f * 34)); c = mix(h('04050f'), h('0d1b52'), suave(.2, .9, nz(90, 42))); c = mix(c, h('2459d8'), suave(.90, .985, s) * suave(.35, .7, nz(110, 43))); T['tinta'] = pintura(c, an, [(2600, 26, 4, .5), (3800, 15, 2, .55)], 41, .012)
    c = mix(h('9c6a62'), h('d9a688'), nz(150, 45)); c = mix(c, h('7c5067'), suave(.60, .75, nz(70, 46)) * .5); T['terra'] = pintura(c, nz(190, 47) * 2.4 - 1.2, [(2600, 30, 6, .5), (3600, 14, 3, .5), (900, 5, 3, .7)], 47, .045)
    c = mix(h('2f5a58'), h('6f9a55'), suave(.2, .8, nz(130, 51))); c = mix(c, h('b9b765'), suave(.62, .85, nz(60, 52)) * .55); T['grama'] = pintura(c, np.pi / 2 + (nz(120, 53) - .5) * 1.9, [(2600, 17, 4.5, .6), (5200, 12, 2.4, .62), (4200, 9, 1.4, .6)], 53, .06)
    T['cera'] = riscos([h('142a4c'), h('1f4a6e'), h('2f7390'), h('63b3b8')], 57, False, 70, .4, .5, 60, 8.)
    c = mix(h('ffb14e'), h('ffe7a8'), nz(130, 61)); T['janela'] = pintura(c, nz(150, 62) * 3, [(1400, 26, 8, .35)], 62, .02)
    v = np.linspace(0, 1, N, False)[:, None]; n_ = np.abs(np.sin(v * np.pi * 9)); c = mix(h('ff8c33'), h('fff0b8'), np.repeat(np.sin(np.pi * v)**.8, N, 1)); c = mix(c, h('c2491f'), np.repeat(1 - suave(.0, .22, n_), N, 1) * .75); T['lanterna'] = c
    # telha: fileiras de meia-cana com a borda redonda; caiada: parede branca de cal
    x = (np.arange(N) + .5) / N; col = np.abs(((x * 8) % 1) - .5) * 2; lin = (x[:, None] * 5 + 0) % 1; canal = np.broadcast_to(col[None], (N, N)); t = suave(.05, .95, 1 - canal) * .72 + .28 * np.broadcast_to(lin, (N, N)); borda = 1 - suave(.0, .10, np.broadcast_to(lin, (N, N)) - .02 * (1 - canal)); c = mix(mix(h('141a3a'), h('2f4274'), suave(.05, .6, t)), h('7f9ac6'), suave(.72, 1., t) * .75); c = mix(c, h('0c1028'), borda * .8); c = mix(c, h('3f7f86'), suave(.6, .8, nz(120, 71)) * .30); T['telha'] = pintura(c, np.pi / 2, [(2600, 14, 4, .45), (5200, 8, 2, .55)], 71, .035)
    c = mix(h('dfd3c6'), h('fffaf0'), nz(150, 73)); c = mix(c, h('b9a9b4'), suave(.64, .84, nz(90, 74)) * .45); T['caiada'] = pintura(c, np.pi / 2 + (nz(160, 75) - .5), [(1500, 30, 8, .32), (2400, 13, 3, .35)], 73, .018)
    a = riscos([h('8a8446'), h('b5ab62'), h('d3c983'), h('ece3a8')], 81, False, 7, .5, 1.5, 34, 2.4); T['tatame'] = a * (.90 + .16 * (np.abs(((np.arange(N) + .5) / N * 40 % 1) - .5) * 2)[None, :, None])
    for k, r in (('rocha', 'rocha'), ('ruina', 'ruina'), ('muro', 'pedra')): T[k] = pintada(k) if pintada(k) is not None else T[r]                              # as pintadas por cima do relevo, quando existem
    return T

def veios():
    """Pele das peças de tinta viva do cenário (degraus e pedras do rio): cor quase preta, veios acesos no alfa (24 a 255)."""
    h = hexa; nz = lambda c, k, o=4: np.asarray(ruido(N, N, c, k, o)); f = nz(210, 141, 3); s = np.abs(np.sin(f * 21)); v = suave(.955, .997, s) * suave(.34, .62, nz(130, 143)); halo = suave(.70, .99, s) * suave(.34, .62, nz(130, 143)) * .16; c = mix(h('05081f'), h('14246e'), suave(.25, .85, nz(90, 142))); c = mix(c, h('2f6bff'), np.clip(halo * 3 + v, 0, 1) * .8)
    Image.fromarray((np.dstack([np.clip(c, 0, 1), (24 + 231 * np.clip(v + halo, 0, 1)) / 255]) * 255).round().astype('u1')).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/environments/veios.png'))

if __name__ == '__main__':
    from cenario import CAMADAS
    veios()
    if sys.argv[1:] == ['veios']: sys.exit()
    T = tudo(sys.argv[1] if len(sys.argv) > 1 else None); o = np.zeros((4 * N, 6 * N, 3))
    for i, n in enumerate(CAMADAS): o[i // 6 * N:i // 6 * N + N, i % 6 * N:i % 6 * N + N] = T[n]
    Image.fromarray((o.clip(0, 1) * 255).astype('u1')).save(os.path.join(AQUI, '../../assets/environments/camadas.png')); print('camadas', o.shape)
