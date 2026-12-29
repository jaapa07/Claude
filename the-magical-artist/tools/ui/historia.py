"""Figuras da história feitas de forma e ruído: as marcas da casa azul, a sombra na parede, o Azul Primeiro e o desenho da menina no chão.
Uso: python historia.py <silhueta da sombra em png>"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from pincel import ruido, liso, linha, arco

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); SAIDA = os.path.join(RAIZ, 'assets', 'story')

def grava(nome, rgba, q=90): a = os.path.join(SAIDA, nome + '.webp'); Image.fromarray((np.clip(rgba, 0, 1) * 255).round().astype(np.uint8), 'RGBA').save(a, quality=q, method=6, exact=True); print(nome, rgba.shape[1], 'x', rgba.shape[0], os.path.getsize(a))

def curva(p, n=14):
    """Contorno fechado e macio passando pelos pontos."""
    p = np.array(p, float); r = []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        for t in np.linspace(0, 1, n, endpoint=False): r.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return [tuple(x) for x in r]

def figura(q, partes):
    im = Image.new('L', (q[0], q[1]), 0); d = ImageDraw.Draw(im)
    for p in partes:
        if p[0] == 'c': d.ellipse([p[1] - p[3], p[2] - p[4], p[1] + p[3], p[2] + p[4]], fill=255)
        else: d.polygon(curva(p[1:]), fill=255)
    return np.asarray(im).astype(float) / 255

def marcas():
    """Pai e mãe de pé, lado a lado, de mãos dadas."""
    W, H = 1024, 900
    pai = figura((W, H), [('c', 372, 150, 50, 62), ('p', (322, 150), (318, 104), (346, 74), (384, 70), (418, 88), (428, 130), (424, 158), (410, 128), (360, 112), (334, 128)), ('p', (350, 196), (394, 196), (402, 238), (342, 238)),
        ('p', (372, 218), (424, 232), (462, 256), (474, 330), (488, 430), (506, 520), (480, 532), (452, 440), (440, 380), (446, 520), (462, 690), (474, 852), (424, 862), (372, 850), (320, 862), (268, 852), (284, 690), (300, 520), (302, 390), (286, 470), (262, 560), (226, 548), (246, 440), (262, 330), (280, 256), (320, 232)),
        ('p', (300, 846), (362, 844), (360, 884), (290, 886)), ('p', (384, 844), (446, 846), (458, 886), (386, 884)), ('c', 494, 540, 19, 22)])
    mae = figura((W, H), [('c', 646, 214, 45, 56), ('c', 662, 134, 30, 27), ('p', (598, 214), (594, 168), (620, 138), (656, 132), (690, 150), (700, 196), (694, 240), (680, 200), (640, 178), (612, 192)), ('p', (628, 258), (666, 258), (672, 292), (622, 292)),
        ('p', (646, 276), (694, 290), (726, 316), (744, 392), (766, 480), (772, 560), (722, 574), (704, 500), (694, 442), (698, 540), (716, 700), (744, 848), (700, 868), (648, 858), (594, 868), (552, 850), (578, 700), (594, 540), (592, 440), (572, 500), (548, 552), (506, 556), (500, 530), (530, 470), (552, 392), (566, 316), (600, 290)),
        ('p', (604, 852), (646, 852), (644, 884), (598, 886)), ('p', (656, 852), (698, 852), (706, 886), (658, 884)), ('p', (590, 430), (704, 430), (708, 486), (588, 486))])
    Y, X = np.mgrid[0:H, 0:W].astype(float); dx, dy = (ruido(H, W, 60, 60, 1) - .5) * 20 + (ruido(H, W, 12, 12, 2) - .5) * 9, (ruido(H, W, 60, 60, 3) - .5) * 20 + (ruido(H, W, 12, 12, 4) - .5) * 9
    t = lambda a: nd.map_coordinates(nd.gaussian_filter(a, 2.2), [Y + dy, X + dx], order=1); pai, mae = t(pai), t(mae); s = np.maximum(pai, mae); fum = nd.gaussian_filter(s, 18) * liso(.35, .8, ruido(H, W, 60, 34, 7)) * .42; a = np.maximum(s * (.80 + .20 * ruido(H, W, 40, 40, 9)), fum); a *= 1 - .75 * liso(H * .90, H * .995, Y)
    grava('marcas', np.dstack([pai, mae, np.zeros_like(a), a]), 92)

def sombra_parede(arq):
    """A silhueta (sem rosto nenhum) dentro de uma mancha que sobe pela parede."""
    m = np.asarray(Image.open(arq).convert('L')).astype(float) / 255; H, W = 768, 1080; h = int(H * .97); w = int(h * m.shape[1] / m.shape[0]); f = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)) / 255.; a = np.zeros((H, W)); x0 = (W - w) // 2; a[H - h:, x0:x0 + w] = f
    Y, X = np.mgrid[0:H, 0:W].astype(float); base = nd.gaussian_filter(a, 26) * liso(.30, .72, ruido(H, W, 90, 60, 5)); chao = liso(H * .60, H * 1.02, Y) * liso(.98, .40, np.abs(X - W / 2) / (W / 2)) * (.55 + .6 * ruido(H, W, 60, 46, 8)); a = np.clip(np.maximum(np.maximum(a, base * .8), chao), 0, 1); a *= liso(0, 60, X) * liso(0, 60, W - 1 - X) * liso(0, 14, Y)
    return a, (x0, H - h, w, h)

def azul_primeiro():
    q = 1024; Y, X = np.mgrid[0:q, 0:q] / (q - 1) * 2 - 1; ang = np.arctan2(X, -(Y - .10)); r = np.hypot(X, Y - .10); b = .40 + .30 * np.exp(-(ang / .40) ** 2) + .10 * np.exp(-(ang / .15) ** 2); d = r - b; a = 1 - liso(-.005, .006, d); luz = liso(-.8, .7, -Y + .35 * X)[..., None]; c = np.array([.01, .05, .46]) * (1 - luz) + np.array([.06, .34, 1.0]) * luz
    for i, (x, y, g) in enumerate(((-.12, .20, .16), (.14, .28, .10), (.02, -.05, .12), (.18, .02, .07))): c = c + np.array([.30, .62, 1.0]) * (np.exp(-(((X - x) / g) ** 2 + ((Y - y) / g) ** 2)) * .55)[..., None]
    red = np.exp(-((ruido(q, q, 170, 230, 12) - .5) / .028) ** 2) * liso(0, -.30, d); c = c + np.array([.55, .80, 1.0]) * (red * .55)[..., None]; k = liso(-.05, -.008, d)[..., None]; c = c * (1 - .85 * k) + np.array([.01, .02, .10]) * .85 * k; br = np.exp(-(((X + .19) / .055) ** 2 + ((Y + .08) / .16) ** 2) ** 2)[..., None]; c = c * (1 - br * .95) + br * .95
    an = np.abs(np.hypot(X, (Y - .16) / .92) - .80) - .030; ouro = 1 - liso(-.006, .006, an); lo = liso(-1, 1, -Y + .5 * np.sin(np.arctan2(Y, X) * 6))[..., None]; co = np.array([.42, .24, .07]) * (1 - lo) + np.array([1.0, .82, .42]) * lo; borda = liso(-.012, -.002, an)[..., None]; co = co * (1 - .8 * borda) + np.array([.10, .05, .03]) * .8 * borda; vao = liso(.10, .16, np.abs(np.mod(np.arctan2(Y - .16, X) + .3, 2 * np.pi / 3) - np.pi / 3)); ouro = ouro * vao
    halo = np.exp(-np.maximum(d, 0) / .16) * .62; t = np.maximum(a, ouro); c = np.where((ouro > a)[..., None], co, c); al = t + (1 - t) * halo; c = np.where((t > .02)[..., None], c * t[..., None] + np.array([.16, .45, 1.0]) * (1 - t[..., None]), np.array([.16, .45, 1.0])); im = Image.fromarray((np.clip(np.dstack([c, al]), 0, 1) * 255).round().astype(np.uint8), 'RGBA').resize((512, 512), Image.LANCZOS); grava('azul_primeiro', np.asarray(im).astype(float) / 255)

def giz():
    """O sol, a casa e a família que a menina riscava no chão: o desenho parou antes do fim."""
    q = 1024; im = Image.new('L', (q, q), 0); d = ImageDraw.Draw(im); L = lambda p, w=15: linha(d, p, w, .7)
    L(arco(770, 250, 104, 20, 380)); [L([(770 + 128 * np.cos(a), 250 + 128 * np.sin(a)), (770 + 186 * np.cos(a), 250 + 186 * np.sin(a))]) for a in np.radians(np.arange(0, 250, 32))]
    L([(150, 700), (150, 430), (420, 430), (420, 700), (150, 700)]); L([(110, 440), (285, 270), (460, 440)]); L([(250, 700), (250, 560), (325, 560), (325, 700)]); L(arco(352, 500, 24, 0, 360))
    for x, h, s in ((560, 250, 1), (690, 230, 1), (800, 150, .7)): L(arco(x, 760 - h, 38 * s, 0, 360)); L([(x, 798 - h - 38 * (1 - s)), (x, 760 - h * .30)]); L([(x - 56 * s, 760 - h * .58), (x + 56 * s, 760 - h * .62)]); L([(x - 38 * s, 770), (x, 760 - h * .30), (x + 38 * s, 770)])
    L([(90, 800), (400, 790), (700, 805), (930, 795)]); a = np.asarray(im).astype(float) / 255; Y, X = np.mgrid[0:q, 0:q].astype(float); a = nd.map_coordinates(a, [Y + (ruido(q, q, 50, 50, 2) - .5) * 26, X + (ruido(q, q, 50, 50, 3) - .5) * 26], order=1); a *= liso(.18, .55, ruido(q, q, 5, 5, 8) * .6 + ruido(q, q, 2.4, 2.4, 9) * .4); a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS)) / 255.; grava('giz', np.dstack([np.ones_like(a)] * 3 + [a]))

if __name__ == '__main__':
    marcas(); azul_primeiro(); giz()
    if len(sys.argv) > 1:
        a, (x0, y0, w, h) = sombra_parede(sys.argv[1]); H, W = a.shape; Y, X = np.mgrid[0:H, 0:W].astype(float); ox, oy, sep = (float(v) for v in sys.argv[2].split(',')); o = np.zeros_like(a)
        for s in (-1, 1): ex, ey = X - (x0 + w * ox + s * w * sep), Y - (y0 + h * oy); ey = ey + s * ex * .30; o = np.maximum(o, np.exp(-((ex / (w * .020)) ** 2 + (ey / (h * .0042)) ** 2) ** 1.5))
        grava('sombra_parede', np.dstack([o, np.zeros_like(a), np.zeros_like(a), a]), 92)
