"""Retratos das falas, recortados das folhas do autor (fundo já transparente) e dois feitos de tinta: a voz do livro e a sombra.
Uso: python retratos.py <pasta com *_alfa.png e seg.npz> <folha 1 do autor>"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from pincel import ruido, liso

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = os.path.join(RAIZ, 'assets', 'ui', 'retratos'); os.makedirs(SAIDA, exist_ok=True); T = 420

def grava(nome, im):
    a = os.path.join(SAIDA, nome + '.webp'); im.save(a, quality=90, method=6); print(nome, im.size, os.path.getsize(a))

def busto(nome, arq, caixa):
    """Recorta a cabeça e os ombros e deixa a base se desfazer em pincelada."""
    im = descasca(Image.open(arq).convert('RGBA')); im = im.crop(caixa); im = im.resize((T, round(T * im.height / im.width)), Image.LANCZOS); grava(nome, desfaz(im))

def descasca(im, voltas=5):
    """Tira a beirada branca de adesivo: come só os pixels claros que encostam no vazio, até chegar ao traço escuro."""
    a = np.asarray(im).astype(float); al = a[..., 3] / 255; lum = a[..., :3].max(2) / 255
    for _ in range(voltas): fora = al < .5; beira = nd.binary_dilation(fora) & ~fora & (lum > .42); al = np.where(beira, 0, al)
    al = np.where(nd.binary_dilation(al < .5) & (lum > .42), 0, al); firme = nd.binary_erosion(al > .9, iterations=2); i = nd.distance_transform_edt(~firme, return_distances=False, return_indices=True)
    perto = (al > 0) & ~firme & (lum > .30); cor = np.where(perto[..., None], a[..., :3][i[0], i[1]], a[..., :3]); return Image.fromarray(np.dstack([cor, nd.gaussian_filter(al, .55) * 255]).round().clip(0, 255).astype(np.uint8), 'RGBA')

def desfaz(im):
    a = np.asarray(im).astype(float); h, w = a.shape[:2]; X, Y = np.meshgrid(np.arange(w), np.arange(h)); n = ruido(h, w, h * .5, 7, 3) * .6 + ruido(h, w, h * .4, 22, 4) * .4
    a[..., 3] *= 1 - liso(h * .80, h * .985, Y + (n - .5) * h * .20); return Image.fromarray(a.round().astype(np.uint8), 'RGBA')

def rosto(nome, folha, lb, n, caixa):
    x0, y0, x1, y1 = caixa; a = np.asarray(Image.open(folha).convert('RGB')).astype(float)[y0:y1, x0:x1] / 255; m = nd.binary_fill_holes(nd.binary_closing(lb[y0:y1, x0:x1] == n, iterations=2)); mn = a.min(2); sat = a.max(2) - mn
    dentro = nd.binary_erosion(m, iterations=2); al = np.where(dentro, 1.0, np.clip((1 - mn - .03) / .22 + sat * 2, 0, 1)) * nd.binary_dilation(m, iterations=1)
    cor = np.where(al[..., None] > .02, np.clip((a - (1 - al[..., None])) / np.maximum(al[..., None], .02), 0, 1), 0); cor = np.where(al[..., None] > .98, a, cor); i = nd.distance_transform_edt(al < .35, return_distances=False, return_indices=True); cor = np.where((al < .35)[..., None], cor[i[0], i[1]], cor)
    im = Image.fromarray((np.dstack([cor, al]) * 255).round().astype(np.uint8), 'RGBA'); L = max(im.size); q = Image.new('RGBA', (L, L), (30, 60, 140, 0)); q.paste(im, ((L - im.width) // 2, 0)); q = q.resize((T, T), Image.LANCZOS); grava(nome, desfaz(q))

def tinta():
    """A voz do livro: uma gota viva, com luz dentro."""
    q = T * 2; Y, X = np.mgrid[0:q, 0:q] / (q - 1) * 2 - 1; ang = np.arctan2(X, -(Y - .16)); r = np.hypot(X, Y - .16); up = np.exp(-(ang / .42) ** 2)
    b = .50 + .34 * up + .10 * np.exp(-(ang / .16) ** 2) + .012 * np.sin(ang * 5) + .010 * np.sin(ang * 9 + 1); d = r - b; g = np.random.default_rng(3)
    a = 1 - liso(-.006, .008, d); prof = liso(0, -.42, d); luz = liso(-.95, .75, -Y + .3 * X); c = np.array([.05, .11, .42]) * (1 - luz[..., None]) + np.array([.16, .52, 1.0]) * luz[..., None]
    red = ruido(q, q, 150, 220, 5); fio = np.exp(-((red - .52) / .035) ** 2) * prof; c = c + np.array([.35, .75, 1.0]) * (fio * .55)[..., None]; nuc = np.exp(-(((X + .02) / .20) ** 2 + ((Y - .20) / .20) ** 2)); c = c + np.array([.55, .85, 1.0]) * (nuc * .95)[..., None]
    c = c * (1 - .80 * liso(-.055, -.010, d))[..., None] + np.array([.02, .03, .12]) * (.80 * liso(-.055, -.010, d))[..., None]; br = np.exp(-(((X + .24) / .075) ** 2 + ((Y + .06) / .17) ** 2) ** 2); c = c * (1 - br[..., None] * .92) + br[..., None] * .92
    for _ in range(15): t = g.random() * 6.283; k = g.uniform(.66, .93); s = g.gamma(2, .012) + .010; m = 1 - liso(s * .85, s * 1.12, np.hypot(X - np.sin(t) * k, Y - .10 + np.cos(t) * k)); c = c * (1 - m[..., None]) + np.array([.10, .34, .92]) * m[..., None]; a = np.maximum(a, m)
    halo = np.exp(-np.maximum(d, 0) / .11) * .55; a2 = np.maximum(a, halo * (1 - a) + a); c = np.where((a > .02)[..., None], c, np.array([.20, .55, 1.0])); grava('tinta', Image.fromarray((np.clip(np.dstack([c, a2]), 0, 1) * 255).round().astype(np.uint8), 'RGBA').resize((T, T), Image.LANCZOS))

def sombra():
    """Ninguém sabe quem é: só o contorno e dois olhos vermelhos."""
    q = T * 2; im = Image.new('L', (q, q), 0); d = ImageDraw.Draw(im); c = q / 2
    d.ellipse([c - q * .135, q * .13, c + q * .135, q * .50], fill=255); d.polygon([(c - q * .10, q * .42), (c + q * .10, q * .42), (c + q * .16, q * .62), (c - q * .16, q * .62)], fill=255)
    for s in (-1, 1): d.polygon([(c, q * .66), (c + s * q * .10, q * .44), (c + s * q * .215, q * .36), (c + s * q * .20, q * .53), (c + s * q * .40, q * .62), (c + s * q * .47, q * 1.02), (c, q * 1.02)], fill=255)
    m = np.asarray(im.filter(ImageFilter.GaussianBlur(q * .008))).astype(float) / 255; m = np.maximum(m, nd.binary_fill_holes(m > .3) * 1.0); Y, X = np.mgrid[0:q, 0:q].astype(float); n1, n2 = ruido(q, q, 60, 60, 5) - .5, ruido(q, q, 60, 60, 6) - .5; f = liso(0, q * .30, np.abs(X - c)) * 1.0 + .25
    m = nd.map_coordinates(m, [Y + n1 * 70 * f + 24 * (ruido(q, q, 120, 9, 8) - .5) * f, X + n2 * 60 * f], order=1); fum = ruido(q, q, 90, 60, 9); halo = nd.gaussian_filter(m, q * .045) * liso(.30, .75, fum) * .75; a = np.maximum(liso(.25, .7, m), halo); cor = np.zeros((q, q, 3)) + np.array([.045, .030, .085]); cor += np.array([.10, .04, .16]) * (liso(.4, .9, fum) * .5)[..., None]
    for s in (-1, 1):
        ex, ey = (X - c - s * q * .055) / q, (Y - q * .315) / q; ey = ey + s * ex * .28; o = np.exp(-((ex / .030) ** 2 + (ey / .0095) ** 2) ** 1.4); g = np.exp(-((ex / .062) ** 2 + (ey / .036) ** 2)); cor += np.array([.95, .06, .10]) * (g * .60)[..., None]; cor = cor * (1 - o[..., None]) + np.array([1.0, .30, .26]) * o[..., None]
    grava('sombra', Image.fromarray((np.clip(np.dstack([cor, a]), 0, 1) * 255).round().astype(np.uint8), 'RGBA').resize((T, T), Image.LANCZOS))

if __name__ == '__main__':
    P, F = sys.argv[1], sys.argv[2]
    for n, arq, c in (('menina', 'lia', (292, 40, 712, 460)), ('guardiao', 'bento', (296, 36, 716, 456)), ('menino', 'tome', (328, 36, 688, 396)), ('mapeiro', 'nilo', (326, 40, 706, 420))): busto(n, os.path.join(P, arq + '_alfa.png'), c)
    lb = np.load(os.path.join(P, 'seg.npz'))['lb']
    for n, k, c in (('heroi', 83, (4, 710, 236, 1004)), ('heroi_grito', 85, (230, 714, 450, 1004)), ('heroi_fechado', 86, (442, 716, 682, 1006))): rosto(n, F, lb, k, c)
    tinta(); sombra()
