"""O pedaço de capa que o lobo guardou: pano azul rasgado, barra bordada e os furos por onde passava o fio que se soltou.
O desenho do fio (a lanterna) é costurado no jogo por scripts/story/cape_scrap.gd. Saída: assets/story/capa_bordada.webp. Uso: python3 tools/ui/bordado.py"""
import os
import numpy as np, cv2
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); N = 640; E = 2; M = N * E
g = np.random.default_rng(8)


def ruido(sx, sy): r = cv2.GaussianBlur(g.random((M, M)).astype('f4'), (0, 0), sigmaX=sx, sigmaY=sy); return (r - r.mean()) / r.std()


# contorno: reto em cima (a costura), rasgado nos outros lados
p = []
for u in np.linspace(0, 1, 40): p.append((.12 + .76 * u, .10 + .012 * np.sin(u * 9)))
for u in np.linspace(0, 1, 34)[1:]: p.append((.88 + .035 * np.sin(u * 7) + g.uniform(-.028, .02), .10 + .72 * u))
for u in np.linspace(0, 1, 46)[1:]: p.append((.88 - .74 * u, .82 + .07 * np.sin(u * 5) + g.normal(0, .020)))
for u in np.linspace(0, 1, 30)[1:]: p.append((.14 - .02 * np.sin(u * 8) + g.uniform(-.02, .026), .82 - .72 * u))
a = np.zeros((M, M), 'u1'); cv2.fillPoly(a, [(np.array(p) * M).astype('i4')], 255, cv2.LINE_AA); al = cv2.GaussianBlur(a, (0, 0), 1.4).astype('f4') / 255
y, x = np.mgrid[0:M, 0:M].astype('f4') / M
dobra = .5 + .5 * np.sin((x * 1.0 + .22 * y) * 21 + 1.3 * np.sin(y * 4)); dobra = dobra ** 1.6; luz = np.clip(.62 + .30 * dobra + .10 * (1 - y) + .035 * ruido(5, 60) + .03 * ruido(40, 5), .3, 1.15)
trama = 1 + .035 * np.sin(x * M / 2.6) + .035 * np.sin(y * M / 2.6)
esc, claro = np.array([18, 30, 84.]), np.array([58, 116, 196.]); k = np.clip((np.round(luz * 6) / 6 * .55 + luz * .45 - .45) / .65, 0, 1)[..., None]; cor = (esc + (claro - esc) * k) * trama[..., None]
gasto = np.clip(ruido(26, 26) - .9, 0, 1)[..., None] * .35; cor = cor * (1 - gasto) + np.array([116, 140, 176.]) * gasto
im = cor.copy()


def linha(q, c, w): cv2.polylines(im, [(np.array(q) * M).astype('i4')], False, c, int(w * E), cv2.LINE_AA)


for yb in (.155, .205):                                                                    # a barra de cima, com pontos dourados gastos
    for u in np.arange(.15, .86, .019):
        if g.random() < .85: linha([(u, yb), (u + .012, yb + .004)], (224 * .85, 160 * .85, 52), 3)
for i, u in enumerate(np.arange(.17, .85, .045)):
    if g.random() < .85: linha([(u - .012, .180), (u, .168), (u + .012, .180), (u, .192), (u - .012, .180)], (200, 142, 60), 2)
# os furos do bordado: a mesma lanterna do jogo
cr = [(0, .52), (0, .36), (-.18, .31), (-.33, .10), (-.31, -.16), (-.14, -.32), (.14, -.32), (.31, -.16), (.33, .10), (.18, .31), (.02, .30), (-.06, .04), (0, -.18), (.08, 0), (.01, .16)]
pts = []
for i in range(len(cr) - 1):
    q = [np.array(cr[max(min(j, len(cr) - 1), 0)]) for j in (i - 1, i, i + 1, i + 2)]
    for t in np.linspace(0, 1, 8, endpoint=False): pts.append(.5 * (2 * q[1] + (q[2] - q[0]) * t + (2 * q[0] - 5 * q[1] + 4 * q[2] - q[3]) * t * t + (3 * q[1] - q[0] - 3 * q[2] + q[3]) * t ** 3))
for i, v in enumerate(pts[::3]):
    c = (int((.5 + v[0] / 1.7) * M), int((.5 - v[1] / 1.7) * M)); cv2.circle(im, c, 6, (92, 146, 206), -1, cv2.LINE_AA); cv2.circle(im, c, 4, (10, 16, 48), -1, cv2.LINE_AA)
# contorno de tinta e fios soltos na barra rasgada
borda = cv2.GaussianBlur(a, (0, 0), 5).astype('f4') / 255; t = np.clip((.93 - borda) * 5, 0, 1)[..., None]; im = im * (1 - t) + np.array([12, 16, 44.]) * t
fios = np.zeros((M, M), 'u1')
for i in range(34):
    u = g.uniform(.16, .86); o = np.array([u, .84 + .05 * np.sin((.88 - u) / .74 * 5)]); n = int(g.integers(12, 34)); q = [o + np.array([.012 * np.sin(s * .16 + i) - .012 * np.sin(i), .0026 * s]) for s in range(n)]; cv2.polylines(fios, [(np.array(q) * M).astype('i4')], False, 255, 3, cv2.LINE_AA)
f = fios.astype('f4') / 255 * (1 - al); im = im * (1 - f[..., None]) + np.array([40, 82, 150.]) * f[..., None]; al = np.clip(al + f, 0, 1)
r = np.dstack([np.clip(im, 0, 255), al * 255]).astype('u1'); Image.fromarray(cv2.resize(r, (N, N), interpolation=cv2.INTER_AREA)).save(os.path.join(RAIZ, 'assets', 'story', 'capa_bordada.webp'), quality=90)
