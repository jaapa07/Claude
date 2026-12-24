# Oficina dos moradores: esculpe com campos de distância, vira malha, abre as faces num mapa, pinta e coloca ossos.
# Só roda no computador de quem edita; o jogo usa o resultado pronto (js/moradores/*.js e img/moradores/*.jpg).
import numpy as np, base64, json, os
from math import dist
from numba import njit, prange
from skimage.measure import marching_cubes
import fast_simplification, xatlas
from scipy.ndimage import distance_transform_edt
from PIL import Image

F = np.float32
A3 = lambda *v: np.array(v, F)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * t
hexa = lambda c: np.array([(int(c[i:i + 2], 16) / 255) for i in (1, 3, 5)], F)
def L(c): return hexa(c) if isinstance(c, str) else np.asarray(c, F)

# ---------- ruído
@njit(cache=True, fastmath=True)
def _h(i, j, k):
    n = (i * 73856093 ^ j * 19349663 ^ k * 83492791) & 0xffffffff; n = ((n ^ (n >> 15)) * 2246822519) & 0xffffffff; n = ((n ^ (n >> 13)) * 3266489917) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff) / 65535.0
@njit(cache=True, parallel=True, fastmath=True)
def _rui(p):
    r = np.empty(len(p), np.float32)
    for a in prange(len(p)):
        x, y, z = p[a, 0] + 512., p[a, 1] + 512., p[a, 2] + 512.; i, j, k = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); u, v, w = x - i, y - j, z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); s = 0.
        for c in range(8):
            q, e, t = c & 1, (c >> 1) & 1, c >> 2; s += _h(i + q, j + e, k + t) * (u if q else 1 - u) * (v if e else 1 - v) * (w if t else 1 - w)
        r[a] = s
    return r
def rui(p, *f):
    f = f if len(f) == 3 else (f[0],) * 3; return _rui((p * A3(*f)).astype(F))
def fbm(p, f, n=3): return sum(rui(p + 7.3 * i, f * 2 ** i) * .5 ** i for i in range(n)) / sum(.5 ** i for i in range(n))
@njit(cache=True, parallel=True, fastmath=True)
def _cel(p):
    r = np.empty((len(p), 3), np.float32)
    for a in prange(len(p)):
        x, y, z = p[a, 0] + 512., p[a, 1] + 512., p[a, 2] + 512.; i, j, k = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); d1 = 9.; d2 = 9.; q = 0.
        for u in range(-1, 2):
            for v in range(-1, 2):
                for w in range(-1, 2):
                    I, J, K = i + u, j + v, k + w; d = (I + _h(I, J, K) - x) ** 2 + (J + _h(I + 31, J, K) - y) ** 2 + (K + _h(I, J + 57, K) - z) ** 2
                    if d < d1: d2 = d1; d1 = d; q = _h(I, J, K + 91)
                    elif d < d2: d2 = d
        r[a, 0] = np.sqrt(d1); r[a, 1] = np.sqrt(d2); r[a, 2] = q
    return r
def cel(p, *f):
    f = f if len(f) == 3 else (f[0],) * 3; return _cel((p * A3(*f)).astype(F)).T

# ---------- formas (todas devolvem distância aproximada, em metros)
def giro(rx=0, ry=0, rz=0):
    c, s = np.cos, np.sin; X = np.array([[1, 0, 0], [0, c(rx), -s(rx)], [0, s(rx), c(rx)]]); Y = np.array([[c(ry), 0, s(ry)], [0, 1, 0], [-s(ry), 0, c(ry)]]); Z = np.array([[c(rz), -s(rz), 0], [s(rz), c(rz), 0], [0, 0, 1]]); return (Y @ X @ Z).astype(F)
def elip(c, r, g=None):
    c, r = A3(*c), A3(*r); G = None if g is None else giro(*g)
    def f(p):
        q = p - c; q = q if G is None else q @ G; a = q / r; k0 = np.sqrt((a * a).sum(1)) + 1e-6; b = a / r; k1 = np.sqrt((b * b).sum(1)) + 1e-6; return k0 * (k0 - 1) / k1
    f.lim = (c, float(r.max())); return f
def cone(a, b, ra, rb):
    a, b = A3(*a), A3(*b); ba = b - a; l2 = F(ba @ ba); rr = F(ra - rb); a2 = l2 - rr * rr; il = 1 / l2
    def f(p):
        pa = p - a; y = pa @ ba; z = y - l2; x2 = ((pa * l2 - y[:, None] * ba) ** 2).sum(1); y2 = y * y * l2; z2 = z * z * l2; k = np.sign(rr) * rr * rr * x2
        d = (np.sqrt(np.maximum(x2 * a2 * il, 0)) + y * rr) * il - ra; m = np.sign(z) * a2 * z2 > k; d = np.where(m, np.sqrt(x2 + z2) * il - rb, d); return np.where(~m & (np.sign(y) * a2 * y2 < k), np.sqrt(x2 + y2) * il - ra, d)
    f.lim = ((a + b) / 2, float(np.sqrt(l2) / 2 + max(ra, rb))); return f
def caixa(c, h, r=.01, g=None):
    c, h = A3(*c), A3(*h) - r; G = None if g is None else giro(*g)
    def f(p):
        q = p - c; q = np.abs(q if G is None else q @ G) - h; return np.sqrt((np.maximum(q, 0) ** 2).sum(1)) + np.minimum(q.max(1), 0) - r
    f.lim = (c, float(np.linalg.norm(h) + 2 * r)); return f
def toro(c, R, r, g=None, s=(1, 1)): # anel deitado no plano xz; s achata o tubo em altura
    c = A3(*c); G = None if g is None else giro(*g); Rx, Rz = (R, R) if np.isscalar(R) else R
    def f(p):
        q = p - c; q = q if G is None else q @ G; k = np.sqrt((q[:, 0] / Rx) ** 2 + (q[:, 2] / Rz) ** 2) + 1e-6; return np.sqrt(((k - 1) * min(Rx, Rz)) ** 2 + (q[:, 1] / s[1]) ** 2) - r
    f.lim = (c, float(max(Rx, Rz) + r * max(s))); return f
def disco(c, R, h, r=.004, g=None):
    c = A3(*c); G = None if g is None else giro(*g); Rx, Rz = (R, R) if np.isscalar(R) else R
    def f(p):
        q = p - c; q = q if G is None else q @ G; k = np.sqrt((q[:, 0] / Rx) ** 2 + (q[:, 2] / Rz) ** 2) + 1e-6; a = (k - 1) * min(Rx, Rz) + r; b = np.abs(q[:, 1]) - h + r; return np.minimum(np.maximum(a, b), 0) + np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) - r
    f.lim = (c, float(max(Rx, Rz) + h)); return f
def torno(pts, c=(0, 0, 0), s=(1, 1), g=None, esp=.006): # casca de revolução: perfil (raio, altura)
    P = np.array(pts, F); c = A3(*c); G = None if g is None else giro(*g)
    def f(p):
        q = p - c; q = q if G is None else q @ G; x = np.sqrt((q[:, 0] / s[0]) ** 2 + (q[:, 2] / s[1]) ** 2); y = q[:, 1]; d = np.full(len(p), 9, F)
        for a, b in zip(P[:-1], P[1:]): e = b - a; t = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1]) / (e @ e), 0, 1); d = np.minimum(d, (x - a[0] - t * e[0]) ** 2 + (y - a[1] - t * e[1]) ** 2)
        return np.sqrt(d) - esp
    f.lim = (c, float(np.sqrt((P[:, 0] * max(s)) ** 2 + P[:, 1] ** 2).max() + esp)); return f
def cadeia(P, R): # tubo que passa por vários pontos
    fs = [cone(P[i], P[i + 1], R[i], R[i + 1]) for i in range(len(P) - 1)]; f = lambda p: np.minimum.reduce([g(p) for g in fs]); Q = np.array(P, F); c = (Q.min(0) + Q.max(0)) / 2; f.lim = (c, float(np.linalg.norm(Q - c, axis=1).max() + max(R))); return f
def saia(y0, y1, r0, r1, c=(0, 0), pregas=0, fundo=0., curva_=1., aba=.0): # tronco de cone oval, com pregas que crescem para a barra
    r0, r1 = A3(*r0), A3(*r1)
    def f(p):
        t = np.clip((y0 - p[:, 1]) / (y0 - y1), 0, 1.15); x, z = p[:, 0] - c[0], p[:, 2] - c[1]; k = np.maximum(t, 0) ** curva_; a = np.arctan2(x, z); g = 1 + (fundo * np.cos(a * pregas + 1.3 * np.sin(a * 2)) * k if pregas else 0); rx, rz = (r0[0] + (r1[0] - r0[0]) * k) * g, (r0[1] + (r1[1] - r0[1]) * k) * g; q = np.sqrt((x / rx) ** 2 + (z / rz) ** 2) + 1e-6; e = (q - 1) * np.minimum(rx, rz) * .96; return np.maximum(e, np.maximum(p[:, 1] - y0, y1 - p[:, 1]))
    f.lim = (A3(c[0], (y0 + y1) / 2, c[1]), float(np.hypot((y0 - y1) / 2, max(*r0, *r1) * (1 + fundo)))); return f
def une(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def tira(a, b, k): return -une(-a, b, k)
def curva(P, n=8): # suaviza uma linha de pontos
    P = np.array(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); s = []
    for i in range(1, len(Q) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = Q[i - 1:i + 3]; s.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(s + [P[-1]], F)

OSSOS = ['bacia', 'tronco', 'cabeca', 'omE', 'omD', 'coE', 'coD', 'quE', 'quD', 'joE', 'joD', 'mand', 'orE', 'orD', 'rabo1', 'rabo2', 'rabo3', 'pano']; OI = {b: i for i, b in enumerate(OSSOS)}
LADO = {'om', 'co', 'qu', 'jo', 'or'}

class Camada:
    def __init__(s, nome, cor, k=.02, corte=None, debrum=None, relevo=None, metal=0., dobra=0., peso=None, folga=0.):
        s.nome, s.cor, s.k, s.corte, s.debrum, s.relevo, s.metal, s.dobra, s.peso, s.folga = nome, cor, k, corte, debrum, relevo, metal, dobra, peso, folga; s.f = []; s.contraste = .07
    def poe(s, f, osso='tronco', sim=False, op='+', k=None): s.f.append((f, osso, sim, op, s.k if k is None else k)); return s
    def d(s, p, q, fino=True, bl=None): # bl: esfera que contém os pontos; formas longe dela viram só uma cota
        d = None; longe = 9.
        if bl is not None and not hasattr(s.f[0][0], 'cl'):
            for f, *_ in s.f: f.cl = [float(v) for v in f.lim[0]]
        for f, o, sim, op, k in s.f:
            if bl is not None:
                e = dist(bl[1] if sim else bl[0], f.cl) - f.lim[1] - bl[2]
                if e > .13:
                    if op == '+': longe = min(longe, e)
                    continue
            if op == '-' and d is None: continue
            e = f(q if sim else p); d = e if d is None else une(d, e, k) if op == '+' else tira(d, e, k)
        if d is None: return np.full(len(p), longe, F)
        if s.dobra and fino: d = d - s.dobra * (dobras(p) - .5)
        if s.corte: d = np.maximum(d, s.corte(p, q))
        return np.minimum(d, longe)

def dobras(p): # pregas de tecido: ondas oblíquas que mudam devagar
    w = p + .05 * np.stack([rui(p, 9.), rui(p + 5, 9.), rui(p + 9, 9.)], 1); return .6 * (1 - np.abs(2 * rui(w, 15., 7., 15.) - 1)) + .4 * rui(w + 3, 26., 11., 26.)

class Boneco:
    def __init__(s, id, alt=1., cab=1., larg=1., barriga=1., perna=1., braco=1., grosso=1., pesc=0.):
        s.id, s.alt = id, alt; yq = .84 * perna; t0 = yq + .03
        s.J = J = {'bacia': A3(0, t0, 0), 'tronco': A3(0, t0 + .07, 0), 'cabeca': A3(0, t0 + .56 + pesc, .005), 'om': A3(.168 * larg, t0 + .435, 0), 'qu': A3(.088 * larg, yq - .02, 0)}
        a = .62; s.db = A3(np.sin(a), -np.cos(a), 0); J['co'] = J['om'] + s.db * .255 * braco; J['pu'] = J['co'] + s.db * .225 * braco; J['jo'] = A3(J['qu'][0] + .004, J['qu'][1] * .55, 0); J['to'] = A3(J['jo'][0] + .004, .10, -.008)
        s.larg, s.barriga, s.grosso, s.hs, s.pesc = larg, barriga, grosso, cab, pesc; s.pele = Camada('pele', None, k=.04); s.cam = [s.pele]; s.olhos = None; s.boca = None; s.rabo = None; s.fluxo = None
    # ---- ajuda
    def H(s, x, y, z): return s.J['cabeca'] + A3(x, y, z) * s.hs
    def Hr(s, *r): return [v * s.hs for v in r]
    def cab(s, c, r, g=None, sim=False, k=.03, op='+', osso='cabeca', em=None): (em or s.pele).poe(elip(s.H(*c), s.Hr(*r), g), osso, sim, op, k * s.hs); return s
    def cabc(s, a, b, ra, rb, sim=False, k=.03, op='+', osso='cabeca', em=None): (em or s.pele).poe(cone(s.H(*a), s.H(*b), ra * s.hs, rb * s.hs), osso, sim, op, k * s.hs); return s
    def nova(s, *a, **k): c = Camada(*a, **k); s.cam.append(c); return c
    # ---- volumes do corpo, com folga t para virar roupa
    def tronco(s, c, t=0., baixo=True, k=.05):
        y = s.J['bacia'][1]; w, b = s.larg, s.barriga; P = [((0, y + .0, -.002), (.138 * w + t, .115 + t, (.104 + .012 * (b - 1)) + t), 'bacia'), ((0, y + .155, .008 + .05 * (b - 1)), (.122 * w * (.5 + .5 * b) + t, .15 + t, .098 * b + t), 'tronco'), ((0, y + .325, .0), (.153 * w + t, .155 + t, .112 * (.7 + .3 * b) + t), 'tronco')]
        for e in P[0 if baixo else 1:]: c.poe(elip(*e[:2]), e[2], k=k)
        c.poe(elip((.112 * w, y + .392, -.004), (.078 + t, .06 + t, .068 + t), (0, 0, -.22)), 'tronco', True, k=k); return c
    def braco(s, c, t=0., ate=1., k=.03):
        J, g = s.J, s.grosso; c.poe(cone(J['om'], J['co'], .056 * g + t, .044 * g + t * (1 if ate > .5 else 1.2)) if ate >= .5 else cone(J['om'], J['om'] + (J['co'] - J['om']) * ate * 2, .056 * g + t, .05 * g + t * 1.3), 'om', True, k=k)
        if ate > .5: q = min(1, (ate - .5) * 2); c.poe(cone(J['co'], J['co'] + (J['pu'] - J['co']) * q, .045 * g + t, .034 * g + t), 'co', True, k=k)
        return c
    def pernas(s, c, t=0., ate=1., k=.035):
        J, g = s.J, s.grosso; c.poe(cone(J['qu'], J['jo'], .086 * g + t, .06 * g + t), 'qu', True, k=k)
        if ate > .5: q = (ate - .5) * 2; c.poe(cone(J['jo'], J['jo'] + (J['to'] - J['jo']) * q, .06 * g + t, .043 * g + t), 'jo', True, k=k)
        return c
    def pescoco(s, r=.056, k=.05): a, b = s.J['tronco'] + A3(0, .4, -.005), s.J['cabeca'] + A3(0, .07, .012); m = (a + b) / 2; s.pele.poe(cone(a, m, r * 1.2, r), 'tronco', k=k); s.pele.poe(cone(m, b, r, r), 'cabeca', k=k); return s
    def mao(s, c=None, t=1., dedos=3, garra=None, k=.012):
        c = c or s.pele; J = s.J; d = s.db; u = A3(0, 0, 1); n = np.cross(d, u); P = J['pu']; m = P + d * .05 * t; G = (0, 0, float(np.arctan2(d[0], -d[1]))); c.poe(elip(m, (.022 * t, .046 * t, .038 * t), G), 'co', True, k=.02)
        for i in range(dedos):
            z = (i - (dedos - 1) / 2) * .025 * t; a = m + d * .028 * t + u * z; b = a + d * (.036 - .5 * abs(z)) * t + u * z * .2 - n * .006; e = b + d * .022 * t - n * .014; c.poe(cadeia([a, b, e], [.0165 * t, .0165 * t, .0145 * t]), 'co', True, k=k)
            if garra: garra.poe(cone(e, e + d * .02 * t - n * .012, .006, .002), 'co', True)
        a = m + u * .03 * t - d * .02; c.poe(cadeia([a, a + u * .026 * t + d * .018 * t - n * .006, a + u * .034 * t + d * .042 * t - n * .012], [.0175 * t, .0165 * t, .0145 * t]), 'co', True, k=k); return s
    def pata(s, c=None, t=1., dedos=3, garra=None): # pé descalço
        c = c or s.pele; T = s.J['to']; c.poe(elip((T[0] + .004, .042, .036), (.05 * t, .046, .098 * t)), 'jo', True, k=.04); c.poe(elip((T[0], .05, -.03), (.04 * t, .048, .045)), 'jo', True, k=.03)
        for i in range(dedos):
            x = T[0] + .006 + (i - (dedos - 1) / 2) * .034 * t; z = .108 * t - abs(i - (dedos - 1) / 2) * .012; c.poe(elip((x, .03, z), (.021 * t, .027, .034)), 'jo', True, k=.012)
            if garra: garra.poe(cone((x, .028, z + .026), (x, .012, z + .046), .008, .003), 'jo', True)
        return s
    def bota(s, cor, cano=.30, dobrao=None, sola='#241a16', fivela=None, **o):
        T, Jo = s.J['to'], s.J['jo']; topo = min(cano, Jo[1] - .05); c = s.nova('bota', cor, k=.03, relevo=couro, **o); x = T[0]; ct = lambda y: x + (Jo[0] - x) * (y - .1) / (Jo[1] - .1)
        c.poe(cone((x, .09, -.01), (ct(topo), topo, -.004), .053, .066 * s.grosso + .006), 'jo', True); c.poe(elip((x + .004, .05, .035), (.054, .05, .112)), 'jo', True, k=.05); c.poe(elip((x, .05, -.03), (.046, .052, .05)), 'jo', True, k=.03); c.corte = lambda p, q: np.maximum(p[:, 1] - topo, .012 - p[:, 1])
        z = s.nova('sola', sola, k=.01, relevo=couro); z.poe(caixa((x + .003, .012, .036), (.052, .013, .114), .012), 'jo', True); z.poe(caixa((x, .016, -.046), (.044, .018, .036), .01), 'jo', True)
        if dobrao: z = s.nova('dobra', dobrao, k=.01, relevo=couro, debrum=o.get('debrum')); z.poe(torno([(.072 * s.grosso + .004, 0), (.079 * s.grosso + .004, -.03), (.076 * s.grosso, -.055)], (ct(topo), topo, -.004), esp=.007), 'jo', True)
        if fivela: z = s.nova('correia', '#3a2418', relevo=couro); z.poe(toro((x, .115, .004), (.055, .062), .01, (-.25, 0, 0), (1, 1.3)), 'jo', True); z = s.nova('fivela', fivela, metal=1.); z.poe(caixa((x + .012, .125, .067), (.016, .016, .006), .004, (-.25, 0, 0)), 'jo', True)
        return s
    def cauda(s, P, R, k=.03, em=None): # rabo com três ossos
        P = curva(P, 5) + s.J['bacia']; R = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(R)), R); n = len(P) - 1; s.rabo = [P[0], P[n // 3], P[2 * n // 3], P[n]]; s.raboP = P
        for i in range(n): (em or s.pele).poe(cone(P[i], P[i + 1], R[i], R[i + 1]), 'rabo%d' % (1 + min(2, i * 3 // n)), k=k)
        return s
    def olho(s, c, r, iris, giro_y=.32, giro_x=0., abre=(1., .8), pupila=(1, 1), palp='#8a6040', risco='#1a100c', branco='#f6f1e8', tam=.62, incl=0., cilio=0): # abre: tamanho da fenda
        C = s.H(*c); r *= s.hs; G = giro(giro_x, giro_y, incl); e = G @ A3(0, 0, 1); s.pele.poe(elip(C, (r * 1.2,) * 3), 'cabeca', True, k=.022 * s.hs); s.pele.poe(elip(C + e * r * 1.02, (r * abre[0], r * abre[1], r * .92), (giro_x, giro_y, incl)), 'cabeca', True, '-', k=.007)
        s.olhos = dict(c=C, r=r, iris=iris, gy=giro_y, gx=giro_x, pupila=pupila, palp=palp, risco=risco, branco=branco, tam=tam, abre=abre, incl=incl, cilio=cilio); return s
    def bocas(s, P, r=.0048, cor='#2a1210', sobe=0): # linha da boca: vai do meio para o canto, grudada na pele
        P = curva([s.H(*q) for q in P], 6)
        for _ in range(6): d = s.pele.d(P, np.abs(P)); P = P - s.grad(lambda x: s.pele.d(x, np.abs(x) * A3(1, 0, 0) + x * A3(0, 1, 1)), P) * d[:, None]
        s.boca = dict(P=P, r=r * s.hs, cor=L(cor)); s.pele.poe(cadeia(P, [r * s.hs] * len(P)), 'cabeca', True, '-', k=.004); return s
    def grad(s, f, p, e=.0015):
        K = np.array([[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]], F); g = sum(k * f(p + k * e)[:, None] for k in K); return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
    # ---- campo completo
    def todas(s, p, fino=True):
        k = np.floor(p / .1).astype(np.int64) + 200; k = (k[:, 0] * 1024 + k[:, 1]) * 1024 + k[:, 2]; o = np.argsort(k, kind='stable'); c = np.flatnonzero(np.diff(k[o])) + 1; R = np.empty((len(p), len(s.cam)), F)
        for i in np.split(o, c):
            P = p[i]; Q = P.copy(); Q[:, 0] = np.abs(Q[:, 0]); a, b = P.min(0), P.max(0); A, B = Q.min(0), Q.max(0); bl = (((a + b) / 2).tolist(), ((A + B) / 2).tolist(), float(np.linalg.norm(b - a) / 2 + .001)); R[i] = np.stack([c.d(P, Q, fino, bl) - c.folga for c in s.cam], 1)
        return R
    def d(s, p, fino=True): return s.todas(p, fino).min(1)
    def dl(s, p, fino=True, n=400000): return np.concatenate([s.d(p[i:i + n], fino) for i in range(0, len(p), n)])

    def malha(s, passo=.0065, tri=7000):
        mn, mx = A3(-.75, -.01, -.95), A3(.75, 2.25, .55); g = .026; ax = [np.arange(mn[i], mx[i] + g, g, dtype=F) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); d = s.dl(G); q = np.abs(d) < g * 2.2; mn, mx = G[d < g].min(0) - g, G[d < g].max(0) + g
        n = np.ceil((mx - mn) / passo).astype(int) + 1; V = np.full(n, .05, F); C = np.full([len(a) for a in ax], False); C.reshape(-1)[q] = True; S = (d < 0).reshape(C.shape)
        ix = [np.clip(np.round((mn[i] + np.arange(n[i]) * passo - ax[i][0]) / g).astype(int), 0, len(ax[i]) - 1) for i in range(3)]; M = C[np.ix_(*ix)]; V[S[np.ix_(*ix)]] = -.05; I = np.argwhere(M); V[M] = s.dl((mn + I * passo).astype(F))
        v, f, _, _ = marching_cubes(V, 0, spacing=(passo,) * 3); v = (v + mn).astype(F); f = f[:, ::-1] if self_inv(v, f) else f
        v, f = maior(v, f.astype(np.int64)); v2, f2 = fast_simplification.simplify(v.astype(F), f.astype(np.int32), target_count=tri, agg=4); v2 = v2.astype(F)
        for _ in range(2): v2 = v2 - (s.grad(s.d, v2) * np.clip(s.d(v2), -.006, .006)[:, None])
        return v2, f2.astype(np.int64)

    def pesos(s, p):
        q = p.copy(); q[:, 0] = np.abs(q[:, 0]); D = s.todas(p); qual = D.argmin(1); W = np.zeros((len(p), len(OSSOS)), F); esq = sm(-.008, .008, p[:, 0])
        for ci, c in enumerate(s.cam):
            m = qual == ci
            if not m.any(): continue
            P, Q = p[m], q[m]; E = {}
            for f, o, sim, op, k in c.f:
                if op == '-': continue
                e = f(Q if sim else P)
                for b, ww in (((o + 'E', esq[m]), (o + 'D', 1 - esq[m])) if o in LADO else ((o, 1.),)): e2 = np.where(ww > .5, e, 9) if o in LADO else e; E[b] = np.minimum(E.get(b, 9), e2)
            B = list(E); X = np.stack([E[b] for b in B], 1); w = np.exp(-(X - X.min(1, keepdims=True)) / .013); w /= w.sum(1, keepdims=True); R = np.zeros((m.sum(), len(OSSOS)), F)
            for i, b in enumerate(B): R[:, OI[b]] += w[:, i]
            if c.peso: R = c.peso(P, R)
            if ci == 0 and s.boca: # queixo: o que está embaixo da linha da boca
                b = s.boca['P']; t = ((Q[:, None] - b[None]) ** 2).sum(2); i = t.argmin(1); zf, zt = b[:, 2].max(), b[:, 2].min(); a = sm(.002, .008, b[i, 1] - Q[:, 1]) * sm(zt - .03 * s.hs, zt + .02 * s.hs, Q[:, 2]) * sm(.16 * s.hs, .10 * s.hs, b[i, 1] - Q[:, 1]) * R[:, OI['cabeca']]; R[:, OI['mand']] += a; R[:, OI['cabeca']] -= a
            W[m] = R
        return W, qual

def self_inv(v, f): a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; return (np.cross(a, b) * c).sum() < 0
def maior(v, f): # fica só com pedaços visíveis, joga fora migalhas
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n = len(v); _, l = connected_components(coo_matrix((np.ones(len(f) * 2), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), (n, n)), directed=False); a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; vol = np.bincount(l[f[:, 0]], (np.cross(a, b) * c).sum(1) / 6, l.max() + 1); m = vol[l[f[:, 0]]] > 4e-7; f = f[m]; u, i = np.unique(f, return_inverse=True); return v[u], i.reshape(-1, 3)

# ---------- relevos e cores
def fios(p, c0=None, larg=.0075, comp=.05): # mechas de pelo: do focinho para trás, ou de cima para baixo
    if c0 is not None: q = p - c0; r = np.linalg.norm(q, axis=1, keepdims=True) + 1e-6; return _rui((q / r * (.27 / larg + r / comp) + .7 * np.stack([rui(p, 40.), rui(p + 3, 40.), rui(p + 6, 40.)], 1)).astype(F))
    w = p / A3(larg, comp, larg) + 1.6 * np.stack([rui(p, 22.), np.zeros(len(p), F), rui(p + 4, 22.)], 1); return _rui(w.astype(F))
def couro(p, c=None): d1, d2, _ = cel(p, 150.); return .0006 * np.clip((d2 - d1) * 2.2, 0, 1) + .0012 * fbm(p, 30., 2)
def tecido(p, c=None): return .0006 * rui(p, 170., 45., 170.) + .0006 * rui(p + 3, 45., 170., 45.) + .0022 * dobras(p * 1.4 + 2)
def palha(p, c=None): return .0016 * np.abs(np.sin(p[:, 1] * 420 + np.arctan2(p[:, 0], p[:, 2]) * 40)) + .001 * rui(p, 160.)
def penas(p, t=.028): # escamas arredondadas em fileiras, como telha
    a = np.arctan2(p[:, 0], p[:, 2]); r = np.sqrt(p[:, 0] ** 2 + p[:, 2] ** 2); u = a * np.maximum(r, .05) / t; v = p[:, 1] / t * 1.25; i = np.floor(v); fu = (u + .5 * (i % 2)) % 1 - .5; fv = v - i; e = fv - .55 * (2 * np.abs(fu)) ** 2 * .9; return np.clip(e * 1.3 + .35, 0, 1)

# ---------- pintura
def rasteriza(uv, f, T):
    return _ras(uv.astype(np.float64) * T, f.astype(np.int64), T)
@njit(cache=True)
def _ras(u, f, T):
    I = np.full((T, T), -1, np.int64); B = np.zeros((T, T, 3), np.float32)
    for t in range(len(f)):
        a, b, c = u[f[t, 0]], u[f[t, 1]], u[f[t, 2]]; D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(D) < 1e-9: continue
        x0, x1 = int(max(0, min(a[0], b[0], c[0]) - 1)), int(min(T - 1, max(a[0], b[0], c[0]) + 1)); y0, y1 = int(max(0, min(a[1], b[1], c[1]) - 1)), int(min(T - 1, max(a[1], b[1], c[1]) + 1))
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px, py = x + .5, y + .5; w1 = ((px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1])) / D; w2 = ((b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])) / D; w0 = 1 - w1 - w2
                if min(w0, w1, w2) > -.12 and (I[y, x] < 0 or min(w0, w1, w2) > min(B[y, x, 0], B[y, x, 1], B[y, x, 2])): I[y, x] = t; B[y, x, 0] = w0; B[y, x, 1] = w1; B[y, x, 2] = w2
    return I, B
def normais(v, f): n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); r = np.zeros_like(v); [np.add.at(r, f[:, i], n) for i in range(3)]; return r / (np.linalg.norm(r, axis=1, keepdims=True) + 1e-12)

class Tinta: # o que cada função de cor recebe
    def __init__(s, b, p, n): s.b, s.p, s.n = b, p, n; s.q = p.copy(); s.q[:, 0] = np.abs(p[:, 0]); s.h = (p - b.J['cabeca']) / b.hs; s.hq = s.h.copy(); s.hq[:, 0] = np.abs(s.h[:, 0])

def constroi(b, destino, tri=6200, T=1024, Tn=640, so_malha=False):
    v, f = b.malha(tri=tri); vn = normais(v, f); at = xatlas.Atlas(); at.add_mesh(v, f.astype(np.uint32), vn); co = xatlas.ChartOptions(); co.max_iterations = 2; po = xatlas.PackOptions(); po.padding = 4; po.resolution = T; po.bilinear = True; at.generate(co, po); vm, fi, uv = at[0]; fi = fi.astype(np.int64); V, N = v[vm], vn[vm]
    I, Bc = rasteriza(uv, fi, T); m = I >= 0; t = I[m]; w = Bc[m]; tv = fi[t]; P = np.einsum('ij,ijk->ik', w, V[tv]).astype(F); Ni = np.einsum('ij,ijk->ik', w, N[tv]); Ni /= np.linalg.norm(Ni, axis=1, keepdims=True) + 1e-9; Ni = Ni.astype(F)
    fatias = [slice(i, i + 250000) for i in range(0, len(P), 250000)]
    def emfatias(fn, *a): return np.concatenate([fn(*[x[s] for x in a]) for s in fatias])
    for _ in range(3): P = emfatias(lambda p, n: p - n * np.clip(b.d(p), -.004, .004)[:, None], P, Ni)
    def ds(p): D = b.todas(p); return np.concatenate([D.min(1, keepdims=True), D.argmin(1)[:, None]], 1)
    R = emfatias(ds, P); qual = R[:, 1].astype(int)
    def altura(p, ql): # relevo fino por material
        h = np.zeros(len(p), F)
        for i, c in enumerate(b.cam):
            k = ql == i
            if not k.any(): continue
            r = c.relevo
            if r is not None: h[k] = r(p[k], b)
            if c.debrum and c.corte: q = p[k].copy(); q[:, 0] = np.abs(q[:, 0]); e = -c.corte(p[k], q); h[k] += .0022 * sm(c.debrum[1], c.debrum[1] - .003, e)
        return h
    campo = lambda ql: (lambda p: b.d(p) - altura(p, ql)); ng = emfatias(lambda p, ql: b.grad(campo(ql), p, .0011), P, qual); suave = emfatias(lambda p: b.grad(lambda x: b.d(x, False), p, .006), P); ng = np.where(((ng * Ni).sum(1) < .15)[:, None], Ni, ng)
    oc = np.zeros(len(P), F); 
    for h_, k_ in ((.012, 1.), (.03, .7), (.065, .5), (.13, .34)): oc += k_ * emfatias(lambda p, n: np.clip(h_ - b.d(p + n * h_, False), 0, h_) / h_, P, suave)
    ao = np.clip(1 - oc / 2.54 * 1.25, 0, 1) ** 1.1; ht = emfatias(altura, P, qual); cor = np.zeros((len(P), 3), F); met = np.zeros(len(P), F)
    for i, c in enumerate(b.cam):
        k = qual == i
        if not k.any(): continue
        tk = Tinta(b, P[k], suave[k]); tk.ht = ht[k]; tk.ao = ao[k]; r = c.cor(tk) if callable(c.cor) else np.repeat(L(c.cor)[None], k.sum(), 0); mt = np.full(k.sum(), c.metal, F)
        if not callable(c.cor): r = r * (.9 + .2 * fbm(P[k], 14., 3))[:, None]
        if c.debrum and c.corte: e = -c.corte(tk.p, tk.q); g = sm(c.debrum[1], c.debrum[1] - .002, e); r = mix(r, L(c.debrum[0]), g[:, None]); mt = np.maximum(mt, g * (c.debrum[2] if len(c.debrum) > 2 else 0))
        if c.relevo is not None: q = ht[k]; r = r * (1 + c.contraste * np.clip((q - np.median(q)) / (q.std() + 1e-6), -1.5, 1.5))[:, None]
        cor[k] = r; met[k] = mt
    if b.boca is not None:
        k = qual == 0; q = np.abs(P[k]) * A3(1, 0, 0) + P[k] * A3(0, 1, 1); e = cadeia(b.boca['P'], [0.0001] * len(b.boca['P']))(q); cor[k] = mix(cor[k], b.boca['cor'], sm(b.boca['r'] * 1.5, b.boca['r'] * .8, e)[:, None])
    if b.olhos:
        k = qual == 0; q = np.abs(P[k]) * A3(1, 0, 0) + P[k] * A3(0, 1, 1); e = np.linalg.norm(q - b.olhos['c'], axis=1) - b.olhos['r']; cor[k] = mix(cor[k], L(b.olhos['risco']), (.92 * sm(.0085, .003, e))[:, None])
    cor = cor * (mix(np.array([.36, .30, .34], F), np.ones(3, F), ao[:, None])) * (.95 + .07 * suave[:, 1:2])
    # normal no espaço do mapa (o mesmo cálculo que o three faz na placa de vídeo)
    e1, e2 = V[tv[:, 1]] - V[tv[:, 0]], V[tv[:, 2]] - V[tv[:, 0]]; u1, u2 = uv[tv[:, 1]] - uv[tv[:, 0]], uv[tv[:, 2]] - uv[tv[:, 0]]; fn = np.cross(e1, e2); a2 = (fn * fn).sum(1, keepdims=True) + 1e-20; g1, g2 = np.cross(e2, fn) / a2, np.cross(fn, e1) / a2; Tg = g1 * u1[:, :1] + g2 * u2[:, :1]; Bg = g1 * u1[:, 1:] + g2 * u2[:, 1:]; esc = 1 / np.sqrt(np.maximum((Tg ** 2).sum(1), (Bg ** 2).sum(1)) + 1e-20)[:, None]; Mt = np.stack([Tg * esc, Bg * esc, Ni], 2); x = np.linalg.solve(Mt + np.eye(3) * 1e-9, ng[:, :, None])[:, :, 0]; x /= np.linalg.norm(x, axis=1, keepdims=True) + 1e-9
    def imagem(val, fundo): im = np.empty((T, T, 3), F); im[:] = fundo; im[m] = val; _, (iy, ix) = distance_transform_edt(~m, return_indices=True); return im[iy, ix]
    IC = imagem(np.clip(cor, 0, 1), .5); IN = imagem(np.stack([x[:, 0] * .5 + .5, x[:, 1] * .5 + .5, met], 1), .5); os.makedirs(destino + '/img/moradores', exist_ok=True); os.makedirs(destino + '/js/moradores', exist_ok=True)
    Image.fromarray((IC * 255 + .5).astype(np.uint8)).save(f'{destino}/img/moradores/{b.id}-cor.jpg', quality=78); Image.fromarray((IN * 255 + .5).astype(np.uint8)).resize((Tn, Tn), Image.LANCZOS).save(f'{destino}/img/moradores/{b.id}-relevo.jpg', quality=78, subsampling=0)
    # ---- pesos: calcula na malha soldada, alisa pelos vizinhos, espalha para o mapa
    W, _ = b.pesos(v); E = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); g = np.bincount(E.ravel(), minlength=len(v)).astype(F)[:, None]; mand = W[:, OI['mand']].copy()
    for _ in range(3): q = np.zeros_like(W); np.add.at(q, E[:, 0], W[E[:, 1]]); np.add.at(q, E[:, 1], W[E[:, 0]]); W = .5 * W + .5 * q / g
    if b.boca: s0 = W.sum(1) - W[:, OI['mand']] + 1e-9; W *= ((1 - mand) / s0)[:, None]; W[:, OI['mand']] = mand
    W = W[vm]; o = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, o, 1); w4 /= w4.sum(1, keepdims=True); w8 = np.round(w4 * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
    mn, mx = V.min(0), V.max(0); b64 = lambda a: base64.b64encode(a.tobytes()).decode(); r4 = lambda a: [round(float(x), 4) for x in a]; J = {k: r4(q) for k, q in b.J.items()}; D = dict(alt=b.alt, min=r4(mn), tam=r4(mx - mn), junta=J, db=r4(b.db), ossos=OSSOS)
    if b.rabo is not None: D['rabo'] = [r4(q) for q in b.rabo]
    if getattr(b, 'queixo', None) is not None: D['queixo'] = r4(b.queixo)
    elif b.boca: D['queixo'] = r4([0, b.boca['P'][:, 1].mean() + .01, b.boca['P'][:, 2].min() - .02])
    if getattr(b, 'orelha', None) is not None: D['orelha'] = r4(b.orelha)
    if b.olhos: o_ = dict(b.olhos); o_['c'] = r4(o_['c']); o_['r'] = round(float(o_['r']), 4); D['olho'] = o_
    D.update(pos=b64(np.round((V - mn) / (mx - mn) * 65535).astype('<u2')), nor=b64(np.round(N * 127).astype('i1')), uv=b64(np.round(np.clip(uv, 0, 1) * 65535).astype('<u2')), osso=b64(o.astype('u1')), peso=b64(w8.astype('u1')), idx=b64(fi.astype('<u2')))
    open(f'{destino}/js/moradores/{b.id}.js', 'w').write('// Gerado por ferramentas/moradores.py. Não edite à mão.\nexport default ' + json.dumps(D, separators=(',', ':')) + ';\n'); print(b.id, 'vértices', len(V), 'triângulos', len(fi), 'mapa', round(m.mean(), 2), 'altura', round(float(mx[1]) * b.alt, 2), 'kB', os.path.getsize(f'{destino}/js/moradores/{b.id}.js') // 1024, [os.path.getsize(f'{destino}/img/moradores/{b.id}-{k}.jpg') // 1024 for k in ('cor', 'relevo')], flush=True)
