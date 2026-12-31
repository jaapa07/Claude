"""Cabeça, cabelo e pano da gente da festa: cabeça de personagem (a moça dos dois coques do retrato assets/ui/retratos/povo.webp; o moço de faixa na testa), e a estampa
limpa de quimono, flor por flor, no lugar da mancha que vinha do quadro. Esqueleto, gestos, triângulos e tamanho do mapa continuam os de festeiros.py, que chama `veste`."""
import numpy as np
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator
from scipy.spatial import cKDTree
A = lambda *v: np.array(v, float); uni = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
CORPO = .875                                                          # o corpo fica com esta parte do mapa; a cabeça usa a faixa de baixo
# ================================================================ cabeça: medidas a partir do osso `rosto` (metros), y para cima
PERFIL = A((-.112, .030, .040, .030), (-.104, .040, .078, .030), (-.085, .059, .090, .045), (-.055, .078, .095, .070), (-.02, .092, .095, .092), (.02, .098, .094, .102), (.06, .097, .091, .104), (.10, .086, .077, .097), (.13, .062, .053, .072), (.150, .012, .010, .014))
QUEM = dict(festeira=dict(tras=1., topo=.150, sola=(.05, .16)), festeiro=dict(tras=1.12, topo=.150, sola=(.05, .16)))
CEL = dict(cabelo=(0, 300), pele=(304, 60), flor=(368, 60), faixa=(432, 76))          # na faixa de baixo do mapa

def casca(D, y, fi, sai=0.):
    """Ponto da cabeça na altura y e no azimute fi (0 = frente)."""
    y, fi, sai = np.broadcast_arrays(np.asarray(y, float), np.asarray(fi, float), np.asarray(sai, float)); f = [PchipInterpolator(PERFIL[:, 0], PERFIL[:, k]) for k in (1, 2, 3)]; q = np.clip(y, PERFIL[0, 0], PERFIL[-1, 0]); w, a, b = (g(q) for g in f); s, c = np.sin(fi), np.cos(fi); e = 2 / 2.25
    return np.stack([np.sign(s) * np.abs(s)**e * (w + sai), y + sai * ss(.09, .15, y), np.where(c > 0, np.abs(c)**e * (a + sai), -np.abs(c)**e * (b * D['tras'] + sai)) - .095], -1)
def uvc(cel, u, v): x, w = CEL[cel]; return np.stack([(x + 3 + np.clip(u, 0, 1) * (w - 6)) / 512, CORPO + (4 + np.clip(v, 0, 1) * 55) / 512], -1)
def grade(P, U, fecha=False):
    n, m = P.shape[:2]; i = np.arange(n * m).reshape(n, m); a, b, c, d = i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]; F = np.vstack([np.stack(t, -1).reshape(-1, 3) for t in ((a, d, c), (a, c, b))]); return P.reshape(-1, 3), U.reshape(-1, 2), F
def limpa_f(p, f): a = np.linalg.norm(np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]), axis=1); return f[a > 1e-9]
def junta(L):
    p = []; u = []; F = []; N = []; k = 0
    for P, U, f in L:
        f = limpa_f(P, f); _, r = np.unique(np.round(P, 5), axis=0, return_inverse=True); r = r.ravel(); n = np.zeros((r.max() + 1, 3)); c = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]); np.add.at(n, r[f].ravel(), np.repeat(c, 3, 0)); us = np.unique(f); t = np.zeros(len(P), int); t[us] = np.arange(len(us)); p.append(P[us]); u.append(U[us]); N.append(uni(n)[r][us]); F.append(t[f] + k); k += len(us)
    return np.vstack(p), np.vstack(N), np.vstack(u), np.vstack(F)
def mecha(ps, r, larg, u0, n=3, vai=(0, 0, 1)):
    """Mecha de seção chata ao longo de `ps`, que afina até a ponta."""
    ps = A(*ps); r = np.asarray(r, float); t = uni(np.gradient(ps, axis=0)); b = uni(np.cross(A(*vai), t)); c = np.cross(t, b); k = np.linspace(0, 2 * np.pi, n + 1) + np.pi / 2; P = ps[:, None] + r[:, None, None] * (np.cos(k)[None, :, None] * b[:, None] * larg + np.sin(k)[None, :, None] * c[:, None]); U = uvc('cabelo', u0 + .06 * np.cos(k)[None] + 0 * r[:, None], np.linspace(.1, 1, len(ps))[:, None] + 0 * k[None]); g = grade(P, U); d = np.einsum('ij,ij->', np.cross(g[0][g[2][:, 1]] - g[0][g[2][:, 0]], g[0][g[2][:, 2]] - g[0][g[2][:, 0]]), g[0][g[2]].mean(1) - np.repeat(((ps[:-1] + ps[1:]) / 2), n, 0)[np.r_[0:n * (len(ps) - 1), 0:n * (len(ps) - 1)]]); return g if d > 0 else (g[0], g[1], g[2][:, ::-1])
def bola(c, r, ach=.92, n=9, m=5):
    a = np.linspace(0, 2 * np.pi, n + 1); b = np.linspace(0, np.pi, m + 1); P = A(*c) + r * np.stack([np.sin(b)[:, None] * np.sin(a)[None], ach * np.cos(b)[:, None] + 0 * a[None], np.sin(b)[:, None] * np.cos(a)[None]], -1); return grade(P, uvc('cabelo', a[None] / 2 / np.pi + 0 * b[:, None], .1 + .8 * b[:, None] / np.pi + 0 * a[None]))
def flor(c, n, r, gira=0.):
    n = uni(A(*n)); e = uni(np.cross(A(0, 1, 0), n)); g = np.cross(n, e); c = A(*c); P = [c + n * r * .30]; U = [uvc('flor', .5, 0)]; F = []
    for i in range(5):
        a = gira + i * 2 * np.pi / 5; q = lambda da, k, alto: c + r * k * (np.cos(a + da) * e + np.sin(a + da) * g) + n * r * alto; j = len(P); P += [q(-.60, .62, .18), q(-.26, 1., .02), q(.26, 1., .02), q(.60, .62, .18)]; U += [uvc('flor', u, v) for u, v in ((0, .6), (.3, 1), (.7, 1), (1, .6))]; F += [(0, j, j + 1), (0, j + 1, j + 2), (0, j + 2, j + 3)]
    return np.array(P), np.array(U), np.array(F)

def cabeca(nome):
    D = QUEM[nome]; L = []; f = np.radians(np.linspace(-118, 118, 15)); y = A(-.112, -.104, -.085, -.055, -.02, .02, .06, .09)[::-1]; P = casca(D, y[:, None], f[None]); nar = np.exp(-((P[..., 0]) / .013)**2 - ((P[..., 1] + .022) / .016)**2); P[..., 2] += .006 * nar; L.append(grade(P, uvc('pele', f[None] / 4.2 + .5 + 0 * y[:, None], (.09 - y[:, None]) / .202 + 0 * f[None])))
    for l in (-1, 1):                                                 # orelha
        o = casca(D, -.008, l * np.radians(97)); q = o + A(*[(0, .024, .004), (l * .013, .020, -.010), (l * .015, -.002, -.012), (l * .004, -.026, .002), (0, 0, .010)]); u = uvc('pele', A(.1, .05, .05, .1, .3), A(.3, .3, .6, .8, .5)); F = np.array([(4, 1, 0), (4, 2, 1), (4, 3, 2)]); L.append((q, u, F if l > 0 else F[:, ::-1]))
    fe = nome == 'festeira'; n = 24; fi = np.linspace(-np.pi, np.pi, n + 1); g = np.degrees(np.abs(fi)); sg = np.sign(fi)
    if fe: E = np.interp(g, [0, 15, 30, 45, 60, 75, 90, 105, 120, 150, 180], [.092, .080, .064, .046, .012, -.004, .012, -.020, -.055, -.072, -.076]); s = np.linspace(0, 1, 7)
    else: E = np.interp(g, [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180], [.040, .062, .036, .060, .030, -.010, .022, -.010, -.050, -.034, -.064, -.040, -.066]) + .006 * sg * (g < 50); s = np.linspace(0, 1, 7)
    Y = E + (D['topo'] - E) * np.cos(s[:, None] * np.pi / 2)**.9; sai = .017 - .009 * s[:, None]**3 + 0 * E; P = casca(D, Y, fi, sai); P[0] = P[0].mean(0) + A(0, .004, 0); L.append(grade(P, uvc('cabelo', (fi[None] / 2 / np.pi + .5) + 0 * Y, s[:, None] * .96 + 0 * Y)))
    if fe:
        for l in (-1, 1):
            a = casca(D, .050, l * np.radians(62), .010); L.append(mecha([a, a + A(l * .014, -.055, .000), a + A(l * .014, -.115, -.002), a + A(l * .022, -.180, .012)], [.010, .013, .010, .001], 1.25, .30 if l < 0 else .7)); c = A(l * .078, .160, -.120); L.append(bola(c, .054)); L.append(flor(A(l * .108, .104, -.076), A(l * .80, .15, .62), .043, .3 * l))
        a = casca(D, np.full(13, .118), np.radians(np.linspace(-84, 84, 13)), .0205); b = casca(D, np.full(13, .104), np.radians(np.linspace(-84, 84, 13)), .0205); L.append(grade(np.stack([a, b]), uvc('faixa', np.stack([np.linspace(0, 1, 13)] * 2), np.stack([np.zeros(13), np.ones(13)]))))
    else:
        k = np.linspace(-np.pi, np.pi, 19); T = casca(D, np.stack([0 * k + .094, 0 * k + .066]), k, np.array([[.0205], [.0195]]) + 0 * k); T[..., 1] += .012 * (np.abs(k) / np.pi)**2 - .004; L.append(grade(T, uvc('faixa', np.stack([(k / 2 / np.pi + .5)] * 2), np.stack([0 * k, 0 * k + 1]))))
        z = casca(D, .085, np.pi, .022)
        for l in (-1, 1): q = z + A((0, .012, 0), (0, -.012, 0), (l * .030, -.040, -.016), (l * .046, -.026, -.016), (l * .050, -.105, -.010), (l * .070, -.092, -.010)); F = np.array([(0, 1, 2), (0, 2, 3), (3, 2, 4), (3, 4, 5)]); L.append((np.vstack([q, q - A(0, 0, .002)]), np.tile(uvc('faixa', A(.0, .0, .4, .4, 1, 1), A(0, 1, 1, 0, 1, 0)), (2, 1)), np.vstack([F, F[:, ::-1] + 6])))
        for x, y_, zz, dx, dy, dz, u in ((-.030, .150, -.05, -.030, .036, .030, .4), (.022, .156, -.06, .020, .044, .012, .6), (.000, .152, -.11, .004, .040, -.036, .1), (-.050, .134, -.11, -.046, .024, -.020, .2), (.054, .136, -.10, .046, .022, -.012, .8)): c = A(x, y_, zz); d = A(dx, dy, dz); L.append(mecha([c - d * .3, c + d * .55, c + d * 1.15 + A(dx * .3, -.006, .004)], [.030, .020, .001], 1.2, u, vai=(.3, .2, 1)))
    return junta(L)

# ================================================================ pano
def flores(q, nq, pesos, r0, r1, folga, sem, cresce=None):
    """Centros espalhados pela pele do corpo, com o raio de cada um; ninguém encosta em ninguém."""
    g = np.random.default_rng(sem); o = np.flatnonzero(pesos > .5); o = o[g.permutation(len(o))[:9000]]; c = []; R = []
    for i in o:
        r = r0 + (r1 - r0) * g.random()**1.6 * (1 if cresce is None else cresce[i])
        if not c or (np.linalg.norm(np.array(c) - q[i], axis=1) > (np.array(R) + r) * folga).all(): c.append(q[i]); R.append(r)
        if len(c) > 260: break
    c = np.array(c); T = cKDTree(q); n = uni(np.array([nq[j].mean(0) for j in T.query_ball_point(c, .02)])); return c, n, np.array(R), g.random(len(c)) * 6.28
def local(q, nq, C, roda=1):
    c, n, R, gi = C; d, k = cKDTree(c).query(q, k=4); k = k.T; z = np.full(len(q), 9.); X = np.zeros(len(q)); Y = X.copy(); I = np.zeros(len(q), int)
    for j in k:
        v = q - c[j]; e = uni(np.cross(A(0, 1, 0) + 0 * n[j], n[j])); g = np.cross(n[j], e); a, b = np.einsum('ij,ij->i', v, e) / R[j], np.einsum('ij,ij->i', v, g) / R[j]; r = np.where(np.einsum('ij,ij->i', nq, n[j]) > .25, np.hypot(a, b), 9.); m = r < z; z = np.where(m, r, z); X = np.where(m, a, X); Y = np.where(m, b, Y); I = np.where(m, j, I)
    return z, np.arctan2(Y, X) + gi[I] * roda, R[I]
def sakura(z, a, R, px=.0042):
    """Cinco pétalas com o bico partido, miolo vazado e estames. Devolve quanto é flor."""
    t = (a / (2 * np.pi / 5)) % 1 - .5; b = 1 - .42 * np.abs(2 * t)**2.4 - .16 * np.exp(-(t / .07)**2); p = px / R; f = ss(p, -p, z - b); f *= 1 - .9 * ss(1.1 * p, 0, np.abs(z * np.sin(2 * np.pi / 5 * (np.abs(t) - .5)))) * (z > .22); return f * ss(.15, .15 + 1.5 * p, z) + ss(.09 + p, .09, z)
def mon(z, a, R, px=.0042): p = px / R; x, y = np.abs(z * np.cos(a)), np.abs(z * np.sin(a)); return ss(p, -p, np.minimum(np.abs(x - .56) + y, x + np.abs(y - .56)) - .42)

def pinta(nome, D, q, nq, J, W, corpo):
    """Mapa: r = claro e escuro, g = qual dos dois tons, b = pele ou cabelo. Barras, gola cruzada e faixa são desenhadas pelo lugar no corpo; as flores, uma a uma."""
    x, y, z = q.T; cx = D['cx']; dx = np.abs(x - cx); fe = nome == 'festeira'; braco = sum(W[b + L] for b in ('arm_', 'fore_', 'hand_', 'manga_') for L in 'LR'); manga = sum(W[b + L] for b in ('fore_', 'hand_', 'manga_') for L in 'LR'); px = .0036; faixa = lambda d: ss(px, -px, d); G = np.zeros(len(q)); R = np.full(len(q), .96); lin = np.zeros(len(q))
    def tarja(m, d, larg, fio=.012):                                  # barra na beira, um fio claro e um fio de cor
        nonlocal G, lin; k = m * faixa(d - larg); G = np.where(m > .5, np.maximum(np.where(d < larg + fio, 0, G), np.maximum(k, m * faixa(np.abs(d - larg - fio * 1.6) - fio * .30))), G); lin = np.maximum(lin, m * faixa(np.abs(d - larg) - .0016))
    pc, wc = corpo; b_ = lambda n: wc[n + 'L'] + wc[n + 'R']; mg = b_('manga_') + b_('fore_') + b_('hand_')
    pano = np.ones(len(q)); C = flores(q, nq, (dx > .02) * ((y < .90) | (dx > .12)) * 1., .020, .050, 1.16, 5, .35 + .65 * np.maximum(ss(.95, .45, y), ss(1.1, .8, y) * (manga > .5))) if fe else flores(q, nq, pano, .026, .036, 1.75, 9); f = (sakura if fe else mon)(*local(q, nq, C, fe)); G = f
    # barras: a boca da manga, a barra da saia (ou do casaco e da calça)
    for L, s in (('L', 1), ('R', -1)):
        m = (mg > .5) & ((pc[:, 0] - cx) * s > 0) & (np.abs(pc[:, 0] - cx) < D['manga'] + .03); yb = np.arange(pc[m, 1].min(), pc[m, 1].max() + .03, .03); ex = np.array([np.abs(pc[m & (np.abs(pc[:, 1] - b) < .03), 0] - cx).max(initial=0) for b in yb]); ex = nd.gaussian_filter1d(np.where(ex > 0, ex, ex.max()), 1.2); lado = (manga > .5) & ((x - cx) * s > 0); tarja(lado * 1., np.interp(y, yb, ex) - dx, .042 if fe else .034)
    corpo_ = (braco < .5) * 1.
    if fe: tarja(corpo_ * (y < .6), y - .285, .050)
    else: tarja(corpo_ * (y > .87), y - .895, .026); tarja(corpo_ * (y < .5), y - D['barra'], .030)
    # gola cruzada: a da esquerda dele passa por cima
    yg, yo1, yo0 = (1.375, 1.135, 1.005) if fe else (1.475, 1.165, 1.025); fr = (nq[:, 2] > -.25) | (z > J['neck'][2] + .02); gl = .021 if fe else .024
    def fita(x0, y0, x1, y1): d = uni(A(x1 - x0, y1 - y0)); return (x - cx - x0) * d[1] - (y - y0) * d[0], (x - cx - x0) * d[0] + (y - y0) * d[1]
    a, _ = fita(.050, yg, -.105, yo1 - .01); b, _ = fita(-.050, yg, .105, yo1 - .01); lado_v = np.sign(uni(A(-.155, yo1 - .01 - yg))[0] * -1); alto = corpo_ * (y > yo1 - .02) * (y < yg + .03) * fr; cima = faixa(np.abs(a) - gl); baixo = faixa(np.abs(b) - gl) * (a * lado_v > 0) * 1.
    peito = alto * (a * lado_v > 0) * (b * lado_v < 0) * (y > yo1); G = np.where(alto > .5, np.maximum(cima, np.maximum(baixo * (1 - cima), G * (1 - ss(-.035, -.022, -np.minimum(np.abs(a), np.abs(b)))))), G); tras = (~fr) & (braco < .5) & (y > yg - .045); G = np.where(tras, 1., G)
    for d, m in ((a, alto), (b, alto * (a * lado_v > gl))): lin = np.maximum(lin, m * faixa(np.abs(np.abs(d) - gl) - .0016))
    # a faixa da cintura, com o cordão no meio
    ob = corpo_ * (y > yo0) * (y < yo1); G = np.where(ob > .5, 1., G); c = (y - yo0) / (yo1 - yo0); G = np.where((ob > .5) & (np.abs(c - .5) < .085), 0., G); lin = np.where(ob > .5, np.maximum(faixa(np.abs(np.abs(c - .5) - .085) * (yo1 - yo0) - .0012), faixa(np.minimum(c, 1 - c) * (yo1 - yo0) - .004)), lin)
    if not fe: rabo = (z > .172) & (y > .66) & (y < yo1) & (dx < .13) & (braco < .5); G = np.where(rabo, 1., G); lin = np.where(rabo, 0, lin)
    dob = .5 + .5 * np.sin(np.arctan2(x - cx, z) * 11 + 3 * y); R = np.where((corpo_ > .5) & (y < yo0), 1 - .13 * dob**3 * ss(yo0, .55, y), R); R = R * (1 - .16 * ob * (np.sin(c * 19) > .75)); R = R - .10 * (manga > .5) * ss(.95, .55, y); R = R * (1 - .55 * lin)
    # pele, calçado
    mao = (dx > D['manga']) & (y > J['hand_L'][1] - .09); pe = (y < D['pe']) & (np.minimum(*[np.hypot(x - J['foot_' + L][0], z - .02 - J['foot_' + L][2]) - .10 * (y < .11) for L in 'LR']) < .092); pe |= (not fe) & (y < .212); pesc = ((y > D.get('gola', 1.355)) & (dx < .05)) | ((peito > .5) & (np.abs(a) > gl) & (np.abs(b) > gl)); pl = mao | pe | pesc; B = pl * 1.; G = np.where(pl, 0, G); R = np.where(pl, .93 + .07 * nq[:, 1], R)
    fz = np.where(x > cx, J['foot_L'][2], J['foot_R'][2]); tira = pe & ((y < .020) | (np.abs(y - (.118 if fe else .110)) < .009) | ((y > .02) & (y < .085) & (np.abs(z - fz - .075 - .35 * (.06 - y)) < .011))); G = np.where(tira, 1, G); R = np.where(tira, .35, R)
    return np.clip(np.stack([R, G, B], 1), 0, 1)

def tiras(img, L):
    """A faixa de baixo do mapa: mechas do cabelo com um brilho só, pele, pétala e faixa da testa."""
    y0 = int(L * CORPO); h = L - y0; v = np.clip((np.arange(h) - 4) / 55, 0, 1)[:, None]
    def poe(cel, f): x, w = CEL[cel]; u = np.clip((np.arange(-3, w + 1) - 3) / (w - 6), 0, 1)[None]; c = f(u + 0 * v, v + 0 * u); xs = np.arange(x - 3, x + w + 1); k = (xs >= 0) & (xs < L); img[y0:, xs[k]] = c[:, k]
    def cab(u, v): fio = np.abs(np.sin(u * 12 * np.pi + .9 * np.sin(v * 5))); b = np.exp(-((v - .42 - .05 * np.sin(u * 24 * np.pi)) / .07)**2); r = .20 + .26 * v + .16 * fio**.6 - .16 * (fio < .22) + .42 * b * (fio > .45); return np.stack([np.clip(r, .02, 1), 0 * u + 1, 0 * u + 1], -1)
    poe('cabelo', cab); poe('pele', lambda u, v: np.stack([.97 - .38 * ss(.90, 1, v) - .10 * ss(.08, .0, v), 0 * u, 0 * u + 1], -1)); poe('flor', lambda u, v: np.stack([1 - .45 * ss(.55, .15, v) - .25 * (np.abs(u - .5) < .05) * (v > .4), np.where(v < .16, 0., 1.), 0 * u], -1)); poe('faixa', lambda u, v: np.stack([1 - .5 * (np.minimum(v, 1 - v) < .10), np.where(np.abs(v - .5) < .10, 0., 1.), 0 * u], -1)); return img
