"""O desenho da página Lanterna, na mesma tinta dos outros: corpo quase preto, planos de violeta, beirada elétrica e a chama por dentro.
Saída: assets/parchment/lanterna.png e o lugar dela no atlas do livro (entra no espaço que era do escudo).   uso: python3 desenho_lanterna.py"""
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from malha import curva, ruido
from paginas import PG, PAGINAS, pagina
W, H = 900, 1200


def fio(d, pts, larg, fim=.05, ini=1.):
    q = curva(np.array(pts, float), 90); u = np.linspace(0, 1, 90); r = larg * (ini + (fim - ini) * u**.8) * (1 + .22 * np.sin(u * 9 + larg)) / 2
    for (x, y), k in zip(q, r): d.ellipse([x - k, y - k, x + k, y + k], fill=255)


def desenha():
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); c = W / 2
    t = np.linspace(0, np.pi, 60); lx = 60 + 185 * np.sin(t)**.62; y = 660 - 255 * np.cos(t)
    corpo = Image.new('L', (W, H), 0); dc = ImageDraw.Draw(corpo); dc.polygon([*zip(c + lx, y), *zip(c - lx[::-1], y[::-1])], fill=255)
    im.paste(255, (0, 0), corpo); d.rounded_rectangle([c - 122, 372, c + 122, 432], 14, fill=255); d.rounded_rectangle([c - 122, 888, c + 122, 948], 14, fill=255)
    fio(d, [(c - 96, 384), (c - 92, 290), (c, 236), (c + 92, 290), (c + 96, 384)], 26, 1.)                                             # alça
    for P, l in (([(c + 40, 300), (c + 120, 230), (c + 60, 140), (c + 130, 60), (c + 230, 70), (c + 236, 140), (c + 190, 150)], 74), ([(c - 30, 270), (c - 70, 200), (c - 10, 120), (c - 60, 40), (c - 130, 50)], 58), ([(c + 100, 330), (c + 190, 320), (c + 236, 250), (c + 300, 268)], 46),
                 ([(c, 940), (c + 4, 1000), (c - 4, 1040)], 34), ([(c - 14, 1030), (c - 40, 1100), (c - 34, 1190)], 30), ([(c, 1030), (c + 2, 1110), (c - 6, 1200)], 34), ([(c + 14, 1030), (c + 44, 1100), (c + 60, 1180)], 30),
                 ([(c - 190, 850), (c - 300, 930), (c - 180, 1010), (c + 60, 1000), (c + 250, 930), (c + 330, 990), (c + 280, 1050), (c + 236, 1016)], 60)): fio(d, P, l)
    d.ellipse([c - 34, 1000, c + 34, 1060], fill=255)
    r = np.random.default_rng(5)
    for x, y0, k in ((770, 250, 22), (815, 330, 12), (90, 330, 20), (60, 420, 11), (640, 60, 14), (300, 60, 11), (845, 700, 16), (800, 860, 24), (850, 930, 11), (70, 960, 20), (120, 1040, 12), (350, 1180, 11), (620, 1160, 15), (560, 150, 9), (30, 640, 13)): a = r.uniform(0, 3); fio(d, [(x, y0), (x + 30 * np.cos(a), y0 + 30 * np.sin(a)), (x + 62 * np.cos(a), y0 + 62 * np.sin(a))], k * 2)
    m = np.asarray(im) > 127; n = ruido(H, W, 60, 3, 3); mm = nd.gaussian_filter(m.astype(float), 4) + (n - .5) * .22 > .5
    D = nd.distance_transform_edt(mm); y, x = np.mgrid[0:H, 0:W]
    s = r.uniform(0, 1, (170, 2)) * [W, H]; k, i = cKDTree(s).query(np.stack([x.ravel() + 26 * n.ravel(), y.ravel()], 1), k=2); borda = (k[:, 1] - k[:, 0]).reshape(H, W); tom = r.uniform(0, 1, 170)[i[:, 0]].reshape(H, W)
    C = np.array([8, 6, 40.]) + tom[..., None] * np.array([34, 24, 120.]) * np.clip((D[..., None] - 4) / 30, 0, 1)
    aresta = np.exp(-(borda / 5)**2) * (tom > .35); C += aresta[..., None] * np.array([30, 60, 190.])
    L = np.clip(1 - np.abs(D - 9) / 6, 0, 1) * (ruido(H, W, 90, 9, 2) > .40); C = C * (1 - L[..., None] * .85) + L[..., None] * np.array([40, 150, 255.]) * .85
    dentro = np.asarray(corpo) > 127; cx = (x - c) / 235; cy = (y - 660) / 262                                                     # o papel, aceso por dentro
    e = nd.gaussian_filter(dentro.astype(float), 6); re = np.sqrt((cx * 1.05)**2 + (cy * .92)**2); luz = np.clip(1.08 - re, 0, 1)
    P = np.stack([np.interp(luz, [0, .25, .55, .85, 1], v) for v in ([14, 26, 40, 150, 250], [10, 40, 130, 225, 254], [70, 190, 255, 255, 255])], -1)
    for q in np.linspace(-.86, .86, 9): g = np.exp(-(((cy - q) - .10 * (1 - cx**2) * np.sign(q) * abs(q)) / .020)**2) * (np.abs(cx) < 1.1); P = P * (1 - .80 * g[..., None]) + np.array([10, 14, 90.]) * .80 * g[..., None]
    f = Image.new('L', (W, H), 0); df = ImageDraw.Draw(f); q = curva(np.array([(c + 6, 500), (c + 48, 590), (c + 74, 690), (c + 40, 768), (c, 782), (c - 44, 766), (c - 72, 690), (c - 30, 610), (c - 18, 560), (c + 6, 500)], float), 80); df.polygon([tuple(v) for v in q], fill=255)
    fm = nd.gaussian_filter(np.asarray(f) / 255., 2.5); hal = nd.gaussian_filter(np.asarray(f) / 255., 34); P = P + (np.array([255, 214, 120.]) - P) * np.clip(hal * 1.0, 0, 1)[..., None]; P = P * (1 - fm[..., None]) + fm[..., None] * np.array([255, 250, 226.])
    b = nd.distance_transform_edt(dentro); risca = np.clip(1 - np.abs(b - 9) / 9, 0, 1); P = P * (1 - risca[..., None]) + np.array([9, 8, 50.]) * risca[..., None]
    C = C * (1 - e[..., None]) + P * e[..., None]; a = np.clip(nd.gaussian_filter(mm.astype(float), 1.4), 0, 1); o = Image.fromarray(np.clip(np.dstack([C, a * 255]), 0, 255).astype('u1'), 'RGBA')
    o = o.crop(o.getbbox()); o.thumbnail((390, 440), Image.LANCZOS); return o


if __name__ == '__main__':
    desenha().save(os.path.join(PG, 'lanterna.png'), optimize=True); k = PAGINAS.index('lanterna'); at = Image.open(os.path.join(PG, 'paginas.png')).convert('RGB'); at.paste(pagina('lanterna', k, PG), ((k % 4) * 256, (k // 4) * 352)); at.save(os.path.join(PG, 'paginas.png'), optimize=True)
