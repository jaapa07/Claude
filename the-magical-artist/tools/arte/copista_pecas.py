"""Peças soltas do Kellan e do Copiador: o livro (fechado e aberto, o mesmo nos dois: é uma pista) e a gola de pergaminho escrita.
Medidas no quadro do desenho (832 x 1216, y para baixo vira negativo). Cada peça: dict(p, n, uv, f); a folha de tinta é uma só (1024)."""
import cv2
import numpy as np
from aidan import normais, uni
from copista import frente
from malha import curva
from scipy import ndimage as nd
R = np.random.default_rng(7)

def letra(im, x, y, t, cor):
    """Letra inventada, de pincel: dois a quatro traços que engrossam e afinam."""
    for _ in range(R.integers(2, 5)):
        a = R.uniform(-.42, .42, 2); g = R.choice([0, np.pi / 2, .9, 2.2]) + R.normal(0, .15); b = np.clip(a + np.array([np.cos(g), np.sin(g)]) * R.uniform(.35, .8), -.5, .5)
        for k in np.linspace(0, 1, 14): q = a + (b - a) * k; cv2.circle(im, (int((x + q[0] * t) * 8), int((y + q[1] * t) * 8)), int(t * 8 * (.075 * np.sin(np.pi * min(k * 1.5 + .15, 1)) + .012)), cor, -1, cv2.LINE_AA, 3)

def papel(h, w, s):
    r = np.random.default_rng(s); f = sum(cv2.resize(r.random((max(2, h // c), max(2, w // c))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) * p for c, p in ((90, .5), (24, .3), (4, .2)))
    yy, xx = np.mgrid[0:h, 0:w]; b = np.minimum(np.minimum(xx, w - xx), np.minimum(yy, h - yy)); return np.ascontiguousarray(np.array([.90, .82, .65]) * (.78 + .30 * f)[..., None] * (1 - .38 * np.exp(-b / 9.))[..., None]).astype(np.float32)

def folha():
    """Tinta: páginas (0..512 x 2, 0..640), capa (640..1024, 0..320), pergaminho (640..800, tudo) e borda das páginas (800..832). Devolve a cor e o que brilha."""
    I = np.zeros((1024, 1024, 3), np.float32); G = np.zeros((1024, 1024), np.float32); tinta = (.12, .07, .20)
    for l in (0, 1):
        P = papel(640, 512, l + 1); M = np.zeros((640, 512), np.float32)
        if l:                                                                  # à direita, um desenho: o enso do Copiador, com o olho dentro
            for k in np.linspace(0, 1, 260): a = -1.2 + k * 5.7; cv2.circle(M, (int(256 + 150 * np.cos(a)), int(300 + 150 * np.sin(a))), int(3 + 15 * np.sin(np.pi * min(1, k * 1.3 + .1)) ** 2), 1., -1, cv2.LINE_AA)
            cv2.ellipse(M, (256, 300), (92, 44), 0, 0, 360, 1., 7, cv2.LINE_AA); cv2.circle(M, (256, 300), 27, 1., -1, cv2.LINE_AA)
            for x in range(90, 440, 44): letra(M, x, 545, 34, 1.)
        else:
            for x in range(80, 460, 54):
                for y in range(70, 590, 46): letra(M, x, y, 36, 1.) if R.random() > .06 else None
        I[:640, l * 512:l * 512 + 512] = P * (1 - M[..., None]) + np.array(tinta) * M[..., None]; G[:640, l * 512:l * 512 + 512] = M
    P = papel(160, 1024, 5); M = np.zeros((160, 1024), np.float32)
    for x in range(40, 1000, 72): letra(M, x, 80, 92, 1.); letra(M, x, 80, 80, 1.)
    I[640:800] = P * (1 - M[..., None]) + np.array(tinta) * M[..., None]; G[640:800] = M * .55; I[640:800][:13] = I[640:800][-13:] = (.62, .43, .17)
    I[800:832] = np.array([.80, .72, .56]) * (.72 + .28 * R.random((32, 1)))[..., None]
    C = np.zeros((192, 1024, 3), np.float32); C[:] = (.17, .10, .30); C *= (.85 + .3 * cv2.GaussianBlur(R.random((192, 1024)).astype(np.float32), (0, 0), 2) - .0)[..., None]; g = (.84, .62, .25)
    for x0, x1 in ((0, 300), (300, 340), (340, 640)): cv2.rectangle(C, (x0 + 8, 8), (x1 - 8, 183), g, 4, cv2.LINE_AA)
    for cx in (150, 490):
        cv2.circle(C, (cx, 96), 52, g, 6, cv2.LINE_AA); cv2.ellipse(C, (cx, 96), (34, 16), 0, 0, 360, g, 4, cv2.LINE_AA); cv2.circle(C, (cx, 96), 10, (.75, .35, 1.), -1, cv2.LINE_AA); cv2.circle(G[832:], (cx, 96), 11, 1., -1, cv2.LINE_AA)
        for sx in (-1, 1):
            for sy in (-1, 1): cv2.fillPoly(C, [np.array([(cx + sx * 142, 96 + sy * 88), (cx + sx * 108, 96 + sy * 88), (cx + sx * 142, 96 + sy * 54)])], g, cv2.LINE_AA)
    I[832:] = C; return np.clip(I, 0, 1), np.clip(G, 0, 1)

def grade(P, u0, v0, u1, v1):
    """P (nv, nu, 3) vira malha com a janela da folha (em pontos)."""
    a, b = P.shape[:2]; U, V = np.meshgrid(np.linspace(u0, u1, b), np.linspace(v0, v1, a)); i = np.arange((a - 1) * b).reshape(a - 1, b)[:, :-1].ravel(); F = np.concatenate([np.stack([i, i + b, i + 1], 1), np.stack([i + 1, i + b, i + b + 1], 1)])
    return P.reshape(-1, 3).astype(float), np.stack([U, V], -1).reshape(-1, 2) / 1024, F
def junta(l):
    o = dict(p=[], n=[], uv=[], f=[]); n = 0
    for p, uv, f in l: o['p'].append(p); o['uv'].append(uv); o['f'].append(f + n); o['n'].append(normais(p, f)); n += len(p)
    return {k: np.concatenate(v) for k, v in o.items()}
def gira(p, x=0, y=0, z=0):
    x, y, z = np.radians([x, y, z]); c, s = np.cos, np.sin; X = np.array([[1, 0, 0], [0, c(x), -s(x)], [0, s(x), c(x)]]); Y = np.array([[c(y), 0, s(y)], [0, 1, 0], [-s(y), 0, c(y)]]); Z = np.array([[c(z), -s(z), 0], [s(z), c(z), 0], [0, 0, 1]]); return p @ (Z @ Y @ X).T
def poe(g, em, **rot): g = dict(g); g['p'] = gira(g['p'], **rot) + em; g['n'] = normais(g['p'], g['f']); return g
def lado(A, B, *uv): return grade(np.stack([A, B]), *uv)

def aberto(w=74, h=100, e=9):
    """Livro aberto, de frente para +z: páginas arqueadas, miolo com espessura e capa."""
    t = np.linspace(0, 1, 11); y = np.array([h / 2, -h / 2]); l = []; z = lambda t: e + 13 * np.sin(np.pi * np.minimum(t * 1.15, 1)) ** .8 * (1 - .35 * t) - 6 * (1 - t) ** 6 + 5 * t
    for s in (-1, 1):
        topo = np.array([[(s * a * w, b, z(a)) for a in t[::s]] for b in y]); base = np.array([[(s * a * w, b, 5 * a) for a in t[::s]] for b in y]); l.append(grade(topo, 0 if s < 0 else 512, 0, 512 if s < 0 else 1024, 640))
        l += [lado(base[0], topo[0], 0, 801, 512, 831), lado(topo[1], base[1], 0, 801, 512, 831)]; k = 0 if s < 0 else -1; q = [topo[:, k], base[:, k]]; l.append(lado(*(q if s > 0 else q[::-1]), 0, 801, 400, 831))
    t = np.linspace(-1, 1, 13); capa = np.array([[(a * (w + 5), b * 1.07, 5 * abs(a) - 1.5) for a in t[::-1]] for b in y]); l.append(grade(capa, 0, 832, 640, 1024)); l.append(grade(capa[:, ::-1] + [0, 0, 1.2], 20, 850, 21, 851)); return junta(l)

def fechado(w=60, h=82, e=9):
    """Livro fechado: capa, lombada (x menor), contracapa e as páginas nos três lados."""
    y = [h / 2, -h / 2]; f = lambda x0, x1, z0, z1, d=0: np.array([[(x0, b * (1 - d), z0), (x1, b * (1 - d), z1)] for b in y]); x = w / 2; l = [grade(f(-x, x, e, e), 0, 832, 300, 1024), grade(f(-x, -x, -e, e), 300, 832, 340, 1024), grade(f(x, -x, -e, -e), 340, 832, 640, 1024), grade(f(x, -x, e - 1.5, e - 1.5), 20, 850, 21, 851), grade(f(-x, x, 1.5 - e, 1.5 - e), 20, 850, 21, 851)]
    x -= 3; a, b, k = h / 2 - 3, -h / 2 + 3, e - 1.5; q = lambda *P: lado(np.array(P[:2], float), np.array(P[2:], float), 0, 801, 400, 831); l += [q((x, a, k), (x, b, k), (x, a, -k), (x, b, -k))[:2] + (np.array([[1, 2, 0], [3, 2, 1]]),), q((-x, a, -k), (x, a, -k), (-x, a, k), (x, a, k)), q((-x, b, k), (x, b, k), (-x, b, -k), (x, b, -k))]; return junta(l)

def gola(v, f, eixo, larg, folga=4.):
    """Tira de pergaminho em volta do pescoço, encostada no corpo: na frente pelo relevo de frente, atrás pelo de costas."""
    z = [cv2.GaussianBlur(nd.maximum_filter(np.where(frente(v, f, s, 1) < -1e8, -1e3, frente(v, f, s, 1)), 9).astype(np.float32), (0, 0), 5) for s in (1, -1)]; l = []
    for s, pts in zip((1, -1), eixo):
        e = curva(np.array(pts, float), 40); d = uni(np.gradient(e, axis=0)); n = np.stack([-d[:, 1], d[:, 0]], 1); n = np.where((n[:, 1:] < 0), -n, n); T = np.linspace(-.5, .5, 6)
        P = np.array([[(q[0], -q[1], (z[0 if s > 0 else 1][int(np.clip(q[1], 0, 1230)), int(np.clip(q[0], 0, 830))] + folga + 2.5 * np.cos(t * np.pi)) * s) for q in e + n * larg * t] for t in T]); P[..., 2] = nd.gaussian_filter1d(P[..., 2], 1.5, 1); g = grade(P, 0, 643, 1024, 797); fr = (normais(g[0], g[2])[:, 2] * s).mean() > 0
        l += [(g[0], g[1], g[2] if fr else g[2][:, ::-1]), (g[0] - [0, 0, 1.4 * s], g[1], g[2][:, ::-1] if fr else g[2])]
    return junta(l)

CX, TX, TY, TS = 429., 356., 40., 146.                                                # meio do rosto e a janela da tinta da máscara (quadro)
def orelha(s, n=9, m=9):
    """Os dois lados da orelha da raposa, da base à ponta."""
    d = curva(np.array([(9, 95), (13, 74), (31, 47)], float), n); f = curva(np.array([(43, 104), (45, 76), (31, 47)], float), n); return d * [s, 1] + [CX, 0], f * [s, 1] + [CX, 0]

def mascara(raposa=False):
    """Máscara inteira do Kellan: casca com nariz, sobrancelha e boca de leve, borda grossa. O cabelo cai por cima dela."""
    a = np.linspace(0, 2 * np.pi, 49); r = np.linspace(0, 1, 15); cy = 126.; ca, sa = np.cos(a), np.sin(a)
    bx = 43 * np.sign(ca) * np.abs(ca) ** .92 * np.where(sa > 0, 1 - .42 * np.clip(sa, 0, 1) ** 2.2, 1 - .10 * np.clip(-sa, 0, 1) ** 2); by = np.where(sa > 0, 55 * sa, 41 * np.sign(sa) * np.abs(sa) ** .85); X = CX + r[:, None] * bx; Y = cy + r[:, None] * by
    g = lambda x0, y0, sx, sy: np.exp(-((X - CX - x0) / sx) ** 2 - ((Y - y0) / sy) ** 2)
    Z = 150.5 - .0075 * np.clip(Y - 112, 0, None) ** 2 - .004 * np.clip(112 - Y, 0, None) ** 2 - 40 * (np.abs(X - CX) / 43) ** 2.3 + 8 * g(0, 139, 5.5, 9) + 4.5 * g(0, 127, 4, 14) + 2.2 * (g(-18, 112, 15, 4) + g(18, 112, 15, 4)) - 3.2 * (g(-18, 121, 10, 5) + g(18, 121, 10, 5)) + 2 * g(0, 156, 11, 2.6) + 1.6 * g(0, 162, 8, 2.4) + 2.5 * g(0, 173, 9, 6)
    if raposa: Z = Z + 9 * g(0, 149, 15, 13) + 4 * g(0, 144, 6, 6)
    P = np.stack([X, -Y, Z], -1); uv = np.stack([(X - TX) / TS, (Y - TY) / TS], -1).reshape(-1, 2); p, _, f = grade(P, 0, 0, 1, 1); f = f if normais(p, f)[:, 2].mean() > 0 else f[:, ::-1]; n0 = len(p); i = np.arange(n0 - 49, n0 - 1); fr = P[-1]; tr = fr - [0, 0, 5.]
    b = np.concatenate([fr, tr]); m = 49; j = np.arange(m - 1); bf = np.concatenate([np.stack([j, j + 1, j + m], 1), np.stack([j + 1, j + m + 1, j + m], 1)]); nb = normais(b, bf); bf = bf if ((b[:, 0] - CX) * nb[:, 0]).mean() > 0 else bf[:, ::-1]; beira = np.full((len(b), 2), .012)
    l = [(p, uv, f), (b, beira, bf), (p - [0, 0, 5.], np.full((len(p), 2), .03), f[:, ::-1])]
    if raposa:
        for s in (-1, 1):
            d, f = orelha(s); t = np.linspace(0, 1, len(d))[:, None]; u = np.linspace(0, 1, 9)[None]; xy = d[:, None] * (1 - u[..., None]) + f[:, None] * u[..., None]; z = 146 + 9 * t - 9 * np.sin(np.pi * u) * (1 - t) ** .6 - 5 * u; Q = np.stack([xy[..., 0], -xy[..., 1], z], -1)
            uvo = np.stack([(xy[..., 0] - TX) / TS, (xy[..., 1] - TY) / TS], -1).reshape(-1, 2); p, _, g_ = grade(Q, 0, 0, 1, 1); g_ = g_ if normais(p, g_)[:, 2].mean() > 0 else g_[:, ::-1]; e = 4.5 * (1 - .6 * t[:, :1] * np.ones_like(u)).reshape(-1, 1) * [0, 0, 1.]; l += [(p, uvo, g_), (p - e, np.tile([.985, .985], (len(p), 1)), g_[:, ::-1])]
            for lado_ in (0, -1):
                h = np.concatenate([Q[:, lado_], Q[:, lado_] - e.reshape(Q.shape)[:, lado_]]); m = len(Q); j = np.arange(m - 1); hf = np.concatenate([np.stack([j, j + 1, j + m], 1), np.stack([j + 1, j + m + 1, j + m], 1)]); fora = Q[:, lado_].mean(0) - Q[:, 4].mean(0); hf = hf if normais(h, hf).mean(0) @ fora > 0 else hf[:, ::-1]; l.append((h, np.full((len(h), 2), .008), hf))
    return junta(l)

def tinta_mascara(tipo, S=1024):
    """A pintura da máscara; devolve a cor e o que brilha (os olhos)."""
    k = S / TS * 2; N = S * 2; P = lambda x, y: (int((CX + x - TX) * k), int((y - TY) * k)); base, risco, ouro = dict(porcelana=((.93, .91, .88), (.16, .13, .34), (.86, .63, .24)), laca=((.105, .085, .17), (.86, .63, .24), (.86, .63, .24)), raposa=((.94, .92, .88), (.66, .10, .14), (.86, .63, .24)))[tipo]
    I = np.zeros((N, N, 3), np.float32); I[:] = base; yy, xx = np.mgrid[0:N, 0:N] / k; xx += TX - CX; yy += TY; g = lambda x0, y0, sx, sy: np.exp(-((xx - x0) / sx) ** 2 - ((yy - y0) / sy) ** 2).astype(np.float32)
    so = .20 * (g(-18, 121, 14, 7) + g(18, 121, 14, 7)) + .16 * (g(-6, 140, 3, 7) + g(6, 140, 3, 7)) + .16 * g(0, 147, 6, 2.2) + .18 * g(0, 166, 9, 2.6) + .20 * np.clip((np.abs(xx) - 24) / 22, 0, 1) ** 1.5 + .16 * np.clip((yy - 160) / 24, 0, 1); I *= (1 - so)[..., None] * np.array([1., .97, 1.]) ** (so[..., None] * 8); I += (.05 if tipo != 'laca' else .10) * (g(0, 134, 2.2, 12) + g(-10, 100, 12, 5) + .7 * g(20, 146, 8, 7))[..., None]
    def traco(pts, larg, cor, n=160):
        e = curva(np.array(pts, float), n); w = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(larg)), larg)
        for (x, y), r in zip(e, w): cv2.circle(I, P(x, y), max(1, int(r * k)), cor, -1, cv2.LINE_AA)
    if tipo == 'raposa':
        for s in (-1, 1): traco([(s * 7, 108), (s * 18, 103), (s * 32, 106)], [.3, 2.2, .2], risco); traco([(s * 36, 134), (s * 26, 139), (s * 14, 141)], [.2, 1.5, .2], risco); traco([(s * 37, 141), (s * 28, 146), (s * 18, 148)], [.2, 1.3, .2], risco)
        traco([(0, 91), (0, 99), (0, 108)], [.2, 2.4, .2], risco); traco([(-5, 143.5), (0, 146), (5, 143.5)], [.6, 2.6, .6], (.13, .10, .16)); traco([(0, 148), (0, 155)], [.4, .3], (.30, .12, .20))
        for s in (-1, 1): traco([(s * 6, 126), (s * 14, 116.5), (s * 24, 114.5), (s * 36, 110)], [.5, 1.5, 1.6, .1], risco); traco([(s * 3, 112), (s * 6, 104)], [.1, .9], ouro); traco([(s * 24, 168), (s * 16, 172), (s * 9, 171)], [.1, 1., .1], ouro)
        for s in (-1, 1):
            d, f = orelha(s, 40); e_ = np.concatenate([d, f[::-1]]) - [CX, 0]; c_ = e_.mean(0); cv2.polylines(I, [np.array([P(*x) for x in e_])], False, ouro, int(2.2 * k), cv2.LINE_AA); cv2.fillPoly(I, [np.array([P(*x) for x in (e_ - c_) * [.58, .66] + c_ + [0, 3]])], (.60, .10, .15), cv2.LINE_AA)
    else:
        a = np.linspace(-2.2, 3.35, 14); traco([(18 + 17.5 * np.cos(t), 122 + 17.5 * np.sin(t)) for t in a], [.3, 1.4, 2.5, 2.7, 1.8, .9, .25], risco)                     # o círculo de tinta em volta de um olho
        traco([(-18, 129), (-18.5, 140), (-17.5, 156)], [1.7, 1.1, .1], (.62, .11, .16)); traco([(-8, 108), (-19, 104), (-31, 109)], [.3, 1.4, .1], risco)
        for l_ in ([(-13, 86), (-9, 93), (-12, 99), (-4, 107), (-5, 113)], [(-12, 99), (-19, 101), (-24, 98)], [(-4, 107), (3, 104), (6, 98)], [(24, 172), (17, 164), (19, 157), (11, 152)], [(19, 157), (27, 155), (32, 149)]): e = curva(np.array(l_, float), 30); [cv2.line(I, P(*e[i]), P(*e[i + 1]), ouro, int((.85 - .5 * i / 30) * k), cv2.LINE_AA) for i in range(29)]
    traco([(-10, 159), (-4, 158.4), (0, 159.4), (4, 158.4), (10, 159)], [.15, .8, .7, .8, .15], (.30, .12, .20) if tipo != 'laca' else ouro)
    G = np.zeros((N, N), np.float32)
    for s in (-1, 1):
        o = curva(np.array([(s * 8, 125.5), (s * 14, 119), (s * 22, 116.8), (s * 30, 117), (s * 24, 123.5), (s * 16, 126.2), (s * 8, 125.5)], float), 70); q = np.array([P(*x) for x in o]); m = np.zeros((N, N), np.float32); cv2.fillPoly(m, [q], 1., cv2.LINE_AA)
        d = np.hypot(xx - s * 18.5, yy - 121)[..., None]; ir = np.where(d < 1.3, (.10, .03, .16), np.array([.72, .42, 1.]) * (1.12 - .10 * d)); fu = np.where(d < 4.6, ir, (.05, .03, .09)); fu = np.where(np.hypot(xx - s * 18.5 + 1.4, yy - 119.6)[..., None] < 1., 1., fu); I = np.ascontiguousarray(I * (1 - m[..., None]) + fu * m[..., None]).astype(np.float32); G = np.maximum(G, m * (np.abs(d[..., 0] - 2.9) < 1.7)); cv2.polylines(I, [q], True, ouro if tipo == 'laca' else (.10, .07, .16), int(.9 * k), cv2.LINE_AA)
    t = np.linspace(0, 2 * np.pi, 200); ca, sa = np.cos(t), np.sin(t); bx = 43 * np.sign(ca) * np.abs(ca) ** .92 * np.where(sa > 0, 1 - .42 * np.clip(sa, 0, 1) ** 2.2, 1 - .10 * np.clip(-sa, 0, 1) ** 2); by = np.where(sa > 0, 55 * sa, 41 * np.sign(sa) * np.abs(sa) ** .85); cv2.polylines(I, [np.array([P(x * .985, 126 + y * .985) for x, y in zip(bx, by)])], True, ouro, int(2.1 * k), cv2.LINE_AA)
    I = cv2.resize(I, (S, S), interpolation=cv2.INTER_AREA); G = cv2.resize(G, (S, S), interpolation=cv2.INTER_AREA); n = S // 50; I[:n * 2, :n] = ouro; I[n:n * 3, n:n * 3] = (.12, .10, .16); I[:S // 8, int(S * .92):] = risco; I[:n * 1, :n * 1] = ouro; I[-n * 2:, -n * 2:] = base; return np.clip(I, 0, 1), G

def cordao(v, k, y=121):
    """O cordão vermelho que segura a máscara: dá a volta por cima do cabelo e termina num laço atrás."""
    from scipy.spatial import ConvexHull
    a = v[(k == 1) & (np.abs(v[:, 1] + y) < 9)][:, [0, 2]]; c = np.array([CX, 70.]); h = a[ConvexHull(a).vertices]; h = h[np.argsort(np.arctan2(h[:, 0] - c[0], -(h[:, 1] - c[1])))]; an = np.arctan2(h[:, 0] - c[0], -(h[:, 1] - c[1])); ra = np.hypot(*(h - c).T); t = np.linspace(-2.25, 2.25, 60); r = nd.gaussian_filter1d(np.interp(t, an, ra, period=2 * np.pi), 1.2) + 1.6
    e = np.stack([c[0] + r * np.sin(t), -y + 3 * np.cos(t / 1.5), c[1] - r * np.cos(t)], 1); e[0] = (CX - 41, -y, 112); e[-1] = (CX + 41, -y, 112); l = []
    def tubo(e, w):
        d = uni(np.gradient(e, axis=0)); u = uni(np.cross(d, [0, 1., .01])); o = np.cross(d, u); b = np.linspace(0, 2 * np.pi, 7); w = np.broadcast_to(w, len(e))[:, None, None]; p, _, f = grade(e[:, None] + (u[:, None] * np.cos(b)[:, None] + o[:, None] * np.sin(b)[:, None]) * w, 0, 0, 1, 1); no = normais(p, f); f = f if (no * (p - np.repeat(e, 7, 0))).sum() > 0 else f[:, ::-1]; l.append((p, np.full((len(p), 2), .5), f))
    tubo(e, 1.5); m = e[30] - [0, 0, 1.5]
    for s in (-1, 1): tubo(m + curva(np.array([(0, 0, 0), (s * 9, 7, -4), (s * 15, 1, -4), (s * 8, -4, -4), (0, 0, -1)], float), 16), 1.3); tubo(m + curva(np.array([(0, 0, 0), (s * 4, -14, -5), (s * 9, -34, -6), (s * 7, -58, -9)], float), 14), np.linspace(1.2, 1.9, 14))
    return junta(l)

def cajado():
    """A haste do Copiador, de madeira torta com nós; o cristal é o do desenho."""
    t = np.linspace(0, 1, 44); y = 470 + 725 * t; e = np.stack([np.interp(y, [470, 600, 1195], [133, 142, 194]) + 2.2 * np.sin(t * 19), -y, np.interp(y, [470, 600, 900, 1195], [108, 112, 104, 104]) + 2 * np.sin(t * 13 + 1)], 1); w = 6.2 + 1.2 * np.sin(t * 31) * np.sin(t * 7) + 3.4 * sum(np.exp(-((t - c) / .012) ** 2) for c in (.03, .30, .47, .71, .90)) - 2.5 * t ** 6
    d = uni(np.gradient(e, axis=0)); u = uni(np.cross(d, [0, 0, 1.])); o = np.cross(d, u); b = np.linspace(0, 2 * np.pi, 9); p, uv, f = grade(e[:, None] + (u[:, None] * np.cos(b)[:, None] + o[:, None] * np.sin(b)[:, None]) * w[:, None, None], 0, 0, 1024, 1024); no = normais(p, f); f = f if (no * (p - np.repeat(e, 9, 0))).sum() > 0 else f[:, ::-1]; return junta([(p, uv, f)])
def tinta_cajado():
    n = np.random.default_rng(4).normal(size=(256, 64)).astype(np.float32); a = cv2.GaussianBlur(n, (0, 0), sigmaX=1.6, sigmaY=14); a = a / a.std(); y = np.linspace(0, 1, 256)[:, None]; T_ = np.array([.27, .21, .30]) * (1 + .22 * a)[..., None]
    for c in (.03, .30, .47, .71, .90): T_ = T_ * (1 - .55 * np.exp(-((y - c - .014) / .008) ** 2))[..., None] + np.array([.62, .45, .20]) * (.5 * np.exp(-((y - c) / .007) ** 2))[..., None]
    return np.clip(T_, 0, 1).astype(np.float32)

def pecas(nome, v, f, k=None, tipo='raposa'):
    m = lambda x, y, r=14: np.median(v[(np.abs(v[:, 0] - x) < r) & (np.abs(v[:, 1] + y) < r), 2])
    if nome == 'kellan': return dict(livro=poe(fechado(70, 96, 11), [252, -708, m(278, 655) + 6], y=-16, z=-9), mascara=mascara(tipo == 'raposa'), cordao=cordao(v, k))
    return dict(cajado=cajado(), livro=poe(aberto(), [672, -505, m(672, 600) + 18], x=-24, y=-14, z=5), gola=gola(v, f, ([(338, 222), (352, 268), (385, 308), (418, 322), (451, 308), (484, 268), (498, 222)], [(338, 222), (370, 246), (418, 254), (466, 246), (498, 222)]), 30))
