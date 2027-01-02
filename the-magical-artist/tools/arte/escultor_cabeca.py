"""A cabeça do Escultor, esculpida sobre o retrato aprovado (assets/ui/retratos/escultor.webp): mesma testa, mesmo queixo, mesmo olhar.
O rosto é medido no desenho grande do retrato e o nariz, a boca e o queixo têm volume próprio. O cabelo é feito mecha por mecha: nasce da risca, abraça a cabeça e vai para trás.
Tem malha (`cabeca`) e pintura (escultor_rosto.png, 1024) só dela; o pó de gelo é uma segunda pintura (escultor_po.png), que o jogo mistura na pele.
Medidas em pontos do desenho: x para a direita a partir do meio do rosto, y para baixo, z para a frente a partir da orelha."""
import cv2
import numpy as np
from scipy import ndimage as nd
A = lambda *x: np.array(x, float); uni = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
MEIO, S, CHAO, ATRAS = 522., .00060, 1.948, -.084                 # meio do rosto no desenho, metros por ponto, altura do queixo e plano da orelha
mundo = lambda P: np.stack([P[..., 0] * S, CHAO + (528 - P[..., 1]) * S, ATRAS + P[..., 2] * S], -1)
L = 1024; FX, FY, FE = 320., 152., 2.6                        # o rosto na folha: x = FX + x * FE, y = (y - FY) * FE. As mechas ficam à direita
LARG = ([140, 180, 230, 290, 340, 400, 430, 450, 470, 490, 510, 520, 529], [96, 112, 117, 115, 113.5, 110, 104, 97, 84, 69, 49, 38, 25]); PERFIL = ([120, 160, 200, 250, 284, 322, 350, 425, 440, 450, 457, 468, 478, 492, 508, 520, 530], [92, 114, 129, 139, 144, 133, 137, 141, 145, 148, 143.5, 147, 143, 138, 144, 143, 136])
smin = lambda a, b, k: np.minimum(a, b) - np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k); smax = lambda a, b, k: -smin(-a, -b, k)
def capsula(P, a, b, r0, r1): a, b = A(*a), A(*b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (r0 + (r1 - r0) * t)
def elip(P, c, r): q = (P - A(*c)) / A(*r); k = np.linalg.norm(q, axis=-1); return (k - 1) * min(r)

def rosto(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; ax = np.abs(x); Pm = np.stack([ax, y, z], -1); W = np.interp(y, *LARG); Z = np.interp(y, *PERFIL) ; z0 = -5.; n = 2.35
    f = (((ax / W) ** n + (np.maximum(z - z0, 0) / (Z - z0)) ** n) ** (1 / n) - 1) * np.minimum(W, 90)
    f = smax(f, y - np.where(z > 0, 529 - (138 - z) * .50, 460 + z * 1.3), 9); f = smax(f, -z - 45, 20); f = smax(f, 168 - y - (z > 0) * 0, 30)
    f = smin(f, elip(P, (0, 236, -8), (122, 168, 148)), 24)
    f = smax(f, -elip(Pm, (72, 317, 158), (35, 17, 40)), 13)                                            # a órbita
    f = smin(f, elip(Pm, (70, 372, 82), (34, 26, 36)), 26)                                              # a maçã do rosto
    f = smin(f, smin(capsula(P, (0, 318, 127), (-1, 402, 163), 7.5, 10.5), elip(Pm, (13, 411, 148), (10, 9.5, 14)), 9), 9)
    f = smin(f, elip(P, (0, 449, 139), (36, 6.5, 12)), 7); f = smin(f, elip(P, (0, 468, 138), (26, 7.5, 12)), 7)
    return f
def pescoco(n=24):
    """Torneado: pele lisa e uma sombra de queixo só, com a beirada marcada."""
    y = A(440, 500, 530, 556, 566, 600, 660, 710, 770, 860); r = np.interp(y, [440, 560, 700, 770, 860], [62, 64, 72, 100, 125]); z = np.interp(y, [440, 700, 770, 860], [-14, -30, 20, 60]); a = np.linspace(0, 2 * np.pi, n + 1); N = np.stack([np.sin(a), 0 * a, np.cos(a)], 1); P = np.stack([r[:, None] * N[:, 0], np.broadcast_to(y[:, None], (len(y), n + 1)) + 14 * np.cos(a) * ss(440, 556, y)[:, None], z[:, None] + r[:, None] * N[:, 2]], -1); i = (np.arange(len(y) - 1)[:, None] * (n + 1) + np.arange(n)[None]).ravel()
    return P.reshape(-1, 3), np.tile(N, (len(y), 1)), np.concatenate([np.stack([i, i + 1, i + n + 2], 1), np.stack([i, i + n + 2, i + n + 1], 1)]), np.repeat(np.interp(y, [556, 566], [.68, 1.]), n + 1)
def orelha(P):
    """Uma orelha limpa, colada à cabeça e virada um pouco para a frente."""
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; c, s = np.cos(.55), np.sin(.55); q = np.stack([(x - 122) * c + (z + 6) * s, y - 338 + (x - 122) * .12, -(x - 122) * s + (z + 6) * c], -1); larg = np.interp(q[..., 1], [-52, -20, 20, 52], [1.1, 1.12, .92, .66])
    f = elip(np.stack([q[..., 2] / larg, q[..., 1], q[..., 0]], -1), (0, 0, 0), (28, 50, 10)); return smax(f, -elip(np.stack([q[..., 2] / larg, q[..., 1], q[..., 0]], -1), (5, -3, 10), (17, 33, 8)), 5)
def malha(campo, lo, hi, passo, tri, alisa=1.6):
    """Campo em malha, com a normal tirada do próprio campo: lisa de perto, com poucos triângulos."""
    from skimage.measure import marching_cubes
    import fast_simplification as fs
    lo, hi = A(*lo), A(*hi); n = np.ceil((hi - lo) / passo).astype(int) + 1; g = np.stack(np.meshgrid(*[lo[i] + passo * np.arange(n[i]) for i in range(3)], indexing='ij'), -1); V = nd.gaussian_filter(campo(g).astype(np.float32), .7); v, f, _, _ = marching_cubes(V, 0.); v, f = fs.simplify(v.astype(np.float32), f.astype(np.int32), target_count=tri, agg=8); v = v.astype(float); G = nd.gaussian_filter(V, alisa); N = uni(np.stack([nd.map_coordinates(nd.sobel(G, i), v.T, order=1, mode='nearest') for i in range(3)], 1)); p = v * passo + lo
    fn = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); f = f if (fn * N[f].mean(1)).sum() > 0 else f[:, ::-1]; return p, N, f.astype(int)

# ================================================================ cabelo
HC, HR = A(0, 226, -18), A(163, 188, 172)                         # a cabeça já com o cabelo por cima
def casco(P, sobe=0.): d = (P - HC) / HR; return HC + d / np.linalg.norm(d, axis=-1, keepdims=True) * (HR + sobe)
def curva(pts, n):
    """Curva lisa que passa por todos os pontos."""
    p = np.array(pts, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1) ** .5)]; from scipy.interpolate import CubicSpline
    return CubicSpline(t / t[-1], p)(np.linspace(0, 1, n))
def fita(C, fora, larg, gordo, lado, tile, n=6, v0=.0, v1=1., avesso=True):
    """Mecha: seção de lente (o dorso cheio, o avesso chato), que afina até a ponta."""
    C = np.array(C, float); m = len(C); t = uni(np.gradient(C, axis=0)); N = uni(fora - t * (fora * t).sum(1, keepdims=True)); B = np.cross(t, N) * lado; u = np.linspace(-1, 1, n + 1); larg, gordo = np.broadcast_to(larg, m), np.broadcast_to(gordo, m); h = np.sqrt(np.clip(1 - u ** 2, 0, 1)) * .8 + .2 * (1 - np.abs(u))
    P = C[:, None] + B[:, None] * (larg[:, None] * u)[..., None] + N[:, None] * (gordo[:, None] * h)[..., None]; Nn = uni(N[:, None] * (1.15 - .25 * np.abs(u))[None, :, None] + B[:, None] * (u * .75)[None, :, None]); Q = C[:, None] + B[:, None] * (larg[:, None] * u)[..., None] - N[:, None] * (gordo[:, None] * h * .35)[..., None]
    uv = np.stack([np.broadcast_to((u + 1) / 2, (m, n + 1)), np.broadcast_to(np.linspace(v0, v1, m)[:, None], (m, n + 1))], -1); i = (np.arange(m - 1)[:, None] * (n + 1) + np.arange(n)[None]).ravel(); f = np.concatenate([np.stack([i, i + 1, i + n + 2], 1), np.stack([i, i + n + 2, i + n + 1], 1)]); p = P.reshape(-1, 3); fn = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); f = f if (fn * Nn.reshape(-1, 3)[f].mean(1)).sum() > 0 else f[:, ::-1]
    x = 656 + 92 * tile; w = 88; uv = np.stack([(x + 2 + uv[..., 0] * (w - 4)) / L, (4 + uv[..., 1] * 1012) / L], -1).reshape(-1, 2); k = len(p); Q = Q if avesso else Q[:0]; f2 = f[:, ::-1] + k if avesso else f[:0]; Nn2 = -Nn.reshape(-1, 3)[:len(Q.reshape(-1, 3))]; return dict(p=np.concatenate([p, Q.reshape(-1, 3)]), n=np.concatenate([Nn.reshape(-1, 3), Nn2]), uv=np.concatenate([uv, uv[:len(Nn2)]]), f=np.concatenate([f, f2]), ao=np.r_[np.ones(k), np.full(len(Nn2), .8)])
# do desenho: cada mecha é (pontos do lado direito, meia largura, grossura, pintura, quanto sai da cabeça, ponta solta?)
ALTO = [([(2, 46, 42), (44, 44, 8), (92, 108, -98), (30, 258, -188)], 42, 12, 0, 1), ([(4, 74, 88), (68, 60, 42), (136, 138, -62), (48, 290, -180)], 42, 12, 1, 3), ([(6, 106, 118), (84, 88, 78), (158, 180, -36), (64, 314, -172)], 40, 12, 2, 5), ([(8, 138, 136), (88, 112, 104), (163, 222, 0), (152, 300, -84), (78, 338, -158)], 38, 12, 0, 7)]
FRENTE = [([(8, 190, 142), (20, 148, 142), (52, 130, 134), (90, 166, 112), (118, 228, 74), (142, 284, 22), (160, 340, -40), (160, 400, -76)], 20, 9, 1, 9), ([(7, 168, 142), (30, 118, 134), (92, 124, 108), (138, 196, 60), (160, 262, 8), (172, 320, -44), (178, 382, -80), (190, 450, -92)], 23, 10, 2, 8), ([(6, 150, 140), (60, 98, 116), (128, 142, 66), (165, 218, -4), (172, 286, -66), (168, 352, -106), (186, 430, -116)], 25, 10, 0, 7), ([(7, 176, 142), (16, 156, 141), (36, 148, 138), (62, 166, 128), (80, 196, 112)], 11, 6, 2, 1)]
def cabelo():
    o = []; rg = np.random.default_rng(3); fora = lambda C: uni((C - HC) / HR ** 2)
    for x in (0,): C = casco(curva([(0, 62, 74), (0, 42, 20), (0, 40, -20), (0, 66, -110), (0, 160, -178), (0, 262, -190)], 14), 0); o.append((fita(C, fora(C), 62 * np.r_[.1, .35, .6, np.linspace(.8, 1, 11)], 9, 1, 1), None))
    for l in (-1, 1):
        for k, (pts, larg, gordo, tile, sobe) in enumerate(ALTO + FRENTE):
            solta = k >= len(ALTO); n = 22 if solta else 20; C = curva([(l * x, y, z) for x, y, z in pts], n); u = np.linspace(0, 1, n); f = ss(.50, .95, u)[:, None] if solta else 0; B = casco(C, sobe); C = B * (1 - f) + C * f; q = np.interp(u, [0, .18, .5, .8, 1], [.18, .72, 1., .72, .02] if solta else [.30, .8, 1., 1., .72])
            o.append((fita(C, fora(C), larg * q, gordo * np.maximum(q, .15), l, tile, avesso=solta), None))
    # o forro: sem ele, entre uma mecha e outra se via a pele
    az = np.linspace(-np.pi, np.pi, 41); b = np.interp(np.abs(np.degrees(az)), [0, 18, 34, 52, 66, 80, 100, 125, 180], [194, 184, 186, 232, 284, 306, 304, 380, 396]); u = np.linspace(0, 1, 9)[:, None]; R = HR - 5; sb = np.arcsin(np.clip((b - HC[1]) / R[1], -.96, .96)); ph = sb * (1 - u) - np.pi / 2 * u; P = HC + np.stack([np.cos(ph) * np.sin(az), np.sin(ph), np.cos(ph) * np.cos(az) * np.ones_like(u)], -1) * R; N = fora(P); uv = np.stack(np.broadcast_arrays((656 + 92 * 3 + 6 + 76 * np.abs(np.mod(np.arange(41) * .25, 2) - 1)) / L, (60 + 800 * u) / L), -1); i = (np.arange(8)[:, None] * 41 + np.arange(40)[None]).ravel(); f = np.concatenate([np.stack([i, i + 1, i + 42], 1), np.stack([i, i + 42, i + 41], 1)]); p = P.reshape(-1, 3); fn = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); m = np.linalg.norm(fn, axis=1) > 1e-6; f, fn = f[m], fn[m]; f = f if (fn * N.reshape(-1, 3)[f].mean(1)).sum() > 0 else f[:, ::-1]; N = N.reshape(-1, 3); uv = uv.reshape(-1, 2); o.append((dict(p=np.r_[p, p - N * 2], n=np.r_[N, -N], uv=np.r_[uv, uv], f=np.r_[f, f[:, ::-1] + len(p)], ao=np.ones(2 * len(p)), fino=1), None))
    # as costas: do nó para baixo, por trás dos ombros, até a cintura. Em metros, porque acompanham o corpo
    des = lambda Q: np.stack([Q[:, 0] / S, 528 - (Q[:, 1] - CHAO) / S, (Q[:, 2] - ATRAS) / S], 1)
    for cam, xs in ((1, np.linspace(-1, 1, 7)), (0, np.linspace(-.92, .92, 8))):
        for k, x in enumerate(xs):
            c = 1 - .34 * x * x; d = rg.uniform(-.02, .02); z = -.010 * cam; s_ = .012 * np.sin(3.1 * k + cam); Q = A((.050 * x, 2.110, -.190 * c + z + .012), (.096 * x + s_ * .3, 1.995, -.212 * c + z), (.132 * x - s_, 1.870, -.232 * c + z), (.150 * x + s_, 1.720, -.262 * c + z), (.162 * x + d, 1.48, -.258 * c + z), (.160 * x + d, 1.25, -.250 * c + z), (.138 * x + 2 * d, 1.03 + .10 * abs(x) + 2 * d - .05 * cam, -.244 * c + z)); C = curva(des(Q), 15); u = np.linspace(0, 1, 15); q = np.interp(u, [0, .15, .5, .8, 1], [.55, .9, 1., .8, .03]); o.append((fita(C, np.broadcast_to(A(.9 * x, 0, -1.), C.shape), 41 * q, 13 * np.maximum(q, .2), 1, (3, k % 3)[cam], n=4), 'costas'))
    return o

# ================================================================ pintura
def pintura(ret):
    """ret: o desenho grande do retrato, já limpo (1024). Do rosto só se aproveita a pele de dentro; o que a mecha cobria é pele de novo."""
    ret = ret.astype(np.float32) / 255; yy, xx = np.mgrid[0:L, 0:L].astype(np.float32); X, Y = (xx - FX) / FE, yy / FE + FY; B = cv2.remap(ret, X + MEIO, Y, cv2.INTER_CUBIC); W = np.interp(Y, *LARG); ax = np.abs(X); pele = np.median(ret[335:400, 455:480].reshape(-1, 3), 0); m = (ax < W - 9) & (Y < 520 - .02 * ax) & (Y > 205)
    m &= ~((ax > W - 20) & (Y > 440)); m &= ~((Y < 262) & (ax > 30)); m &= ~((X < -80) & (Y < 296)); m &= ~((X < -72) & (Y > 330) | (X > 68) & (Y > 342)); m &= ~((Y < 274) & (ax > 60)); m &= ~((ax > 100) & (Y < 300)); m &= ~((Y > 274) & (Y < 300) & (ax > 106))      # lado do rosto: o risco da bochecha e a emenda do retrato saem
    k = cv2.GaussianBlur(nd.binary_erosion(m, iterations=6).astype(np.float32), (0, 0), 5)[..., None]; rosa = A(.80, .78, .96) ; base = np.broadcast_to(pele, B.shape).astype(np.float32).copy(); q = np.clip(B * 1.18 - cv2.GaussianBlur(B, (0, 0), 2.2) * .18, 0, 1); I = base * (1 - k) + q * k
    som = lambda v, f: I * (1 - np.clip(v, 0, 1)[..., None] * f * (1 - np.array((.66, .68, .87), np.float32)))      # sombra de pele: rosada, nunca marrom
    I = som(ss(-34, -2, ax - W) * ss(300, 380, Y), .30); I = som(ss(226, 186, Y), .55); I = som(ss(519, 530, Y), .55); I = som(np.exp(-((X + 2) / 11) ** 2 - ((Y - 428) / 5) ** 2), .35)
    rub = np.exp(-((ax - 68) / 26) ** 2 - ((Y - 374) / 15) ** 2)[..., None] * .16; I = I * (1 - rub) + np.array((.62, .62, .94), np.float32) * rub; rng = np.random.default_rng(4)
    a, b = (xx - 46) / 1.5, (yy - 925) / 1.5; dentro = np.hypot((a - 1) / 19, (b + 6) / 34); con = np.hypot((a + 2) / 10, (b - 4) / 17); sel = (xx < 92) & (yy > 838); ore = pele * (1 - (ss(1.02, .80, dentro) * .55 + ss(1.0, .6, con) * .45)[..., None] * (1 - A(.66, .68, .87))); tr = np.maximum(np.exp(-((dentro - 1.0) * 11) ** 2) * ss(30, 8, b) * ss(20, 8, a * .4 + b * .5), np.exp(-((con - 1.) * 8) ** 2) * ss(-2, 5, a) * .8); ore = ore * (1 - tr[..., None] * .8 * (1 - A(.42, .28, .42))); I[sel] = ore[sel]
    for t in range(4):                                       # as mechas: papel quase branco, sombra lilás de um lado, risco de nanquim nas bordas e poucos fios por dentro
        x0 = 656 + 92 * t; w = 88; u = ((np.arange(w * 4) + .5) / w / 4)[None]; v = np.linspace(0, 1, L * 2)[:, None]; cor, lil = ((A(.985, .965, .945), A(.905, .845, .815)) if t < 3 else (A(.880, .820, .790), A(.765, .690, .665))); g = ss(.58, .92, u + .05 * np.sin(v * 7 + t)) * .85 + .25 * ss(.20, .0, u) + .40 * ss(.10, .0, v); T = cor + (lil - cor) * np.clip(g, 0, 1)[..., None]
        for j in range(5 if t < 3 else 4): c = rng.uniform(.16, .86) + .05 * np.sin(v * rng.uniform(3, 7) + rng.uniform(0, 6)); a, b = np.sort(rng.uniform(.02, .98, 2)); gr = rng.uniform(.006, .013); T = T * (1 - (np.exp(-((u - c) / gr) ** 2) * ss(a, a + .12, v) * ss(b + .14, b, v) * .85)[..., None] * (1 - A(.42, .30, .34)))
        bo = np.maximum(ss(.085, .035, u), ss(.915, .965, u)); T = T * (1 - bo[..., None]) + A(.36, .24, .27) * bo[..., None]; I[:, x0:x0 + w] = cv2.resize(T.astype(np.float32), (w, L), interpolation=cv2.INTER_AREA)
    po = np.zeros((L, L), np.float32); rg = np.random.default_rng(11)      # o pó de gelo: um toque de pincel seco na ponta do nariz, um resto na bochecha
    n = lambda s: (lambda a: (a - a.mean()) / a.std())(cv2.GaussianBlur(rg.normal(size=(L, L)).astype(np.float32), (0, 0), s)); man = n(5.) * .55 + n(1.6) * .45
    for cx, cy, rx, ry, f in ((1, 401, 17, 14, 1.30), (-3, 384, 9, 11, .80), (52, 384, 25, 11, .66)): d = np.exp(-((X - cx) / rx) ** 2 - ((Y - cy - .18 * (X - cx)) / ry) ** 2); po = np.maximum(po, ss(.42, .62, d * f + man * .13))
    for _ in range(46): a = rg.normal(size=2) * (26, 15); r = rg.uniform(.6, 1.7); cv2.circle(po, (int((FX + (4 + a[0]) * FE) * 8), int((398 + a[1] - FY) * FE * 8)), int(r * FE * 8), 1., -1, cv2.LINE_AA, 3)
    return I.clip(0, 1), np.clip(cv2.GaussianBlur(po, (0, 0), 1.4), 0, 1)

def cabeca(ret):
    """Devolve a superfície (em metros, com pesos), a pintura (BGR 0..1) e o pó."""
    o = []; p, n, f = malha(rosto, (-150, 60, -170), (150, 560, 200), 3., 2800); uv = np.stack([(FX + np.clip(p[:, 0], -119, 119) * FE) / L, (np.clip(p[:, 1], 160, 534) - FY) * FE / L], 1); o.append(dict(p=p, n=n, uv=uv, f=f, ao=1 - .18 * ss(526, 540, p[:, 1]), W=dict(head=np.ones(len(p)))))
    p, n, f, ao = pescoco(); k = ss(600, 700, p[:, 1]); o.append(dict(p=p, n=n, uv=np.zeros((len(p), 2)) + A(FX + 30 * FE, (225 - FY) * FE) / L, f=f, ao=ao, W=dict(head=1 - k, chest=k)))
    p, n, f = malha(orelha, (80, 270, -60), (190, 410, 50), 2., 420, 1.); a = -(p[:, 0] - 122) * np.sin(.55) + (p[:, 2] + 6) * np.cos(.55); b = p[:, 1] - 338 + (p[:, 0] - 122) * .12; uvo = np.stack([(46 + np.clip(a, -29, 29) * 1.5) / L, (925 + np.clip(b, -56, 56) * 1.5) / L], 1)
    for l in (-1, 1): q = p * A(l, 1, 1); g = f if l > 0 else f[:, ::-1]; o.append(dict(p=q, n=n * A(l, 1, 1), uv=uvo, f=g, ao=np.ones(len(q)), W=dict(head=np.ones(len(q)))))
    for x, costas in cabelo():
        y = mundo(x['p'])[:, 1]; a, b = ss(1.95, 1.72, y), ss(1.56, 1.28, y); x['W'] = dict(head=1 - a, juba1=a * (1 - b), juba2=a * b) if costas else dict(head=np.ones(len(y))); o.append(x)
    for x in o: x['p'] = mundo(x['p']); x['n'] = uni(x['n'] * A(1, -1, 1)); g = x['f']; fn = np.cross(x['p'][g[:, 1]] - x['p'][g[:, 0]], x['p'][g[:, 2]] - x['p'][g[:, 0]]); x['f'] = g if (fn * x['n'][g].mean(1)).sum() > 0 or len(x['f']) < 0 else g[:, ::-1]; x['traco'] = np.full(len(x['p']), 0. if x.pop('fino', 0) else .35)
    return o, *pintura(ret)
