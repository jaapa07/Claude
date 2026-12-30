"""Paredões e muros pintados: relevo que se repete para os lados e para cima -> foto (cor, profundidade, traço) -> pintura -> textura sem emenda.
uso: python3 paredes.py foto <pasta do pintor>   |   python3 paredes.py guarda <pasta das pinturas> [rocha=arquivo ...]"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from malha import ruido
from pincel import guarda, uni
AQUI = os.path.dirname(os.path.abspath(__file__)); N = 1024
hexa = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float) / 255
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * (t[..., None] if np.ndim(t) == 2 else t)
R = lambda c, s, o=4: np.asarray(ruido(N, N, c, s, o))

def celulas(n, sem, achata, torce=40, relaxa=3):
    """Células que se repetem nas bordas: distância à emenda, número e posição dentro de cada uma."""
    g = np.random.default_rng(sem); P = g.random((n, 2)) * N; yy, xx = np.mgrid[0:N, 0:N]; Q = np.stack([(xx + (R(180, sem + 5, 3) - .5) * torce).ravel(), (yy + (R(180, sem + 9, 3) - .5) * torce).ravel()], 1); off = np.array([[i, j] for i in (-N, 0, N) for j in (-N, 0, N)])
    for _ in range(relaxa):
        V = (P[None] + off[:, None]).reshape(-1, 2); i = cKDTree(V * achata).query(Q * achata)[1]; b = i % n; d = Q - V[i]; P = P + np.stack([np.bincount(b, d[:, k], n) / np.maximum(np.bincount(b, minlength=n), 1) for k in (0, 1)], 1) * .8
    V = (P[None] + off[:, None]).reshape(-1, 2); d, i = cKDTree(V * achata).query(Q * achata, k=2); return (d[:, 1] - d[:, 0]).reshape(N, N), (i[:, 0] % n).reshape(N, N), (Q - V[i[:, 0]]).reshape(N, N, 2)

def sombra(h, passos=26, dx=1.6, dy=-2.4, queda=.012):
    """Sombra projetada (luz vindo do alto à direita) de um relevo que se repete."""
    m = np.zeros_like(h)
    for i in range(1, passos): m = np.maximum(m, np.roll(h, (-int(round(dy * i)), -int(round(dx * i))), (0, 1)) - h - queda * i)
    return suave(.02, .16, nd.gaussian_filter(m, 1.2, mode='wrap'))

def rocha(sem, cores, musgo):
    """Paredão talhado: lascas altas em planos inclinados, com lascas menores por dentro, sombra projetada e musgo nos beirais."""
    g = np.random.default_rng(sem); h = np.zeros((N, N)); gx = np.zeros((N, N)); gy = np.zeros((N, N)); borda = np.zeros((N, N)); tom = np.zeros((N, N))
    for q, (n, alt, ach) in enumerate(((13, 1., (2.1, 1.)), (52, .36, (1.7, 1.)), (190, .09, (1.4, 1.)))):
        b, k, d = celulas(n, sem + q * 7, ach, 60 >> q); r = np.sqrt(N * N / n); ax = g.uniform(-.8, .8, n)[k]; ay = g.uniform(-.15, .95, n)[k]; o = g.uniform(-.5, .5, n)[k]
        h += alt * (o + ax * d[..., 0] / r + ay * d[..., 1] / r); gx += alt * ax / r; gy += alt * ay / r; tom += alt * g.uniform(-.5, .5, n)[k]
        if q < 2: borda = np.maximum(borda, (b < 2.6 - q * 1.1).astype(float)); racha = b if q == 0 else np.minimum(racha, b * 2.2)
    n = uni(np.stack([-gx * 330, gy * 330, np.ones_like(gx)], -1)); n = uni(np.stack([nd.gaussian_filter(n[..., i], .8, mode='wrap') for i in range(3)], -1)); l = np.clip((n @ uni(np.array([.55, .75, .55]))) * .5 + .5, 0, 1); som = sombra(h); base, luz, escura = [hexa(c) for c in cores]
    t = np.clip(l * 1.45 - .42 + tom * .16, 0, 1) * (1 - .55 * som); c = mix(mix(escura, base, suave(.05, .45, t)), luz, suave(.50, .92, t)); c = c + (R(260, sem + 3)[..., None] - .5) * np.array([.12, .02, .10]); fundo = suave(.02, .34, nd.gaussian_filter(h, 20, mode='wrap') - h); c = mix(c, escura * .8, fundo * .35); c = mix(c, escura * .55, (1 - suave(1., 5.5, racha)) * .8)
    m = suave(.50, .80, n[..., 1]) * suave(.50, .62, R(220, sem + 4)) + suave(.70, .76, R(200, sem + 6)) * .8; c = mix(c, hexa(musgo) * (.65 + .8 * R(26, sem + 8, 2))[..., None] * (1 - .4 * som)[..., None], np.clip(m, 0, 1) * .85); return c, (h - h.min()) / np.ptp(h), borda

def muro(sem):
    """Muro de castelo: pedras grandes encaixadas, arredondadas, com pedrinhas nas juntas e musgo."""
    b, k, d = celulas(34, sem, (1., 1.28), 46); g = np.random.default_rng(sem); r = np.sqrt(N * N / 34); al = suave(0, 46, b); h = al**.6 * (.75 + .25 * g.random(34)[k]) + g.uniform(-.12, .12, 34)[k] * d[..., 0] / r; hs = nd.gaussian_filter(h, 2., mode='wrap'); gy, gx = np.gradient(hs * 95); n = uni(np.stack([-gx, gy, np.ones_like(gx)], -1)); l = np.clip((n @ uni(np.array([.55, .75, .55]))) * .5 + .5, 0, 1)
    tons = np.array([hexa(c) for c in ('8f86a3', 'a497ad', 'b5a3ae', '7d7898', '9c98aa', 'a08c9f')])[g.integers(0, 6, 34)]; c = tons[k] * (.60 + .55 * suave(.25, .95, l))[..., None] + (R(120, sem + 2)[..., None] - .5) * .10; c = mix(c, hexa('5f8a5a') * (.7 + .7 * R(24, sem + 5, 2))[..., None], suave(.60, .72, R(230, sem + 6) + .16 * (1 - suave(4, 26, b))) * .8); c = mix(c, hexa('2a2545'), (1 - suave(3, 13, b)) * .85); return c, .15 + .85 * h, ((b > 7) & (b < 10)).astype(float)

PAREDES = dict(rocha=lambda: rocha(21, ('80749a', 'd6c2c9', '3b3361'), '7f9f55'), ruina=lambda: rocha(33, ('6a7498', 'b9c0d2', '30335c'), '56907c'), pedra=lambda: muro(5))
if __name__ == '__main__':
    if sys.argv[1] == 'foto':
        for n, f in PAREDES.items(): c, h, b = f(); guarda(sys.argv[2], 'tex_' + n, c, .25 + .7 * (h - h.min()) / np.ptp(h), b > .5); print('tex_' + n, flush=True)
    else:
        usa = dict(a.split('=') for a in sys.argv[3:]); os.makedirs(os.path.join(AQUI, 'fontes'), exist_ok=True)
        for n in PAREDES:
            a = os.path.join(sys.argv[2], 'tex_' + usa.get(n, n + '_1') + '.png')
            if os.path.exists(a): Image.open(a).convert('RGB').save(os.path.join(AQUI, 'fontes', n + '.webp'), quality=93, method=6); print(n)
