"""O Abismo (mundo 4): os desenhos que só a luz dele mostra, e as folhas que caem.   uso: python3 abismo.py
Uma folha só, 4 x 2 casas de 256: espinho, garras, lobo, sol de giz, seta, bando, folha com menina apagada, folha com casa."""
import os, math, random
from PIL import Image, ImageDraw, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__)); S = 4; L = 256; R = random.Random(28)


def casa(): return Image.new('RGBA', (L * S, L * S), (0, 0, 0, 0))


def risco(im, pts, g0, g1, cor, treme=1.2, giz=False):
    """Pincelada de ponto a ponto: grossa no meio, fina no fim."""
    d = ImageDraw.Draw(im); P = []
    for i in range(len(pts) - 1):
        a, b = pts[max(i - 1, 0)], pts[i]; c, e = pts[i + 1], pts[min(i + 2, len(pts) - 1)]
        for k in range(28):
            t = k / 28; P.append(tuple(.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t ** 3) for q in (0, 1)))
    P.append(pts[-1]); n = len(P)
    for i, (x, y) in enumerate(P):
        u = i / max(n - 1, 1); g = (g0 + (g1 - g0) * u) * (.55 + .45 * math.sin(math.pi * min(u * 1.15 + .08, 1))) * S; x, y = (x + R.uniform(-treme, treme) * .5) * S, (y + R.uniform(-treme, treme) * .5) * S
        if giz:
            for _ in range(9): a, b = x + R.gauss(0, g * .42), y + R.gauss(0, g * .42); r = R.uniform(.5, 1.5) * S; d.ellipse([a - r, b - r, a + r, b + r], fill=cor[:3] + (R.randint(110, 255),))
        else: d.ellipse([x - g, y - g, x + g, y + g], fill=cor)


def espinho():
    im = casa(); roxo, claro = (58, 18, 92, 255), (168, 44, 122, 255)
    for k in range(7):
        x0 = 20 + k * 36 + R.uniform(-8, 8); s = R.choice((-1, 1)); alto = R.uniform(110, 205); p = [(x0, 254), (x0 + s * 22, 254 - alto * .35), (x0 - s * 14, 254 - alto * .7), (x0 + s * 30, 254 - alto)]
        risco(im, p, 8, 2.2, roxo)
        for q in range(7): t = .12 + q * .125; i = min(int(t * 3), 2); f = t * 3 - i; x = p[i][0] + (p[i + 1][0] - p[i][0]) * f; y = p[i][1] + (p[i + 1][1] - p[i][1]) * f; l = R.choice((-1, 1)); risco(im, [(x, y), (x + l * 12, y - 7), (x + l * 23, y - 19)], 3.6, .6, claro)
    return im


def garras():
    im = casa()
    for k in range(4): x = 46 + k * 44; risco(im, [(x + 34, 26 + 10 * k), (x + 10, 120), (x - 26, 226 - 8 * k)], 7.5, 1.6, (190, 228, 255, 255))
    return im


def lobo(im=None, dx=0., dy=0., e=1., cor=(190, 228, 255, 255)):
    """Como uma criança desenha com a unha: um risco só, orelha grande, rabo erguido."""
    im = im or casa(); q = lambda l: [(dx + x * e, dy + y * e) for x, y in l]; g = 4.2 * e + .8
    risco(im, q([(36, 112), (52, 92), (66, 84), (70, 56), (84, 78), (92, 54), (102, 84), (120, 98), (168, 100), (196, 92), (222, 58)]), g, g * .6, cor); risco(im, q([(36, 112), (48, 122), (70, 120), (84, 130), (88, 204)]), g, g * .6, cor)
    for a, b in ((104, 200), (164, 204), (186, 198)): risco(im, q([(a, 132), (a - 4, 166), (a + 2, b)]), g, g * .55, cor)
    risco(im, q([(90, 138), (130, 142), (176, 136), (196, 100)]), g, g * .6, cor); ImageDraw.Draw(im).ellipse([(dx + 64 * e) * S, (dy + 92 * e) * S, (dx + 71 * e) * S, (dy + 99 * e) * S], fill=cor); return im


def bando():
    im = casa(); lobo(im, -4, 42, .40); lobo(im, 82, 16, .50); lobo(im, 168, 44, .38); return im


def sol():
    im = casa(); am = (255, 226, 120, 255); c = 128; risco(im, [(c + 46 * math.cos(a), c + 46 * math.sin(a)) for a in [i * .52 for i in range(13)]], 6, 6, am, giz=True)
    for i in range(9): a = i * .698 + .1; r = 62 + 4 * (i % 2); risco(im, [(c + r * math.cos(a), c + r * math.sin(a)), (c + (r + 34) * math.cos(a + .05), c + (r + 34) * math.sin(a + .05))], 5, 4, am, giz=True)
    for x in (-15, 15): risco(im, [(c + x, c - 12), (c + x, c - 4)], 4.5, 4.5, am, giz=True)
    risco(im, [(c - 20, c + 10), (c, c + 24), (c + 20, c + 10)], 4.5, 4.5, am, giz=True); return im


def seta():
    im = casa(); a = (120, 214, 255, 255); risco(im, [(22, 142), (90, 112), (216, 128)], 9, 6, a); risco(im, [(166, 76), (222, 128)], 8, 7, a); risco(im, [(222, 128), (170, 184)], 7, 3, a); return im


def folha(k):
    im = casa(); d = ImageDraw.Draw(im); d.polygon([(x * S, y * S) for x, y in ((38, 14), (216, 22), (222, 238), (160, 232), (34, 244))], fill=(206, 220, 232, 255)); t = (40, 52, 92, 255)
    if k == 0:
        risco(im, [(104 + 24 * math.cos(a), 84 + 26 * math.sin(a)) for a in [i * .6 for i in range(12)]], 2.4, 2.4, t); risco(im, [(104, 112), (80, 176), (134, 176), (106, 112)], 2.4, 2.4, t); risco(im, [(92, 178), (90, 212)], 2.2, 2, t); risco(im, [(118, 178), (120, 212)], 2.2, 2, t)
        for i in range(6): risco(im, [(74, 64 + i * 8), (136, 60 + i * 8)], 6, 5, (206, 220, 232, 235))                      # o rosto apagado, e apagado de novo
    else: risco(im, [(70, 200), (70, 126), (128, 76), (186, 126), (186, 200), (70, 200)], 2.6, 2.6, t); risco(im, [(112, 200), (112, 156), (142, 156), (142, 200)], 2.4, 2.4, t); risco(im, [(178, 60), (196, 46), (210, 62), (194, 74), (178, 60)], 2.2, 2.2, t)
    return im


if __name__ == '__main__':
    F = Image.new('RGBA', (L * 4, L * 2), (0, 0, 0, 0))
    for i, im in enumerate((espinho(), garras(), lobo(), sol(), seta(), bando(), folha(0), folha(1))): F.paste(im.resize((L, L), Image.LANCZOS), (i % 4 * L, i // 4 * L))
    a = F.split()[3]; B = Image.new('RGB', F.size); g = F.convert('RGB'); borrado = F
    for r in (3, 9): n = F.filter(ImageFilter.GaussianBlur(r)); borrado = Image.composite(borrado, n, borrado.split()[3].point(lambda v: 255 if v > 24 else 0))
    X = borrado.convert('RGB'); X.putalpha(a); X.save(os.path.join(AQUI, '../../assets/environments/abismo/ocultos.png'))      # a cor passa da borda: sem contorno preto na redução


def asa():
    """A asa da Traça: papel velho escurecido, nervuras e um olho pintado. O alfa guarda o brilho (24 a 255), como nos outros monstros."""
    import numpy as np
    n = 512; y, x = np.mgrid[0:n, 0:n] / n; g = np.random.default_rng(4); r = Image.fromarray((g.random((24, 24)) * 255).astype('uint8')).resize((n, n), Image.BICUBIC); r = np.asarray(r) / 255.
    c = np.stack([.30 + .20 * r, .20 + .16 * r, .34 + .16 * r], -1); c *= (1 - .55 * np.clip(x - .45, 0, 1))[..., None]; br = np.zeros((n, n))
    for k in range(9): a = -1.25 + k * .31; d = np.abs((y - .5) * math.cos(a) - x * math.sin(a)); f = np.exp(-(d * 90) ** 2) * (x > .03); c += f[..., None] * np.array([.10, .02, .16]); br += .14 * f * (r > .35)
    for ox, oy, R0 in ((.56, .30, .150), (.42, .74, .085)):
        d = np.hypot(x - ox, (y - oy) * 1.06) / R0 + (r - .5) * .16
        for lim, cor, b in ((1.28, (.05, .03, .10), 0), (1.04, (.86, .76, .58), .10), (.74, (.72, .10, .26), .62), (.40, (.03, .02, .06), 0)): m = d < lim; c[m] = np.array(cor) * (.8 + .4 * r[m])[..., None]; br[m] = b
        m = np.hypot(x - ox + R0 * .16, y - oy + R0 * .2) < R0 * .15; c[m] = 1.; br[m] = .9
    A = (24 + 231 * np.clip(br, 0, 1)); im = Image.fromarray(np.dstack([np.clip(c, 0, 1) * 255, A]).astype('uint8'), 'RGBA').resize((256, 256), Image.LANCZOS); im.save(os.path.join(AQUI, '../../assets/creatures/traca_cor.png'))


if __name__ == '__main__': asa()
