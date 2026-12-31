"""O Sedento (id "sedento", capítulo 10): guerreiro de tinta enfaixado em tiras de papiro, com um chapéu de palha tão largo que carrega a própria sombra e um cálamo do tamanho de uma lança.
Sem rosto. As tiras são páginas arrancadas de um livro de nomes, todas riscadas. O chapéu é uma superfície à parte: no sol, sem ele, o monstro seca.
Um material, uma textura de 1024 (alfa = brilho), esqueleto e movimentos (sedento_anim.py).   uso: PYTHONPATH=..:../raiva python3 sedento.py <pasta de saída> [--sem-anim]"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import desenhos as D
from desenhos import A, S, Folha, gomo, bola
from malha import Malha, grava_glb, curva, interp, uni
from sakray import oclusao
from tinteiro import tubo
D.VERM, D.FOGO, D.OURO = A(112, 44, 232), A(146, 78, 255), A(196, 148, 255)
CREME, PARDO = A(196, 168, 122), A(120, 90, 66); T = 1024
REG = dict(torso=(0, 0, 440, 480), tira=(448, 0, 220, 480), manto=(676, 0, 180, 480), faixa=(864, 0, 160, 480), casca=(0, 488, 500, 240), placa=(508, 488, 260, 260), palha=(0, 736, 500, 280), aceso=(780, 488, 64, 64), lamina=(856, 488, 160, 260), cabo=(508, 756, 120, 260), breu=(640, 756, 110, 260))
def reg(q, uv): x, y, w, h = REG[q]; return np.stack([x + 1.5 + np.clip(uv[:, 0], 0, 1) * (w - 3), y + 1.5 + np.clip(uv[:, 1], 0, 1) * (h - 3)], 1) / T

# ------------------------------------------------------------------ ossos (repouso; +Z = frente, +X = esquerda dele)
SAIA = [28, 78, 128, 180, -128, -78, -28]; BANDA = [(.10, 1.62, -.13), (-.05, 1.66, -.15), (-.16, 1.58, -.12)]; VEU = [150, 90, 200, -90, 35]
def na_saia(ang, u, f=1.): a = np.radians(ang); u = np.asarray(u, float); r = (.165 + .20 * u**.8) * f; return np.stack([np.sin(a) * r * 1.12, 1.06 - .92 * u, np.cos(a) * r * .86 - .02 - .05 * u], -1)
def na_banda(k, u): x, y, z = BANDA[k]; u = np.asarray(u, float); return np.stack([x + (x * 2.4) * u, y - .95 * u - .35 * u**2, z - .62 * u + .10 * u**2], -1)
O = [('raiz', None, (0, 0, 0)), ('quadril', 'raiz', (0, 1.02, 0)), ('tronco', 'quadril', (0, 1.18, 0)), ('peito', 'tronco', (0, 1.40, 0)), ('cabeca', 'peito', (0, 1.72, .03)), ('chapeu', 'cabeca', (0, 1.93, .03))]
for l, s in (('L', 1), ('R', -1)): O += [(f'ombro_{l}', 'peito', (s * .15, 1.60, 0)), (f'braco_{l}', f'ombro_{l}', (s * .29, 1.57, 0)), (f'ante_{l}', f'braco_{l}', (s * .48, 1.22, -.04)), (f'mao_{l}', f'ante_{l}', (s * .54, .84, .04)), (f'coxa_{l}', 'quadril', (s * .105, .99, 0)), (f'canela_{l}', f'coxa_{l}', (s * .12, .55, .04)), (f'pe_{l}', f'canela_{l}', (s * .13, .13, -.03))]
MAO = A(-.54, .84, .04); O += [('arma', 'mao_R', tuple(MAO))]
U_SAIA = (.02, .48); U_BANDA = (0., .34, .68); R_CH = .66
for k, a in enumerate(SAIA): O += [(f'manto_{k}_{j}', 'quadril' if j == 0 else f'manto_{k}_{j - 1}', tuple(na_saia(a, U_SAIA[j]))) for j in range(2)]
for k in range(3): O += [(f'banda_{k}_{j}', 'peito' if j == 0 else f'banda_{k}_{j - 1}', tuple(na_banda(k, U_BANDA[j]))) for j in range(3)]
def no_veu(a, u): b = np.radians(a); r = R_CH * .80; return A(np.sin(b) * r, 1.86 - .06 - .55 * u, .03 + np.cos(b) * r)
O += [(f'veu_{k}', 'chapeu', tuple(no_veu(a, 0))) for k, a in enumerate(VEU)] + [('cabaca', 'quadril', (.20, 1.02, .06))]
POS = {b[0]: A(*b[2]) for b in O}
PONTAS = {**{f'manto_{k}_1': tuple(na_saia(a, 1.)) for k, a in enumerate(SAIA)}, **{f'banda_{k}_2': tuple(na_banda(k, 1.)) for k in range(3)}, **{f'veu_{k}': tuple(no_veu(a, 1.)) for k, a in enumerate(VEU)}, 'cabaca': (.24, .74, .08)}

# ------------------------------------------------------------------ pintura
def crosta(f, n, forca=1.):
    r = f.r; p = r.random((n, 2)); t0 = r.random(n); k, i = cKDTree(p).query(np.stack([f.x.ravel() + .025 * (f.n1.ravel() - .5), f.y.ravel()], 1), k=2); t = t0[i[:, 0]].reshape(S, S); bo = (k[:, 1] - k[:, 0]).reshape(S, S); C = A(11, 8, 22) + (t[..., None]**1.5) * A(44, 26, 88); v = np.exp(-(bo / .0032)**2) * (t > .50) * forca; f.C = C + v[..., None] * A(96, 52, 214); f.a[:] = 1; f.luz = .42 * v
def tira(f, q): x, y, w, h = REG[q]; im = np.dstack([f.C, 24 + 215 * np.clip(f.luz, 0, 1)]); im[..., 3] = 24 + (im[..., 3] - 24) * .66; return np.asarray(Image.fromarray(np.clip(im, 0, 255).astype('u1'), 'RGBA').resize((w, h), Image.LANCZOS), float)
def papiro(w, h, sem, sujo=.5):
    """Fibra de papiro cruzada, encardida."""
    r = np.random.default_rng(sem); a = nd.gaussian_filter1d(r.random((h, w)), 26, 1, mode='wrap'); b = nd.gaussian_filter1d(r.random((h, w)), 26, 0, mode='wrap'); n = nd.gaussian_filter(r.random((h, w)), 22, mode='wrap'); z = lambda q: (q - q.min()) / np.ptp(q); k = .55 * z(a) + .45 * z(b); m = z(n); return PARDO + (CREME - PARDO) * np.clip(.35 + .75 * k - sujo * m * .5, 0, 1)[..., None]
def escrita(C, luz, x0, x1, y0, y1, r, risca=True, alto=26):
    """Uma coluna de letra miúda, e um traço de tinta por cima: nome riscado."""
    im = Image.new('L', (C.shape[1], C.shape[0])); d = ImageDraw.Draw(im); y = y0; m = (x0 + x1) / 2; w = x1 - x0
    while y < y1 - alto:
        for _ in range(4): a, b = m + r.uniform(-.34, .34) * w, y + r.uniform(0, alto * .75); e, f = ((r.uniform(-.34, .34) * w * .8, r.uniform(-2, 3)) if r.random() < .6 else (r.uniform(-2, 2), r.uniform(6, alto * .6))); d.line([(a, b), (a + e, b + f)], fill=200, width=2)
        y += alto
    q = np.asarray(im, float)[..., None] / 255; C = C * (1 - q) + A(26, 18, 40) * q
    if risca:
        im = Image.new('L', (C.shape[1], C.shape[0])); d = ImageDraw.Draw(im); g = w * .30; a = [(m + r.uniform(-.1, .1) * w + np.sin(t * 6) * 2, y0 + (y1 - y0) * t) for t in np.linspace(.03, r.uniform(.72, .95), 24)]; d.line(a, fill=255, width=int(g), joint='curve'); q = np.asarray(im, float) / 255; q = q * (nd.gaussian_filter1d(r.random(q.shape), 9, 0) > .47 - .06 * (q > 0)); C = C * (1 - q[..., None]) + A(20, 12, 44) * q[..., None]; e = np.clip(nd.gaussian_filter(q, 1.5) - q * .8, 0, 1); C = C + e[..., None] * A(70, 30, 170); luz = np.maximum(luz, .25 * q * (nd.gaussian_filter1d(r.random(q.shape), 5, 0) > .53))
    return C, luz
def enfaixado(f, linhas, larg=.030, sem=1):
    """Tiras de papiro por cima da crosta: cada uma com sombra embaixo, borda gasta e restos de letra. `linhas`: pontos (x, y) em 0..1."""
    r = np.random.default_rng(sem); P = papiro(S, S, sem)
    for n, l in enumerate(linhas):
        m = f.m(gomo(l, larg * r.uniform(.8, 1.25) * 2, None), bruto=.22); s = np.clip(nd.shift(nd.gaussian_filter(m, 7), (9, 3)) - m, 0, 1); f.C *= (1 - .75 * s)[..., None]; f.luz *= 1 - m; b = np.clip(nd.gaussian_filter(m, 3) * 1.4 - .55, 0, 1); C = P * (.62 + .38 * b)[..., None] * r.uniform(.80, 1.05)
        d = np.abs(np.sin((f.x * l[-1][1] * 0 + f.x * 90 + f.y * 14 + n))) ; letra = (nd.gaussian_filter(r.random((S, S)), (2.2, 1.2)) > .565) * (d > .45); C = C * (1 - .7 * letra[..., None] * .8); f.C = f.C * (1 - m[..., None]) + C * m[..., None]
LT, AT = .86, .86; tx = lambda x, y: (.5 + x / LT, (1.76 - y) / AT)
def pinta_torso():
    f = Folha(12); crosta(f, 58, 1.1); M = lambda p: [tx(*q) for q in p]; f.aceso(f.m(gomo(M([(.01, 1.60), (-.05, 1.44), (.03, 1.30)]), .034, .004)), .014)
    enfaixado(f, [M([(-.36, 1.66), (-.05, 1.50), (.34, 1.30)]), M([(.36, 1.62), (.08, 1.42), (-.32, 1.24)]), M([(-.36, 1.09), (0, 1.07), (.36, 1.10)]), M([(-.34, 1.01), (0, .99), (.36, 1.0)])], .030, 5); return tira(f, 'torso')
def pinta_casca(): f = Folha(41); crosta(f, 70); return tira(f, 'casca')
def pinta_placa():
    f = Folha(33); crosta(f, 16, .8); r = np.random.default_rng(3); f.C *= np.clip(.35 + f.y * .9, 0, 1)[..., None]; enfaixado(f, [[(-.05, .42), (.5, .38), (1.05, .43)]], .075, 9); f.aceso(np.clip((f.y - .955) / .015, 0, 1), .008, .7); return tira(f, 'placa')
def pinta_faixa():
    f = Folha(51); crosta(f, 40, 1.2); enfaixado(f, [[(-.05, y + .05), (.5, y + r_), (1.05, y - .04)] for y, r_ in zip(np.linspace(.03, .97, 13), np.random.default_rng(6).uniform(-.02, .02, 13)) if int(y * 13) not in (1, 4, 5, 8, 9, 11)], .029, 14); return tira(f, 'faixa')
def pinta_tira():
    _, _, w, h = REG['tira']; r = np.random.default_rng(8); C = papiro(w, h, 8, .7); luz = np.zeros((h, w)); n = 4; g = w / n
    for k in range(n): C, luz = escrita(C, luz, k * g + 4, (k + 1) * g - 4, 10, h - 34, r, k != 2, 30)
    u = np.linspace(0, 1, h)[:, None, None]; C = C * (1 - .85 * u**1.8) + A(20, 13, 48) * (.85 * u**1.8); x = (np.arange(w) % g) / g; b = np.clip(np.minimum(x, 1 - x) / .07, 0, 1); C = C * (.55 + .45 * b)[None, :, None]; return np.dstack([C, 24 + 215 * luz])
def cerdas_tex(q, sem, quente, ponta):
    _, _, w, h = REG[q]; r = np.random.default_rng(sem); u = np.linspace(0, 1, h)[:, None]; fio = nd.gaussian_filter1d(r.random(w), .8, mode='wrap'); fio = (fio - fio.min()) / np.ptp(fio); q2 = nd.gaussian_filter1d(r.random(w), .75, mode='wrap'); m = ((q2 > np.quantile(q2, 1 - quente))[None] * np.ones((h, 1))) * (.75 + .25 * np.sin(u * 9 + fio[None] * 30)); C = A(12, 9, 24) + fio[None, :, None] * A(40, 26, 84) * np.ones((h, 1, 1)); se = nd.gaussian_filter1d(r.random(w), 1.4, mode='wrap'); se = (se - se.min()) / np.ptp(se); mo = np.clip((u - ponta - .3 * (se[None] - .5)) / .07, 0, 1) * (fio[None] > .2); k = np.maximum(m * .8, mo); C = C * (1 - k[..., None]) + (D.VERM + (D.FOGO - D.VERM) * mo[..., None]) * (.7 + .3 * fio[None, :, None]) * k[..., None]; return np.dstack([np.clip(C, 0, 255), 24 + 215 * np.clip(.18 * m + .5 * mo, 0, 1)])
def pinta_palha():
    """Chapéu: u = volta inteira, v = do bico (0) à beirada (1). Palha trançada em anéis, com remendos de página."""
    _, _, w, h = REG['palha']; r = np.random.default_rng(19); u = np.linspace(0, 1, w)[None]; v = np.linspace(0, 1, h)[:, None]; an = np.abs(np.sin(v * np.pi * 15)); ra = np.abs(np.sin(u * np.pi * 72 + np.floor(v * 15) * 1.57)); n = nd.gaussian_filter(r.random((h, w)), (3, 14), mode='wrap'); n = (n - n.min()) / np.ptp(n); C = (A(96, 70, 52) + (A(196, 158, 104) - A(96, 70, 52)) * np.clip(.15 + .55 * an**.5 * (.6 + .4 * ra) + .45 * n - .20 * v**3, 0, 1)[..., None]); luz = np.zeros((h, w))
    for k in range(4): a = int(r.uniform(.02, .9) * w); b = int(r.uniform(.25, .55) * h); lw, lh = int(r.uniform(34, 52)), int(r.uniform(80, 120)); P = papiro(lw, min(lh, h - b), 30 + k, .3); P, l = escrita(P, np.zeros(P.shape[:2]), 6, lw - 6, 4, P.shape[0], r, True, 22); fim = min(a + lw, w); C[b:b + P.shape[0], a:fim] = P[:, :fim - a]; C[b:b + P.shape[0], a:a + 2] *= .4; C[b + P.shape[0] - 2:b + P.shape[0], a:fim] *= .4
    m = np.clip((v - .955) / .02, 0, 1) * np.ones((1, w)); C = C * (1 - m[..., None]) + D.VERM * m[..., None]; luz = np.maximum(luz, .5 * m); q = np.clip((.10 - v) / .02, 0, 1) * np.ones((1, w)); C = C * (1 - .85 * q[..., None]) + A(24, 14, 50) * .85 * q[..., None]; return np.dstack([C, 24 + 215 * luz])
def pinta_lamina():
    """Bico de cálamo: metal negro, fenda no meio e fio aceso."""
    f = Folha(61); crosta(f, 24, .5); bo = np.minimum(f.x, 1 - f.x); f.aceso(np.clip((.085 - bo) / .02, 0, 1), .02); f.aceso(f.m(gomo([(.5, .30), (.5, .65), (.5, 1.)], .035, .02)), .012); f.aceso(f.m(bola((.5, .30), .075, .6)), .012); return tira(f, 'lamina')
def pinta_cabo():
    _, _, w, h = REG['cabo']; r = np.random.default_rng(4); v = np.linspace(0, 1, h)[:, None]; fi = nd.gaussian_filter(r.random((h, w)), (30, 1.5)); fi = (fi - fi.min()) / np.ptp(fi); no = np.exp(-((np.mod(v * 5, 1) - .5) / .035)**2); C = A(58, 40, 44) + fi[..., None] * A(76, 56, 34); C = C * (1 - .6 * no[..., None]); return np.dstack([C, np.full((h, w), 24.)])
def atlas():
    img = np.zeros((T, T, 4)); _, _, w, h = REG['breu']
    for q, p in dict(torso=pinta_torso(), casca=pinta_casca(), placa=pinta_placa(), faixa=pinta_faixa(), tira=pinta_tira(), manto=cerdas_tex('manto', 3, .16, .90), palha=pinta_palha(), lamina=pinta_lamina(), cabo=pinta_cabo(), breu=np.dstack([np.ones((h, w, 1)) * A(9, 6, 20), np.full((h, w), 24.)])).items(): x, y, w, h = REG[q]; img[y:y + h, x:x + w] = p
    x, y, w, h = REG['aceso']; img[y:y + h, x:x + w] = (*D.FOGO, 170); i = nd.distance_transform_edt(img[..., 3] == 0, return_distances=False, return_indices=True); return Image.fromarray(np.clip(img[i[0], i[1]], 0, 255).astype('u1'), 'RGBA')

# ------------------------------------------------------------------ malha
def cadeia(u, ossos, cortes, macio=.10):
    w = {}; resto = np.ones(len(u))
    for k in range(len(ossos) - 1, 0, -1): s = np.clip((u - cortes[k]) / macio * .5 + .5, 0, 1); s = s * s * (3 - 2 * s); w[ossos[k]] = resto * s; resto = resto * (1 - s)
    w[ossos[0]] = resto; return w
def junta(a, b, k):
    r = {n: v * (1 - k) for n, v in a.items()}
    for n, v in b.items(): r[n] = r.get(n, 0) + v * k
    return r
class Corpo:
    def __init__(s): s.q = []
    def poe(s, P, F, uv, pele, traco=.9, livre=0.): s.q.append((P, F, uv, pele, traco, livre))
    def fio(s, pts, raios, lados, q, pele, chato=(1, 1), up=(0, 0, 1), v=(0, 1), u=(0, 1), traco=.7, livre=0.):
        P, N, F, uv = tubo(np.asarray(pts, float), np.asarray(raios, float), lados, chato, up); t = uv[:, 1]; s.poe(P, F, reg(q, np.stack([u[0] + (u[1] - u[0]) * uv[:, 0], v[0] + (v[1] - v[0]) * t], 1)), pele(t) if callable(pele) else pele, traco, livre * t**1.5 if livre else 0.); return P
    def fita(s, c, n, larg, pele, coluna, v=(0, 1), traco=.6, livre=.4, q='tira', rasga=1):
        """Tira de papel de duas faces: `c` = linha do meio, `n` = para onde ela olha; a ponta acaba rasgada."""
        c = np.asarray(c, float); m = len(c); t = np.linspace(0, 1, m); d = uni(np.gradient(c, axis=0)); la = uni(np.cross(d, np.broadcast_to(n, c.shape))); w = np.broadcast_to(larg, (m,)) / 2; e = np.stack([c - la * w[:, None], c + .012 * np.cross(la, d), c + la * w[:, None]], 1)
        if rasga: e[-1, 0] += d[-1] * w[-1] * .9; e[-1, 1] -= d[-1] * w[-1] * .5; e[-1, 2] += d[-1] * w[-1] * .3
        uv = np.stack(np.broadcast_arrays((coluna + A(.06, .5, .94))[None] / 4, (v[0] + (v[1] - v[0]) * t)[:, None]), -1).reshape(-1, 2); P = e.reshape(-1, 3); i = (np.arange(m - 1)[:, None] * 3 + np.arange(2)[None]).ravel(); F = np.vstack([np.stack([i, i + 3, i + 1], 1), np.stack([i + 1, i + 3, i + 4], 1)]); N = np.cross(la, d); lv = livre * np.repeat(t, 3)**1.4; pe = pele(np.repeat(t, 3))
        fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]).sum(0); F = F if fn @ N.sum(0) > 0 else F[:, ::-1]
        for k, G in ((1, F), (-1, F[:, ::-1])): s.poe(P + np.repeat(N, 3, 0) * .004 * k, G, reg(q, uv), pe, traco, lv)

def corpo():
    c = Corpo(); r = np.random.default_rng(12)
    # ---- tronco magro, costelas para fora, cintura de quem não bebe há cem anos
    Y = A(1.76, 1.72, 1.66, 1.58, 1.48, 1.38, 1.27, 1.17, 1.08, 1.00, .94); W = interp(Y, [(.94, .07, .06), (1.00, .150, .110), (1.08, .160, .115), (1.17, .125, .092), (1.27, .130, .098), (1.38, .205, .150), (1.48, .250, .172), (1.58, .262, .156), (1.66, .175, .110), (1.72, .070, .068), (1.76, .062, .062)]); n = 8; a = np.linspace(-np.pi / 2, np.pi / 2, n + 1)
    for fr in (1, 0):
        sn, cs = np.sin(a), np.cos(a); P = np.stack([W[:, :1] * np.sign(sn) * np.abs(sn)**.86, np.repeat(Y[:, None], n + 1, 1), W[:, 1:] * np.abs(cs)**.80 * (1 if fr else -1)], -1); X = W[:, :1] * (sn + .5 * (a - sn)); m = n + 1; i = (np.arange(len(Y) - 1)[:, None] * m + np.arange(n)[None]).ravel(); F = np.vstack([np.stack([i, i + m, i + 1], 1), np.stack([i + 1, i + m, i + m + 1], 1)]); F = F if fr else F[:, ::-1]; y = P[..., 1]; c.poe(P.reshape(-1, 3), F, reg('torso', np.stack([.5 + X / LT, (1.76 - y) / AT], -1).reshape(-1, 2)), cadeia(1.76 - y.ravel(), ['peito', 'tronco', 'quadril'], (0, .42, .64), .16), 1.)
    c.fio(np.stack([0 * Y[:5], A(1.13, 1.12, 1.07, 1.02, 1.01), 0 * Y[:5]], 1), A(.12, .172, .180, .172, .12), 10, 'casca', 'quadril', (1., .74), (0, 0, 1), u=(0, .6), v=(.1, .3), traco=1.); c.fio(A((0, 1.075, .10), (.02, 1.07, .155)), A(.055, .055), 8, 'aceso', 'quadril', (1, 1), (0, 1, 0), traco=.6)
    # ---- cabeça: um vulto liso, com um único corte aceso na altura dos olhos
    Y2 = A(1.70, 1.74, 1.80, 1.88, 1.96, 2.02, 2.05); R2 = A(.055, .080, .104, .118, .108, .07, .01); c.fio(np.stack([0 * Y2, Y2, .03 + .02 * np.sin((Y2 - 1.7) * 8)], 1), R2, 10, 'breu', 'cabeca', (.92, 1.05), (0, 0, 1), traco=1.); t = np.linspace(-1, 1, 7); c.fio(np.stack([.095 * t, 1.855 + .012 * t, .03 + .128 * np.sqrt(1 - (t * .74)**2) + .006], 1), .021 * (1 - t**4) + .002, 5, 'aceso', 'cabeca', (1., .5), (0, 1, 0), traco=0)
    for k, (y, g) in enumerate(((1.755, .3), (1.80, -.2))): a = np.linspace(-2.9, 2.9, 12); c.fita(np.stack([np.sin(a) * .118, y + .02 * np.sin(a * 2 + g), .035 + np.cos(a) * .122], 1), np.stack([np.sin(a), 0 * a, np.cos(a)], 1), .055, lambda t: {'cabeca': np.ones(len(t))}, k + 1, livre=0., rasga=0)      # a boca amarrada
    # ---- chapéu (superfície à parte): cone largo, beirada comida, e as páginas penduradas nele
    H = Corpo(); nn, mm = 28, 7; th = np.linspace(0, 2 * np.pi, nn + 1); ro = np.linspace(0, 1, mm); ru = 1 + .045 * np.interp(th, np.linspace(0, 2 * np.pi, 15), np.r_[g := r.uniform(-1, 1, 14), g[0]]); alt = lambda q: 2.24 - .40 * q**.80 + .035 * np.sin(q * np.pi)
    for lado in (1, -1): P = np.stack([np.sin(th)[None] * ro[:, None] * R_CH * ru[None]**(ro[:, None] * 3), np.repeat(alt(ro)[:, None], nn + 1, 1) - (.018 if lado < 0 else 0) + .02 * ro[:, None]**2 * np.sin(th * 3)[None], .03 + np.cos(th)[None] * ro[:, None] * R_CH * ru[None]**(ro[:, None] * 3)], -1); m = nn + 1; i = (np.arange(mm - 1)[:, None] * m + np.arange(nn)[None]).ravel(); F = np.vstack([np.stack([i, i + m, i + 1], 1), np.stack([i + 1, i + m, i + m + 1], 1)]); fn = np.cross(P.reshape(-1, 3)[F[:, 1]] - P.reshape(-1, 3)[F[:, 0]], P.reshape(-1, 3)[F[:, 2]] - P.reshape(-1, 3)[F[:, 0]]).sum(0); F = F if fn[1] * lado > 0 else F[:, ::-1]; H.poe(P.reshape(-1, 3), F, reg('palha' if lado > 0 else 'breu', np.stack(np.broadcast_arrays(th[None] / 2 / np.pi, ro[:, None]), -1).reshape(-1, 2)), 'chapeu', 1.)
    H.fio(A((0, 2.20, .03), (0, 2.26, .03), (0, 2.33, .03), (0, 2.35, .03)), A(.085, .075, .05, .004), 8, 'manto', 'chapeu', traco=1.)
    for k, ang in enumerate(VEU):
        for j, da in enumerate((-13, 14)): b = np.radians(ang + da); u = np.linspace(0, 1, 5); L_ = r.uniform(.12, .30) if k == 4 else r.uniform(.22, .46); H.fita(np.stack([no_veu(ang + da, 0) - A(0, L_ * q, 0) for q in u]), (np.sin(b), 0, np.cos(b)), .085, lambda t, k=k: {'chapeu': np.clip(1 - t * 5, 0, 1), f'veu_{k}': 1 - np.clip(1 - t * 5, 0, 1)}, (k + j) % 4, (r.uniform(0, .15), .98), livre=.35)
    # ---- saia: tiras de página por fora, cerdas de tinta por dentro
    an = np.sort(A(*SAIA) % 360); ordem = np.argsort(A(*SAIA) % 360)
    def pele_saia(g, comp):
        g = g % 360; k = int(np.searchsorted(an, g) - 1) % 7; a0 = an[k]; a1 = an[(k + 1) % 7] + (360 if k == 6 else 0); g2 = g if g >= a0 else g + 360; m = float(np.clip((g2 - a0) / (a1 - a0), 0, 1)); f = lambda q: (lambda t: cadeia(t * comp, [f'manto_{ordem[q]}_{j}' for j in range(2)], U_SAIA, .22)); return lambda t: junta(f(k)(t), f((k + 1) % 7)(t), m)
    for j in range(10): g = 36 * j + r.uniform(-7, 7) + 12; comp = r.uniform(.62, .98); u = np.linspace(0, 1, 7); q = na_saia(g + 5 * np.sin(u * 3 + j) * u, u * comp, 1.08); b = np.radians(g); c.fita(q, (np.sin(b), .12, np.cos(b)), .112 - .02 * u, pele_saia(g, comp), int(r.integers(4)), (0, 1), livre=.35)
    for j in range(14): g = 360 * j / 14 + r.uniform(-4, 4); comp = r.uniform(.84, 1.04); u = np.linspace(0, 1, 6); b = np.radians(g); w0 = r.uniform(0, .5); c.fio(na_saia(g, u * comp, .97), (.072 + .03 * np.sin(np.pi * np.minimum(u, .8))) * np.clip((1 - u) / .3, 0, 1)**.6 + .003, 5, 'manto', pele_saia(g, comp), (1., .32), (np.sin(b), .2, np.cos(b)), u=(w0, w0 + .4), livre=.3)
    # ---- as três bandas compridas das costas
    for k in range(3):
        for e, (la, dy) in enumerate(((.17, 0.), (.11, .05))): u = np.linspace(0, 1, 9); q = na_banda(k, u * (1. - .18 * e)) + A(.05 * e * (1 if k < 1 else -1), dy, .03 * e); c.fita(q, (0, .35, -1), la * (1 - .25 * u), lambda t, k=k: cadeia(t, [f'banda_{k}_{j}' for j in range(3)], U_BANDA, .16), (k * 2 + e) % 4, livre=.5)
    # ---- tinteiro vazio na cintura
    q = A((.20, 1.02, .10), (.205, .985, .11), (.21, .95, .115), (.22, .90, .12), (.23, .82, .12), (.235, .765, .12), (.235, .755, .12)); c.fio(q, A(.02, .034, .030, .058, .078, .055, .004), 9, 'casca', 'cabaca', u=(.6, 1.), v=(.4, .9), traco=1.); c.fio(q[2:4] + A(0, .012, 0), A(.036, .040), 8, 'aceso', 'cabaca', traco=.5)
    for l, s in (('L', 1), ('R', -1)):
        sh, el, ma = POS[f'braco_{l}'], POS[f'ante_{l}'], POS[f'mao_{l}']; b, f_, m_ = f'braco_{l}', f'ante_{l}', f'mao_{l}'
        q = curva(np.vstack([sh + A(-s * .08, .03, 0), sh, (sh + el) / 2 + A(s * .02, .015, 0), el + A(s * .008, 0, -.012), (el + ma) / 2 + A(s * .02, 0, 0), ma]), 10); c.fio(q, A(.088, .104, .098, .080, .068, .070, .082, .076, .058, .046), 7, 'faixa', lambda t, b=b, f_=f_, l=l: cadeia(t, [f'ombro_{l}', b, f_], (0, .10, .53), .14), u=(0, 1), v=(.02, .98), traco=1.)
        # ombreira de três lâminas (sode)
        for k in range(3): w0, w1 = .215 + .022 * k, .235 + .022 * k; y0 = .075 - .125 * k; a = np.linspace(-1.15, 1.15, 6); P = np.stack([np.stack([s * (np.cos(a) * (.120 + .030 * k + .035 * e)), y0 - .155 * e + 0 * a, np.sin(a) * (w0 if e == 0 else w1)], 1) for e in (0, 1)]) + sh + A(s * .02, 0, 0); G = np.vstack([np.stack([np.arange(5), np.arange(5) + 6, np.arange(5) + 1], 1), np.stack([np.arange(5) + 1, np.arange(5) + 6, np.arange(5) + 7], 1)]); P = P.reshape(-1, 3); uv = reg('placa', np.stack(np.broadcast_arrays(np.linspace(0, 1, 6)[None], A(0, 1)[:, None]), -1).reshape(-1, 2)); fn = np.cross(P[G[:, 1]] - P[G[:, 0]], P[G[:, 2]] - P[G[:, 0]]).sum(0); G = G if fn[0] * s > 0 else G[:, ::-1]; pl = {f'ombro_{l}': .72 - .2 * k, b: .28 + .2 * k}; c.poe(P, G, uv, pl, 1.); c.poe(P * 1., G[:, ::-1], reg('breu', np.full((12, 2), .5)), pl, 0.)
        # mão: punho fechado com três dedos em gancho
        c.fio(ma + A((0, .05, 0), (0, .02, 0), (0, -.03, .005), (0, -.075, .01), (0, -.09, .01)), A(.036, .052, .058, .046, .01), 7, 'casca', m_, u=(0, .5), v=(.3, .6), traco=1.); [c.fio(ma + A((-s * .03, -.03 + dz, .03), (-s * .055, -.05 + dz, .065), (s * .01, -.06 + dz, .085), (s * .045, -.05 + dz, .06)), A(.018, .019, .017, .004), 4, 'casca', m_, u=(.2, .5), v=(.1, .5), traco=.8) for dz in (.035, .0, -.035)]
        co, ca, pe = POS[f'coxa_{l}'], POS[f'canela_{l}'], POS[f'pe_{l}']; q = curva(np.vstack([co + A(0, .05, 0), (co + ca) / 2 + A(0, 0, .012), ca, (ca + pe) / 2 + A(0, 0, -.018), pe + A(0, -.01, 0)]), 8); c.fio(q, A(.108, .110, .092, .070, .068, .076, .058, .050), 7, 'faixa', lambda t, l=l: cadeia(t, [f'coxa_{l}', f'canela_{l}'], (0, .52), .16), u=(.1, 1.), v=(.95, .05), traco=1.)
        b0 = pe * [1, 0, 1]; P = c.fio(b0 + A((0, .068, -.075), (0, .072, -.065), (0, .074, .0), (0, .060, .09), (0, .044, .17), (0, .032, .225), (0, .030, .235)), A(.02, .054, .062, .058, .054, .034, .008), 7, 'casca', f'pe_{l}', (1.05, .86), (0, 1, 0), u=(.0, .4), v=(.3, .8), traco=1.); c.q[-1][0][:, 1] = np.maximum(P[:, 1], .004)
    # ---- o cálamo: vara de caniço com um bico de pena na ponta (para baixo, no repouso)
    e = lambda y, dx=0., dz=0.: MAO + A(dx, y, dz); c.fio(np.array([e(v) for v in (.80, .79, .4, -.1, -.7, -1.22, -1.26)]), A(.006, .024, .027, .028, .028, .032, .03), 7, 'cabo', 'arma', traco=1.); [c.fio(np.array([e(v), e(v - .05)]), A(.036, .036), 7, 'aceso', 'arma', traco=.5) for v in (-1.14, .60)]
    y = A(-1.20, -1.27, -1.36, -1.47, -1.60, -1.74, -1.86); w = A(.030, .058, .092, .098, .074, .036, .002); g = A(.030, .040, .038, .028, .020, .012, .002); 
    for lado in (1, -1):
        P = np.stack([np.stack([MAO[0] + w * k, MAO[1] + y, MAO[2] + lado * g * (1 - abs(k))**.7], 1) for k in (-1, -.55, 0, .55, 1)], 1).reshape(-1, 3); i = (np.arange(6)[:, None] * 5 + np.arange(4)[None]).ravel(); F = np.vstack([np.stack([i, i + 5, i + 1], 1), np.stack([i + 1, i + 5, i + 6], 1)]); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]).sum(0); F = F if fn[2] * lado > 0 else F[:, ::-1]; c.poe(P, F, reg('lamina', np.stack(np.broadcast_arrays(A(0, .23, .5, .77, 1)[None], np.linspace(0, 1, 7)[:, None]), -1).reshape(-1, 2)), 'arma', 1.)
    for k, (dx, L_) in enumerate(((.035, .34), (-.03, .26), (.0, .42))): u = np.linspace(0, 1, 5); c.fita(np.stack([MAO + A(dx + dx * 2 * q, -1.12 + .02 * k + L_ * q * .9, .045 + .10 * q) for q in u]), (0, 0, 1), .05, lambda t: {'arma': np.ones(len(t))}, k, livre=1.)
    return c, H

def malha(c):
    V = np.vstack([q[0] for q in c.q]); F = np.vstack([q[1] + b for q, b in zip(c.q, np.cumsum([0] + [len(q[0]) for q in c.q]))]); M0 = Malha(O); [M0.soma(q[0], q[1], q[2], q[3]) for q in c.q]; return V, F, np.vstack(M0.n)
def faz(pasta, com_anim=True):
    c, H = corpo(); os.makedirs(pasta, exist_ok=True); atlas().save(os.path.join(pasta, 'sedento_cor.png'), optimize=True); sup = []
    for nome, q in (('tinta', c), ('chapeu', H)):
        V, F, N = malha(q); ao = np.clip(oclusao(V, N, V[F], 40, .30) * 1.25, 0, 1); M = Malha(O); k = 0
        for p in q.q: M.soma(p[0], p[1], p[2], p[3], ao=ao[k:k + len(p[0])], traco=p[4], livre=p[5]); k += len(p[0])
        sup.append((nome, M)); print(nome, len(F), 'triângulos', len(V), 'vértices', V.min(0).round(2), V.max(0).round(2))
    an = None
    if com_anim: import sedento_anim; an = sedento_anim.todas(O, PONTAS)
    grava_glb(os.path.join(pasta, 'sedento.glb'), sup, O, an, 'sedento'); print(len(O), 'ossos')
    # o chapéu solto, que voa quando ele o perde: a mesma malha, sem ossos, com o centro na copa
    M = Malha(); [M.soma(p[0] - A(0, 1.95, .03), p[1], p[2], ao=1., traco=p[4], livre=p[5]) for p in H.q]; grava_glb(os.path.join(pasta, 'sedento_chapeu.glb'), [('chapeu', M)], nome='chapeu')
if __name__ == '__main__': faz(sys.argv[1], '--sem-anim' not in sys.argv)
