"""As pegadas do capítulo 3: lobo (quatro dedos), gente (pé descalço) e monstro (gota arrastada), pinceladas com tinta.
O alto da folha é para onde quem passou estava indo. Saída: assets/story/pegada_{lobo,gente,monstro}.webp. Uso: python3 tools/ui/pegadas.py"""
import os
import numpy as np, cv2
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); N = 256; E = 4
g = np.random.default_rng(3)


def forma(pecas):
    a = np.zeros((N * E, N * E), 'u1')
    for q in pecas:
        if q[0] == 'o': cv2.ellipse(a, (int(q[1] * E), int(q[2] * E)), (int(q[3] * E), int(q[4] * E)), q[5], 0, 360, 255, -1)
        else: cv2.fillPoly(a, [(np.array(q[1]) * E).astype('i4')], 255)
    return a


def curva(pts, n=24):
    """Contorno redondo que passa pelos pontos (Catmull-Rom fechado)."""
    p = np.array(pts, 'f4'); k = len(p); s = []
    for i in range(k):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % k], p[(i + 2) % k]
        for t in np.linspace(0, 1, n, endpoint=False): s.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(s)


def pinta(a, nome, molhado=1.0):
    y, x = np.mgrid[0:N, 0:N].astype('f4'); ond = [cv2.GaussianBlur(g.random((N, N)).astype('f4'), (0, 0), s) for s in (3, 3)]
    m = cv2.resize(a, (N, N), interpolation=cv2.INTER_AREA).astype('f4') / 255; d = [(o - o.mean()) / o.std() * 1.7 for o in ond]
    m = cv2.remap(m, x + d[0], y + d[1], cv2.INTER_LINEAR)                                              # a borda da tinta nunca é reta
    dentro = cv2.GaussianBlur(m, (0, 0), 7); cerda = cv2.GaussianBlur(g.random((N, N)).astype('f4'), (0, 0), sigmaX=.9, sigmaY=11); cerda = (cerda - cerda.mean()) / cerda.std()
    beira = np.clip(1.35 - dentro, 0, 1); tinta = np.clip(.80 + .10 * cerda + .22 * beira, 0, 1); halo = cv2.GaussianBlur(m, (0, 0), 9) * .20 * molhado
    al = np.clip(m * tinta + halo * (1 - m), 0, 1); im = np.dstack([np.full((N, N), v, 'f4') for v in (1, 1, 1)] + [al])
    Image.fromarray((im * 255).astype('u1')).save(os.path.join(RAIZ, 'assets', 'story', 'pegada_%s.webp' % nome), quality=90)


palma = curva([(128, 136), (160, 152), (182, 186), (170, 212), (146, 204), (128, 210), (110, 204), (86, 212), (74, 186), (96, 152)])
lobo = [('p', palma)]
for cx, cy, rx, ry, gi in ((62, 122, 17, 27, -22), (101, 82, 18, 31, -6), (155, 82, 18, 31, 6), (194, 122, 17, 27, 22)):
    r = np.deg2rad(gi); lobo.append(('o', cx, cy, rx, ry, gi)); px, py = cx + np.sin(r) * (ry + 15), cy - np.cos(r) * (ry + 15); bx, by = cx + np.sin(r) * (ry + 1), cy - np.cos(r) * (ry + 1)
    lobo.append(('p', [(bx - 6 * np.cos(r), by - 6 * np.sin(r)), (px, py), (bx + 6 * np.cos(r), by + 6 * np.sin(r))]))       # as unhas, soltas do dedo
pinta(forma(lobo), 'lobo')
gente = [('p', curva([(118, 246), (142, 238), (147, 212), (143, 178), (158, 142), (166, 108), (152, 82), (124, 76), (96, 88), (86, 116), (94, 150), (106, 180), (98, 212), (100, 238)]))]
for cx, cy, r1, r2, gi in ((156, 54, 15, 19, 8), (129, 45, 10, 13, 0), (109, 50, 9, 12, -8), (92, 61, 8, 11, -16), (79, 77, 7, 10, -24)): gente.append(('o', cx, cy, r1, r2, gi))
pinta(forma(gente), 'gente')
monstro = [('p', curva([(128, 18), (164, 40), (176, 76), (160, 110), (150, 146), (158, 178), (146, 214), (136, 250), (122, 236), (112, 200), (116, 168), (98, 134), (82, 96), (88, 48)])), ('o', 58, 122, 11, 15, 12), ('o', 200, 150, 8, 13, -10), ('o', 176, 222, 6, 9, 0), ('o', 84, 208, 7, 12, 8)]
pinta(forma(monstro), 'monstro', 1.8)
