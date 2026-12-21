# Cobre de neve os objetos pintados da v1 e monta assets/inverno.webp (células de 320 px, 5 colunas).
# Uso, dentro de v2/: python3 tools/make_inverno.py   (numpy, scipy e pillow)
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, label
# (folha, índice, colunas, célula, neve no telhado, espessura da neve no contorno)
ITEMS = [('ilhas', 0, 4, 362, 1, 9), ('ilhas', 4, 4, 362, 1, 8), ('ilhas', 8, 4, 362, .8, 7), ('vila', 0, 4, 256, 1, 8), ('vila', 1, 4, 256, 1, 8),
         ('vila', 2, 4, 256, 1, 8), ('vila', 3, 4, 256, 1, 7), ('vila', 4, 4, 256, .35, 8), ('vila', 5, 4, 256, .5, 8), ('vila', 6, 4, 256, 1, 8),
         ('vila', 7, 4, 256, 0, 9), ('vila', 8, 4, 256, 0, 8), ('vila', 9, 4, 256, 0, 8), ('vila', 10, 4, 256, 0, 11), ('vila', 11, 4, 256, 0, 9),
         ('ilhas', 10, 4, 362, 2, 6), ('natureza', 3, 4, 256, 0, 6), ('biomes', 6, 4, 320, 0, 10), ('magia', 10, 4, 256, .7, 6), ('natureza', 4, 4, 256, 0, 11)]
CS = 320
sheet = Image.new('RGBA', (CS * 5, CS * 4))
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
for k, (name, i, cols, cs, roof, thick) in enumerate(ITEMS):
    im = Image.open(f'assets/{name}.webp').convert('RGBA').crop((i % cols * cs, i // cols * cs, i % cols * cs + cs, i // cols * cs + cs))
    a = np.array(im).astype(float) / 255
    lab, n = label(a[..., 3] > .15)                       # tira restos da célula vizinha encostados na borda
    big = np.bincount(lab.ravel())[1:].argmax() + 1
    for j in range(1, n + 1):
        ys, xs = np.where(lab == j)
        if j != big and (xs.min() < 3 or xs.max() > cs - 4 or ys.min() < 3 or ys.max() > cs - 4): a[lab == j] = 0
    sc = cs / 256; A = a[..., 3]; op = A > .5; H, W = op.shape; r = np.random.default_rng(k)
    run = np.zeros((H, W)); c = np.zeros(W)
    for y in range(H): c = np.where(op[y], c + 1, 0); run[y] = c
    nz = gf(r.normal(size=(H, W)), 5 * sc); nz /= nz.std(); fine = gf(r.normal(size=(H, W)), 1.6 * sc); fine /= fine.std()
    col = gf(r.normal(size=W), 5 * sc); col /= col.std()
    th = np.clip(thick * sc * (.8 + .45 * col), 2, 99)
    # só superfícies viradas para cima: a silhueta logo acima precisa estar vazia numa boa altura
    up = np.zeros((H, W)); gap = np.zeros(W) + 99; hold = np.zeros(W)
    for y in range(H):
        hold = np.where(op[y] & (run[y] == 1), gap > 5 * sc, hold); up[y] = hold; gap = np.where(op[y], 0, gap + 1)
    s = (1 - sm(th - 1.5, th + 1.5, run)) * op * up
    lum = a[..., :3] @ [.3, .55, .15]; mx, mn = a[..., :3].max(-1), a[..., :3].min(-1); sat = (mx - mn) / (mx + 1e-3)
    yy = np.arange(H)[:, None] / H
    if roof:
        R, G, B = a[..., 0], a[..., 1], a[..., 2]
        if roof == 2: mask = np.ones((H, W)); zone = sm(.86, .74, yy) if 0 else 1 - sm(.70, .80, yy); f = sm(-.05, .10, lum - gf(lum, 7 * sc)) * sm(-.9, .5, nz + .3) * zone
        else:
            hot = (R > G * 1.25) & (R > B * 1.3) & (sat > .38); cold = (B > R * 1.12) & (sat > .2)
            mask = gf(((hot | cold) & op).astype(float), 3 * sc); zone = 1 - sm(.44, .60, yy)
            f = sm(.45, .7, mask) * zone * sm(-.35, .35, nz + .25 + (lum - gf(lum, 6 * sc)) * 5) * roof
        s = np.maximum(s, np.clip(f, 0, 1) * .95)
    s = np.clip(s, 0, 1); edge = sm(0, .5, s - np.roll(s, -int(2 * sc), 0))
    shade = np.clip(.5 + .16 * fine + (lum - gf(lum, 8 * sc)) * 1.6, 0, 1)
    snow = np.array([.70, .80, .95]) + (np.array([.985, .993, 1]) - np.array([.70, .80, .95])) * sm(.15, .6, shade)[..., None]
    snow = snow * (1 - .22 * edge[..., None] * np.array([1, .75, .35]))
    # sombra fina embaixo da neve
    sh = np.clip(np.roll(gf(s, 1.5 * sc), int(3 * sc), 0) - s, 0, 1)[..., None]
    rgb = a[..., :3] * (1 - .45 * sh); rgb = rgb + (snow - rgb) * s[..., None]
    o = Image.fromarray((np.clip(np.dstack([rgb, A]), 0, 1) * 255).astype('uint8'))
    if cs > CS: o = o.resize((CS, CS), Image.LANCZOS)
    b = o.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); o = o.crop(b)
    if o.height > 308: o = o.resize((o.width * 308 // o.height, 308), Image.LANCZOS)
    sheet.alpha_composite(o, (k % 5 * CS + CS // 2 - o.width // 2, k // 5 * CS + 312 - o.height))
sheet.save('assets/inverno.webp', quality=92)
