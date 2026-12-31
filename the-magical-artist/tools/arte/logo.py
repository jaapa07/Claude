"""O logo do jogo: um círculo de pincel em tinta viva, o nome por cima com volume de tinta molhada e o pincel que acabou de pintar o traço de baixo.
uso: python3 logo.py <pasta de rascunho>   → camadas da tela de início (assets/ui/logo_*.webp), título da página (tools/web/titulo.webp) e logo.png inteiro no rascunho"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gs, map_coordinates
AQUI = os.path.dirname(os.path.abspath(__file__)); W, H = 2400, 1640; R = np.random.default_rng(11)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
cor = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
liso = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def ruido(h, w, sy, sx, s=0): n = gs(np.random.default_rng(s).standard_normal((h, w)), (sy, sx), mode='wrap'); return ((n - n.mean()) / n.std()).astype(np.float32)
def pega(im, y, x): return map_coordinates(im, [np.asarray(y, np.float32), np.asarray(x, np.float32)], order=1, mode='wrap')
class Tela:
    def __init__(s): s.c = np.zeros((H, W, 3), np.float32); s.a = np.zeros((H, W), np.float32)
    def poe(s, c, a):
        a = np.clip(a, 0, 1); f = a + s.a * (1 - a); s.c = (np.asarray(c, np.float32) * a[..., None] + s.c * (s.a * (1 - a))[..., None]) / np.maximum(f, 1e-5)[..., None]; s.a = f
    def salva(s, p, larg): im = Image.fromarray((np.dstack([np.clip(s.c, 0, 1), s.a]) * 255 + .5).astype(np.uint8)); im = im.resize((larg, larg * H // W), Image.LANCZOS); im.save(p, optimize=True); return im

NOITE, FUNDO, AZUL, ELET, CLARO, CREME = map(cor, ('0a0d26', '101a4e', '1c46c8', '2f7bff', '9fe0ff', 'fff6e4'))
def tinta(t, m, brilho=1.0, borda=7):
    """Corpo quase preto, azul elétrico na borda, reflexo de molhado."""
    d = edt(m > .5); h = 1 - np.exp(-d / 26); gy, gx = np.gradient(gs(h, 3)); luz = np.clip((-gx * .5 - gy) * 34, 0, 1); v = ruido(H // 4, W // 4, 9, 22, 5); v = np.repeat(np.repeat(v, 4, 0), 4, 1)
    c = NOITE + (FUNDO - NOITE) * np.clip(.5 + .35 * v, 0, 1)[..., None]; b = np.exp(-(d / borda) ** 1.3)[..., None]; c = c + (ELET - c) * b * .95; c = c + (CLARO - c) * (np.exp(-(d / 2.6) ** 2)[..., None] * .65) + CLARO * (luz ** 3 * .30)[..., None]
    halo = gs(m, 30) * .55 + gs(m, 11) * .45; t.poe(ELET, halo * .62 * brilho * (1 - m)); t.poe(c, m)

def traco(P, larg, seed, seca=.55, rasga=1.0):
    """Uma pincelada ao longo dos pontos P: cerdas que riscam no sentido do gesto e falham no fim."""
    P = np.array(P, float); u = np.linspace(0, 1, 700); k = np.linspace(0, 1, len(P)); from scipy.interpolate import CubicSpline; C = CubicSpline(k, P)(u); D = np.gradient(C, axis=0); D /= np.linalg.norm(D, axis=1, keepdims=True); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; L = s[-1]
    from scipy.spatial import cKDTree; m = np.zeros((H, W), np.float32); q = np.stack([X, Y], -1); lw = np.array([larg(x) for x in u]); perto = np.zeros((H, W), bool); lo = np.maximum(C.min(0) - lw.max() * 1.4, 0).astype(int); hi = (C.max(0) + lw.max() * 1.4).astype(int); S = np.s_[lo[1]:hi[1], lo[0]:hi[0]]
    pt = q[S].reshape(-1, 2); _, i = cKDTree(C).query(pt); r = pt - C[i]; lado = r[:, 0] * -D[i, 1] + r[:, 1] * D[i, 0]; ao = (r * D[i]).sum(1); uu = np.clip((s[i] + ao) / L, -.05, 1.05); v = lado / np.maximum(lw[i], 1)
    cer = ruido(512, 512, 2.2, 60, seed); fio = pega(cer, (v * .5 + .5) * 300 + 60, uu * 330); larga = pega(ruido(512, 512, 14, 40, seed + 1), (v * .5 + .5) * 300 + 60, uu * 330)
    seco = liso(seca, 1.0, uu); nivel = 1.05 - np.abs(v) - .07 * fio * rasga - seco * (.72 + .55 * fio * .8 + .2 * larga) * 1.0; fim = np.where((uu <= 0) | (uu >= 1), -np.abs(ao) / 26, 0); a = liso(-.02, .05, nivel + fim)
    m[S] = a.reshape(m[S].shape); return m

def gotas(lista):
    im = Image.new('L', (W, H)); d = ImageDraw.Draw(im)
    for x, y, r, dx, dy in lista:
        for k in np.linspace(0, 1, 14): q = r * (1 - k) ** .8 * (1 if k == 0 else .62) + 1; cx, cy = x - dx * k, y - dy * k; d.ellipse([cx - q, cy - q, cx + q, cy + q], fill=255)
    return np.asarray(im, np.float32) / 255

def letras(txt, tam, x, y, gira=0):
    f = ImageFont.truetype(os.path.join(AQUI, '../../assets/fonts/titulo.ttf'), tam); im = Image.new('L', (W, H)); ImageDraw.Draw(im).text((x, y), txt, font=f, fill=255, anchor='ls')
    return np.asarray(im.rotate(gira, Image.BICUBIC, center=(x, y)), np.float32) / 255

def fundo():
    t = Tela(); cx, cy, r = 1070, 810, 655; an = np.radians(np.linspace(-52, 285, 60)); P = [(cx + r * 1.10 * np.cos(a) * (1 - .05 * i / 60), cy + r * .98 * np.sin(a) * (1 - .05 * i / 60)) for i, a in enumerate(an)]
    m = traco(P, lambda u: 112 * (1 - (1 - min(u / .10, 1)) ** 2.2) ** .5 * (.62 + .38 * np.sin(np.pi * min(u * 1.25, 1))) if u < .62 else 112 * (.905 - .5 * (u - .62)), 21, seca=.60)
    g = []
    for i in range(70):
        a = R.uniform(0, 2 * np.pi); e = abs(R.normal(0, 1)); rr = r + R.choice([-1, 1], p=[.25, .75]) * (100 + 95 * e); q = max(3, 24 * R.random() ** 2.6); est = q * R.uniform(0, 5) if R.random() < .5 else 0; g.append((cx + rr * 1.1 * np.cos(a), cy + rr * .98 * np.sin(a), q, est * np.cos(a), est * np.sin(a)))
    m = np.maximum(m, gotas(g)); lua = np.clip(1 - np.hypot((X - cx) / (r * 1.06), (Y - cy) / (r * .95)), 0, 1); t.poe(NOITE * .9, liso(0, .22, lua) * .58); t.poe(AZUL, np.exp(-((X - cx) ** 2 + (Y - cy - 20) ** 2) / (2 * 330 ** 2)) * .34 * liso(0, .2, lua)); tinta(t, m, 1.15, 9); return t

def nome():
    t = Tela(); base = traco([(270, 1290), (740, 1262), (1240, 1244), (1740, 1196), (1985, 1146)], lambda u: 42 * (1 - (1 - min(u / .05, 1)) ** 2) ** .5 * (.74 + .26 * np.sin(np.pi * min(1, u * 1.3))), 33, seca=.80, rasga=.8); tinta(t, base, 1.25, 7)
    L = np.maximum(letras('The Magical', 286, 372, 556, 4), letras('Artist', 650, 360, 1130, 4)); fora = edt(L < .5); d = edt(L > .5)
    sombra = np.roll(np.roll(liso(46, 30, fora), 20, 0), 10, 1); t.poe(NOITE * .35, gs(sombra, 13) * .75); cont = liso(35, 32, fora); t.poe(ELET, liso(46, 39, fora) * .95); t.poe(CLARO, liso(39, 35, fora) * .75); t.poe(NOITE, cont)
    gr = liso(330, 1120, Y)[..., None]; c = CREME + (cor('bfe2ff') - CREME) * gr * .85; alto = 1 - np.exp(-d / 17); gy, gx = np.gradient(gs(alto, 2.6)); l = -gx * .55 - gy * .85
    fio = pega(ruido(512, 512, 2.0, 46, 3), (Y + X * .55) * .30, (X - Y * .5) * .16); c = c * (1 - .05 * np.clip(fio, 0, 2))[..., None]; c = c + (np.array([1., 1, 1]) - c) * np.clip(l * 20, 0, 1)[..., None]; som = np.clip(-l * 15, 0, 1)[..., None]; c = c + (cor('4a78d8') - c) * som * .8
    piso = liso(.62, 1, liso(330, 1125, Y + X * .05)); poca = np.clip(pega(ruido(512, 512, 10, 26, 8), Y * .3, X * .3) * .10 + piso, 0, 1)[..., None]; c = c + (cor('2f6cf0') - c) * poca * .62; t.poe(c, L)
    # o pincel, com a ponta no fim do traço
    px, py = 1972, 1152; an = np.radians(-66); ux, uy = np.cos(an), np.sin(an); a = (X - px) * ux + (Y - py) * uy; b = -(X - px) * uy + (Y - py) * ux
    def corpo(l0, l1, w): s = np.clip((a - l0) / (l1 - l0), 0, 1); ww = np.interp(s, *zip(*w)); return np.clip(ww - np.abs(b) + .5, 0, 1) * np.clip(np.minimum(a - l0, l1 - a) + .5, 0, 1), np.clip(b / np.maximum(ww, 1), -1, 1), s
    ce, v, s = corpo(0, 190, [(0, 0), (.10, 7), (.35, 27), (.7, 40), (1, 33)]); vi, v2, _ = corpo(186, 262, [(0, 35), (.12, 38), (.85, 31), (1, 33)]); ca, v3, s3 = corpo(258, 830, [(0, 26), (.12, 31), (.5, 25), (.93, 15), (1, 6)]); tudo = np.maximum(np.maximum(ce, vi), ca); f2 = edt(tudo < .5)
    t.poe(ELET, np.exp(-(f2 / 26) ** 2) * .55); t.poe(NOITE, liso(13, 10, f2)); fc = pega(ruido(512, 512, 2, 50, 9), v * 60 + 200, a * .5); mol = liso(.80, .30, s + .05 * fc)[..., None]; pelo = cor('f1e4cd') * (.86 + .10 * fc)[..., None] * (1 - .35 * np.clip(v, 0, 1))[..., None]; az = NOITE + (AZUL - NOITE) * np.clip(.35 - v * .5 + .15 * fc, 0, 1)[..., None]; az = az + (CLARO - az) * (np.exp(-((v + .55) / .12) ** 2) * .8)[..., None]; t.poe(pelo + (az - pelo) * mol, ce)
    ouro = cor('c98a2e') + (cor('ffe9a8') - cor('c98a2e')) * np.exp(-((v2 + .38) / .26) ** 2)[..., None]; ouro = ouro * (1 - .55 * np.clip(v2, 0, 1) ** 1.5)[..., None] * (1 - .35 * ((a > 203) & (a < 209) | (a > 240) & (a < 246)))[..., None]; t.poe(ouro, vi)
    mad = cor('b3202e') * (.82 - .38 * v3)[..., None]; mad = mad + (cor('ffd0c0') - mad) * (np.exp(-((v3 + .45) / .15) ** 2) * .75)[..., None]; anel = ((s3 > .86) & (s3 < .885) | (s3 > .035) & (s3 < .05))[..., None]; mad = np.where(anel, cor('f0c060') * (.95 - .3 * v3)[..., None], mad); t.poe(mad, ca)
    g = [(1900 + R.normal(0, 90), 1232 + R.normal(0, 55), max(3, 17 * R.random() ** 2), 0, 0) for _ in range(16)]; tinta(t, gotas(g), 1.2, 6)
    for x, y, q in ((1500, 640, 30), (572, 706, 28), (1930, 1106, 40), (1716, 300, 26), (418, 1040, 20)): e = np.exp(-(np.abs(X - x) * np.abs(Y - y)) / (q * 1.6) - np.hypot(X - x, Y - y) / (q * .9)); t.poe(np.ones(3), np.clip(e * 1.5, 0, 1))
    return t

if __name__ == '__main__':
    UI, WEB = os.path.join(AQUI, '../../assets/ui'), os.path.join(AQUI, '../web'); s = sys.argv[1]; F, N = fundo(), nome(); F.salva(s + '/f.png', 1024).save(UI + '/logo_fundo.webp', quality=90, method=6); N.salva(s + '/n.png', 1024).save(UI + '/logo_nome.webp', quality=90, method=6)
    F.poe(N.c, N.a); F.salva(s + '/logo.png', 1600).resize((1134, 775), Image.LANCZOS).save(WEB + '/titulo.webp', quality=88, method=6)
