"""O mapa do vendedor (assets/story/mapa.webp): pergaminho apagado, com um caminho só que sobrou: vila, floresta, serra, muralha e castelo.
Usa as pinturas do próprio jogo (assets/environments). Uso: python mapa.py [arquivo de saída]"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator, CubicSpline
arg = sys.argv[1:]; sys.argv = sys.argv[:1]
from pincel import ruido, liso

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); AMB = os.path.join(RAIZ, 'assets', 'environments')
W, H = 2560, 1456; TINTA = np.array([.13, .12, .22]); g = np.random.default_rng(7)

def pergaminho():
    m = ruido(H, W, 330, 420, 1) * .6 + ruido(H, W, 90, 120, 2) * .4; f = ruido(H, W, 5, 34, 3); grao = nd.gaussian_filter(g.random((H, W)), 1.0); grao = (grao - grao.mean()) / grao.std()
    c = np.array([.93, .865, .715])[None, None] * np.ones((H, W, 1)); c = c * (1 - .5 * liso(.45, 1, m)[..., None]) + np.array([.83, .72, .52]) * .5 * liso(.45, 1, m)[..., None]; c *= (1 + .012 * grao + .02 * (f - .5))[..., None]
    X, Y = np.meshgrid(np.arange(W), np.arange(H))
    for d in [np.abs(X - W * q + 9 * np.sin(Y / 260 + q * 9)) for q in (.25, .5, .75)] + [np.abs(Y - H * .5 + 7 * np.sin(X / 310))]:         # as dobras de quem viveu no bolso
        c *= (1 - .10 * np.exp(-(d / 5) ** 2) * (.4 + .6 * m))[..., None]; c += (.035 * np.exp(-((d - 12) / 8) ** 2))[..., None]
    b = np.minimum.reduce([X, W - X, Y, H - Y]) / 190.; c *= (1 - .30 * np.exp(-b * 1.7) * (.5 + .8 * m))[..., None]; return np.clip(c, 0, 1)

def peca(arq, h, corte=100, vira=False):
    a = Image.open(os.path.join(AMB, arq)).convert('RGBA'); al = np.asarray(a)[..., 3] > corte; r, _ = nd.label(al); t = np.bincount(r.ravel()); t[0] = 0; al = np.isin(r, np.where(t > t.max() * .004)[0]); ys, xs = np.where(al)
    a = Image.fromarray(np.dstack([np.asarray(a)[..., :3], (al * 255).astype(np.uint8)]), 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); a = a.resize((max(int(a.width * h / a.height), 1), int(h)), Image.LANCZOS); return a.transpose(Image.FLIP_LEFT_RIGHT) if vira else a

def serra(h):
    a = Image.open(os.path.join(AMB, 'fundos', 'bg_serra.webp')).convert('RGB').crop((390, 235, 1062, 500)); w0, h0 = a.size
    x = [0, 70, 125, 175, 230, 280, 320, 357, 380, 420, 455, 500, 550, 600, 671]; y = [185, 176, 152, 137, 104, 70, 46, 14, 27, 56, 70, 100, 130, 155, 184]; topo = PchipInterpolator(x, y)(np.arange(w0)); Y, X = np.mgrid[0:h0, 0:w0]
    m = liso(-1, 1.5, Y - topo[None] - 1) * (1 - liso(.52, .93, (Y - topo[None]) / np.maximum(h0 - topo[None], 1) * .4 + .6 * Y / h0 + .30 * (ruido(h0, w0, 18, 60, 5) - .5))); lados = np.minimum(X, w0 - 1 - X) / w0 + .10 * (ruido(h0, w0, 20, 30, 6) - .5); m *= liso(.02, .17, lados); c = np.asarray(a).astype(float) / 255
    fio = np.exp(-((Y - topo[None] - 1.5) / 1.5) ** 2) * liso(.05, .2, lados) * (.5 + .5 * ruido(h0, w0, 9, 26, 8)); c = c * (1 - fio[..., None] * .85) + TINTA * fio[..., None] * .85; a = Image.fromarray((np.dstack([np.clip(c, 0, 1), np.maximum(m, fio * .9)]) * 255).astype(np.uint8), 'RGBA'); return a.resize((int(w0 * h / h0), int(h)), Image.LANCZOS)

def poe(tela, a, x, y, tinta=5, forca=1.0, sombra=True):
    """Cola a peça com o pé em (x, y), contorno de nanquim e uma aguada embaixo."""
    p = 24; q = Image.new('RGBA', (a.width + 2 * p, a.height + 2 * p)); q.paste(a, (p, p)); q = np.asarray(q).astype(float) / 255; m = q[..., 3]; x0 = int(x - a.width / 2 - p); y0 = int(y - a.height - p)
    if sombra:
        w, h = q.shape[1], int(a.width * .22) + 40; Y, X = np.mgrid[0:h, 0:w]; e = np.exp(-(((X - w / 2) / (w * .40)) ** 2 + ((Y - h / 2) / (h * .30)) ** 2) * 1.6) * (.75 + .5 * ruido(h, w, 16, 30, int(x))); mistura(tela, np.dstack([np.ones((h, w, 1)) * np.array([.36, .30, .42]), e * .38 * forca]), x0, int(y - h * .52))
    c = np.clip(nd.gaussian_filter(m, 1.0) * 1.0, 0, 1); borda = np.clip(nd.gaussian_filter(nd.grey_dilation(c, size=(2 * tinta + 1,) * 2), .9), 0, 1); n = ruido(*m.shape, 26, 26, int(x + y)); borda *= .55 + .45 * liso(.2, .5, n)
    rgb = q[..., :3] * m[..., None] + TINTA * (1 - m[..., None]); al = np.maximum(m, borda) * forca; mistura(tela, np.dstack([rgb, al]), x0, y0)

def mistura(tela, q, x0, y0):
    h, w = q.shape[:2]; a0, b0 = max(-x0, 0), max(-y0, 0); a1, b1 = min(w, W - x0), min(h, H - y0)
    if a1 <= a0 or b1 <= b0: return
    r = q[b0:b1, a0:a1]; t = tela[y0 + b0:y0 + b1, x0 + a0:x0 + a1]; t[:] = t * (1 - r[..., 3:]) + r[..., :3] * r[..., 3:]

def curva(p, n=900): p = np.array(p, float); s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; u = np.linspace(0, s[-1], n); return np.stack([CubicSpline(s, p[:, 0])(u), CubicSpline(s, p[:, 1])(u)], 1)

def risco(tela, p, larg, cor, forca=1.0, semente=1, tracejado=None, seco=.35):
    """Pincelada ao longo de uma curva: engrossa, afina e deixa falhas de cerda."""
    im = Image.new('L', (W, H)); d = ImageDraw.Draw(im); n = len(p); r = ruido(1, n, 1, 60, semente)[0]; s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    for i in range(n):
        if tracejado and (s[i] % sum(tracejado)) > tracejado[0]: continue
        u = i / (n - 1); l = larg * (.62 + .55 * r[i]) * min(1, u * 14 + .25, (1 - u) * 14 + .25) / 2; d.ellipse([p[i, 0] - l, p[i, 1] - l, p[i, 0] + l, p[i, 1] + l], fill=255)
    a = nd.gaussian_filter(np.asarray(im) / 255., 1.2); a *= 1 - seco * liso(.55, .80, ruido(H, W, 5, 60, semente + 9)); tela[:] = tela * (1 - (a * forca)[..., None]) + np.array(cor) * (a * forca)[..., None]

def nome(tela, s, x, y, tam=74, cor=TINTA, giro=0):
    f = ImageFont.truetype(os.path.join(RAIZ, 'assets', 'fonts', 'titulo.ttf'), tam); b = f.getbbox(s); w, h = b[2] - b[0] + 90, b[3] - b[1] + 90; im = Image.new('L', (w, h)); ImageDraw.Draw(im).text((45 - b[0], 45 - b[1]), s, font=f, fill=255); im = im.rotate(giro, Image.BICUBIC, expand=True)
    a = np.asarray(im) / 255.; halo = np.clip(nd.gaussian_filter(nd.grey_dilation(a, size=(19, 19)), 7), 0, 1); x0, y0 = int(x - a.shape[1] / 2), int(y - a.shape[0] / 2); mistura(tela, np.dstack([np.ones(a.shape + (1,)) * np.array([.95, .89, .75]), halo * .82]), x0, y0); mistura(tela, np.dstack([np.ones(a.shape + (1,)) * cor, a]), x0, y0)

def rosa_dos_ventos(tela, x, y, r):
    im = Image.new('L', (W, H)); d = ImageDraw.Draw(im); claro = Image.new('L', (W, H)); e = ImageDraw.Draw(claro)
    for k in range(8):
        t = k * np.pi / 4 - np.pi / 2; q = r * (1 if k % 2 == 0 else .56); v = r * .17; A = (x + q * np.cos(t), y + q * np.sin(t)); C = (x, y)
        for lado, onde in ((1, d), (-1, e)): t2 = t + lado * np.pi / 4; onde.polygon([A, C, (x + v * np.cos(t2), y + v * np.sin(t2))], fill=255)
        d.line([A, C, (x + v * np.cos(t - np.pi / 4), y + v * np.sin(t - np.pi / 4)), A], fill=255, width=4)
    for q in (.70, .78): d.ellipse([x - r * q, y - r * q, x + r * q, y + r * q], outline=255, width=4)
    a = nd.gaussian_filter(np.asarray(claro) / 255., 1); tela[:] = tela * (1 - (a * .75)[..., None]) + np.array([.80, .30, .22]) * (a * .75)[..., None]; a = nd.gaussian_filter(np.asarray(im) / 255., 1) * (.75 + .25 * ruido(H, W, 30, 30, 4)); tela[:] = tela * (1 - (a * .85)[..., None]) + TINTA * (a * .85)[..., None]

def apagado(tela):
    """O que havia no resto do mundo: fantasmas de casas, árvores e estradas, esfregados do papel."""
    antes = tela.copy()
    for p, s in (([(250, 300), (620, 420), (980, 250), (1300, 380), (1500, 160)], 21), ([(1500, 1290), (1800, 1180), (2100, 1290), (2420, 1120)], 22), ([(700, 1390), (900, 1200), (1200, 1290), (1380, 1160)], 23)): risco(tela, curva(p), 13, TINTA, .5, s, (46, 34))
    for a, x, y in ((peca('pintados/casa_d_3.webp', 230), 640, 330), (peca('recortes/bambu_a.webp', 230), 470, 300), (peca('pintados/pagode_3.webp', 300), 1690, 1400), (peca('recortes/rosa_a.webp', 220), 2215, 1350), (peca('pintados/casa_b_3.webp', 210), 1010, 1330), (peca('recortes/pinho_a.webp', 230), 820, 1330), (peca('pintados/torre_3.webp', 330), 1500, 420)): poe(tela, a, x, y, 4, .8, False)
    cinza = tela.mean(-1, keepdims=True); turvo = nd.gaussian_filter(np.repeat(cinza, 3, -1), (5, 13, 0)); f = np.clip((antes.mean(-1, keepdims=True) - turvo) * 1.5, 0, 1); n = ruido(H, W, 40, 150, 31)[..., None]; tela[:] = antes * (1 - f * .42 * liso(.10, .55, n)) + .035 * liso(.55, .95, ruido(H, W, 22, 260, 32))[..., None]

def mancha(tela):
    """A tinta da Sombra desce pelo canto do castelo."""
    Y, X = np.mgrid[0:H, 0:W]; n = ruido(H, W, 90, 110, 41) * .6 + ruido(H, W, 26, 34, 42) * .4; d = np.hypot((X - W * 1.03) / 640, (Y + 60) / 430) + (n - .5) * .75; a = liso(.96, .92, d); im = Image.new('L', (W, H)); q = ImageDraw.Draw(im)
    for x, y0, y1, l in ((2068, 0, 270, 9), (2150, 60, 330, 13), (2235, 120, 210, 9), (2462, 200, 560, 10), (2510, 200, 900, 17), (2546, 240, 720, 10)):
        for y in range(y0, y1): u = (y - y0) / (y1 - y0); r = l * (1.5 - 1.05 * liso(0, .5, u)) if u < .94 else l * (.45 + .75 * np.sin((u - .94) / .06 * np.pi * .8)); q.ellipse([x - r + 3 * np.sin(y / 41), y - r, x + r + 3 * np.sin(y / 41), y + r], fill=255)
    for k in range(26): x, y, r = 1930 + g.random() * 560, 20 + g.random() * 420 * g.random(), 3 + 11 * g.random() ** 3; q.ellipse([x - r, y - r, x + r, y + r], fill=255)
    a = np.maximum(a, nd.gaussian_filter(np.asarray(im) / 255., 1.0)); beira = liso(.02, .5, a) - liso(.55, 1.0, nd.gaussian_filter(a, 9)); cor = np.array([.075, .05, .15]) + np.array([.30, .10, .52]) * (beira * .55 * (.4 + .6 * n))[..., None]; tela[:] = tela * (1 - a[..., None] * .97) + cor * a[..., None] * .97

def mapa(saida):
    t = pergaminho(); apagado(t)
    rio = curva([(1010, -20), (1080, 210), (1000, 420), (1090, 640), (1030, 860), (1140, 1080), (1090, 1300), (1180, 1480)]); risco(t, rio, 92, (.30, .52, .78), .80, 51, seco=.25); risco(t, rio + [10, 0], 40, (.62, .80, .93), .55, 52, seco=.7); risco(t, rio + [-44, 0], 7, TINTA, .75, 53); risco(t, rio + [46, 0], 6, TINTA, .65, 54)
    for h, x, y in ((330, 1310, 610), (440, 1560, 690)): a = np.asarray(serra(h)).astype(float) / 255; mistura(t, a, int(x - a.shape[1] / 2), int(y - h))
    for a, x, y, tt in ((peca('recortes/rosa_a.webp', 330), 150, 850, 4), (peca('pintados/casa_a_t1_3.webp', 240), 470, 1000, 4), (peca('pintados/casa_b_3.webp', 370), 300, 930, 5)): poe(t, a, x, y, tt)
    for a, x, y in ((peca('recortes/ouro_a.webp', 330), 640, 660), (peca('recortes/bordo_a.webp', 300, vira=True), 930, 640), (peca('recortes/pinho_a.webp', 330), 790, 700)): poe(t, a, x, y, 4)
    for a, x, y in ((peca('recortes/pinho_a.webp', 170), 1300, 690), (peca('recortes/pinho_a.webp', 130, vira=True), 1395, 670), (peca('recortes/pinho_a.webp', 150, vira=True), 1725, 640)): poe(t, a, x, y, 3)
    muro(t, 1700, 2060, 870); poe(t, peca('pintados/torre_canto_3.webp', 370), 1690, 890, 5); poe(t, peca('pintados/torre_canto_3.webp', 370, vira=True), 2070, 890, 5); poe(t, peca('pintados/portico_3.webp', 170), 1880, 892, 4)
    mancha(t); poe(t, peca('pintados/castelo_3.webp', 520), 2300, 700, 6)
    ponte(t, 1068, 806); via = curva([(395, 1010), (560, 1075), (700, 960), (760, 800), (960, 790), (1075, 836), (1230, 800), (1390, 742), (1520, 780), (1580, 890), (1710, 975), (1890, 975), (2080, 985), (2240, 905), (2290, 770)]); risco(t, via, 44, (.97, .92, .78), .85, 61, seco=0); risco(t, via, 26, (.80, .17, .12), .96, 62, (74, 30), .25)
    rosa_dos_ventos(t, 215, 250, 150)
    for s, x, y, r in (('Vila', 300, 1105, 2), ('Floresta', 790, 870, -2), ('Serra', 1385, 880, 2), ('Muralha', 1890, 1072, 0), ('Castelo', 2405, 790, -3)): nome(t, s, x, y, 78, giro=r)
    im = Image.fromarray((np.clip(t, 0, 1) * 255).round().astype(np.uint8)).resize((1280, 728), Image.LANCZOS); im.save(saida, quality=90, method=6); print(saida, im.size)

def ponte(t, x, y):
    """Uma ponte em arco, vista de cima do ombro, por onde o caminho cruza o rio."""
    im = Image.new('RGBA', (300, 170)); d = ImageDraw.Draw(im); b = lambda u, k: (20 + 260 * u, 92 - 44 * np.sin(np.pi * u) + k)
    d.polygon([b(u, 0) for u in np.linspace(0, 1, 30)] + [b(u, 44) for u in np.linspace(1, 0, 30)], fill=(150, 78, 44, 255))
    for u in np.linspace(.03, .97, 17): d.line([b(u, 1), b(u, 43)], fill=(74, 36, 26, 255), width=4)
    for k in (0, 44):
        for u in np.linspace(.04, .96, 6): d.line([b(u, k - 26), b(u, k + 2)], fill=(150, 30, 24, 255), width=9)
        d.line([b(u, k - 24) for u in np.linspace(.0, 1, 30)], fill=(196, 42, 32, 255), width=11)
    poe(t, im.resize((255, 145), Image.LANCZOS), x, y + 58, 4)

def muro(t, x0, x1, y):
    h = 150; w = x1 - x0; Y, X = np.mgrid[0:h, 0:w].astype(float); fi = Y // 25; b = ((X + (fi % 2) * 34) % 68) / 68; j = np.minimum(np.minimum(b, 1 - b) * 68, np.minimum(Y % 25, 25 - Y % 25)); n = ruido(h, w, 25, 60, 71); c = np.array([.50, .49, .60])[None, None] * (.80 + .35 * n + .05 * np.sin(fi * 5 + ((X + (fi % 2) * 34) // 68) * 7))[..., None]; c = c * (1 - .42 * liso(3.4, .8, j))[..., None]
    p = np.dstack([c, np.ones((h, w))]); teto = Y < 34; p[teto, :3] = np.array([.93, .89, .84]) * .96; p[Y < 20, :3] = np.array([.13, .20, .45]) * (1 + .35 * (np.sin(X[Y < 20] / 5.2) > .3))[:, None]; p[(Y > 31) & (Y < 36), :3] = TINTA; poe(t, Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8), 'RGBA'), (x0 + x1) / 2, y, 5)

if __name__ == '__main__': mapa(arg[0] if arg else os.path.join(RAIZ, 'assets', 'story', 'mapa.webp'))
