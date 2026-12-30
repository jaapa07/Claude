"""Gola e peito do Leif desenhados de novo: o mapa na mão dele tapava essa parte e o pintor deixou só borrão.
A folha é a vista 'peito' (1024 x 1024, 50 cm, centro a 1,16 m), pintada em tudo que está na profundidade do peito, mesmo atrás do mapa."""
import cv2
import numpy as np
from rosto_desenhado import Folha, curva, elipse, ss

ALTO, LADO = 1.16, .50                                           # centro (m) e altura do quadro
FUNDO = (.07, .28)                                               # o peito fica entre estas profundidades; o mapa, a mais de meio metro
TINTA = (20, 24, 66)


def mapeiro():
    F = Folha(np.zeros((1024, 1024, 3), np.float32)); yy, xx = np.mgrid[0:1024, 0:1024].astype(np.float32); tudo = np.ones((1024, 1024), np.float32); P = lambda p, b=.8: F.mascara(curva(p + p[:1]), b)
    F.pinta(tudo, (32, 82, 188)); F.pinta(ss(700, 860, xx), (24, 62, 156), .8); F.pinta(ss(330, 270, xx), (24, 62, 156), .7)                                                             # casaco
    c = F.mascara(np.array([(440, 150), (560, 150), (640, 300), (664, 640), (424, 640), (416, 300)]), .8); F.pinta(c, (70, 142, 216)); F.pinta(c * ss(620, 560, xx) * ss(470, 520, xx), (92, 166, 232), .6); F.pinta(c * ss(390, 330, yy + 14 * np.sin(xx / 23)), (40, 88, 172))     # camisa e a sombra do capuz nela
    for x, d in ((468, 8), (612, -10)): F.traco([(x, 372), (x + d, 450), (x + d * .3, 560)], [1., 6., 1.], (38, 92, 178))
    for p in ([(415, 296), (408, 420), (418, 640)], [(648, 300), (668, 430), (674, 640)]): F.traco(p, [26, 26, 26], (222, 170, 88)); F.traco([(x - 9, y) for x, y in p], [4, 5, 4], (250, 220, 150)); F.traco([(x - 15, y) for x, y in p], [5, 5, 5], TINTA); F.traco([(x + 15, y) for x, y in p], [5, 5, 5], TINTA)
    for y in (400, 478, 556): F.pinta(F.mascara(elipse(542, y, 15, 15)), TINTA); F.pinta(F.mascara(elipse(542, y, 11, 11)), (226, 176, 92)); F.pinta(F.mascara(elipse(538, y - 4, 4, 4)), (255, 240, 190))
    F.pinta(F.mascara(np.array([(420, 130), (560, 130), (512, 226), (492, 226)]), .8), (226, 160, 138))                                                                                  # pescoço, na sombra do queixo
    b = np.array([(150, 362), (190, 410), (150, 458), (110, 410)], float); F.pinta(F.mascara(b), TINTA); F.pinta(F.mascara(b * .78 + np.array([150, 410]) * .22), (226, 176, 92)); F.pinta(F.mascara(b * .38 + np.array([150, 410]) * .62), (70, 150, 236))      # manga
    e = [(160, 225), (230, 125), (330, 85), (405, 112), (438, 176), (486, 262), (500, 306), (430, 312), (330, 282), (250, 268), (175, 270)]; d = [(512, 306), (520, 250), (545, 180), (600, 85), (760, 130), (860, 195), (915, 265), (880, 306), (760, 296), (640, 322), (560, 326)]
    for q, luz, som in ((e, [(215, 190), (320, 128), (392, 150), (432, 214), (380, 196), (310, 178)], [(175, 262), (250, 236), (340, 240), (430, 270), (495, 300), (430, 312), (330, 282), (250, 268)]), (d, [(600, 170), (690, 140), (790, 178), (850, 226), (760, 208), (670, 196)], [(516, 304), (560, 290), (640, 284), (760, 262), (900, 268), (880, 306), (760, 296), (640, 322), (560, 326)])):
        m = P(q); F.pinta(cv2.GaussianBlur(cv2.warpAffine(m, np.float32([[1, 0, 0], [0, 1, 16]]), (1024, 1024)), (0, 0), 2) * (1 - m), (22, 48, 120), .7); F.pinta(m, (40, 104, 214)); F.pinta(P(som, 1.2) * m, (24, 66, 164)); F.pinta(P(luz, 1.2) * m, (88, 160, 242)); F.traco(q + q[:1], [6, 7, 6, 7, 6], TINTA)
    for p in ([(405, 118), (436, 180), (482, 262), (494, 300)], [(592, 100), (546, 184), (524, 250), (518, 300)]): F.traco(p, [8, 14, 14, 10], (232, 184, 100)); F.traco(p, [2, 4, 4, 2], (255, 230, 168))
    for p in ([(250, 214), (330, 206), (420, 244)], [(270, 156), (340, 150), (400, 186)], [(610, 236), (700, 222), (800, 240)], [(620, 160), (690, 122), (770, 160)]): F.traco(p, [1, 5, 1], (22, 54, 140))
    F.pinta(F.mascara(elipse(506, 308, 21, 21)), TINTA); F.pinta(F.mascara(elipse(506, 308, 16, 16)), (230, 180, 92)); F.pinta(F.mascara(elipse(506, 308, 8, 8)), (70, 150, 236)); F.pinta(F.mascara(elipse(500, 301, 4, 4)), (255, 246, 210))
    a = F.mascara(np.array([(160, 225), (230, 121), (330, 81), (420, 106), (480, 130), (600, 81), (760, 126), (860, 190), (918, 262), (905, 620), (300, 620), (262, 480), (60, 480), (90, 270), (150, 240)]), 3.); return F.o, a

DESENHO = dict(mapeiro=mapeiro)


def chapeu(p, n, palha, fita, cor):
    """O chapéu do Sten: a fita volta a ser uma faixa só em volta da copa (a altura dela por ângulo veio da pintura antiga) e a palha ganha as voltas do trançado."""
    from scipy.spatial import cKDTree
    r, a = np.hypot(p[:, 0], p[:, 2]), np.degrees(np.arctan2(p[:, 0], p[:, 2])); meio = 1.560 - .014 * np.cos(np.radians(a - 105)); v = (p[:, 1] - meio) / .028; h = ((palha | fita) & (p[:, 1] > 1.40)) | ((p[:, 1] > 1.505) & (r < .24)); laco = (np.abs(a - 95) < 42) & (r > .150) & (p[:, 1] < 1.66)
    copa = h & (r < .165) & ~laco & (p[:, 1] > 1.47); faixa = copa & (np.abs(v) < 1); azul = cor[:, 2] > cor[:, 0] - .10; vira = h & (fita | azul | ~palha) & ~laco & ~faixa; certa = np.where(palha & ~faixa & ~azul)[0]; q = np.where(vira)[0]
    if len(q): cor[q] = cor[certa][cKDTree(p[certa]).query(p[q])[1]]
    t = (palha | vira) & ~faixa; g = np.where(p[:, 1] - 1.50 > (r - .15) * .9, p[:, 1], r); f = np.sin(2 * np.pi * g / .017 + .5 * np.sin(np.radians(a * 7))); cor[t] *= (1 - .17 * ss(.55, .98, f[t]) + .05 * ss(-.5, -1, f[t]))[:, None] * np.where(ss(.55, .98, f[t])[:, None] > .4, np.array((1., .95, .86)), 1.)
    A = lambda *c: np.array(c, np.float32) / 255; k = faixa; x = v[k] + .10 * np.sin(np.radians(a[k] * 5)); c = np.tile(A(34, 84, 190), (k.sum(), 1)); m = lambda w, d: (lambda w: c * (1 - w) + d * w)(w[:, None])
    c = m(ss(-.15, -.45, x), A(24, 58, 146)); c = m(ss(.18, .28, x) * ss(.62, .52, x), A(76, 140, 232)); c = m(np.exp(-((x + .15) / .07)**2) * .8, A(18, 40, 108)); c = m(ss(.84, .94, np.abs(v[k])), A(18, 24, 66)); cor[k] = c
    return cor, faixa
