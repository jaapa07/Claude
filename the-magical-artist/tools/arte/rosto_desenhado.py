"""Rosto de anime desenhado em vetor, para a câmera de frente dos moradores (1024 x 1024): olhos, sobrancelhas, nariz, boca e corado.
Serve de guia para o pintor e de acabamento: a linha sai limpa porque é desenhada quatro vezes maior e reduzida."""
import cv2
import numpy as np
Z = 4; ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def curva(p, n=60):
    """Linha suave que passa pelos pontos (Catmull-Rom)."""
    p = np.array(p, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); o = []
    for i in range(1, len(q) - 2): t = np.linspace(0, 1, n, endpoint=i == len(q) - 3)[:, None]; a, b, c, d = q[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    return np.vstack(o)

class Folha:
    def __init__(s, im): s.h, s.w = im.shape[:2]; s.o = im.astype(np.float32).copy(); s.linhas = np.zeros((s.h, s.w), np.float32)
    def mascara(s, P, borra=0.):
        m = np.zeros((s.h * Z, s.w * Z), np.uint8); [cv2.fillPoly(m, [np.round(np.asarray(p) * Z * 16).astype(np.int32)], 255, cv2.LINE_AA, 4) for p in (P if isinstance(P, list) else [P])]; m = cv2.resize(m, (s.w, s.h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; return cv2.GaussianBlur(m, (0, 0), borra) if borra else m
    def pinta(s, m, cor, f=1.): c = np.asarray(cor, np.float32); c = c / 255 if c.max() > 1.01 else c; s.o = s.o * (1 - m[..., None] * f) + c * m[..., None] * f
    def traco(s, pts, larg, cor, f=1., corta=None):
        """Pincelada: larg é a largura (px) ao longo da linha, em pontos iguais."""
        c = curva(pts); d = np.gradient(c, axis=0); n = np.stack([-d[:, 1], d[:, 0]], 1); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; l = np.interp(t / t[-1], np.linspace(0, 1, len(larg)), larg)[:, None] / 2; m = np.zeros((s.h, s.w), np.float32)
        m = s.mascara([np.vstack([c[i:i + 2] - (n * l)[i:i + 2], (c[i:i + 2] + (n * l)[i:i + 2])[::-1]]) for i in range(len(c) - 1)]); m = m * corta if corta is not None else m; s.pinta(m, cor, f); s.linhas = np.maximum(s.linhas, m * f); return m
elipse = lambda x, y, a, b, g=0.: (lambda t: np.stack([x + a * np.cos(t) * np.cos(g) - b * np.sin(t) * np.sin(g), y + a * np.cos(t) * np.sin(g) + b * np.sin(t) * np.cos(g)], 1))(np.linspace(0, 2 * np.pi, 96))


def olho(F, x, y, w, h, lado, iris, cilio=(46, 26, 34), olha=(0, 0), abre=1., pele_sombra=(222, 150, 128), cheio=1., pontas=True):
    """lado: +1 = o canto de fora fica à direita. iris: (escura em cima, cor, clara embaixo)."""
    X = lambda u: x + lado * u * w / 2; Y = lambda v: y + v * h / 2; cima = curva([(X(-.92), Y(.18)), (X(-.70), Y(-.52 * abre)), (X(-.05), Y(-.98 * abre)), (X(.66), Y(-.66 * abre)), (X(1.0), Y(.06))]); baixo = curva([(X(1.0), Y(.06)), (X(.72), Y(.72)), (X(.05), Y(.96)), (X(-.60), Y(.74)), (X(-.92), Y(.18))]); m = F.mascara(np.vstack([cima, baixo]))
    F.pinta(m, (252, 250, 250)); yy, xx = np.mgrid[0:F.h, 0:F.w]; F.pinta(m * ss(-.35, -1.05, (yy - y) / (h / 2)), (176, 170, 200), .85)                     # sombra da pálpebra no branco
    ix, iy, ia, ib = x + olha[0] - lado * w * .03, y + olha[1] + h * .02, w * .315, h * .475; I = F.mascara(elipse(ix, iy, ia, ib)) * m; v = (yy - iy) / ib; r = np.hypot((xx - ix) / ia, (yy - iy) / ib)
    a, b, c = [np.array(k, np.float32) / 255 for k in iris]; g = a + (b - a) * ss(-.35, .35, v)[..., None]; g = g + (c - g) * (ss(.15, .95, v) * ss(1.0, .55, np.hypot((xx - ix) / ia, (v - .30) / .75)))[..., None]; F.o = F.o * (1 - I[..., None]) + g * I[..., None]
    F.pinta(I * ss(.80, .97, r), a * .62, .9); F.pinta(F.mascara(elipse(ix, iy - ib * .04, ia * .46, ib * .46)) * m, a * .42, .96)                               # beirada e pupila
    F.pinta(I * ss(-.30, -.75, v), a * .5, .75); F.pinta(F.mascara(elipse(ix, iy + ib * .56, ia * .52, ib * .20), 2.) * I, c, .55)
    F.pinta(F.mascara(elipse(ix - ia * .36, iy - ib * .40, ia * .33, ib * .27, -.3)) * m, (255, 255, 255)); F.pinta(F.mascara(elipse(ix + ia * .40, iy + ib * .44, ia * .15, ib * .12)) * m, (255, 255, 255), .92)
    F.traco([(X(-.98), Y(.20)), (X(-.70), Y(-.56 * abre)), (X(-.05), Y(-1.04 * abre)), (X(.68), Y(-.72 * abre)), (X(1.02), Y(.04)), (X(1.13), Y(.02))], [w * .022, w * .075 * cheio, w * .105 * cheio, w * .115 * cheio, w * .10 * cheio, w * .012], cilio)
    if pontas: F.traco([(X(.80), Y(-.52 * abre)), (X(1.02), Y(-.40)), (X(1.20), Y(-.44))], [w * .07, w * .05, w * .008], cilio)
    F.traco([(X(.98), Y(.16)), (X(.78), Y(.66)), (X(.35), Y(.95))], [w * .045, w * .028, w * .006], cilio, .9); F.traco([(X(-.45), Y(.86)), (X(0), Y(1.0)), (X(.35), Y(.95))], [w * .004, w * .014, w * .006], pele_sombra, .9)
    F.traco([(X(-.55), Y(-1.12 * abre)), (X(.05), Y(-1.34 * abre)), (X(.72), Y(-1.04 * abre))], [w * .006, w * .022, w * .006], (150, 84, 76), .8)

def sobrancelha(F, x, y, w, lado, cor, sobe=0., grossa=.085): X = lambda u: x + lado * u * w / 2; F.traco([(X(-.85), y + w * .05 - sobe * w * .1), (X(0), y - w * .10), (X(1.0), y + w * .06 + sobe * w * .1)], [w * grossa * .75, w * grossa, w * .010], cor)
def nariz(F, x, y, t=1., cor=(214, 132, 112)): F.traco([(x - 5 * t, y - 9 * t), (x - 7 * t, y + 1 * t), (x + 1 * t, y + 4 * t)], [1.2 * t, 4.0 * t, 1.5 * t], cor, .95)
def boca(F, x, y, w, sorri=.16, cor=(132, 56, 58), torta=0.):
    F.traco([(x - w / 2, y - w * sorri + torta), (x - w * .22, y + w * .03), (x, y + w * .05), (x + w * .22, y + w * .03), (x + w / 2, y - w * sorri - torta)], [2., 5.0, 5.6, 5.0, 2.], cor); F.traco([(x - w * .14, y + w * .25), (x, y + w * .28), (x + w * .14, y + w * .25)], [1., 4., 1.], (226, 150, 128), .7)
def corado(F, x, y, w, dentro, cor=(240, 128, 112), f=.42): F.pinta(F.mascara(elipse(x, y, w, w * .55), w * .28) * dentro, cor, f)


# ================================================================ o rosto de cada um, em pontos da foto de frente (1024 x 1024)
def pele(F, p, m, cor, eixo, larg, queda=(-7, 20), sombra=(.90, .70, .68)):
    """Pele com luz: p = onde há pele, m = franja (faz sombra na testa), eixo e larg = meio e meia largura do rosto."""
    cor = np.array(cor, np.float32); F.pinta(p, cor); yy, xx = np.mgrid[0:F.h, 0:F.w].astype(np.float32); u = (xx - eixo) / larg; F.pinta(ss(.62, 1.02, u) * p, cor * np.array(sombra), .80); F.pinta(ss(-.86, -1.10, u) * p, cor * np.array(sombra), .55)
    M = np.float32([[1, 0, queda[0]], [0, 1, queda[1]]]); s = cv2.GaussianBlur(cv2.warpAffine(m, M, (F.w, F.h)), (0, 0), 1.6); F.pinta(s * p, cor * np.array(sombra), .92); F.pinta(cv2.GaussianBlur(s, (0, 0), 9) * p, (236, 140, 120), .10)

def menina(F, d, m=None):
    I = ((58, 20, 18), (158, 72, 28), (255, 184, 84)); c = (44, 20, 30)
    if m is not None: pele(F, d, m, (255, 221, 199), 618, 268)
    for l, x in ((-1, 497), (1, 742)): corado(F, x + l * 20, 462, 50, d, f=.46); olho(F, x, 352, 132, 144, l, I, c, cheio=1.35); sobrancelha(F, x + l * 4, 226, 116, l, (92, 44, 42), sobe=.75, grossa=.10)
    nariz(F, 612, 474, 1.35); F.pinta(F.mascara(elipse(612, 556, 26, 7), 3.) * d, (238, 150, 134), .55); boca(F, 612, 532, 92, .20)

def menino(F, d, m=None):
    if m is not None: pele(F, d, m, (252, 208, 178), 654, 285)
    I = ((14, 34, 66), (22, 100, 150), (112, 218, 230)); c = (34, 36, 62)
    for l, x in ((-1, 530), (1, 772)): corado(F, x + l * 26, 482, 44, d, f=.30); olho(F, x, 390, 120, 116, l, I, c, abre=.90 if l < 0 else 1., cheio=1.25, pontas=False); sobrancelha(F, x + l * 2, 306 if l < 0 else 286, 118, l, c, sobe=-1.5 if l < 0 else -.7, grossa=.15)
    nariz(F, 652, 484, 1.35); boca(F, 672, 540, 156, .11, torta=22)

def oculos(F, xs, y, r, cor, larg=7., hastes=True):
    for x in xs: e = elipse(x, y, r, r * .97); F.pinta(F.mascara(e) * .10, (255, 255, 255)); F.traco(e, [larg, larg * .8, larg, larg * .8, larg], cor)
    a, b = xs; F.traco([(a + r, y - r * .18), ((a + b) / 2, y - r * .36), (b - r, y - r * .18)], [larg, larg * .8, larg], cor)
    for x, l in ((a, -1), (b, 1)) if hastes else (): F.traco([(x + l * r, y - r * .15), (x + l * r * 1.5, y - r * .26), (x + l * r * 2.1, y - r * .30)], [larg, larg * .8, larg * .5], cor)

def mapeiro(F, d, m=None):
    if m is not None: pele(F, d, m, (253, 217, 194), 491, 232)
    I = ((26, 26, 88), (64, 74, 182), (156, 178, 248)); c = (46, 32, 44)
    for l, x in ((-1, 390), (1, 594)): corado(F, x + l * 14, 474, 40, d, f=.30); olho(F, x, 382, 102, 104, l, I, c, olha=(5, 3), cheio=1.3); sobrancelha(F, x + l * 2, 290 if l < 0 else 278, 98, l, (74, 42, 42), sobe=.9 if l < 0 else .3, grossa=.13)
    oculos(F, (390, 594), 384, 74, (70, 44, 44), 6., False); nariz(F, 490, 470, 1.15); boca(F, 493, 524, 70, .14, torta=2)

def guardiao(F, d, m=None):
    if m is not None: pele(F, d, m, (238, 184, 150), 461, 330, (0, 12)); F.pinta(ss(176, 128, np.mgrid[0:F.h, 0:F.w][0]) * d, (196, 128, 112), .85)                      # sombra da aba do chapéu
    pele2 = (196, 128, 100); cinza = (222, 220, 230); I = ((22, 40, 84), (52, 104, 170), (150, 204, 240)); c = (70, 48, 50)
    for y, w in ((150, 210), (178, 240)): F.traco([(461 - w / 2, y + 6), (461 - w / 5, y - 3), (461 + w / 5, y - 3), (461 + w / 2, y + 6)], [1., 4., 3., 4., 1.], pele2, .75)
    for l, x in ((-1, 352), (1, 570)):
        corado(F, x + l * 8, 402, 44, d, (226, 120, 96), .32); olho(F, x, 312, 86, 66, l, I, c, abre=.86)
        F.traco([(x - l * 40, 356), (x, 368), (x + l * 44, 352)], [1., 3.4, 1.], pele2, .8)
        for k in (0, 1, 2): F.traco([(x + l * 78, 308 + k * 14), (x + l * 92, 306 + k * 20), (x + l * 104, 300 + k * 26)], [1., 3.2, 1.], pele2, .7)
        q = curva([(x - l * 60, 252), (x - l * 44, 222), (x + l * 8, 206), (x + l * 70, 226), (x + l * 88, 262), (x + l * 48, 246), (x + l * 4, 240), (x - l * 60, 252)]); F.pinta(F.mascara(q), cinza); F.pinta(F.mascara(q - [0, 0]) * (np.mgrid[0:F.h, 0:F.w][0] > 238), (184, 180, 200), .6); F.traco(q, [3., 3., 3.], (120, 112, 134), .85)
        for k in (-28, 0, 28, 52): F.traco([(x + l * k, 238), (x + l * (k + 12), 226), (x + l * (k + 28), 222)], [1., 3., 1.], (160, 154, 176), .8)
    oculos(F, (352, 570), 316, 68, (92, 60, 40), 7.); F.pinta(F.mascara(elipse(461, 418, 40, 30), 14) * d, (226, 124, 98), .45); F.traco([(422, 418), (424, 440), (444, 450), (461, 456), (478, 450), (498, 440), (500, 418)], [1., 4.5, 3., 5., 3., 4.5, 1.], (164, 92, 74), .9); F.pinta(F.mascara(elipse(452, 400, 11, 8), 2.5) * d, (252, 220, 196), .8)
