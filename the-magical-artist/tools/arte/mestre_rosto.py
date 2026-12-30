"""O rosto que estava debaixo das máscaras: um homem de cinquenta e tantos anos, cansado. É visto de muito perto, uma vez só, então tem malha e textura próprias.
Os olhos não estão na textura: quem os desenha é assets/characters/mestre/gente.gdshader, para ficarem nítidos a qualquer distância, piscarem e olharem.
Medidas em unidades do desenho do Mascareiro (y para baixo). O ladrilho do rosto mostra x de -52 a 52 e y de 78 a 206."""
import cv2
import numpy as np
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator
from malha import faces_grade, uni
from rosto_desenhado import Folha, curva, elipse
LADO = 1024; ROSTO = (4, 4, 672, 832); CABELO = (688, 4, 332, 832); OLHO = (17.4, 140.5)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
uv_rosto = lambda P: np.stack([ROSTO[0] + (P[..., 0] - 414 + 52) / 104 * ROSTO[2], ROSTO[1] + (P[..., 1] - 78) / 128 * ROSTO[3]], -1) / LADO
uv_cabelo = lambda u, v: np.stack([CABELO[0] + 2 + np.clip(u, 0, 1) * (CABELO[2] - 4), CABELO[1] + 2 + np.clip(v, 0, 1) * (CABELO[3] - 4)], -1) / LADO

# ================================================================ forma
def esculpe(P):
    x, y = P[..., 0] - 414, P[..., 1]; f = ss(0, 14, P[..., 2]); e = lambda cx, cy, sx, sy: np.exp(-((x - cx) / sx)**2 - ((y - cy) / sy)**2); par = lambda cx, cy, sx, sy: e(-cx, cy, sx, sy) + e(cx, cy, sx, sy); P = P.copy()
    z = 3.2 * par(15, 128, 13, 5) + 1.2 * e(0, 129, 6, 7) - 7.0 * par(17, 139, 11, 7) + 3.8 * par(17.4, 141, 8, 6) + 1.3 * par(17, 149.5, 8, 2.6) - .8 * par(18, 153.5, 9, 1.8)
    z += 5.2 * e(0, 141, 3.8, 9) + 7.0 * e(0, 151, 4.6, 8) + 8.2 * e(0, 159, 5.6, 5.2) + 4.2 * par(6.8, 161.5, 3.4, 3.4) - 1.0 * e(0, 166, 9, 1.8)
    z += 3.4 * par(26, 151, 9, 7) - 4.2 * par(25, 170, 7, 10) + 3.6 * e(0, 175, 15, 10) + 1.6 * e(0, 174.6, 9.5, 2.0) - 1.9 * e(0, 177.5, 11, 1.1) + 2.0 * e(0, 180.6, 8, 2.3) - 1.8 * e(0, 185.2, 9, 2.4) + 4.6 * e(0, 194.5, 12, 7) + 1.4 * par(19, 184, 6, 9)
    P[..., 2] += z * f; return P
def malha_rosto():
    """Só a parte da frente do crânio; o resto o cabelo cobre."""
    ys = np.r_[np.linspace(83.5, 119, 8), np.linspace(122, 199, 36), 200.8, 202.1, 202.8]; yy = np.where(ys > 140, (ys - 140) / 63, (ys - 140) / 58); s_ = np.sqrt(np.maximum(1 - yy**2, 0)); ph = np.linspace(-1, 1, 35); ph = np.sign(ph) * (np.abs(ph) * .62 + np.abs(ph)**2.2 * .38) * 2.05
    ax = np.where(yy > 0, 40 * (1 - .13 * ss(.10, .62, yy) - .13 * ss(.62, .98, yy)), 41); X = 414 + (s_ * ax)[:, None] * np.sin(ph); Z = np.cos(ph); Z = -2 + s_[:, None] * Z * np.where(Z > 0, 46, 50); Y = np.repeat(ys[:, None], len(ph), 1); Y = Y - 6 * ss(1.0, 2.0, np.abs(ph)) * ss(150, 200, Y); P = esculpe(np.stack([X, Y, Z], -1)); return P, uv_rosto(P)
def malha_cabelo():
    """Puxado para trás, com entradas; a beira se desfaz em fios (alfa da textura)."""
    nv, nu = 14, 41; th, ph = np.meshgrid(np.linspace(0, 1, nv), np.linspace(-np.pi, np.pi, nu), indexing='ij'); lim = PchipInterpolator([0, .30, .62, .95, 1.25, 1.6, 2.1, np.pi], [1.06, 1.02, .98, 1.20, 1.66, 2.0, 2.10, 2.18])(np.abs(ph)); t = th * lim; s_ = np.sin(t); n = np.stack([s_ * np.sin(ph), -np.cos(t), s_ * np.cos(ph)], -1); g = 1 + .020 * np.cos(ph * 13 + th * 2) * ss(.1, .5, th) + .020 * np.cos(ph * 7) * ss(.1, .4, th) - .050 * ss(.80, 1, th)
    P = np.array([414, 140, -3.]) + n * np.stack([45.5 * g, 65.5 * g, np.where(n[..., 2] > 0, 49., 55.) * g], -1); return P, uv_cabelo((ph / (2 * np.pi) + .5) * .62, .02 + .96 * th)
def mecha(p, larg, seg=7):
    """Fita fina que segue os pontos, de costas para a cabeça; as duas faces aparecem."""
    c = curva(p, 12); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; t /= t[-1]; k = np.linspace(0, 1, seg + 1); c = np.stack([np.interp(k, t, c[:, i]) for i in range(3)], 1); d = uni(np.gradient(c, axis=0)); fora = uni(c - [414, c[0, 1], -4]); l = uni(np.cross(d, fora)); w = larg * np.interp(k, [0, .15, .6, 1], [.5, 1, .8, .12]); m = c + fora * (w * .30)[:, None]
    return np.stack([c - l * w[:, None], m, c + l * w[:, None]], 1), k
MECHAS = [((-7, 88, 34), (-20, 92, 47), (-31, 108, 47), (-38, 134, 40), (-39, 160, 34), 2.6), ((-14, 87, 30), (-31, 98, 42), (-42, 124, 33), (-45, 156, 24), (-43, 184, 22), 3.0), ((-4, 88, 36), (-11, 93, 50), (-15, 106, 52), (-14, 119, 51), (-11, 126, 51), 1.5),
          ((8, 88, 34), (22, 93, 46), (33, 112, 45), (39, 138, 38), (38, 158, 34), 2.4), ((15, 87, 30), (32, 98, 40), (43, 126, 31), (46, 160, 22), (45, 194, 18), 3.2), ((5, 88, 36), (16, 94, 49), (24, 106, 48), (27, 120, 46), (26, 131, 45), 1.4), ((-24, 100, 10), (-43, 120, 6), (-47, 150, 0), (-45, 178, 2), (-41, 200, 6), 3.0), ((26, 100, 8), (44, 122, 4), (47, 152, -4), (45, 176, -4), (42, 192, 0), 2.6)]

# ================================================================ pintura
def pinta_rosto():
    w, h = ROSTO[2] * 2, ROSTO[3] * 2; X = lambda x: (np.asarray(x, float) + 52) / 104 * w; Y = lambda y: (np.asarray(y, float) - 78) / 128 * h; U = w / 104; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); x, y = xx / U - 52, yy / U + 78; r = np.random.default_rng(3)
    import rosto_desenhado as rd; guarda = rd.Z; rd.Z = 2                                                      # já se pinta no dobro do tamanho
    base = np.array([238, 192, 160], np.float32); som = np.array([206, 146, 124], np.float32); fundo = np.array([164, 100, 94], np.float32); verm = np.array([224, 132, 112], np.float32); F = Folha(np.ones((h, w, 3), np.float32) * base / 255)
    P = lambda *p: [(float(X(a)), float(Y(b))) for a, b in p]; T = lambda pts, larg, cor, f=1.: F.traco(P(*pts), [l * U for l in larg], cor, f); M = lambda pts, borra=0.: F.mascara(np.array(curva(P(*pts))), borra * U); g = lambda cx, cy, sx, sy: np.exp(-((x - cx) / sx)**2 - ((y - cy) / sy)**2); par = lambda cx, cy, sx, sy: g(-cx, cy, sx, sy) + g(cx, cy, sx, sy)
    # ---- volumes: primeiro largos e macios, depois recortes de pincel
    F.pinta(ss(26, 40, np.abs(x)) * .85, som); F.pinta(ss(186, 204, y) * .55, som); F.pinta(par(25, 170, 8, 15) * .62, som); F.pinta(par(17, 137, 13, 9) * .55, som); F.pinta(par(22, 156, 10, 6) * .32, verm); F.pinta(g(0, 160, 7, 5) * .40, verm); F.pinta(g(0, 100, 22, 12) * .35, (250, 214, 184)); F.pinta(par(24, 148, 7, 3.4) * .30, (250, 212, 182)); F.pinta(g(0, 196, 8, 5) * .28, (248, 206, 178))
    for l in (-1, 1):
        F.pinta(M([(l * 29, 160), (l * 23, 163), (l * 18.5, 172), (l * 19, 183), (l * 23, 190), (l * 31, 178), (l * 33, 166), (l * 29, 160)], .7), som, .60)      # cova da bochecha
        F.pinta(M([(l * 4.6, 133), (l * 9, 131), (l * 17, 129.6), (l * 26, 133), (l * 28.5, 139), (l * 22, 134.5), (l * 12, 134.4), (l * 7.6, 139), (l * 5.6, 147), (l * 4.6, 133)], .5), som, .72)      # sombra da arcada
        # ---- olheiras: a mancha, a bolsa e a dobra
        F.pinta(M([(l * 7.4, 143), (l * 11, 148.6), (l * 18, 151.4), (l * 25, 149), (l * 28, 143.6), (l * 22, 146), (l * 14, 146), (l * 7.4, 143)], .8), (150, 92, 112), .62); F.pinta(par(17.5, 147.2, 8, 2.0) * .35, (168, 98, 116)); F.pinta(M([(l * 11, 147.6), (l * 18, 149.2), (l * 24, 147.4), (l * 18, 148), (l * 11, 147.6)], .35), (244, 200, 176), .55)
        T([(l * 7.6, 144.2), (l * 11.5, 149.6), (l * 18.5, 152.2), (l * 25.2, 150)], [.10, .42, .50, .08], fundo, .80); T([(l * 10, 152.2), (l * 17, 155.6), (l * 23.5, 154.2)], [.06, .30, .05], fundo, .50); T([(l * 8.6, 146.6), (l * 10.6, 150.6), (l * 13, 152.6)], [.05, .22, .05], fundo, .45)
        for k, (a, b) in enumerate(((-2.4, -4.4), (0, .2), (2.2, 4.4), (4.4, 8.4))): T([(l * 28.4, 141 + a), (l * 31, 141 + (a + b) / 2 - .3), (l * (34.6 - .5 * k), 141 + b)], [.34, .26, .05], fundo, .62)      # pés de galinha
        # ---- sulco do nariz à boca, e o da boca ao queixo
        F.pinta(M([(l * 8.6, 160), (l * 14, 166), (l * 17.4, 175), (l * 17, 182), (l * 20.5, 176), (l * 18.6, 166), (l * 12, 159.6), (l * 8.6, 160)], .7), som, .72); T([(l * 8.8, 160.4), (l * 13.8, 166), (l * 16.6, 173.4), (l * 16.8, 180)], [.16, .62, .50, .07], fundo, .85); T([(l * 13.4, 180.6), (l * 14.6, 185.4), (l * 13.6, 190.6)], [.07, .36, .06], fundo, .62)
        F.pinta(M([(l * 4.9, 158), (l * 8.6, 158.4), (l * 10.4, 162), (l * 8, 165), (l * 4.6, 164.4), (l * 4.9, 158)], .45), verm, .50); T([(l * 8.0, 157.6), (l * 10.3, 160.4), (l * 9.6, 164.2)], [.08, .40, .12], fundo, .80); F.pinta(F.mascara(elipse(X(l * 4.3), Y(164.6), 2.3 * U, .85 * U, l * .25), .12 * U), (112, 52, 54), .92)
    F.pinta(M([(2.2, 134), (4.4, 146), (5.4, 156), (8, 161), (4.6, 163), (2.8, 156), (1.8, 146), (2.2, 134)], .5), som, .72); F.pinta(M([(-1.6, 140), (.2, 140), (.4, 153), (-1.6, 153), (-1.6, 140)], .5), (252, 222, 196), .55); F.pinta(F.mascara(elipse(X(-1.2), Y(157.8), 1.9 * U, 1.3 * U), .5 * U), (255, 232, 212), .75); T([(-3.2, 164.9), (0, 166.2), (3.2, 164.9)], [.12, .34, .12], fundo, .7)
    F.pinta(M([(-4, 167), (0, 166.4), (4.6, 167), (3.2, 172.4), (0, 173.4), (-2.6, 172.4), (-4, 167)], .8), som, .55)
    # ---- testa
    for yb, w_, f, d in ((97, 17, .50, .5), (103.4, 22, .72, -.4), (110, 24, .82, .3), (116.4, 19, .60, -.2)): T([(-w_, yb + 1.9), (-w_ * .55, yb - .5 + d), (0, yb + .7), (w_ * .5, yb - .7 - d), (w_, yb + 1.6)], [.05, .36, .28, .38, .05], fundo, f * .85); F.pinta(M([(-w_ * .8, yb + 1.7), (0, yb + 1.5), (w_ * .8, yb + 1.2), (0, yb + 3.0), (-w_ * .8, yb + 1.7)], .5), (250, 212, 184), .40)
    T([(-3.4, 121), (-2.7, 126), (-3.5, 131)], [.06, .46, .08], fundo, .75); T([(3.0, 120), (2.7, 126), (3.7, 130.4)], [.06, .40, .08], fundo, .70); T([(-4.6, 134), (0, 135.2), (4.6, 134)], [.05, .28, .05], fundo, .5)
    # ---- boca: fina, seca, com os cantos quase para cima
    F.pinta(M([(-11, 177.4), (-5, 174.8), (-1.8, 174.2), (0, 174.9), (1.8, 174.2), (5, 174.8), (11, 177.2), (5, 177.5), (0, 177.8), (-5, 177.5), (-11, 177.4)], .25), (186, 116, 106), .70); F.pinta(M([(-9.6, 178), (0, 178.2), (9.6, 177.8), (5.6, 180.8), (0, 181.5), (-5.6, 180.8), (-9.6, 178)], .30), (208, 138, 120), .62); F.pinta(M([(-4.6, 179.7), (0, 180.1), (4, 179.7), (0, 180.9), (-4.6, 179.7)], .25), (244, 188, 170), .70); F.pinta(M([(-7, 183.2), (0, 184), (7, 183.2), (4, 186.4), (-4, 186.4), (-7, 183.2)], .7), som, .80)
    T([(-12.2, 176.7), (-8, 177.6), (-2.6, 177.4), (0, 178.0), (2.6, 177.4), (8, 177.6), (12.2, 176.5)], [.30, .50, .42, .50, .42, .50, .30], (96, 42, 48)); [T([(l * 12, 176.6), (l * 13.2, 177.6), (l * 13.4, 179.2)], [.42, .30, .05], fundo, .85) for l in (-1, 1)]
    for a in (-6.4, -3.1, .3, 3.6, 6.6): T([(a, 178.6), (a * 1.04, 180.6)], [.10, .05], (160, 84, 84), .5)
    # ---- barba rala: a sombra por baixo e fio por fio
    dens = np.clip(1.05 * g(0, 193, 17, 10) + .95 * ss(20, 34, np.abs(x)) * ss(160, 180, y) + 1.0 * par(6.5, 170.6, 7.5, 2.7) + .75 * par(14, 185, 6, 8) + .35 * ss(182, 198, y), 0, 1) * (1 - .97 * np.exp(-(x / 12.5)**4 - ((y - 178.2) / 4.6)**4)) * (1 - .7 * g(0, 170, 1.6, 4)); F.pinta(nd.gaussian_filter(dens, 1.2 * U) * .46, (140, 116, 122))
    n = 0
    while n < 1900:
        a, b = r.uniform(-40, 40), r.uniform(164, 205); i, j = int(min(max(Y(b), 0), h - 1)), int(min(max(X(a), 0), w - 1))
        if r.random() > dens[i, j] * .92 + .01: continue
        n += 1; an = np.arctan2(1, a / 26 + r.normal(0, .25)); c = .7 + 1.1 * r.random(); cor = (84, 66, 74) if r.random() < .62 else (188, 180, 184) if r.random() < .55 else (112, 92, 98); q = np.array([[X(a), Y(b)], [X(a + np.cos(an) * c * .55), Y(b + np.sin(an) * c * .5)], [X(a + np.cos(an) * c + r.normal(0, .15)), Y(b + np.sin(an) * c)]]); cv2.polylines(F.o, [np.round(q * 16).astype(np.int32)], False, tuple(float(v) / 255 for v in cor), 1 + int(r.random() < .3), cv2.LINE_AA, 4)
    # ---- sobrancelhas: grossas, grisalhas, a ponta de dentro erguida
    for l in (-1, 1):
        eixo = curva([(l * 6.6, 123.2), (l * 11, 122.8), (l * 18, 123.8), (l * 25, 127.2), (l * 29.4, 131.6)], 40); F.pinta(M([(l * 6.4, 125), (l * 11, 125), (l * 18, 125.8), (l * 25, 129), (l * 29.4, 131.8), (l * 24.4, 125.6), (l * 17, 121.8), (l * 10.6, 120.8), (l * 6.6, 121.6), (l * 6.4, 125)], .35), (74, 54, 62), .82)
        for k in range(230):
            t = r.random(); p = eixo[int(t * (len(eixo) - 1))]; g2 = 2.0 * (1 - .75 * t**2) ; b = p[1] + r.uniform(-g2, g2); an = np.radians(-72 + 88 * t + r.normal(0, 9)); c = 2.6 + 1.6 * r.random(); cor = (46, 32, 42) if r.random() < .70 else (156, 146, 152); q = np.array([[X(p[0]), Y(b)], [X(p[0] + l * np.cos(an) * c * .5), Y(b + np.sin(an) * c * .55)], [X(p[0] + l * np.cos(an) * c), Y(b + np.sin(an) * c * .85)]]); cv2.polylines(F.o, [np.round(q * 16).astype(np.int32)], False, tuple(float(v) / 255 for v in cor), 2, cv2.LINE_AA, 4)
    # ---- a marca de anos de máscara: um fio mais claro no contorno, e manchas da idade
    for l in (-1, 1): T([(l * 35, 106), (l * 37.6, 130), (l * 35.4, 158), (l * 28, 182), (l * 15, 199)], [.15, .9, 1.1, .9, .15], (250, 216, 194), .34); T([(l * 36.6, 108), (l * 39.2, 131), (l * 36.9, 159), (l * 29.4, 183.4), (l * 16, 200.6)], [.08, .36, .40, .34, .08], (184, 112, 104), .50)
    for a, b, k in ((-29, 118, .8), (31, 122, 1.0), (27, 158, .7), (-24, 159, .6), (-31, 150, .5)): F.pinta(F.mascara(elipse(X(a), Y(b), k * U, k * .8 * U), .2 * U), (190, 126, 100), .55)
    rd.Z = guarda; return cv2.resize(F.o.clip(0, 1).astype(np.float32), (ROSTO[2], ROSTO[3]), interpolation=cv2.INTER_AREA)
def pinta_cabelo():
    """Fio por fio, preto que virou cinza; em baixo a beira se abre em pontas."""
    w, h = CABELO[2] * 2, CABELO[3] * 2; r = np.random.default_rng(8); im = np.ones((h, w, 3), np.float32) * np.array([40, 33, 44], np.float32) / 255; al = np.zeros((h, w), np.float32); al[:int(h * .78)] = 1; v = np.linspace(0, 1, h)[:, None]
    for k in range(1500):
        a = r.uniform(-10, w + 10); t = np.linspace(0, 1, 14); fim = r.uniform(.70, .86) if k % 7 else r.uniform(.86, 1.0); y0 = r.uniform(-.1, .5) if k < 900 else -.05; q = np.stack([a + r.normal(0, 10) * t + 7 * np.sin(t * 5 + a * .03), (y0 + (fim - y0) * t) * h], 1); s = r.random(); cor = np.array((22, 17, 26) if s < .30 else (76, 68, 82) if s < .68 else (132, 124, 138) if s < .90 else (206, 200, 212)) / 255; e = int(r.integers(2, 6)); p = [np.round(q * 16).astype(np.int32)]; cv2.polylines(im, p, False, tuple(float(c) for c in cor), e, cv2.LINE_AA, 4)
    for k in range(95):                                             # a beira: cunhas que afinam, de comprimentos diferentes
        a, l, f = (k + r.uniform(-.5, .5)) / 95 * w, r.uniform(5, 11), r.uniform(.80, .92) if k % 5 else r.uniform(.92, .99); d = r.normal(0, 9); cv2.fillPoly(al, [np.round(np.array([[a - l, h * .77], [a + l, h * .77], [a + l * .55 + d * .4, h * (.77 + (f - .77) * .55)], [a + d, h * f], [a - l * .5 + d * .4, h * (.77 + (f - .77) * .5)]]) * 16).astype(np.int32)], 1., cv2.LINE_AA, 4)
    im *= .86 + .24 * np.exp(-((v - .42 + .02 * np.sin(np.linspace(0, 40, w))[None]) / .09)**2)[..., None]; o = np.dstack([im.clip(0, 1), al]); return cv2.resize(o.astype(np.float32), (CABELO[2], CABELO[3]), interpolation=cv2.INTER_AREA)
def textura(arq):
    from PIL import Image
    o = np.zeros((LADO, LADO, 4), np.float32); o[..., :3] = np.array([238, 192, 160]) / 255; o[..., 3] = 1; o[:, 680:, :3] = np.array([40, 33, 44]) / 255; x, y, w, h = ROSTO; f = np.pad(pinta_rosto(), ((4, 4), (4, 4), (0, 0)), mode='edge'); o[y - 4:y + h + 4, x - 4:x + w + 4, :3] = f; x, y, w, h = CABELO; o[y:y + h, x:x + w] = pinta_cabelo(); Image.fromarray((o * 255).round().astype('u1'), 'RGBA').save(arq, optimize=True)

def malha(OSSOS, M):
    from malha import Malha
    m = Malha(OSSOS); P, uv = malha_rosto(); cen = M((414, 140, -10)); m.soma(M(P.reshape(-1, 3)), faces_grade(*P.shape[:2]), uv.reshape(-1, 2), {'head': 1.}, 1., .55, 0., orienta=cen)
    pele = uv_rosto(np.array([414 + 33., 146., 0]))
    for l in (-1, 1):                                              # orelhas: aba, concha e lóbulo
        nu = 15; an = np.linspace(0, 2 * np.pi, nu); an_ = [(-4, 9.5, 5.5, 1.), (2, 12.5, 7.5, 1.), (5.5, 13.2, 8.0, 1.), (6.0, 11.6, 6.6, .9), (3.4, 9.6, 5.0, .62), (2.6, 5.0, 2.6, .5), (2.4, .1, .1, .45)]; c = np.array([414 + l * 39.5, 150, -7.]); Q = np.array([c + np.stack([l * (w + 1.5 * -np.sin(an) * (h_ > 9)), -np.cos(an) * h_ * (1 - .12 * (np.cos(an) < 0)), -np.sin(an) * g_ * (1 - .25 * (np.cos(an) < -.3))], -1) for w, h_, g_, _ in an_]); ao = np.repeat([a[3] for a in an_], nu); uv = np.stack([pele[0] + (Q[..., 2] + 7) * .0009, pele[1] + (Q[..., 1] - 150) * .0012], -1); m.soma(M(Q.reshape(-1, 3)), faces_grade(len(an_), nu), uv.reshape(-1, 2), {'head': 1.}, ao, .55, 0., orienta=M(c - [l * 14, 0, 0]))
    P, uv = malha_cabelo(); m.soma(M(P.reshape(-1, 3)), faces_grade(*P.shape[:2]), uv.reshape(-1, 2), {'head': 1.}, 1., .8, 1., orienta=M((414, 140, -3)))
    th, ph = np.meshgrid(np.linspace(0, np.pi, 8), np.linspace(0, 2 * np.pi, 13), indexing='ij'); g = 1 + .05 * np.cos(ph * 5 + th * 3); P = np.stack([np.sin(th) * np.sin(ph) * 19 * g, -np.cos(th) * 17, np.sin(th) * np.cos(ph) * 15 * g], -1) + [414, 150, -62]; m.soma(M(P.reshape(-1, 3)), faces_grade(8, 13), uv_cabelo((ph / 6.3) * .6, .15 + .6 * th / np.pi).reshape(-1, 2), {'head': 1.}, .9, .8, 1., orienta=M((414, 150, -62)))
    for i, q in enumerate(MECHAS): P, k = mecha(np.array(q[:-1]) + [414, 0, 0], q[-1]); u0 = .64 + .04 * i; uv = uv_cabelo(np.repeat([[u0, u0 + .018, u0 + .036]], len(k), 0), np.repeat(k[:, None] * .80, 3, 1)); m.soma(M(P.reshape(-1, 3)), faces_grade(len(k), 3), uv.reshape(-1, 2), {'head': 1.}, 1., .5, 1., orienta=M((414, 140, -3)))
    return m
if __name__ == '__main__': import sys; textura(sys.argv[1])
