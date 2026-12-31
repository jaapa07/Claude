"""Peças do mar que volta (capítulo 18): o cais, a passarela, a rampa, o grande convés, a proa, as naus que boiam, a boia e o barquinho de papel. E o fundo pintado (bg_mar).
uso: python3 mar.py [peça...|bg_mar]   "cs_" é aberto para a câmera: chão em y = 0, de z = -4,2 a 3,5. A água é scripts/world/living_sea.gd."""
import os, sys
import numpy as np
from cenario import Peca, rot, R_
import cenario as Ce
from castelo import tabuas
from deserto import B, poe, casco, mastro, vela, ofuda
from navio import faz, amurada, costado, carga

def nau(sem=1):
    """Uma nau inteira boiando, com as velas creme cheias. 13 m; a linha d'água é y = 0."""
    p = Peca(); g = Peca(); casco(g, 13., 4.0, 3.0, (), 22, 11); mastro(g, -.2, 2.4, 8.6, ((.93, 2.7),), .19, .15); vela(g, 0, 4.3, 10.3, 4.9, .2, sem + 20, ('onda', 'lua')[sem % 2], mat=('papiro', 'papel')[sem % 2], corte=1); mastro(g, 4.2, 2.9, 5.0, ((.9, 1.7),), .13, .3); vela(g, 4.4, 4.0, 7.4, 2.9, .2, sem + 9, '', mat='papiro_azul', corte=1); B(g, 'madeira', (-4.3, 3.6, 0), (2.8, 1.5, 2.0)); [B(g, 'janela', (x, 3.7, 1.02), (.8, .6, .05), traco=.6) for x in (-5., -3.7)]; B(g, 'telha', (-4.3, 4.5, 0), (3.6, .22, 2.8)); g.lanterna((-2.6, 3.6, 1.2), .20, .2)
    poe(p, g, (0, -1.1, 0)); return p
def nau_b(): return nau(2)
def boia():
    """Lanterna de papel boiando num quadrado de madeira."""
    p = Peca(); B(p, 'madeira', (0, .04, 0), (.62, .10, .62)); B(p, 'lanterna', (0, .36, 0), (.38, .52, .38), ch=.05); [B(p, 'laca', (x, .36, z), (.045, .60, .045), traco=.4) for x in (-.2, .2) for z in (-.2, .2)]; p.L.append([0, .4, 0, 1.3]); return p
def barquinho():
    """O barquinho dobrado dos meninos de papel, o mesmo de GoldSea."""
    p = Peca(); P = np.array([(-1, .55, 0), (1, .55, 0), (-.5, 0, 0), (.5, 0, 0), (0, .35, .38), (0, .35, -.38), (0, 1.05, 0), (-.42, .32, 0), (.42, .32, 0)], float)
    for f in ((0, 2, 4), (2, 3, 4), (3, 1, 4), (0, 5, 2), (2, 5, 3), (3, 5, 1), (7, 8, 6)):
        t = P[list(f)]; n = np.cross(t[1] - t[0], t[2] - t[0]); n /= np.linalg.norm(n)
        for s in (1, -1): p.soma('papel', t + n * .006 * s, np.array([[0, 1, 2]]), t[:, :2], 1., .8, orienta=t - n * s)
    return p
def cs_mr_cais(sem=1):
    """O cais de pedra: laje em cima, muro que desce até a água, argolas e cordas. 10 m."""
    p = Peca(); a, b = -5., 5.; g = R_(sem); p.parede('pedra', (a, 0, 2.9), (10., 0, 0), (0, 0, -7.4), 8, 5, traco=.3); B(p, 'ruina', (0, -.10, 3.1), (10., .26, .6), ch=.05); p.parede('muro', (a, -4., 3.36), (10., 0, 0), (0, 3.8, 0), 6, 3); B(p, 'ruina', (0, -.10, -4.6), (10., .26, .5), ch=.05); p.parede('muro', (b, -4., -4.8), (-10., 0, 0), (0, 3.8, 0), 4, 2)
    for x in ((-3.4, 2.6) if sem == 1 else (-.6, 4.0)): p.tub('casca', [(x, 0, -4.1), (x, .72, -4.1)], [.20, .24], 9, frente=(1, 0, 0)); t = np.linspace(0, 6.283 * 2, 22); p.tub('tatame', np.stack([x + .27 * np.cos(t), .28 + .02 * t, -4.1 + .27 * np.sin(t)], -1), .045, 5, traco=.5)
    x = 3.6 if sem == 1 else -3.4; carga(p, x, -3.6, 2, g); B(p, 'laca', (-x * .2, 1.5, -4.4), (.16, 3.0, .16)); p.lanterna((-x * .2, 2.7, -4.0), .24, .1); return p
def cs_mr_cais_b(): return cs_mr_cais(2)
def cs_mr_passarela(sem=1):
    """Passarela de tábuas sobre estacas, com corda e tiras de papiro. 8 m."""
    p = Peca(); a, b = -4., 4.; tabuas(p, a, b, -3.0, 2.6, w=.62); B(p, 'madeira', (0, -.14, 2.7), (8., .24, .2)); B(p, 'madeira', (0, -.14, -3.1), (8., .24, .2))
    for x in (-3.2, 0, 3.2): [p.tub('casca', [(x, -4., z), (x, .95 if z < 0 else -.02, z)], [.17, .15], 8, frente=(1, 0, 0)) for z in (-3.15, 2.62)]; B(p, 'casca', (x, -.42, -.2), (.2, .24, 5.8))
    X = np.linspace(a, b, 25); p.tub('tatame', np.stack([X, .84 - .20 * np.abs(np.sin((X + 3.2) * np.pi / 3.2)), 0 * X - 3.15], -1), .035, 5, False, traco=.6); [ofuda(p, (x, .66, -3.1), .5, .15, None, i, .9) for i, x in enumerate((-2.2, -1.0, 1.0, 2.2))]
    if sem == 2: B(p, 'laca', (0, 1.6, -3.3), (.14, 3.2, .14)); p.lanterna((0, 2.8, -2.9), .24, .1)
    return p
def cs_mr_passarela_b(): return cs_mr_passarela(2)
def cs_mr_rampa(A=2.):
    """A prancha de embarque: de (0; 0) a (8; 2)."""
    p = Peca(); L = 8.; g = np.degrees(np.arctan2(A, L)); c = np.hypot(L, A); r = rot(0, 0, g); [B(p, 'madeira', (L * (i + .5) / 16, A * (i + .5) / 16 - .05, -.2), (c / 16 * .96, .10, 5.4), r, ch=.05, traco=.6) for i in range(16)]; [B(p, 'laca', (L / 2, A / 2 - .16, z), (c, .22, .2), r) for z in (2.6, -3.0)]
    [B(p, 'laca', (L * k, A * k + .5, -2.95), (.11, 1.0, .11)) for k in np.linspace(.06, .94, 6)]; B(p, 'laca', (L / 2, A / 2 + 1.0, -2.95), (c, .12, .16), r); [p.tub('casca', [(L * k, -4., z), (L * k, A * k - .15, z)], .15, 8, frente=(1, 0, 0)) for k in (.3, .75) for z in (-2.7, 2.4)]; return p
def cs_mr_conves(sem=1):
    """Metade do grande convés, 18 m: tábuas, amurada de laca, a vela creme de junco e lanternas, como em GoldSea."""
    p = Peca(); a, b = -9., 9.; tabuas(p, a, b, -4.2, 3.0, 0., w=.46); amurada(p, a, b, -4.15, .95); costado(p, a, b, alto=6.); B(p, 'laca', (0, -.6, 3.5), (18., .34, .12)); s = 1 if sem == 1 else -1; x = -4.6 * s; g = Peca(); mastro(g, x, -2.2, 14., ((.97, 3.6),), .30, .15); poe(p, g, (0, 0, -5.1)); leque(p, x + .5, 3.2, 11.6, 8.2, -4.9)
    [(p.tub('laca', [(q, 0, -3.95), (q, 2.6, -3.95)], .07, 7), p.lanterna((q, 2.3, -3.7), .25, .1)) for q in ((-8.2, 1.0, 6.6) if sem == 1 else (-6.6, -1.0, 8.2))]; [ofuda(p, (q, .92, -3.98), .62, .16, None, i, .9) for i, q in enumerate(np.arange(a + 1.2, b, 2.6))]
    t = np.linspace(0, 6.283 * 2.6, 30); q = 5.0 * s; p.tub('casca', np.stack([q + (.36 + .02 * 3) * np.cos(t), .07 + .10 * t / 9, -3.4 + .34 * np.sin(t)], -1), .055, 5, traco=.5); return p
def cs_mr_conves_b(): return cs_mr_conves(2)
def leque(p, x, y0, y1, w, z):
    """Vela de junco: panos creme entre varas, cheia de vento."""
    n = 6
    for i in range(n):
        u, v = np.meshgrid(np.linspace(0, 1, 11), np.linspace(0, 1, 3)); k = (i + v) / n; l = w * (1 - .34 * k); P = np.stack([x + (u - .30) * l, y0 + (y1 - y0) * k + (u - .3) * 1.0 * k - .10 * np.sin(np.pi * u) * np.sin(np.pi * v), z + .75 * np.sin(np.pi * u)], -1); m = 'papel' if i % 2 else 'papiro'
        for s in (1, -1): p.grade(m, P + [0, 0, .012 * s], np.stack([u * l, v * 1.4], -1), orienta=(P - [0, 0, s]).reshape(-1, 3), liv=(u * .10).ravel(), traco=.5)
    for i in range(n + 1): k = i / n; u = np.linspace(0, 1, 8); l = w * (1 - .34 * k); p.tub('casca', np.stack([x + (u - .30) * l, y0 + (y1 - y0) * k + (u - .3) * k, z + .06 + .75 * np.sin(np.pi * u)], -1), .06, 5, frente=(0, 1, 0))
def cs_mr_proa():
    """A proa: o convés que afina, o gurupés e a crista de ouro. 12 m."""
    p = Peca(); n = 12; x = np.linspace(-6, 6, n + 1); w = lambda q: np.sqrt(np.clip(1 - ((q + 6) / 12.6)**2.2, 0, 1))
    for i in range(n): m = (x[i] + x[i + 1]) / 2; h = 3.55 * w(m); B(p, 'madeira', (m, -.08, -.6), (x[1] - x[0] - .02, .16, 2 * h), ch=.05, traco=.5)
    for s in (-1, 1): q = np.linspace(-6, 6.4, 15); e = np.stack([q, 0 * q, -.6 + s * 3.6 * w(q)], -1); p.tub('laca', e + [0, .95 if s < 0 else -.12, 0], .11, 6, quina=4, frente=(0, 1, 0)); D = np.stack([e + [0, -.1, 0], e * [1, 1, .55] + [0, -6., 0]]); p.grade('madeira', D, np.stack([np.repeat([[0.], [6.]], 15, 1), np.tile(q, (2, 1))], -1), orienta=(D - [0, 0, s]).reshape(-1, 3)); [B(p, 'laca', c + [0, .45, 0], (.12, .95, .12)) for c in e[::2] if s < 0]
    p.tub('laca', [(5.4, .2, -.6), (8.6, 1.9, -.6), (10.2, 3.4, -.6)], [.26, .18, .09], 8); p.bola('ouro', (10.25, 3.6, -.6), .30, 10, 7); a = np.linspace(-.4, 4.6, 18); p.tub('ouro', np.stack([6.6 + .75 * np.cos(a) * (1 - a * .1), 2.2 + .75 * np.sin(a) * (1 - a * .1), 0 * a - .6], -1), np.linspace(.16, .04, 18), 6); p.lanterna((4.6, 1.9, -2.2), .24, .1); p.tub('laca', [(4.6, 0, -2.4), (4.6, 2.2, -2.4)], .06, 6); return p

def bg_mar():
    """O céu do pôr do sol do deserto (sem o pagode) e, embaixo, as dunas viradas em ondas: azul com fio de ouro."""
    from PIL import Image
    d = os.path.join(Ce.RAIZ, 'assets/environments/fundos/'); im = np.asarray(Image.open(d + 'bg_deserto_tarde.webp').convert('RGB').crop((0, 0, 1180, 640)).resize((1536, 640), Image.LANCZOS), float) / 255; h, w = 640, 1536; hor = 236; g = R_(18); out = im.copy(); X = np.arange(w) / w; Y = np.arange(h)[:, None]; sol = .47
    out[hor:] = np.array([.93, .55, .34]); K = 22
    for k in range(K):
        t = (k / (K - 1))**1.7; base = hor + 2 + t * (h - hor - 20); amp = 1.5 + 34 * t; n = 26 - 20 * t**.6; u = X * n + g.uniform(0, 9) + .35 * np.sin(X * 6.28 * 2 + k); f = u % 1; forma = np.where(f < .70, (f / .70)**1.6, ((1 - f) / .30)**.8) * (.55 + .45 * np.sin(np.floor(u) * 2.4 + k)**2); y = base - amp * forma; dist = (Y - y[None]) / (6 + 70 * t); luz = np.exp(-((X - sol) / (.05 + .20 * t))**2)
        alto = np.array([.30, .34, .62]) * (1 - t) + np.array([.10, .36, .66]) * t; baixo = np.array([.24, .24, .52]) * (1 - t) + np.array([.035, .10, .34]) * t; cor = alto + (baixo - alto) * np.clip(dist, 0, 1)[..., None]; cor = cor + luz[None, :, None] * np.array([.62, .34, .06]) * (.75 - .45 * t) * np.exp(-dist * 1.2)[..., None]
        m = np.clip(Y - y[None], 0, 1)[..., None]; out = out * (1 - m) + cor * m; fio = np.exp(-((Y - y[None] - 1.2) / (.8 + 2.2 * t))**2)[..., None] * (.35 + .65 * forma)[None, :, None]; out = out * (1 - fio * .85) + np.array([1., .80, .42]) * fio * .85
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(d + 'bg_mar.webp', quality=84, method=6)

PECAS = ['nau', 'nau_b', 'boia', 'barquinho', 'cs_mr_cais', 'cs_mr_cais_b', 'cs_mr_passarela', 'cs_mr_passarela_b', 'cs_mr_rampa', 'cs_mr_conves', 'cs_mr_conves_b', 'cs_mr_proa']
if __name__ == '__main__':
    if 'bg_mar' in sys.argv or len(sys.argv) < 2: bg_mar()
    q = [a for a in sys.argv[1:] if a != 'bg_mar']
    if q or len(sys.argv) < 2: faz(globals(), PECAS, 'mr_', q)
