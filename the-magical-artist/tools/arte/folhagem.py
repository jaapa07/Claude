"""folhas.png: cartões de folhagem e respingos (grade 4x4). r = claridade, g = parte de tinta/galho, b = sorteio por pétala, a = recorte.
O jogo pinta cada cartão com uma rampa de três cores."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__)); C, S = 256, 4; T = C * S; LUZ = np.array([-.55, -.83])


class Cartao:
    def __init__(s): s.im = [Image.new('L', (T, T), 0) for _ in range(4)]; s.d = [ImageDraw.Draw(i) for i in s.im]
    def poli(s, P, tom, tinta=0., sorte=.5, traco=5., ct=.06):
        P = [tuple(p) for p in np.asarray(P) * T]
        if traco: s.d[0].line(P + P[:2], fill=int(ct * 255), width=int(traco * 2), joint='curve'); s.d[1].line(P + P[:2], fill=int(tinta * 255), width=int(traco * 2), joint='curve'); s.d[2].line(P + P[:2], fill=int(sorte * 255), width=int(traco * 2)); s.d[3].line(P + P[:2], fill=255, width=int(traco * 2), joint='curve')
        for d, v in zip(s.d, (tom, tinta, sorte, 1.)): d.polygon(P, fill=int(np.clip(v, 0, 1) * 255))
    def pronto(s): return np.stack([np.asarray(i.resize((C, C), Image.LANCZOS)) for i in s.im], -1)


def petala(c, a, comp, larg, bico=.35):
    t = np.linspace(0, 1, 9); w = larg * np.sin(np.pi * t**.8)**.8 * (1 - bico * t**4); e = np.array([np.cos(a), np.sin(a)]); n = np.array([-e[1], e[0]]); l = np.asarray(c) + np.outer(t * comp, e); return np.concatenate([l + np.outer(w, n), (l - np.outer(w, n))[::-1]])
def lamina(c, a, comp, larg, dobra, n=10):
    t = np.linspace(0, 1, n); an = a + dobra * t**1.4; d = np.stack([np.cos(an), np.sin(an)], -1); l = np.asarray(c) + np.r_[[[0, 0]], np.cumsum(d[:-1] * comp / (n - 1), 0)]; w = larg * (1 - t)**.7 * (.55 + .45 * np.minimum(t * 5, 1)); m = np.stack([-d[:, 1], d[:, 0]], -1); return np.concatenate([l + m * w[:, None], (l - m * w[:, None])[::-1]])

def cacho(sem, folha=False, raio=.33, bolas=15, rb=.115):
    """Cacho redondo de flores (ipê) ou de folhas."""
    g = np.random.default_rng(sem); k = Cartao(); P = [(.5 + raio * r * np.cos(a) * 1.05, .5 + raio * r * np.sin(a) * .88) for r, a in zip(np.sqrt(np.r_[np.linspace(1, .55, bolas), np.linspace(.4, 0, bolas // 2)]), np.arange(bolas + bolas // 2) * 2.39996 + g.random())]
    for _ in range(4): a = g.uniform(0, 6.28); k.poli(lamina((.5, .5), a, raio * 1.35, .010, g.uniform(-.5, .5)), .25, 1., 0., 3)
    for c in P:
        c = np.array(c); r = rb * g.uniform(.82, 1.2); base = .50 + .34 * np.dot((c - .5) / raio, LUZ); s = g.random()
        for an, nr in ((9, 1.), (8, .74), (6, .44)):
            for i in range(an):
                a = 2 * np.pi * (i + g.uniform(-.25, .25)) / an + s * 6; d = np.array([np.cos(a), np.sin(a)]); tom = base + .20 * np.dot(d, LUZ) + (1 - nr) * .26 + g.uniform(-.05, .05)
                k.poli(petala(c - d * r * .1, a + (g.uniform(-.2, .2)), r * nr * (1.25 if folha else 1.), r * (.24 if folha else .40) * (.6 + .4 * nr), .9 if folha else .25), tom, 0., g.random(), 2.6)
    return k.pronto()

def capim(sem, n=26, alt=.8, larg=.017, dob=.7, flor=0, pincel=0):
    g = np.random.default_rng(sem); k = Cartao(); X = g.permutation(np.linspace(-1, 1, n))
    for i, x in enumerate(X):
        a = -np.pi / 2 + x * .42 + g.uniform(-.1, .1); c = alt * g.uniform(.55, 1.) * (1 - .30 * x * x); k.poli(lamina((.5 + x * .20, .985), a, c, larg * g.uniform(.7, 1.25), dob * (x + g.uniform(-.5, .5)) * .8), .30 + .55 * g.random() * (1 - .3 * abs(x)), 0., g.random(), 2.4)
    for i in range(flor):
        x = g.uniform(-.8, .8); h = alt * g.uniform(.7, 1.02); q = np.array([.5 + x * .30, .98 - h]); k.poli(lamina((.5 + x * .15, .985), np.arctan2(q[1] - .985, q[0] - .5 - x * .15), h, .006, 0), .4, 0., .5, 2); [k.poli(petala(q, 6.28 * j / 5 + x, .058, .024, .1), .95 - .1 * (j % 2), .55, .9, 2.2) for j in range(5)]; k.poli([q + .012 * np.array([np.cos(t), np.sin(t)]) for t in np.linspace(0, 6.28, 9)], .55, .55, .1, 0)
    for i in range(pincel):                                                                       # juncos que terminam em pincel molhado de tinta
        x = (i - (pincel - 1) / 2) / max(pincel, 1) * 1.1 + g.uniform(-.06, .06); h = g.uniform(.62, .80); b = np.array([.5 + x * .24, .985]); a = -np.pi / 2 + x * .32; e = np.array([np.cos(a), np.sin(a)]); q = b + e * h; k.poli(lamina(b, a, h + .02, .011, 0), .62, 0., .3, 2.6); m = np.array([-e[1], e[0]]); k.poli([q + m * .016, q + m * .016 + e * .03, q - m * .016 + e * .03, q - m * .016], .9, .55, .2, 2.6); k.poli(petala(q + e * .03, a, .17, .030, .9), .10, 1., .9, 2.6); k.poli(petala(q + e * .06, a - .05, .09, .008, .9), .85, 1., .9, 0)
    return k.pronto()

def moita(sem):
    g = np.random.default_rng(sem); k = Cartao()
    for y, m, b in ((.62, 15, .36), (.74, 17, .52), (.88, 17, .66)):
        for i in range(m):
            x = (i + .5) / m * 2 - 1 + g.uniform(-.05, .05); a = -np.pi / 2 + x * 1.15 + g.uniform(-.25, .25); c = np.array([.5 + x * .30, y + abs(x) * .10]); k.poli(petala(c, a, .25 * g.uniform(.7, 1.1), .045, .9), b + .22 * (-x) * .6 + g.uniform(-.08, .08), 0., g.random(), 2.8)
    return k.pronto()

def samambaia(sem):
    g = np.random.default_rng(sem); k = Cartao()
    for x in (-1, -.62, -.28, .06, .36, .7, 1.):
        t = np.linspace(.12, 1, 11); a0 = -np.pi / 2 + x * .85; L = .74 * (1 - .22 * abs(x)); an = a0 + x * .75 * t**1.5; d = np.stack([np.cos(an), np.sin(an)], -1); l = np.array([.5 + x * .05, .985]) + np.cumsum(d * L / 11, 0); k.poli(lamina((.5 + x * .05, .985), a0, L, .007, x * .75), .3, 0., .5, 2)
        for j, (p, an_) in enumerate(zip(l, an)): [k.poli(petala(p, an_ + s * 1.0, .15 * (1 - (j / 11)**1.4) * g.uniform(.85, 1.1) + .012, .020, .8), .42 + .03 * j + (.10 if s * x < 0 else 0) + g.uniform(-.04, .04), 0., g.random(), 2.2) for s in (-1, 1)]
    return k.pronto()

def petalas(sem):
    g = np.random.default_rng(sem); k = Cartao(); [k.poli(petala(g.uniform(.12, .88, 2), g.uniform(0, 6.28), g.uniform(.06, .10), g.uniform(.022, .034), .2), g.uniform(.45, 1), 0., g.random(), 2.2) for _ in range(20)]; return k.pronto()

def respingo(sem, gotas=26, r0=.20, fogo=False):
    """Mancha de tinta com braços e gotas."""
    g = np.random.default_rng(sem); k = Cartao(); a = np.linspace(0, 2 * np.pi, 181)[:-1]; b = np.zeros(180)
    for _ in range(11): c = g.uniform(0, 2 * np.pi); l = g.uniform(.05, .13); d = np.angle(np.exp(1j * (a - c))); b += g.uniform(.03, .20) * np.exp(-(d / l)**2)
    r = r0 * (1 + .10 * np.sin(3 * a + sem) + .06 * np.sin(7 * a + 2 * sem)) + b; P = np.stack([.5 + r * np.cos(a), .5 + r * np.sin(a)], -1); k.poli(P.clip(.01, .99), .18, 1., .5, 0)
    for _ in range(gotas): t = g.uniform(0, 6.28); d = g.uniform(r0 * 1.2, .46); s = g.uniform(.004, .020) * (1.3 - d); c = np.array([.5 + d * np.cos(t), .5 + d * np.sin(t)]); q = np.linspace(0, 6.28, 14)[:-1]; e = np.array([np.cos(t), np.sin(t)]); k.poli([c + s * (np.cos(u) * e * g.uniform(1.4, 1.8) + np.sin(u) * np.array([-e[1], e[0]])) for u in q], .18, 1., .5, 0)
    o = k.pronto().astype(float); al = o[..., 3] / 255; m = np.asarray(Image.fromarray(o[..., 3].astype('u1')).filter(ImageFilter.GaussianBlur(7)), float) / 255; yy, xx = np.mgrid[0:C, 0:C] / C; w = .5 + .5 * np.sin(np.arctan2(yy - .5, xx - .5) * 3 + np.hypot(xx - .5, yy - .5) * 46 + sem); o[..., 0] = (np.clip((1 - m) * 1.5, 0, 1) * .85 + (w > .93) * .5 * (m > .7)).clip(0, 1) * 255; return o.astype('u1')

FICHAS = [lambda: cacho(1), lambda: cacho(2, raio=.30, bolas=12), lambda: cacho(5, raio=.35, bolas=17, rb=.10), lambda: cacho(9, folha=True, bolas=16, rb=.12),
          lambda: capim(11), lambda: capim(12, 18, .55, .020), lambda: capim(13, 20, .72, .015, .6, flor=5), lambda: capim(14, 12, .45, .013, .5, pincel=4),
          lambda: moita(21), lambda: samambaia(22), lambda: petalas(23), lambda: capim(24, 34, .92, .012, 1.1),
          lambda: respingo(31), lambda: respingo(32, 34, .16), lambda: respingo(33, 18, .24), lambda: respingo(37, 46, .10)]
if __name__ == '__main__':
    o = np.zeros((4 * C, 4 * C, 4), 'u1')
    for i, f in enumerate(FICHAS):
        q = f(); q[[0, -1]] = 0; q[:, [0, -1]] = 0
        if i in (4, 5, 6, 7, 8, 9, 11): q[-3:-1] = q[-4]
        o[i // 4 * C:i // 4 * C + C, i % 4 * C:i % 4 * C + C] = q
    Image.fromarray(o, 'RGBA').save(os.path.join(AQUI, '../../assets/environments/folhas.png')); print('folhas', o.shape)
