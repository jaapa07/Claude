"""O desenho de giz de cera guardado no baú do vizinho: dois meninos de mãos dadas e um cavalinho. Saída: assets/story/dois_meninos.webp. Uso: python3 tools/ui/desenho_crianca.py"""
import os
import numpy as np, cv2
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W, H, E = 1280, 728, 2
g = np.random.default_rng(5); graos = cv2.GaussianBlur(g.random((H * E, W * E)).astype('f4'), (0, 0), 1.5); graos = (graos - graos.mean()) / graos.std(); nuvem = cv2.GaussianBlur(g.random((H * E, W * E)).astype('f4'), (0, 0), 60); nuvem = (nuvem - nuvem.mean()) / nuvem.std()
im = np.array([.94, .89, .77]) + (.012 * graos + .020 * nuvem)[..., None]
for x in (W // 2, ): im[:, x * E - 3:x * E + 1] *= .90; im[:, x * E + 1:x * E + 5] *= 1.03                       # a dobra do papel
im[H // 2 * E - 2:H // 2 * E + 1] *= .92


def cera(m, cor, a=.92):
    global im
    k = np.clip(m * (.80 + .42 * graos), 0, 1)[..., None] * a; im = im * (1 - k) + np.array(cor) * k


def fio(pts, cor, larg=9, volta=False):
    """Traço de criança: treme um pouco e passa duas vezes pelo mesmo lugar."""
    p = np.array(pts + pts[:1] if volta else pts, 'f4'); m = np.zeros((H * E, W * E), 'f4')
    for v in range(2):
        t = np.linspace(0, 1, 60); k = np.linspace(0, 1, len(p)); q = np.stack([np.interp(t, k, p[:, i]) for i in (0, 1)], -1) + cv2.GaussianBlur(g.normal(0, min(9, larg), (60, 2)).astype('f4'), (1, 9), 2.5) + v * 2
        cv2.polylines(m, [np.int32(q * E)], False, 1, larg * E // 2 * 2, cv2.LINE_AA)
    cera(m, cor)


def roda(c, r, cor, larg=9): t = np.linspace(0, 2 * np.pi * 1.06, 22); fio([(c[0] + r[0] * np.cos(a), c[1] + r[1] * np.sin(a)) for a in t], cor, larg)
def risca(c, r, cor, larg=11, passo=17):                                                   # pinta por dentro em zigue-zague
    pts = []
    for i, y in enumerate(np.arange(-r[1], r[1] + 1, passo)): w = r[0] * np.sqrt(max(1 - (y / r[1]) ** 2, 0)); pts += [(c[0] + (w if i % 2 else -w), c[1] + y)]
    p = np.array(pts, 'f4'); m = np.zeros((H * E, W * E), 'f4'); cv2.polylines(m, [np.int32((p + g.normal(0, 2.5, p.shape)) * E)], False, 1, larg * E, cv2.LINE_AA); cera(m, cor, .78)


PRETO, AZUL, VERDE, OCRE, VERM = (.15, .12, .16), (.16, .30, .72), (.18, .52, .50), (.86, .56, .14), (.76, .22, .16)


def menino(x, y, k, roupa, cabelo, coque):
    """x, y = centro da cabeça; k = tamanho."""
    risca((x, y - 34 * k), (62 * k, 34 * k), cabelo); [fio([(x + d * k, y - 60 * k), (x + d * 1.25 * k, y - 26 * k)], cabelo, 9) for d in range(-48, 49, 24)]
    if coque: risca((x, y - 88 * k), (24 * k, 20 * k), cabelo)
    roda((x, y), (62 * k, 60 * k), PRETO); [roda((x + s * 22 * k, y - 4 * k), (5 * k, 7 * k), PRETO, 7) for s in (-1, 1)]; fio([(x - 26 * k, y + 20 * k), (x, y + 38 * k), (x + 28 * k, y + 18 * k)], VERM, 7)
    a, b = y + 62 * k, y + 220 * k; risca((x, (a + b) / 2 + 12 * k), (58 * k, 84 * k), roupa, 12, 18); fio([(x - 26 * k, a), (x - 66 * k, b), (x + 66 * k, b), (x + 26 * k, a)], PRETO, 9, True); [fio([(x + s * 26 * k, b), (x + s * 28 * k, b + 58 * k), (x + s * 50 * k, b + 60 * k)], PRETO) for s in (-1, 1)]


fio([(60, 640), (300, 628), (640, 644), (960, 630), (1220, 642)], (.42, .60, .22), 12)
roda((1110, 120), (52, 50), OCRE, 11); risca((1110, 120), (44, 42), OCRE); [fio([(1110 + 74 * np.cos(a), 120 + 72 * np.sin(a)), (1110 + 112 * np.cos(a), 120 + 108 * np.sin(a))], OCRE) for a in np.linspace(0, 2 * np.pi, 11)[:-1]]
menino(380, 290, 1.18, AZUL, (.24, .42, .86), True); menino(650, 372, .86, VERDE, PRETO, False)
fio([(446, 420), (520, 486), (600, 470)], PRETO, 10); fio([(312, 420), (250, 480), (228, 440)], PRETO, 10); fio([(700, 470), (770, 440), (800, 470)], PRETO, 10)
risca((900, 500), (86, 40), OCRE); roda((900, 500), (90, 44), PRETO); fio([(970, 480), (1000, 410), (1050, 420), (1040, 450), (1000, 462), (984, 510)], PRETO); [fio([(900 + d, 540), (900 + d * 1.1, 600)], PRETO) for d in (-56, -20, 24, 58)]; fio([(810, 586), (860, 622), (940, 624), (1010, 584)], VERM, 11)       # o cavalinho de balanço
borr = np.zeros((H * E, W * E), 'f4'); [cv2.ellipse(borr, (int((650 + d) * E), 686 * E), (46 * E, 12 * E), g.uniform(-6, 6), 0, 360, 1, -1) for d in (-60, 0, 62)]; cera(np.clip(cv2.GaussianBlur(borr, (0, 0), 8 * E) * 1.1, 0, 1), (.50, .44, .46), .55)      # o nome do amigo: só o borrão
LETRAS = {'S': [[(1, .1), (.3, 0), (0, .25), (.9, .7), (.6, 1), (0, .9)]], 'A': [[(0, 1), (.5, 0), (1, 1)], [(.2, .65), (.8, .65)]], 'K': [[(0, 0), (0, 1)], [(.9, 0), (.05, .5), (1, 1)]], 'R': [[(0, 1), (0, 0), (.8, .1), (.8, .4), (.05, .5), (1, 1)]], 'Y': [[(0, 0), (.5, .5)], [(1, 0), (.3, 1)]]}
for i, c in enumerate('SAKRAY'): [fio([(262 + 42 * i + 28 * a, 662 + 42 * b - 1.5 * i) for a, b in t], AZUL, 6) for t in LETRAS[c]]
v = np.minimum(np.minimum(*np.meshgrid(np.linspace(0, 1, W * E), np.linspace(0, 1, H * E))), np.minimum(*np.meshgrid(np.linspace(1, 0, W * E), np.linspace(1, 0, H * E)))); im *= (.66 + .34 * np.clip(v * 9, 0, 1))[..., None]
Image.fromarray((cv2.resize(np.clip(im, 0, 1).astype('f4'), (W, H), interpolation=cv2.INTER_AREA) * 255).astype('u1')).save(os.path.join(RAIZ, 'assets', 'story', 'dois_meninos.webp'), quality=86)
