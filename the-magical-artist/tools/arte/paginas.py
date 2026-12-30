"""Páginas do livro (desenhos do autor em papiro), letras de tinta e o selo do portal de luz.
uso: python3 paginas.py <pasta com os recortes transparentes>"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from malha import curva, ruido
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); PG = os.path.join(RAIZ, 'assets', 'parchment'); VX = os.path.join(RAIZ, 'assets', 'vfx')
PAGINAS = ['onca', 'espada', 'lanterna', 'lanca', 'defensor', 'lobo', 'dragao', 'fenix', 'serpente', 'golem', 'mancha_viva', 'olho']          # a ordem é o número da página


def traco(d, pts, larg, c=255, n=26, ini=.25, fim=.10):
    """Pincelada: engrossa no começo e afina no fim."""
    q = curva(np.array(pts, float), n) if len(pts) > 2 else np.linspace(pts[0], pts[1], n); u = np.linspace(0, 1, n); w = larg * (ini + (1 - ini) * np.sin(np.pi * np.clip(u * .80 + .16, 0, 1))**.8) * (1 - (1 - fim) * u**5)
    for (x, y), r in zip(np.vstack([(q[:-1] * (1 - k) + q[1:] * k) for k in (0, .33, .66)]), np.concatenate([(w[:-1] * (1 - k) + w[1:] * k) for k in (0, .33, .66)])): d.ellipse([x - r / 2, y - r / 2, x + r / 2, y + r / 2], fill=c)


# ================================================================ letras: escrita inventada da Tinta (16 sinais)
def letra(i, L=256):
    im = Image.new('L', (L, L), 0); d = ImageDraw.Draw(im); r = np.random.default_rng(400 + i * 7); P = lambda *a: [(x * L, y * L) for x, y in a]; g = L * .085; e = i % 4; j = lambda s=.03: r.uniform(-s, s)
    if e == 0: traco(d, P((.5 + j(), .14), (.47, .45), (.52, .86)), g); traco(d, P((.22, .36 + j()), (.5, .30), (.80, .37)), g * .85); traco(d, P((.30, .62), (.22, .78), (.36, .84)), g * .7); traco(d, P((.68, .58), (.80, .72), (.70, .85)), g * .7)
    elif e == 1: traco(d, P((.72, .20), (.36, .16), (.22, .45), (.42, .74), (.74, .66)), g); traco(d, P((.52, .36), (.60, .48), (.50, .56)), g * .8); traco(d, P((.20, .86), (.5, .80 + j()), (.82, .87)), g * .75)
    elif e == 2: traco(d, P((.20, .24), (.52, .18), (.80, .26)), g * .85); traco(d, P((.52, .20), (.44, .52), (.20, .82)), g); traco(d, P((.48, .46), (.64, .66), (.84, .80)), g * .95); d.ellipse([.66 * L, .40 * L, .75 * L, .49 * L], fill=255)
    else: traco(d, P((.28, .18), (.24, .5), (.32, .82)), g); traco(d, P((.30, .30), (.70, .24), (.74, .52), (.40, .56)), g * .85); traco(d, P((.54, .56), (.62, .74), (.80, .84)), g * .85)
    k = i // 4
    if k == 1: d.ellipse([.44 * L, .02 * L, .54 * L, .11 * L], fill=255)
    if k == 2: traco(d, P((.10, .10), (.20, .05), (.32, .09)), g * .6); traco(d, P((.70, .93), (.82, .97), (.92, .92)), g * .6)
    if k == 3: traco(d, P((.88, .10), (.94, .30), (.88, .48)), g * .6)
    return im

def letras():
    o = Image.new('L', (512, 512), 0)
    for i in range(16): o.paste(letra(i).resize((116, 116), Image.LANCZOS), ((i % 4) * 128 + 6, (i // 4) * 128 + 6))
    b = np.asarray(o).astype(float) / 255; n = ruido(512, 512, 7, 3, 3); b = np.clip(b * (1.15 - .55 * (n > .62)), 0, 1); Image.fromarray((np.stack([0 * b + 1, 0 * b + 1, 0 * b + 1, b], -1) * 255).astype(np.uint8), 'RGBA').save(os.path.join(VX, 'letras.png'), optimize=True)


# ================================================================ selo do portal: r = runas de luz, g = claridade da tinta do anel, b = estrela interna, a = corpo do anel
def selo(origem, N=1024):
    S = N * 2; c = S / 2; R = lambda k: k * c
    def tela(): im = Image.new('L', (S, S), 0); return im, ImageDraw.Draw(im)
    def aro(d, k, w): d.ellipse([c - R(k), c - R(k), c + R(k), c + R(k)], outline=255, width=int(w))
    im, d = tela(); aro(d, .800, 7); aro(d, .782, 3); aro(d, .640, 5); aro(d, .628, 2); aro(d, .46, 3)
    for i in range(96): a = 2 * np.pi * i / 96; k = .765 if i % 8 else .742; d.line([c + R(.782) * np.cos(a), c + R(.782) * np.sin(a), c + R(k) * np.cos(a), c + R(k) * np.sin(a)], fill=255, width=4 if i % 8 else 7)
    for i in range(16):                                                                                     # dezesseis letras em volta
        a = 2 * np.pi * i / 16; g = letra(i).resize((int(R(.115)),) * 2, Image.LANCZOS).rotate(-np.degrees(a) - 90, expand=True, resample=Image.BICUBIC); im.paste(255, (int(c + R(.695) * np.cos(a) - g.width / 2), int(c + R(.695) * np.sin(a) - g.height / 2)), g)
        b = a + np.pi / 16; x, y = c + R(.697) * np.cos(b), c + R(.697) * np.sin(b); q = R(.009); d.ellipse([x - q, y - q, x + q, y + q], fill=255)
    runas = np.asarray(im.resize((N, N), Image.LANCZOS)).astype(float) / 255
    im, d = tela()                                                                                          # estrela de oito pinceladas
    for i in range(8):
        a, b = 2 * np.pi * i / 8 - np.pi / 2, 2 * np.pi * (i + 3) / 8 - np.pi / 2; m = (a + b) / 2; traco(d, [(c + R(.60) * np.cos(a), c + R(.60) * np.sin(a)), (c + R(.25) * np.cos(m), c + R(.25) * np.sin(m)), (c + R(.60) * np.cos(b), c + R(.60) * np.sin(b))], R(.016), n=60, ini=.3)
        x, y = c + R(.60) * np.cos(a), c + R(.60) * np.sin(a); q = R(.026); d.ellipse([x - q, y - q, x + q, y + q], outline=255, width=6)
    estrela = np.asarray(im.resize((N, N), Image.LANCZOS)).astype(float) / 255
    an = Image.open(os.path.join(origem, 'anel.png')).convert('RGBA'); L = max(an.size); q = Image.new('RGBA', (L, L), (0, 0, 0, 0)); q.paste(an, ((L - an.width) // 2, (L - an.height) // 2)); an = np.asarray(q.resize((N, N), Image.LANCZOS)).astype(float) / 255   # o anel desenhado pelo autor
    y, x = np.mgrid[0:N, 0:N] / (N / 2) - 1; rr = np.hypot(x, y); al = an[..., 3] * np.clip((1 - rr) / .04, 0, 1); cl = np.clip(an[..., :3] @ [.25, .45, .30] * 1.35, 0, 1)
    Image.fromarray((np.clip(np.stack([runas, cl, estrela, np.clip(al, 0, 1)], -1), 0, 1) * 255).astype(np.uint8), 'RGBA').save(os.path.join(VX, 'selo.png'), optimize=True)


# ================================================================ páginas: 4 x 3, papel com moldura, desenho e escrita
def pagina(nome, k, origem, W=256, H=352, ss=2):
    w, h = W * ss, H * ss; r = np.random.default_rng(60 + k); n = ruido(h, w, 120, k, 3)[..., None]; m = ruido(h, w, 16, k + 40, 3)[..., None]; y, x = np.mgrid[0:h, 0:w]; be = np.minimum(np.minimum(x / w, 1 - x / w), np.minimum(y / h, 1 - y / h))[..., None]
    p = np.array([247, 234, 206.]) * (1 - .10 * n - .05 * m) - np.array([18, 36, 66.]) * np.clip(1 - be / .10, 0, 1)**1.6 * (.6 + .8 * n); im = Image.fromarray(np.clip(p, 0, 255).astype(np.uint8)).convert('RGBA'); d = ImageDraw.Draw(im, 'RGBA'); ou = (168, 122, 56, 210); b = int(.055 * w)
    d.rectangle([b, b, w - b, h - b], outline=ou, width=5); d.rectangle([b + 10, b + 10, w - b - 10, h - b - 10], outline=(168, 122, 56, 120), width=2)
    for cx, cy in ((b, b), (w - b, b), (b, h - b), (w - b, h - b)): d.ellipse([cx - 11, cy - 11, cx + 11, cy + 11], fill=(236, 214, 164, 255), outline=ou, width=4)
    g = Image.open(os.path.join(origem, nome + '.png')).convert('RGBA'); g.thumbnail((int(w * .80), int(h * .60)), Image.LANCZOS); e = min(w * .80 / g.width, h * .60 / g.height); g = g.resize((int(g.width * e), int(g.height * e)), Image.LANCZOS); im.alpha_composite(g, ((w - g.width) // 2, int(h * .40 - g.height / 2)))
    t = Image.new('L', (w, h), 0); dt = ImageDraw.Draw(t); lt = letra((k * 5 + 3) % 16).resize((int(.13 * w),) * 2, Image.LANCZOS); t.paste(255, (int(w * .435), int(h * .725)), lt)
    for i in range(3):
        yy = h * (.845 + i * .036); xx = w * .15
        while xx < w * .83: l = r.uniform(.03, .10) * w; traco(dt, [(xx, yy), (xx + l / 2, yy + r.uniform(-5, 5)), (min(xx + l, w * .86), yy + r.uniform(-3, 3))], 6.5, n=8); xx += l + .025 * w
    im.paste(Image.new('RGBA', (w, h), (26, 30, 92, 235)), (0, 0), t); return im.convert('RGB').resize((W, H), Image.LANCZOS)

def paginas(origem):
    o = Image.new('RGB', (1024, 1056))
    for k, n in enumerate(PAGINAS): o.paste(pagina(n, k, origem), ((k % 4) * 256, (k // 4) * 352))
    o.save(os.path.join(PG, 'paginas.png'), optimize=True)
    for n in PAGINAS:                                                                                       # desenhos soltos: saem da página, enfeitam o menu e os portões
        g = Image.open(os.path.join(origem, n + '.png')).convert('RGBA')
        if n not in ('onca', 'defensor'): g.save(os.path.join(PG, n + '.png'), optimize=True)


if __name__ == '__main__': letras(); selo(sys.argv[1]); paginas(sys.argv[1])
