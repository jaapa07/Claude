"""O retrato da casa do vizinho: quatro pessoas a pincel, os nomes borrados e o rosto da criança apagado. Saída: assets/story/retrato_vizinho.webp. Uso: python3 tools/ui/retrato_vizinho.py"""
import os
import numpy as np, cv2
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W, H, E = 480, 640, 3
g = np.random.default_rng(12)


def ruido(s, sx=None): r = cv2.GaussianBlur(g.random((H * E, W * E)).astype('f4'), (0, 0), sigmaX=s, sigmaY=sx or s); return (r - r.mean()) / r.std()


papel = np.array([.93, .86, .72]) + (.018 * ruido(5) + .012 * ruido(40))[..., None]; borda = np.zeros((H * E, W * E), 'f4'); cv2.rectangle(borda, (26 * E, 26 * E), ((W - 26) * E, (H - 26) * E), 1, -1); borda = cv2.GaussianBlur(borda, (0, 0), 24 * E)
im = papel * (.72 + .28 * borda[..., None]); agua = .5 + .16 * ruido(9) + .10 * ruido(30)


def tinta(m, cor, a=.85):
    global im
    m = np.clip(cv2.GaussianBlur(m, (0, 0), 1.0 * E) * (.72 + .4 * agua), 0, 1)[..., None] * a; im = im * (1 - m) + np.array(cor) * m


def forma(pts, cor, a=.8): m = np.zeros((H * E, W * E), 'f4'); cv2.fillPoly(m, [np.int32(np.array(pts) * E)], 1); tinta(m, cor, a)
def roda(c, r, cor, a=.8, giro=0, de=0, ate=360): m = np.zeros((H * E, W * E), 'f4'); cv2.ellipse(m, (int(c[0] * E), int(c[1] * E)), (int(r[0] * E), int(r[1] * E)), giro, de, ate, 1, -1); tinta(m, cor, a)


def fio(pts, larg=2.4, cor=(.10, .08, .14), a=.95):                                     # pincel: engrossa no meio e afina nas pontas
    p = np.array(pts, 'f4'); t = np.linspace(0, 1, 700); k = np.linspace(0, 1, len(p)); q = np.stack([np.interp(t, k, p[:, i]) for i in (0, 1)], -1)
    for i in (0, 1): q[:, i] = np.convolve(np.pad(q[:, i], 60, 'edge'), np.ones(121) / 121, 'valid')
    m = np.zeros((H * E, W * E), 'f4'); [cv2.circle(m, tuple(np.int32(c * E)), max(int(larg * E * (.35 + .65 * np.sin(np.pi * u))), 1), 1, -1) for c, u in zip(q, t)]; m = cv2.GaussianBlur(m, (0, 0), .5 * E)[..., None] * a
    global im; im = im * (1 - m) + np.array(cor) * m


PELE, NEGRO = (.93, .76, .60), (.16, .12, .20)


def pessoa(x, y, r, manto, faixa, cabelo, base, olho=1):
    """x, y = centro do rosto; r = raio; base = onde o manto acaba."""
    L = r * 2.0; ombro = y + r * 1.25
    corpo = [(x - r * .5, ombro - 6), (x + r * .5, ombro - 6), (x + L * .8, ombro + r * .7), (x + L, base), (x - L, base), (x - L * .8, ombro + r * .7)]; m = np.zeros((H * E, W * E), 'f4'); cv2.fillPoly(m, [np.int32(np.array(corpo) * E)], 1); global im; im = np.where(m[..., None] > 0, papel, im)      # quem está na frente cobre
    forma([(x - r * .5, ombro - 6), (x + r * .5, ombro - 6), (x + L * .8, ombro + r * .7), (x + L, base), (x - L, base), (x - L * .8, ombro + r * .7)], manto); forma([(x - L * .80, ombro + r * 2.1), (x + L * .80, ombro + r * 2.1), (x + L * .83, ombro + r * 2.75), (x - L * .83, ombro + r * 2.75)], faixa, .9)
    roda((x, y + r * 1.1), (r * .32, r * .45), PELE, .95); roda((x, y), (r * .90, r * 1.04), papel.mean((0, 1)), 1); roda((x, y), (r * .86, r), PELE, 1); cabelo(x, y, r)
    fio([(x - r * .5, ombro - 4), (x, ombro + r * 1.1), (x + r * .15, ombro + r * 1.9)], 2.6); fio([(x + r * .5, ombro - 4), (x + r * .1, ombro + r * .9)], 2.2)
    for s in (-1, 1): fio([(x + s * r * .6, ombro), (x + s * L * .85, ombro + r * .8), (x + s * L * .9, ombro + r * 2.2), (x + s * L, base)], 2.8)
    if olho:
        for s in (-1, 1): fio([(x + s * r * .55, y + r * .10), (x + s * r * .36, y + r * .22), (x + s * r * .16, y + r * .10)], 1.9)
        fio([(x - r * .26, y + r * .50), (x, y + r * .64), (x + r * .26, y + r * .50)], 1.7, (.55, .18, .16)); [roda((x + s * r * .52, y + r * .36), (r * .17, r * .11), (.90, .48, .38), .40) for s in (-1, 1)]


def coque(cor):
    def f(x, y, r): roda((x, y - r * 1.12), (r * .42, r * .36), cor, .95); roda((x, y - r * .30), (r * .98, r * .86), cor, .95, 0, 180, 360); [fio([(x - s * r * .1, y - r * .62), (x + s * r * .75, y - r * .30), (x + s * r * .90, y + r * .25)], 5, cor) for s in (-1, 1)]
    return f
def curto(cor):
    def f(x, y, r): roda((x, y - r * .30), (r * 1.0, r * .90), cor, .95, 0, 180, 360); [fio([(x + k * r * .22, y - r * .9), (x + k * r * .30, y - r * .24)], 4.5, cor) for k in range(-3, 4)]
    return f


pessoa(150, 190, 40, (.34, .40, .56), (.70, .30, .22), curto(NEGRO), 560); pessoa(318, 208, 37, (.70, .34, .30), (.88, .68, .34), coque(NEGRO), 560); pessoa(392, 312, 32, (.52, .48, .58), (.36, .30, .44), coque((.74, .72, .76)), 566); pessoa(228, 372, 29, (.36, .56, .56), (.92, .74, .40), curto(NEGRO), 566, 0)
# o rosto da criança: esfregado até o papel, com o rastro do gesto
m = np.zeros((H * E, W * E), 'f4'); cv2.ellipse(m, (232 * E, 374 * E), (42 * E, 34 * E), -18, 0, 360, 1, -1); m = np.clip(cv2.GaussianBlur(m, (0, 0), 5 * E) * (1.15 + .22 * ruido(16 * E / 3, .9 * E)), 0, 1)[..., None]
R = cv2.warpAffine(cv2.blur(im.astype('f4'), (91, 7)), np.float32([[1, 0, 22], [0, 1, -7]]), (W * E, H * E), borderMode=cv2.BORDER_REFLECT); apagado = R * .22 + papel * .78; im = im * (1 - m) + apagado * m
for k in range(5): fio([(196 + 5 * k, 392 - 11 * k), (240 + 4 * k, 378 - 12 * k), (290 - 6 * k, 356 - 8 * k)], 1.6, (.62, .54, .50), .30)
# os quatro nomes, em baixo: só o borrão
for x in (112, 200, 292, 380):
    for k in range(3): fio([(x + g.uniform(-9, 9), 584 + 7 * k), (x + 22, 580 + 7 * k + g.uniform(-4, 4)), (x + 46 + g.uniform(-8, 12), 585 + 7 * k)], 5.5, (.40, .33, .38), .34)
im = im[62 * E:, 22 * E:458 * E]; out = cv2.resize(np.clip(im, 0, 1).astype('f4'), (436, 578), interpolation=cv2.INTER_AREA); Image.fromarray((out * 255).astype('u1')).save(os.path.join(RAIZ, 'assets', 'story', 'retrato_vizinho.webp'), quality=88)
