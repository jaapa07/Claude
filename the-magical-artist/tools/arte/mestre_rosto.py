"""A cabeça do Torvald: cabelo, orelhas, o rosto, e a máscara que é só dele, de madeira clara, rachada e emendada a ouro (inteira, ou meia, com a boca à mostra).
As partes que se escolhem são superfícies separadas (`malha`): o rosto não é desenhado debaixo da máscara. Os olhos não estão na textura: quem os desenha é assets/characters/mestre/gente.gdshader, para ficarem nítidos a qualquer distância, piscarem e olharem.
Medidas em unidades do desenho do Mascareiro (y para baixo). O ladrilho do rosto mostra x de -52 a 52 e y de 78 a 206."""
import cv2
import numpy as np
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator
from malha import faces_grade, uni
from rosto_desenhado import Folha, curva, elipse
LADO = 1024; ROSTO = (4, 4, 672, 832); CABELO = (688, 4, 332, 496); MASCARA = (690, 508, 328, 512); OURO = (4, 842, 640, 176); CORES = {'cordao': (668, 858), 'corte': (668, 898), 'nó': (668, 938)}; OLHO = (17.4, 140.5)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
uv_rosto = lambda P: np.stack([ROSTO[0] + (P[..., 0] - 414 + 52) / 104 * ROSTO[2], ROSTO[1] + (P[..., 1] - 78) / 128 * ROSTO[3]], -1) / LADO
uv_cabelo = lambda u, v: np.stack([CABELO[0] + 2 + np.clip(u, 0, 1) * (CABELO[2] - 4), CABELO[1] + 2 + np.clip(v, 0, 1) * (CABELO[3] - 4)], -1) / LADO

# ================================================================ forma
def esculpe(P, forca=1.):
    x, y = P[..., 0] - 414, P[..., 1]; f = ss(0, 14, P[..., 2]); e = lambda cx, cy, sx, sy: np.exp(-((x - cx) / sx)**2 - ((y - cy) / sy)**2); par = lambda cx, cy, sx, sy: e(-cx, cy, sx, sy) + e(cx, cy, sx, sy); P = P.copy()
    z = 3.2 * par(15, 128, 13, 5) + 1.2 * e(0, 129, 6, 7) - 7.0 * par(17, 139, 11, 7) + 3.8 * par(17.4, 141, 8, 6) + 1.3 * par(17, 149.5, 8, 2.6) - .8 * par(18, 153.5, 9, 1.8)
    z += 5.2 * e(0, 141, 3.8, 9) + 7.0 * e(0, 151, 4.6, 8) + 8.2 * e(0, 159, 5.6, 5.2) + 4.2 * par(6.8, 161.5, 3.4, 3.4) - 1.0 * e(0, 166, 9, 1.8)
    z += 3.4 * par(26, 151, 9, 7) - 4.2 * par(25, 170, 7, 10) + 3.6 * e(0, 175, 15, 10) + 1.6 * e(0, 174.6, 9.5, 2.0) - 1.9 * e(0, 177.5, 11, 1.1) + 2.0 * e(0, 180.6, 8, 2.3) - 1.8 * e(0, 185.2, 9, 2.4) + 4.6 * e(0, 194.5, 12, 7) + 1.4 * par(19, 184, 6, 9)
    P[..., 2] += z * f * forca; return P
def malha_rosto(forca=1.):
    """Só a parte da frente do crânio; o resto o cabelo cobre."""
    ys = np.r_[np.linspace(83.5, 119, 8), np.linspace(122, 199, 36), 200.8, 202.1, 202.8]; yy = np.where(ys > 140, (ys - 140) / 63, (ys - 140) / 58); s_ = np.sqrt(np.maximum(1 - yy**2, 0)); ph = np.linspace(-1, 1, 35); ph = np.sign(ph) * (np.abs(ph) * .62 + np.abs(ph)**2.2 * .38) * 2.05
    ax = np.where(yy > 0, 40 * (1 - .13 * ss(.10, .62, yy) - .13 * ss(.62, .98, yy)), 41); X = 414 + (s_ * ax)[:, None] * np.sin(ph); Z = np.cos(ph); Z = -2 + s_[:, None] * Z * np.where(Z > 0, 46, 50); Y = np.repeat(ys[:, None], len(ph), 1); Y = Y - 6 * ss(1.0, 2.0, np.abs(ph)) * ss(150, 200, Y); P = esculpe(np.stack([X, Y, Z], -1), forca * ss(1.10, .80, np.abs(ph))[None]); return P, uv_rosto(P)
def malha_cabelo():
    """Puxado para trás, com entradas; a beira é forma, não recorte: nada serrilha de perto."""
    nv, nu = 12, 45; th, ph = np.meshgrid(np.linspace(0, 1, nv), np.linspace(-np.pi, np.pi, nu), indexing='ij'); lim = PchipInterpolator([0, .30, .62, .95, 1.25, 1.6, 2.1, np.pi], [1.02, 1.00, .96, 1.18, 1.66, 2.0, 2.10, 2.18])(np.abs(ph)); t = th * lim; s_ = np.sin(t); n = np.stack([s_ * np.sin(ph), -np.cos(t), s_ * np.cos(ph)], -1); g = 1 + .022 * np.cos(ph * 11 + .6) * ss(.15, .6, th) * ss(1, .8, th) - .060 * ss(.86, 1, th)
    P = np.array([414, 140, -3.]) + n * np.stack([45.5 * g, 65.5 * g, np.where(n[..., 2] > 0, 49., 55.) * g], -1); return P, uv_cabelo((ph / (2 * np.pi) + .5) * .78, .02 + .96 * th)
def sobre(g, y, alt):
    """Ponto na superfície da cabeça: giro em graus a partir da frente (+ = lado esquerdo dele), altura no desenho e quanto se afasta."""
    a = np.radians(g); s_ = np.sqrt(max(1 - ((y - 140) / 67)**2, .30 if y > 140 else 0)); return [414 + (44 * s_ + alt) * np.sin(a), y, -3 + (s_ * (49 if np.cos(a) > 0 else 53) + alt) * np.cos(a)]
def mecha(p, larg, seg=6):
    """Mecha grossa, fechada, com quina no meio e ponta afiada."""
    c = curva([sobre(*q) for q in p], 12); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; t /= t[-1]; k = np.linspace(0, 1, seg + 1); c = np.stack([np.interp(k, t, c[:, i]) for i in range(3)], 1); d = uni(np.gradient(c, axis=0)); fora = uni((c - [414, 0, -4]) * [1, 0, 1] + [0, 1e-3, 0]); l = uni(np.cross(d, fora)); w = (larg * np.interp(k, [0, .18, .5, .8, 1], [.35, .9, 1, .62, .03]))[:, None]
    return np.stack([c - l * w, c + fora * w * .42 - l * w * .15, c + l * w, c - fora * w * .30, c - l * w], 1), k, c
MECHAS = [((-6, 80, 0), (-20, 90, 5), (-38, 104, 6.5), (-53, 122, 6), (-60, 143, 4), 7.0, .80), ((-2, 79, 0), (-9, 90, 6), (-17, 103, 7), (-20, 119, 6), 5.2, .80), ((5, 79, 0), (18, 88, 6), (36, 100, 7), (52, 118, 6.5), (60, 136, 4.5), 7.4, .90), ((2, 79, 0), (8, 91, 6), (13, 102, 7), (11, 113, 6.5), 4.2, .90),
          ((-60, 90, 1), (-86, 112, 3), (-94, 146, 3.5), (-88, 176, 4), (-76, 198, 5), 7.4, .80), ((60, 90, 1), (86, 112, 3), (94, 148, 3.5), (88, 182, 4), (74, 208, 5), 7.8, .90)]

# ---------------------------------------------------------------- a máscara dele
def aberta(ph): return 40 * np.where(np.abs(ph) < .8, np.sin(ph), np.sign(ph) * (np.sin(.8) + np.cos(.8) * (np.abs(ph) - .8)))      # de ângulo para o x da pintura: nos lados ela não estica
def forma_mascara(ph, y):
    """Encosta por fora do rosto (4 unidades), com nariz fino, testa lisa e bochechas calmas. Devolve os pontos e o x da pintura."""
    yy = np.where(y > 140, (y - 140) / 68, (y - 140) / 62); s_ = np.sqrt(np.maximum(1 - yy**2, .02)); ax = np.where(yy > 0, 44 * (1 - .11 * ss(.10, .62, yy) - .15 * ss(.62, .98, yy)), 45); X = s_ * ax * np.sin(ph); x = np.where(np.abs(ph) < .8, X, s_ * ax * aberta(ph) / 40); e = lambda cx, cy, sx, sy: np.exp(-((x - cx) / sx)**2 - ((y - cy) / sy)**2); par = lambda *a: e(-a[0], *a[1:]) + e(*a)
    z = 2.4 * par(16, 127, 12, 6) - 2.6 * par(17.4, 140, 10, 6) + 5.0 * e(0, 143, 3.4, 11) + 5.5 * e(0, 153, 4.2, 7) + 5.6 * e(0, 160, 5.4, 4.6) + 2.4 * par(6, 161.5, 3, 3) + 2.6 * par(25, 155, 9, 8) - 2.0 * par(24, 175, 7, 9) + 2.2 * e(0, 178, 13, 8) + 1.0 * e(0, 175.6, 8, 1.8) - 1.4 * e(0, 178.6, 10, 1.2) + 1.0 * e(0, 181.8, 7, 2.2) + 3.0 * e(0, 196, 11, 7)
    Z = np.cos(ph) * s_ * 50 - 2 + z; return np.stack([414 + X, y, Z], -1), x
PHI = np.array([0, .05, .11, .18, .28, .40, .54, .70, .88, 1.08, 1.24, 1.36])
TOPO = lambda a: 100.5 + 15 * (a / 1.36)**2.2
FUNDO = lambda a: PchipInterpolator([0, .3, .6, .9, 1.15, 1.36], [207.4, 206.4, 202, 191, 176, 160])(a)
FUNDO_M = lambda a: PchipInterpolator([0, .10, .24, .5, .82, 1.10, 1.36], [168.4, 167.9, 166.0, 166.2, 167.6, 163, 150])(a)
def malha_mascara(baixo, linhas):
    """A frente em duas metades espelhadas na textura (a esquerda dele tem v normal; a direita, v + 1, e é assim que o sombreador sabe o lado), a espessura e o cordão."""
    ph = np.r_[-PHI[:0:-1], PHI]; v = np.asarray(linhas); a = np.abs(ph); y = TOPO(a) + (baixo(a) - TOPO(a)) * v[:, None]; P, x = forma_mascara(np.broadcast_to(ph, y.shape), y); m = len(PHI) - 1; o = []
    for lado, c in ((1, slice(m, None)), (0, slice(0, m + 1))): uv = np.stack([MASCARA[0] + np.clip(np.abs(x[:, c]) / 46, 0, 1) * MASCARA[2], MASCARA[1] + (y[:, c] - 96) / 114 * MASCARA[3]], -1) / LADO; o.append((P[:, c], uv + [0, 0 if lado else 1]))
    b = np.vstack([P[0], P[1:, -1], P[-1, -2::-1], P[-2:0:-1, 0], P[:1, 0]]); return o, b
def tubinho(c, r, n=5):
    c = np.asarray(c, float); r = np.broadcast_to(np.asarray(r, float), len(c)); t = uni(np.gradient(c, axis=0)); e1 = uni(np.cross(t, [.13, .21, .97])); e2 = np.cross(t, e1); an = np.linspace(0, 2 * np.pi, n + 1); return c[:, None] + r[:, None, None] * (np.cos(an)[None, :, None] * e1[:, None] + np.sin(an)[None, :, None] * e2[:, None])
RACHA = [([(9, 98), (6, 107), (11, 115), (5.5, 123), (3.2, 131), (-2.5, 138), (-3.6, 147), (-9, 153.5), (-14.5, 158), (-20, 167), (-27, 171), (-33, 180), (-42, 184)], 1.7), ([(11, 115), (20, 112.5), (27, 116), (38, 112)], 1.05), ([(-14.5, 158), (-25, 156), (-34, 159.5), (-46, 157)], 1.05), ([(-20, 167), (-17.5, 176), (-20, 184)], .60), ([(-3.6, 147), (2.6, 151)], .5)]
LASCA = [(6.4, 96), (6.0, 107), (11, 115), (16.5, 107), (15.5, 96)]                    # o pedaço que faltava, refeito em ouro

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
        F.pinta(M([(l * 8.6, 160), (l * 14, 166), (l * 17.4, 175), (l * 17, 182), (l * 20.5, 176), (l * 18.6, 166), (l * 12, 159.6), (l * 8.6, 160)], .7), som, .72); T([(l * 8.8, 160.4), (l * 13.8, 166), (l * 16.6, 173.4), (l * 16.8, 180)], [.16, .62, .50, .07], fundo, .85)
        F.pinta(M([(l * 4.9, 158), (l * 8.6, 158.4), (l * 10.4, 162), (l * 8, 165), (l * 4.6, 164.4), (l * 4.9, 158)], .45), verm, .50); T([(l * 8.0, 157.6), (l * 10.3, 160.4), (l * 9.6, 164.2)], [.08, .40, .12], fundo, .80); F.pinta(F.mascara(elipse(X(l * 4.3), Y(164.6), 2.3 * U, .85 * U, l * .25), .12 * U), (112, 52, 54), .92)
    F.pinta(M([(2.2, 134), (4.4, 146), (5.4, 156), (8, 161), (4.6, 163), (2.8, 156), (1.8, 146), (2.2, 134)], .5), som, .72); F.pinta(M([(-1.6, 140), (.2, 140), (.4, 153), (-1.6, 153), (-1.6, 140)], .5), (252, 222, 196), .55); F.pinta(F.mascara(elipse(X(-1.2), Y(157.8), 1.9 * U, 1.3 * U), .5 * U), (255, 232, 212), .75); T([(-3.2, 164.9), (0, 166.2), (3.2, 164.9)], [.12, .34, .12], fundo, .7)
    F.pinta(M([(-4, 167), (0, 166.4), (4.6, 167), (3.2, 172.4), (0, 173.4), (-2.6, 172.4), (-4, 167)], .8), som, .55)
    # ---- testa
    for yb, w_, f, d in ((97, 17, .50, .5), (103.4, 22, .72, -.4), (110, 24, .82, .3), (116.4, 19, .60, -.2)): T([(-w_, yb + 1.9), (-w_ * .55, yb - .5 + d), (0, yb + .7), (w_ * .5, yb - .7 - d), (w_, yb + 1.6)], [.05, .36, .28, .38, .05], fundo, f * .85); F.pinta(M([(-w_ * .8, yb + 1.7), (0, yb + 1.5), (w_ * .8, yb + 1.2), (0, yb + 3.0), (-w_ * .8, yb + 1.7)], .5), (250, 212, 184), .40)
    T([(-3.4, 121), (-2.7, 126), (-3.5, 131)], [.06, .46, .08], fundo, .75); T([(3.0, 120), (2.7, 126), (3.7, 130.4)], [.06, .40, .08], fundo, .70); T([(-4.6, 134), (0, 135.2), (4.6, 134)], [.05, .28, .05], fundo, .5)
    # ---- boca: fina, seca, com os cantos quase para cima
    F.pinta(M([(-10, 177.6), (-4, 175.4), (0, 176), (4, 175.4), (10, 177.4), (4, 177.8), (-4, 177.8), (-10, 177.6)], .3), (196, 124, 108), .55); F.pinta(M([(-6.5, 182.4), (0, 183.4), (6.5, 182.4), (3.4, 185.4), (-3.4, 185.4), (-6.5, 182.4)], .4), som, .85)
    T([(-11.8, 176.9), (-6.5, 177.8), (0, 178.1), (6.5, 177.8), (11.8, 176.7)], [.18, .62, .50, .62, .18], (96, 46, 48))
    # ---- barba feita há dois dias: uma mancha só, chapada, de contorno limpo
    F.pinta(M([(-37, 160), (-29, 172), (-19, 176), (-13, 169.6), (-6, 169.4), (0, 171.4), (6, 169.4), (13, 169.6), (19, 176), (29, 172), (37, 160), (46, 170), (44, 206), (-44, 206), (-46, 170), (-37, 160)], .45) * (1 - M([(-14, 177.4), (-8, 173.4), (0, 173.6), (8, 173.4), (14, 177.4), (8, 184.2), (0, 185.4), (-8, 184.2), (-14, 177.4)], .5)), (196, 142, 134), .34)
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
    """Mechas largas e chapadas, de anime: três tons, brilho em zigue-zague e um lado que já ficou grisalho. Coluna 0,80 a 0,88: mecha escura; 0,90 a 0,98: mecha grisalha."""
    w, h = CABELO[2] * 2, CABELO[3] * 2; r = np.random.default_rng(8); im = np.ones((h, w, 3), np.float32) * np.array([44, 37, 54], np.float32) / 255; t = np.linspace(0, 1, 24)
    def faixa(a, l, cor, y0, y1): c = a + 5 * np.sin(t * 4 + a * .05); q = l * np.sin(np.pi * np.clip(t, .02, .98))**.6; y = (y0 + (y1 - y0) * t) * h; cv2.fillPoly(im, [np.round(np.stack([np.r_[c - q, (c + q)[::-1]], np.r_[y, y[::-1]]], 1) * 16).astype(np.int32)], tuple(float(k) / 255 for k in cor), cv2.LINE_AA, 4)
    for k in range(64): faixa((k + r.uniform(-.4, .4)) / 64 * w, r.uniform(2.5, 6), (64, 55, 78) if k % 2 else (30, 24, 38), r.uniform(-.2, .25), r.uniform(.7, 1.2))
    for k in range(34): faixa((k + r.uniform(-.3, .3)) / 34 * w, r.uniform(3, 7), (112, 104, 134), r.uniform(.30, .38), r.uniform(.47, .60))
    for a0, a1, base in ((.47, .56, None), (.89, .995, 1)):
        if base: im[:, int(a0 * w):int(a1 * w)] = np.array([148, 142, 160], np.float32) / 255
        for k in range(9): faixa((a0 + (a1 - a0) * (k + .5) / 9) * w, r.uniform(3, 6), ((190, 186, 200), (112, 104, 126), (222, 218, 228))[k % 3], r.uniform(-.1, .2), r.uniform(.8, 1.2))
    return cv2.resize(im.clip(0, 1), (CABELO[2], CABELO[3]), interpolation=cv2.INTER_AREA)
def pinta_mascara():
    """Metade da máscara (a outra é espelho): madeira clara, veio fino, e só o traço que precisa."""
    U = 14.; w, h = int(46 * U), int(114 * U); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); x, y = xx / U, yy / U + 96; import rosto_desenhado as rd; guarda = rd.Z; rd.Z = 2; F = Folha(np.ones((h, w, 3), np.float32) * np.array([238, 209, 162], np.float32) / 255); r = np.random.default_rng(12)
    P = lambda *p: [(float(a) * U, (float(b) - 96) * U) for a, b in p]; T = lambda pts, larg, cor, f=1.: F.traco(P(*pts), [l * U for l in larg], cor, f); M = lambda pts, borra=0.: F.mascara(np.array(curva(P(*pts))), borra * U); som = (212, 178, 134); fundo = (122, 80, 54); claro = (252, 238, 208)
    q = x * (1 + .10 * np.sin(y * .05 + 1)) + 1.6 * np.sin(y * .045) + 5 * np.exp(-((x - 24) / 10)**2 - ((y - 158) / 14)**2); veio = np.sin(q * 1.9 + .8 * np.sin(q * .7)); F.pinta(ss(.90, 1.0, veio) * (.55 + .45 * np.sin(y * .11 + q)), (190, 144, 96), .62); F.pinta(ss(.2, .6, np.sin(q * .55 + .4)) * .45, (224, 192, 144))
    F.pinta(M([(5.2, 131), (10, 129.4), (22, 129.6), (31, 135), (30, 141), (6.4, 139), (4.6, 150), (3.4, 140), (5.2, 131)], .5), som, .80); F.pinta(M([(3.4, 148), (5, 156), (8.6, 160), (8.6, 164.4), (3, 166.4), (-1, 166.4), (-1, 164.4), (4.6, 162.4), (3.2, 156), (3.4, 148)], .4), som, .95)
    F.pinta(M([(36, 152), (28, 166), (20, 173), (17, 184), (22, 192), (34, 186), (48, 170), (48, 150), (36, 152)], .6), som, .75); F.pinta(M([(-1, 183.4), (6, 182.8), (8.5, 184.6), (4, 187), (-1, 187.4), (-1, 183.4)], .4), som, .80); F.pinta(M([(-1, 203), (10, 200), (20, 194), (24, 200), (10, 212), (-1, 212), (-1, 203)], .6), som, .7)
    F.pinta(M([(13, 147.6), (22, 148), (30, 144.6), (27, 152), (18, 153.6), (13, 147.6)], .7), claro, .85); F.pinta(M([(-1, 102), (14, 104), (20, 112), (10, 119), (-1, 118), (-1, 102)], .9), claro, .65); F.pinta(M([(-1, 136), (1.4, 136), (1.8, 156), (-1, 160), (-1, 136)], .3), claro, .9); F.pinta(M([(-1, 190.6), (5, 191), (6, 196), (-1, 198), (-1, 190.6)], .6), claro, .7)
    T([(7.2, 127.0), (13, 122.8), (21, 122.4), (30.5, 127.6)], [.10, .85, 1.0, .10], (74, 48, 46), .92)                     # sobrancelha: uma pincelada só
    F.pinta(M([(-1, 176.2), (2, 175.4), (6.4, 176.6), (11, 177.8), (5, 181.2), (-1, 182), (-1, 176.2)], .3), (208, 118, 92), .62); T([(-2, 178.9), (3, 178.8), (8, 178.4), (12.6, 176.2)], [.55, .58, .52, .12], (110, 50, 46)); T([(6.8, 164.4), (8.6, 162.6), (8.2, 160.2)], [.08, .42, .08], fundo, .8); T([(-1, 166), (3, 165.8), (5, 165)], [.30, .32, .06], fundo, .7)
    rd.Z = guarda; return cv2.resize(F.o.clip(0, 1), (MASCARA[2], MASCARA[3]), interpolation=cv2.INTER_AREA)
def pinta_ouro():
    """Não é desenho, é distância: 0,5 é a beira do ouro, 1/8 por unidade. O sombreador faz a linha, o brilho e o alívio a partir dela. Deitado: a altura corre na largura do ladrilho."""
    w, h = OURO[2], OURO[3]; X, Y = np.meshgrid((np.arange(h) + .5) / h * 92 - 46, (np.arange(w) + .5) / w * 114 + 96, indexing='ij'); d = np.full(X.shape, -9.)
    for p, g in RACHA:
        n = len(p) - 1
        for i in range(n):
            a, b = np.array(p[i], float), np.array(p[i + 1], float); k = np.clip(((X - a[0]) * (b - a)[0] + (Y - a[1]) * (b - a)[1]) / ((b - a) @ (b - a)), 0, 1); d = np.maximum(d, g * (1 - .45 * (i + k) / n) * (1 + .25 * np.sin(Y * .9 + X)) - np.hypot(X - a[0] - k * (b - a)[0], Y - a[1] - k * (b - a)[1]))
    q = np.array(LASCA, float); dl = np.full(X.shape, 99.); den = np.zeros(X.shape, bool)
    for a, b in zip(q, np.roll(q, -1, 0)): k = np.clip(((X - a[0]) * (b - a)[0] + (Y - a[1]) * (b - a)[1]) / ((b - a) @ (b - a)), 0, 1); dl = np.minimum(dl, np.hypot(X - a[0] - k * (b - a)[0], Y - a[1] - k * (b - a)[1])); den ^= ((a[1] > Y) != (b[1] > Y)) & (X < (b[0] - a[0]) * (Y - a[1]) / (b[1] - a[1] + 1e-9) + a[0])
    return np.clip(.5 + np.maximum(d, np.where(den, dl, -dl)) / 8, .1, 1)
def textura(arq):
    from PIL import Image
    o = np.zeros((LADO, LADO, 4), np.float32); o[..., :3] = np.array([238, 192, 160]) / 255; o[..., 3] = 1
    def poe(q, im, b=4): x, y, w, h = q; c = [min(b, x), min(b, LADO - x - w), min(b, y), min(b, LADO - y - h)]; o[y - c[2]:y + h + c[3], x - c[0]:x + w + c[1], :3] = np.pad(im, ((c[2], c[3]), (c[0], c[1]), (0, 0)), mode='edge')
    poe(ROSTO, pinta_rosto()); poe(CABELO, pinta_cabelo()); poe(MASCARA, pinta_mascara()); x, y, w, h = OURO; o[y - 6:, :x + w + 4, 3] = .1; o[y:y + h, x:x + w, 3] = pinta_ouro()
    for (x, y), c in zip(CORES.values(), ((186, 30, 44), (104, 66, 46), (232, 172, 60))): o[y - 18:y + 18, x - 16:x + 12, :3] = np.array(c) / 255
    Image.fromarray((o * 255).round().astype('u1'), 'RGBA').save(arq, optimize=True)

def malha(OSSOS, M):
    """Cinco superfícies: gente (o que aparece sempre), face (o rosto inteiro), queixo (o que a meia máscara deixa ver), torvald (a máscara) e meia."""
    from malha import Malha
    S = {n: Malha(OSSOS) for n in ('gente', 'face', 'queixo', 'torvald', 'meia')}; m = S['gente']; cen = M((414, 140, -10)); osso = {'head': 1.}; cor = lambda n, k: np.tile(np.array(CORES[n], float) / LADO, (k, 1))
    P, uv = malha_rosto(); q = Malha(OSSOS); F = faces_grade(*P.shape[:2]); q.soma(M(P.reshape(-1, 3)), F, uv.reshape(-1, 2), osso, orienta=cen); N, F = q.n[0], q.f[0]; nu = P.shape[1]; X, Y, Z = (P[..., i].reshape(-1) for i in range(3)); fy = Y[F].mean(1); col = np.repeat(np.arange(nu)[None], P.shape[0], 0).reshape(-1)[F]; giro = np.linspace(-1, 1, nu); giro = np.abs(giro * .62 + np.sign(giro) * np.abs(giro)**2.2 * .38) * 2.05; lado = giro[col].min(1) >= 1.09
    def parte(dest, sel, Pp=None): f = F[sel]; u, inv = np.unique(f, return_inverse=True); dest.soma(M((P if Pp is None else Pp).reshape(-1, 3)[u]), inv.reshape(-1, 3), uv.reshape(-1, 2)[u], osso, 1., .55, 0., N=N[u])
    parte(m, lado); parte(S['face'], ~lado); a_ = np.abs(np.arctan2(P[..., 0] - 414, np.maximum(P[..., 2] + 2, 1) * .89)); fundo = ss(3.5, -.5, P[..., 1] - FUNDO_M(np.minimum(a_, 1.36))); s_ = np.sqrt(np.clip(1 - ((P[..., 1] - 140) / 63)**2, 0, 1)); P1 = malha_rosto(.45)[0]; q = Malha(OSSOS); q.soma(M(malha_rosto(.10)[0].reshape(-1, 3)), F, uv.reshape(-1, 2), osso, orienta=cen); N = q.n[0]; P2 = P1.copy(); P2[..., 2] = np.minimum(P1[..., 2], P1[..., 2] * (1 - fundo) + fundo * (s_ * np.cos(a_) * 46 - 5)); borda = FUNDO_M(np.minimum(a_, 1.36)).reshape(-1); parte(S['queixo'], ~lado & ((Y - borda)[F].max(1) > -7), P2); parte(S['torvald'], ~lado & ((fy > 186) | (fy > 146) & (giro[col].min(1) > .80)), P1 + [0, 0, -1])      # por baixo do queixo a máscara não é oca
    pele = uv_rosto(np.array([414 + 33., 146., 0]))
    for l in (-1, 1):                                              # orelhas: aba, concha e lóbulo
        nu = 11; an = np.linspace(0, 2 * np.pi, nu); an_ = [(-4, 9.5, 5.5, 1.), (2, 12.5, 7.5, 1.), (5.5, 13.2, 8.0, 1.), (6.0, 11.6, 6.6, .9), (3.4, 9.6, 5.0, .62), (2.6, 5.0, 2.6, .5), (2.4, .1, .1, .45)]; c = np.array([414 + l * 39.5, 150, -7.]); Q = np.array([c + np.stack([l * (w + 1.5 * -np.sin(an) * (h_ > 9)), -np.cos(an) * h_ * (1 - .12 * (np.cos(an) < 0)), -np.sin(an) * g_ * (1 - .25 * (np.cos(an) < -.3))], -1) for w, h_, g_, _ in an_]); ao = np.repeat([a[3] for a in an_], nu); uo = np.stack([pele[0] + (Q[..., 2] + 7) * .0009, pele[1] + (Q[..., 1] - 150) * .0012], -1); m.soma(M(Q.reshape(-1, 3)), faces_grade(len(an_), nu), uo.reshape(-1, 2), osso, ao, .55, 0., orienta=M(c - [l * 14, 0, 0]))
    P, uv_ = malha_cabelo(); m.soma(M(P.reshape(-1, 3)), faces_grade(*P.shape[:2]), uv_.reshape(-1, 2), osso, 1., .8, 1., orienta=M((414, 140, -3)))
    th, ph = np.meshgrid(np.linspace(0, np.pi, 8), np.linspace(0, 2 * np.pi, 13), indexing='ij'); g = 1 + .05 * np.cos(ph * 5 + th * 3); P = np.stack([np.sin(th) * np.sin(ph) * 19 * g, -np.cos(th) * 17, np.sin(th) * np.cos(ph) * 15 * g], -1) + [414, 150, -62]; m.soma(M(P.reshape(-1, 3)), faces_grade(8, 13), uv_cabelo((ph / 6.3) * .6, .15 + .6 * th / np.pi).reshape(-1, 2), osso, .9, .8, 1., orienta=M((414, 150, -62)))
    for *p, larg, u0 in MECHAS: P, k, c = mecha(p, larg); uo = uv_cabelo(np.repeat([[u0, u0 + .035, u0 + .075, u0 + .035, u0]], len(k), 0), np.repeat(.05 + k[:, None] * .85, 5, 1)); m.soma(M(P.reshape(-1, 3)), faces_grade(len(k), 5), uo.reshape(-1, 2), osso, 1., .8, 1., orienta=np.repeat(M(c), 5, 0))
    for nome, baixo, linhas in (('torvald', FUNDO, np.r_[0, .05, .12, .19, .25, .31, .36, .41, .46, .50, .54, .575, .61, .65, .69, .725, .76, .80, .85, .90, .95, 1]), ('meia', FUNDO_M, np.r_[0, .08, .19, .29, .38, .46, .54, .62, .69, .76, .82, .88, .94, 1])):
        m = S[nome]; L, b = malha_mascara(baixo, linhas); q, f, u, n = [], [], [], 0
        for P, uo in L: q.append(P.reshape(-1, 3)); f.append(faces_grade(*P.shape[:2]) + n); u.append(uo.reshape(-1, 2)); n += P.shape[0] * P.shape[1]
        m.soma(M(np.vstack(q)), np.vstack(f), np.vstack(u), osso, 1., 1., 0., orienta=cen); d = uni(b - [414, 145, -4]); k = len(b); B = np.stack([b, b - d * 4.2]); m.soma(M(B.reshape(-1, 3)), faces_grade(2, k), cor('corte', 2 * k), osso, 1., .3, 0., orienta=M(np.tile((b - d * 2) + (b - b.mean(0)) * -.05, (2, 1))))
        g = np.array([70, 80, 92, 108, 130, 155, 180.]); y = np.interp(g, [70, 92, 130, 180], [139, 133, 128, 126]); alt = np.interp(g, [70, 80, 92, 108, 130, 180], [3.6, 8, 11, 9, 5, 5]); c = np.array([sobre(*k) for k in zip(g, y, alt)]); c = np.vstack([c, (c[-2::-1] - [414, 0, 0]) * [-1, 1, 1] + [414, 0, 0]]); T = tubinho(c, 1.7, 5); m.soma(M(T.reshape(-1, 3)), faces_grade(len(c), 6), cor('cordao', T.shape[0] * 6), osso, 1., .6, 0., orienta=np.repeat(M(c), 6, 0))
        for l in (-1, 1):                                          # o nó de cada lado, com a ponta pendurada, e as duas pontas do laço atrás
            o = np.array(sobre(l * 73, 139, 5.5)); f_ = uni((o - [414, 139, -3])); p = np.array([o - [0, 3.6, 0], o - [0, 2, 0], o + [0, .4, 0], o + [0, 3, 0], o + [0, 4, 0]]); T = tubinho(p, [.3, 2.7, 3.3, 2.4, .8], 6); m.soma(M(T.reshape(-1, 3)), faces_grade(5, 7), cor('nó', 35), osso, 1., .6, 0., orienta=np.repeat(M(p), 7, 0))
            p = np.array([o + [0, 3, 0], o + f_ * 1.2 + [0, 9, 0], o + f_ * 1.4 + [0, 13, 0], o + f_ * 1.6 + [l * .6, 24, 0]]); T = tubinho(p, [1.0, 1.1, 2.4, 1.7], 5); m.soma(M(T.reshape(-1, 3)), faces_grade(4, 6), cor('cordao', 24), osso, 1., .6, 0., orienta=np.repeat(M(p), 6, 0))
            o = np.array([414, 127, -64.]); p = curva([o, o + [l * 11, 0, -3], o + [l * 20, 9, -4], o + [l * 24, 25, -5], o + [l * 26, 44, -4]], 2)[:8]; T = tubinho(p, np.linspace(1.5, 2.2, 8), 5); m.soma(M(T.reshape(-1, 3)), faces_grade(8, 6), cor('cordao', 48), osso, 1., .6, 0., orienta=np.repeat(M(p), 6, 0))
    return S
if __name__ == '__main__': import sys; textura(sys.argv[1])
