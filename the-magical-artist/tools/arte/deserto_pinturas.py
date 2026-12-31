"""As duas pinturas do Mar de Areia: o fundo (dunas com a torre; o mar da pintura original vira duna ao longe, porque aqui ele sumiu) e a areia do chão, que se repete nos dois sentidos.
uso: python3 deserto_pinturas.py [pintura de 1536 x 640]      (sem a pintura, só a areia)"""
import os, sys
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'environments')
def fundo(arq):
    C = np.asarray(Image.open(arq).convert('RGB')); h, w, _ = C.shape; y, x = np.mgrid[0:h, 0:w]
    m = np.zeros((h, w), 'u1'); m[36:76, 1288:1320] = 255; m[204:252, 456:482] = 255; m[204:252, 862:892] = 255; m[220:236, 420:440] = 255; m[220:236, 1108:1126] = 255; C = cv2.inpaint(C, m, 5, cv2.INPAINT_TELEA).astype(float)
    mar = (C[..., 2] > C[..., 0] + 6) & (y > 226) & (y < 284) & ~((x > 1188) & (x < 1448) & ((C[..., 2] < 148) | (y > 270))); mar = nd.binary_closing(np.pad(mar, 6, mode='edge'), iterations=2)[6:-6, 6:-6] & ~((x > 1230) & (x < 1412) & (C[..., 2] < 140)); r = np.random.default_rng(3); faixa = np.zeros((h, w, 3)); v = np.clip((y - 229) / 40, 0, 1)[..., None]; faixa += np.array([222, 206, 184]) * (1 - v) + np.array([232, 196, 150]) * v
    for k in range(4):                                                                   # quatro linhas de duna, cada uma mais perto e mais quente
        n = nd.gaussian_filter1d(r.random(w), 26 - 4 * k, mode='wrap'); n = (n - n.min()) / np.ptp(n); topo = 230 + 9 * k - 6 * n; d = np.gradient(nd.gaussian_filter1d(n, 6)); luz = np.clip(.5 + d * 38, 0, 1)[None, :, None]; cor = np.array([190, 176, 182]) * (1 - luz) + np.array([238, 210, 172]) * luz; a = np.clip(y - topo[None], 0, 1)[..., None] * np.clip(1 - (y - topo[None]) / 16, .25, 1)[..., None]; faixa = faixa * (1 - a) + (cor + np.array([4, -2, -10]) * k) * a
    # o barranco com mato da direita some: a pintura se repete espelhada e ele virava uma mancha
    b = nd.gaussian_filter(((x > 1090) & (y > 352 + .42 * np.abs(1536 - x) * .55)).astype(float), 9)[..., None]; liso = cv2.GaussianBlur(cv2.inpaint(np.clip(C, 0, 255).astype('u1'), nd.binary_dilation((C.mean(-1) < 118) & (x > 1060) & (y > 345), iterations=9).astype('u1') * 255, 9, cv2.INPAINT_TELEA), (0, 0), 7).astype(float); C = C * (1 - b) + liso * b
    a = nd.gaussian_filter(mar.astype(float), .8)[..., None]; C = C * (1 - a) + faixa * a; Image.fromarray(np.clip(C, 0, 255).astype('u1')).save(os.path.join(AQUI, 'fundos', 'bg_deserto.webp'), quality=90)
def areia(n=1024):
    """O que o sombreador da areia lê (não é cor): R = ondinhas do vento, curtas e quebradas, claras na crista; G = grão; B = ondulação larga. Repete nos dois sentidos."""
    r = np.random.default_rng(10); y, x = np.mgrid[0:n, 0:n] / n; h = np.zeros((n, n)); norma = lambda q: (q - q.mean()) / q.std()
    for _ in range(90):                                                                   # soma de muitas ondas de rumo parecido: as cristas nascem, se juntam em forquilha e somem, como na praia
        k = r.normal(27, 3.4); a = r.normal(0, .30); kx, ky = round(k * np.sin(a)), round(k * np.cos(a)); h += np.sin(2 * np.pi * (kx * x + ky * y) + r.uniform(0, 6.28))
    h = norma(h); d = norma(np.roll(h, 2, 0) - np.roll(h, -2, 0)); crista = np.clip(h - .75, 0, 1.4) / 1.4; R = .5 + .115 * np.clip(d, -2, 2) + .16 * crista
    fino = norma(r.standard_normal((n, n))); medio = norma(nd.gaussian_filter(r.standard_normal((n, n)), 1.1, mode='wrap')); G = .5 + .10 * fino + .07 * medio; G = np.where(norma(nd.gaussian_filter(r.standard_normal((n, n)), .8, mode='wrap')) > 3.15, .16, G)
    B = .5 + .17 * norma(nd.gaussian_filter(r.standard_normal((n, n)), (52, 90), mode='wrap')); Image.fromarray((np.clip(np.dstack([R, G, B]), 0, 1) * 255).astype('u1')).save(os.path.join(AQUI, 'deserto', 'areia.webp'), quality=80)
if __name__ == '__main__': areia(); len(sys.argv) > 1 and fundo(sys.argv[1])
