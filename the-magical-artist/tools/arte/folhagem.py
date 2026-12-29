"""folhas.png: cartões de folhagem e respingos (grade 4x4). r = claridade, g = parte de tinta/galho, b = sorteio por pétala, a = recorte.
O jogo pinta cada cartão com uma rampa de três cores."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__)); C, S = 512, 2; T = C * S; LUZ = np.array([-.55, -.83])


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

# ================================================================ copas pintadas: centenas de toques curtos de pincel, do escuro para o claro
from numba import njit
@njit(fastmath=True)
def _toques(im, X, Y, A, L, R, V, G, S, bico):
    """Cada toque é uma folha/pétala macia. im: [tom, parte, sorteio, recorte]."""
    H, W = im.shape[:2]
    for i in range(len(X)):
        ca, sa = np.cos(A[i]), np.sin(A[i]); e = int(max(L[i], R[i]) + 2)
        for dy in range(-e, e + 1):
            y = int(Y[i]) + dy
            if y < 1 or y >= H - 1: continue
            for dx in range(-e, e + 1):
                x = int(X[i]) + dx
                if x < 1 or x >= W - 1: continue
                fx, fy = x - X[i], y - Y[i]; u = (fx * ca + fy * sa) / L[i]; v = (-fx * sa + fy * ca) / R[i]
                if abs(u) >= 1.: continue
                w = (1. - u * u)**.5 * (1. - bico * max(u, 0.)); d = (w - abs(v)) * R[i]
                if d <= 0: continue
                a = min(1., d / 1.1); t = V[i] + .07 * u - .05 * v
                im[y, x, 0] += (t - im[y, x, 0]) * a; im[y, x, 1] += (G[i] - im[y, x, 1]) * a; im[y, x, 2] += (S[i] - im[y, x, 2]) * a; im[y, x, 3] = max(im[y, x, 3], a)

def copa_pintada(sem, tufos=11, raio=.30, comp=(5.5, 10.), larg=(.40, .62), bico=.25, n=1500, espalha=.10, achata=.86, galhos=5, luz=LUZ):
    """Tufo de copa com silhueta irregular: vários volumes, cada um com o seu lado de luz, e folhas soltas nas bordas."""
    g = np.random.default_rng(sem); im = np.zeros((C, C, 4)); im[..., 2] = .5; k = C / 512
    a = np.arange(tufos) * 2.39996 + g.random() * 6; r = np.sqrt((np.arange(tufos) + .3) / tufos); P = np.stack([.5 + raio * r * np.cos(a) * 1.12, .5 + raio * r * np.sin(a) * achata], 1) + g.normal(0, .02, (tufos, 2)); Rk = g.uniform(.105, .165, tufos) * (1.15 - .35 * r)
    for _ in range(galhos):
        t = np.linspace(0, 1, 40); an = g.uniform(0, 6.28); d = np.array([np.cos(an), np.sin(an) * achata]); q = np.array([.5, .54]) + np.outer(t * raio * 1.15, d) + np.outer(np.sin(t * 5 + an) * .012, [d[1], -d[0]]); _toques(im, q[:, 0] * C, q[:, 1] * C, np.full(40, np.arctan2(d[1], d[0])), np.full(40, 7. * k), 3.2 * k * (1.2 - t), np.full(40, .20), np.ones(40), np.zeros(40), 0.)
    ordem = np.argsort(P @ luz)                                               # os volumes voltados para a luz ficam na frente
    for camada, (tom0, amp, fr) in enumerate(((.10, .16, .34), (.30, .30, .40), (.46, .42, .26))):
        for i in ordem:
            m = int(n * fr / tufos); u = g.normal(size=(m, 2)); u = u / np.linalg.norm(u, axis=1, keepdims=True) * np.sqrt(g.random(m))[:, None] * (1.12 - .16 * camada); solto = g.random(m) < espalha; u[solto] *= g.uniform(1.05, 1.5, solto.sum())[:, None]
            c = P[i] + (np.array(luz) * .16 * camada * Rk[i]) + u * Rk[i] * [1.08, .92]; l = (u @ np.array(luz)); l2 = ((c - .5) / raio) @ np.array(luz); tom = tom0 + amp * (.55 * np.clip(l * .8 + .5, 0, 1) + .45 * np.clip(l2 * .5 + .5, 0, 1)) + g.normal(0, .032, m)
            if camada: q = l + .55 * l2 + g.normal(0, .22, m) > -.62 + .42 * camada; c, tom, u = c[q], tom[q], u[q]
            m = len(c); L = g.uniform(*comp, m) * k * (1.12 - .1 * camada); _toques(im, c[:, 0] * C, c[:, 1] * C, np.arctan2(u[:, 1], u[:, 0]) + g.normal(0, .9, m), L, L * g.uniform(*larg, m), tom, np.zeros(m), g.random(m), bico)
    o = im.clip(0, 1); return (o * 255).astype('u1')

def pinho_pintado(sem):
    """Nuvem de pinheiro: agulhas curtas em leques, chata embaixo e arredondada em cima."""
    g = np.random.default_rng(sem); im = np.zeros((C, C, 4)); im[..., 2] = .5; k = C / 512; t = np.linspace(0, 1, 60); _toques(im, (.12 + .76 * t) * C, (.60 + .02 * np.sin(t * 9)) * C, 0 * t, np.full(60, 8. * k), 4.5 * k * np.sin(np.pi * t.clip(.08, .92)) + .8, np.full(60, .16), np.ones(60), 0 * t, 0.)
    for camada, (tom, q) in enumerate(((.14, 330), (.36, 330), (.58, 260), (.80, 120))):
        x = g.uniform(-1, 1, q); topo = .60 - .30 * np.sqrt(np.maximum(1 - (x * 1.02)**2, 0)) * (.80 + .20 * np.sin(x * 7 + sem) ); f = g.random(q)**(1. + .5 * camada); y = topo + (.63 - topo) * f * (1 - .20 * camada); xx = .5 + x * .40
        for j in range(7): a = -np.pi / 2 + (j - 3) * .33 + x * .55 + g.normal(0, .12, q); L = g.uniform(9, 16, q) * k; _toques(im, (xx + np.cos(a) * L / C * .7) * C, (y + np.sin(a) * L / C * .7) * C, a, L, np.full(q, 1.75 * k), tom + g.normal(0, .05, q) + .04 * (j - 3) * -.4, np.zeros(q), g.random(q), .5)
    return (im.clip(0, 1) * 255).astype('u1')

def capim_pintado(sem, n=60, alt=.8, larg=5., dob=.7, flor=0, baixo=.16, abre=.42, espigas=0):
    """Touceira natural: lâminas finas e muitas, escuras no pé e claras na ponta."""
    g = np.random.default_rng(sem); im = np.zeros((C, C, 4)); im[..., 2] = .5; k = C / 512; ordem = np.argsort(g.random(n))
    for i in range(n):
        x = g.normal(0, .42); x = np.clip(x, -1, 1); h = alt * g.uniform(.45, 1.) * (1 - .35 * x * x); m = 46; t = np.linspace(0, 1, m); a = -np.pi / 2 + x * abre + g.normal(0, .08) + dob * (x * .8 + g.normal(0, .45)) * t**1.5; q = np.array([.5 + x * .26, .985]) + np.cumsum(np.stack([np.cos(a), np.sin(a)], 1) * h / m, 0); f = i / n; tom = np.clip(baixo + (.34 + .46 * f) * t**.8 + g.normal(0, .035), 0, 1)
        _toques(im, q[:, 0] * C, q[:, 1] * C, a, np.full(m, h / m * C * 1.6), larg * k * g.uniform(.6, 1.15) * (1 - t)**.65 + .5, tom, np.zeros(m), np.full(m, g.random()), 0.)
    for i in range(flor):
        x = g.uniform(-.85, .85); h = alt * g.uniform(.62, 1.04); m = 40; t = np.linspace(0, 1, m); p0 = np.array([.5 + x * .16, .985]); p1 = np.array([.5 + x * .33, .985 - h]); q = p0 + np.outer(t, p1 - p0) + np.outer(np.sin(t * np.pi) * .012, [1, 0]); _toques(im, q[:, 0] * C, q[:, 1] * C, np.full(m, -np.pi / 2 + x * .2), np.full(m, h / m * C * 1.6), np.full(m, 1.5 * k), .25 + .3 * t, np.zeros(m), np.full(m, .5), 0.)
        r = g.uniform(8.5, 12.5) * k; an = g.random() * 6
        for j in range(5): b = an + 6.2832 * j / 5; _toques(im, np.array([p1[0] * C + np.cos(b) * r * .8]), np.array([p1[1] * C + np.sin(b) * r * .62]), np.array([b]), np.array([r]), np.array([r * .52]), np.array([.93 - .12 * (np.sin(b) > 0)]), np.array([.55]), np.array([.9]), .0)
        _toques(im, np.array([p1[0] * C]), np.array([p1[1] * C]), np.array([0.]), np.array([r * .36]), np.array([r * .30]), np.array([.50]), np.array([.55]), np.array([.1]), 0.)
    for i in range(espigas):
        x = g.uniform(-.8, .8); h = alt * g.uniform(.85, 1.12); m = 60; t = np.linspace(0, 1, m); a = -np.pi / 2 + x * .30 + (x * .8 + .25) * t**2.2; q = np.array([.5 + x * .16, .985]) + np.cumsum(np.stack([np.cos(a), np.sin(a)], 1) * h / m, 0); _toques(im, q[:, 0] * C, q[:, 1] * C, a, np.full(m, h / m * C * 1.6), np.full(m, 1.5 * k), .30 + .3 * t, np.zeros(m), np.full(m, .5), 0.)
        s = np.where(t > .66)[0]
        for z in range(5): b = a[s] + g.normal(0, .5, len(s)); _toques(im, q[s, 0] * C + g.normal(0, 3 * k, len(s)), q[s, 1] * C + g.normal(0, 3 * k, len(s)), b, np.full(len(s), 8. * k), np.full(len(s), 1.9 * k), .62 + .28 * g.random(len(s)), np.zeros(len(s)), g.random(len(s)), .4)
    return (im.clip(0, 1) * 255).astype('u1')

def moita_pintada(sem, flores=0):
    """Arbusto: vários volumes de folhas miúdas apoiados no chão, com ou sem flores."""
    g = np.random.default_rng(sem); im = np.zeros((C, C, 4)); im[..., 2] = .5; k = C / 512; T = [(.30, .74, .20), (.70, .75, .20), (.50, .62, .24), (.18, .86, .13), (.83, .87, .13), (.42, .82, .19), (.62, .84, .18)]
    for camada, (tom0, amp, q) in enumerate(((.08, .14, 260), (.26, .28, 230), (.44, .40, 130))):
        for x, y, r in T:
            u = g.normal(size=(q, 2)); u = u / np.linalg.norm(u, axis=1, keepdims=True) * np.sqrt(g.random(q))[:, None] * (1.08 - .10 * camada); c = np.array([x, y]) + u * r * [1., .82] + LUZ * .10 * r * camada; ok = c[:, 1] < .985; l = u @ LUZ; tom = tom0 + amp * np.clip(l * .7 + .5, 0, 1) + g.normal(0, .05, q)
            if camada: ok &= l + g.normal(0, .25, q) > -.45 + .40 * camada
            c, tom, u = c[ok], tom[ok], u[ok]; m = len(c); L = g.uniform(6, 11, m) * k; _toques(im, c[:, 0] * C, c[:, 1] * C, np.arctan2(u[:, 1], u[:, 0]) + g.normal(0, .8, m), L, L * g.uniform(.38, .55, m), tom, np.zeros(m), g.random(m), .45)
    for i in range(flores):
        x, y, r = T[g.integers(0, 5)]; p = np.array([x, y]) + g.normal(0, .42, 2) * r; r2 = g.uniform(13, 20) * k
        for j in range(26): b = g.random() * 6.28; d = np.sqrt(g.random()) * r2; _toques(im, np.array([p[0] * C + np.cos(b) * d]), np.array([p[1] * C + np.sin(b) * d * .85]), np.array([b]), np.array([5.2 * k]), np.array([3.6 * k]), np.array([np.clip(.72 - .24 * np.sin(b) * d / r2 + g.normal(0, .06), .3, 1)]), np.array([.55]), np.array([g.random()]), 0.)
    return (im.clip(0, 1) * 255).astype('u1')

def samambaia_pintada(sem):
    g = np.random.default_rng(sem); im = np.zeros((C, C, 4)); im[..., 2] = .5; k = C / 512
    for i, x in enumerate(sorted(g.uniform(-1, 1, 11), key=lambda v: -abs(v))):
        m = 44; t = np.linspace(0, 1, m); a = -np.pi / 2 + x * .62 + x * 1.05 * t**1.6 + g.normal(0, .06); h = g.uniform(.62, .84) * (1 - .18 * abs(x)); q = np.array([.5 + x * .06, .985]) + np.cumsum(np.stack([np.cos(a), np.sin(a)], 1) * h / m, 0); b0 = .20 + .30 * i / 11
        for s_ in (-1, 1): j = np.arange(4, m, 2); L = (27 * np.sin(np.pi * (t * .93 + .07).clip(0, 1))**.8 + 3)[j] * k; b = a[j] + s_ * 1.02; _toques(im, q[j, 0] * C + np.cos(b) * L * .8, q[j, 1] * C + np.sin(b) * L * .8, b, L, np.maximum(L * .17, 1.4 * k), b0 + .34 * t[j] + (.12 if s_ * x < 0 else 0) + g.normal(0, .03, len(j)), np.zeros(len(j)), np.full(len(j), g.random()), .55)
        _toques(im, q[:, 0] * C, q[:, 1] * C, a, np.full(m, h / m * C * 1.6), np.full(m, 1.6 * k), b0 + .1 + .2 * t, np.zeros(m), np.full(m, .5), 0.)
    return (im.clip(0, 1) * 255).astype('u1')

def petalas_soltas(sem, n=70):
    g = np.random.default_rng(sem); im = np.zeros((C, C, 4)); im[..., 2] = .5; k = C / 512; p = np.clip(.5 + g.normal(0, .19, (n, 2)), .05, .95); L = g.uniform(6, 11, n) * k; _toques(im, p[:, 0] * C, p[:, 1] * C, g.random(n) * 6.28, L, L * .55, g.uniform(.5, 1, n), np.zeros(n), g.random(n), .3); return (im.clip(0, 1) * 255).astype('u1')

FLOR = dict(comp=(4., 7.2), larg=(.70, .98), bico=0., espalha=.07)
FICHAS = [lambda: copa_pintada(1, tufos=10, raio=.29, n=3400, **FLOR), lambda: copa_pintada(2, tufos=13, raio=.32, n=4000, **FLOR), lambda: copa_pintada(5, tufos=13, raio=.32, n=2400, espalha=.07), lambda: pinho_pintado(9),
          lambda: capim_pintado(11, 70, .74), lambda: capim_pintado(12, 54, .50, 4.6, .9), lambda: capim_pintado(13, 50, .66, 4.2, .6, flor=7), lambda: capim(14, 12, .45, .013, .5, pincel=4),
          lambda: moita_pintada(21), lambda: samambaia_pintada(22), lambda: petalas_soltas(23), lambda: capim_pintado(24, 60, .84, 3.8, 1.1, espigas=7),
          lambda: respingo(31), lambda: respingo(32, 34, .16), lambda: moita_pintada(35, 13), lambda: respingo(37, 46, .10)]
if __name__ == '__main__':
    o = np.zeros((4 * C, 4 * C, 4), 'u1')
    for i, f in enumerate(FICHAS):
        q = f(); q[[0, -1]] = 0; q[:, [0, -1]] = 0
        if i in (4, 5, 6, 7, 8, 9, 11, 14): q[-6:-1] = q[-7]
        o[i // 4 * C:i // 4 * C + C, i % 4 * C:i % 4 * C + C] = q
    Image.fromarray(o, 'RGBA').save(os.path.join(AQUI, '../../assets/environments/folhas.png')); print('folhas', o.shape)
