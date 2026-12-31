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

def pecas(nome, v, f):
    m = lambda x, y, r=14: np.median(v[(np.abs(v[:, 0] - x) < r) & (np.abs(v[:, 1] + y) < r), 2])
    if nome == 'kellan': return dict(livro=poe(fechado(70, 96, 11), [252, -708, m(278, 655) + 6], y=-16, z=-9))
    return dict(livro=poe(aberto(), [672, -505, m(672, 600) + 18], x=-24, y=-14, z=5), gola=gola(v, f, ([(338, 222), (352, 268), (385, 308), (418, 322), (451, 308), (484, 268), (498, 222)], [(338, 222), (370, 246), (418, 254), (466, 246), (498, 222)]), 30))
