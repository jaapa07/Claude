"""Skarde, o Berserker Rubro, em 3D (id "caligrafo"), do desenho 3 de desenhos.py: guerreiro sem rosto, cabeça e mãos de pincel, manto de cerdas, espiral no peito.
Um material, uma textura de 1024 (alfa = brilho), esqueleto e movimentos (caligrafo_anim.py). O tom (vermelhão ou brasa) é do sombreador, não da textura.
uso: PYTHONPATH=.. python3 caligrafo.py <pasta de saída> [--sem-anim]"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import desenhos as D
from desenhos import A, S, Folha, gomo, bola, espiral, fecha
from malha import Malha, grava_glb, curva, interp, uni
from sakray import oclusao
from tinteiro import tubo
D.VERM, D.FOGO, D.OURO = A(206, 26, 16), A(224, 34, 18), A(244, 56, 32)     # vermelhão: o miolo aceso não chega a laranja; quem quer brasa muda o veio no sombreador
T = 1024
REG = dict(torso=(0, 0, 440, 480), manto=(448, 0, 220, 480), mao=(676, 0, 180, 480), topete=(864, 0, 160, 480), elmo=(0, 488, 500, 240), placa=(508, 488, 260, 260), casca=(0, 736, 500, 280), aceso=(780, 488, 64, 64), aba=(780, 560, 240, 300))
def reg(q, uv): x, y, w, h = REG[q]; return np.stack([x + 1.5 + np.clip(uv[:, 0], 0, 1) * (w - 3), y + 1.5 + np.clip(uv[:, 1], 0, 1) * (h - 3)], 1) / T

# ------------------------------------------------------------------ ossos (posição de repouso; +Z = frente, +X = esquerda dele)
MANTO = [62, 108, 156, -156, -108, -62]                                       # ângulo de cada cadeia do manto, a partir da frente
def no_manto(ang, u, f=1.):
    """Um ponto do manto: preso nos ombros, aberto embaixo."""
    a = np.radians(ang); r = np.interp(u, (0, .12, .45, 1), (.26, .37, .50, .80)) * f; y = np.interp(u, (0, .12, .45, 1), (1.99, 1.90, 1.30, .07)); return np.stack([np.sin(a) * r * 1.12, y + 0 * r, np.cos(a) * r * .80 - .05 - .10 * np.asarray(u)], -1)
U_MANTO = (.06, .36, .68)
O = [('raiz', None, (0, 0, 0)), ('quadril', 'raiz', (0, 1.20, 0)), ('tronco', 'quadril', (0, 1.40, 0)), ('peito', 'tronco', (0, 1.68, 0)), ('cabeca', 'peito', (0, 2.03, .03)), ('topete_0', 'cabeca', (0, 2.36, .01)), ('topete_1', 'topete_0', (-.05, 2.58, -.02)), ('topete_2', 'topete_1', (.055, 2.80, -.07))]
for l, s in (('L', 1), ('R', -1)):
    O += [(f'ombro_{l}', 'peito', (s * .27, 1.92, 0)), (f'braco_{l}', f'ombro_{l}', (s * .46, 1.86, 0)), (f'ante_{l}', f'braco_{l}', (s * .80, 1.39, -.05)), (f'mao_{l}', f'ante_{l}', (s * .87, .86, .05)), (f'cerda_{l}_0', f'mao_{l}', (s * .87, .72, .05)), (f'cerda_{l}_1', f'cerda_{l}_0', (s * .87, .47, .05)), (f'cerda_{l}_2', f'cerda_{l}_1', (s * .87, .23, .05)),
          (f'coxa_{l}', 'quadril', (s * .16, 1.14, 0)), (f'canela_{l}', f'coxa_{l}', (s * .18, .63, .04)), (f'pe_{l}', f'canela_{l}', (s * .19, .13, -.03)), (f'aba_{l}', 'quadril', (s * .13, 1.10, .15))]
for k, a in enumerate(MANTO): O += [(f'manto_{k}_{j}', 'peito' if j == 0 else f'manto_{k}_{j - 1}', tuple(no_manto(a, U_MANTO[j]))) for j in range(3)]
O += [('rabo_0', 'quadril', (0, 1.08, -.10)), ('rabo_1', 'rabo_0', (0, .62, -.16))]
POS = {b[0]: A(*b[2]) for b in O}
PONTAS = {'topete_2': (-.03, 3.08, -.16), 'cerda_L_2': (.87, .0, .05), 'cerda_R_2': (-.87, .0, .05), 'aba_L': (.12, .56, .19), 'aba_R': (-.12, .56, .19), 'rabo_1': (0, .14, -.24), **{f'manto_{k}_2': tuple(no_manto(a, 1.)) for k, a in enumerate(MANTO)}}

# ------------------------------------------------------------------ pintura
def crosta(f, n, forca=1.):
    """O corpo: facetas quase pretas com veios de vermelhão."""
    r = f.r; p = r.random((n, 2)); t0 = r.random(n); k, i = cKDTree(p).query(np.stack([f.x.ravel() + .025 * (f.n1.ravel() - .5), f.y.ravel()], 1), k=2); t = t0[i[:, 0]].reshape(S, S); bo = (k[:, 1] - k[:, 0]).reshape(S, S); C = A(15, 8, 14) + (t[..., None]**1.6) * A(78, 15, 20); v = np.exp(-(bo / .0030)**2) * (t > .52) * forca; f.C = C + v[..., None] * A(200, 30, 14); f.a[:] = 1; f.luz = .42 * v
def tira(f, q, prop=None):
    x, y, w, h = REG[q]; im = np.dstack([f.C, 24 + 215 * np.clip(f.luz, 0, 1)]); im[..., 3] = 24 + (im[..., 3] - 24) * .62; return np.asarray(Image.fromarray(np.clip(im, 0, 255).astype('u1'), 'RGBA').resize((w, h), Image.LANCZOS), float)
LT, AT = 1.10, 1.20                                                            # o desenho do peito cobre 1,10 m x 1,20 m; topo em y = 2,06
tx = lambda x, y: (.5 + x / LT, (2.06 - y) / AT)
def pinta_torso():
    f = Folha(12); crosta(f, 62); M = lambda p: [tx(*q) for q in p]; e = AT / LT
    a = np.linspace(-.5, 2.05 * 2 * np.pi - .5, 130); r = .185 * np.linspace(1, .10, 130); c = np.stack([np.cos(a) * r, 1.665 - np.sin(a) * r], 1); w = np.linspace(.050, .012, 130) / 2; t = uni(np.gradient(c, axis=0)); n = np.stack([-t[:, 1], t[:, 0]], 1); f.aceso(f.m(M(np.vstack([c + n * w[:, None], (c - n * w[:, None])[::-1]]))), .013)
    for p in ([(.02, 1.44), (-.035, 1.26), (.03, 1.06)], [(-.165, 1.50), (-.12, 1.28), (-.17, 1.08)], [(.165, 1.50), (.125, 1.28), (.175, 1.08)]): f.aceso(f.m(gomo(M(p), .040, .006)), .012)
    return tira(f, 'torso')
def pinta_elmo():
    """Sem rosto: uma pincelada só atravessa a máscara, como quem riscou a cara fora."""
    f = Folha(21); crosta(f, 46, .8); f.aceso(f.m(gomo([(.395, .20), (.47, .33), (.54, .43), (.625, .56)], .010, .016, meio=3.6)), .012); f.aceso(f.m([(0, .035), (1, .035), (1, .085), (0, .085)]), .008); return tira(f, 'elmo')
def pinta_placa():
    f = Folha(33); crosta(f, 26); r = np.hypot(f.x - .5, f.y - .5); f.aceso(np.clip(1 - np.abs(r - .455) / .020, 0, 1), .012); f.aceso(f.m(gomo([(.30, .66), (.42, .40), (.70, .33)], .012, .006, meio=3.)), .010); return tira(f, 'placa')
def pinta_aba():
    f = Folha(37); crosta(f, 30); d = np.minimum(np.abs(f.x - .5) , 1); m = np.clip((np.abs(f.x - .5) - (.5 - .055)) / .015, 0, 1); f.aceso(m, .012); f.aceso(f.m(gomo([(.5, .10), (.46, .45), (.52, .80)], .05, .008)), .012); return tira(f, 'aba')
def pinta_casca(): f = Folha(41); crosta(f, 90); return tira(f, 'casca')
def cerdas_tex(q, semente, quente, ponta, miolo=0.):
    """Cerdas ao comprido (v = 0 na raiz). `quente`: quantos fios são de tinta; `ponta`: de onde em diante a cerda está molhada; `miolo`: risca acesa no meio."""
    _, _, w, h = REG[q]; r = np.random.default_rng(semente); u = np.linspace(0, 1, h)[:, None]; s = np.linspace(0, 1, w)[None]
    fio = nd.gaussian_filter1d(r.random(w), .8, mode='wrap'); fio = (fio - fio.min()) / np.ptp(fio); q2 = nd.gaussian_filter1d(r.random(w), .75, mode='wrap'); lim = np.quantile(q2, 1 - quente); ini = nd.gaussian_filter1d(r.random(w), 1., mode='wrap'); C = A(16, 8, 14) + fio[None, :, None] * A(62, 14, 20) * np.ones((h, 1, 1)); m = ((q2 > lim)[None] & (u > (ini[None] - .35) * 1.2)).astype(float) * (.80 + .20 * np.sin(u * 9 + fio[None] * 30))
    seca = nd.gaussian_filter1d(r.random(w), 1.4, mode='wrap'); seca = (seca - seca.min()) / np.ptp(seca); mo = np.clip((u - ponta - .30 * (seca[None] - .5)) / .07, 0, 1) * (fio[None] > .20); brilho = .20 * m + .50 * mo; k = np.maximum(m * .9, mo)
    cor = D.VERM + (D.FOGO - D.VERM) * mo[..., None]; C = C * (1 - k[..., None]) + cor * (.72 + .28 * fio[None, :, None]) * k[..., None]
    if miolo: lar = miolo * (1 - .80 * u); z = np.clip((lar - np.abs(s - .5 - .06 * np.sin(u * 5)) + .05 * (seca[None] - .5)) / .03, 0, 1); C = C * (1 - z[..., None]) + D.FOGO * z[..., None]; brilho = np.maximum(brilho, .30 * z)
    return np.dstack([np.clip(C, 0, 255), 24 + 215 * np.clip(brilho, 0, 1)])
def atlas():
    img = np.zeros((T, T, 4))
    for q, p in dict(torso=pinta_torso(), elmo=pinta_elmo(), placa=pinta_placa(), aba=pinta_aba(), casca=pinta_casca(), manto=cerdas_tex('manto', 3, .20, .93), mao=cerdas_tex('mao', 5, .46, .74), topete=cerdas_tex('topete', 8, .40, .86, .085)).items(): x, y, w, h = REG[q]; img[y:y + h, x:x + w] = p
    x, y, w, h = REG['aceso']; img[y:y + h, x:x + w] = (*D.FOGO, 170); i = nd.distance_transform_edt(img[..., 3] == 0, return_distances=False, return_indices=True); return Image.fromarray(np.clip(img[i[0], i[1]], 0, 255).astype('u1'), 'RGBA')

# ------------------------------------------------------------------ malha
def cadeia(u, ossos, cortes, macio=.10):
    """Pesos ao longo de uma cadeia: o osso k manda de cortes[k] até cortes[k+1]."""
    w = {}; resto = np.ones(len(u))
    for k in range(len(ossos) - 1, 0, -1): s = np.clip((u - cortes[k]) / macio * .5 + .5, 0, 1); s = s * s * (3 - 2 * s); w[ossos[k]] = resto * s; resto = resto * (1 - s)
    w[ossos[0]] = resto; return w
def junta(a, b, k):                                                             # mistura duas peles
    r = {n: v * (1 - k) for n, v in a.items()}
    for n, v in b.items(): r[n] = r.get(n, 0) + v * k
    return r
class Corpo:
    def __init__(s): s.q = []
    def poe(s, P, F, uv, pele, traco=.9, livre=0.): s.q.append((P, F, uv, pele, traco, livre))
    def fio(s, pts, raios, lados, q, pele, chato=(1, 1), up=(0, 0, 1), v=(0, 1), u=(0, 1), traco=.7, livre=0.):
        P, N, F, uv = tubo(pts, raios, lados, chato, up); t = uv[:, 1]; s.poe(P, F, reg(q, np.stack([u[0] + (u[1] - u[0]) * uv[:, 0], v[0] + (v[1] - v[0]) * t], 1)), pele(t) if callable(pele) else pele, traco, livre * t**1.5 if livre else 0.); return P

def corpo():
    c = Corpo(); r = np.random.default_rng(12)
    # ---- tronco: largo nos ombros, fino na cintura, como no desenho
    Y = A(2.055, 2.02, 1.965, 1.88, 1.76, 1.62, 1.48, 1.36, 1.24, 1.12, 1.02, .97); W = interp(Y, [(.97, .10, .08), (1.02, .24, .165), (1.12, .275, .185), (1.30, .255, .165), (1.45, .275, .172), (1.62, .355, .215), (1.78, .425, .245), (1.90, .425, .215), (1.97, .28, .16), (2.03, .125, .115), (2.06, .10, .10)])
    n = 9; a = np.linspace(-np.pi / 2, np.pi / 2, n + 1)
    for frente in (1, 0):
        sn, cs = np.sin(a), np.cos(a); P = np.stack([W[:, :1] * np.sign(sn) * np.abs(sn)**.86, np.repeat(Y[:, None], n + 1, 1), W[:, 1:] * np.abs(cs)**.80 * (1 if frente else -1)], -1); X = W[:, :1] * (sn + .55 * (a - sn)); y = P[..., 1]; i = (np.arange(len(Y) - 1)[:, None] * (n + 1) + np.arange(n)[None]).ravel(); m = n + 1; F = np.vstack([np.stack([i, i + m, i + 1], 1), np.stack([i + 1, i + m, i + m + 1], 1)]); F = F if frente else F[:, ::-1]
        uv = reg('torso', np.stack([.5 + X / LT, (2.06 - y) / AT], -1).reshape(-1, 2)) if frente else reg('casca', np.stack([.5 + X * .8, (2.06 - y) * .8], -1).reshape(-1, 2)); c.poe(P.reshape(-1, 3), F, uv, cadeia(2.1 - y.ravel(), ['peito', 'tronco', 'quadril'], (0, .50, .78), .18))
    # ---- elmo: um balde sem rosto, mais largo em cima
    Y = A(1.985, 2.00, 2.06, 2.14, 2.24, 2.33, 2.365, 2.37); W = interp(Y, [(1.985, .03, .03), (2.00, .085, .09), (2.06, .165, .175), (2.14, .212, .222), (2.24, .240, .240), (2.33, .262, .250), (2.365, .235, .225), (2.37, .12, .12)]); n = 14; a = np.linspace(-np.pi, np.pi, n + 1); P = np.stack([W[:, :1] * np.sin(a), np.repeat(Y[:, None], n + 1, 1) + .035 * np.cos(a) * np.where(Y[:, None] < 2.05, -1., 0.), W[:, 1:] * np.cos(a) + .03], -1); m = n + 1; i = (np.arange(len(Y) - 1)[:, None] * m + np.arange(n)[None]).ravel(); F = np.vstack([np.stack([i, i + 1, i + m], 1), np.stack([i + 1, i + m + 1, i + m], 1)]); c.poe(P.reshape(-1, 3), F, reg('elmo', np.stack([np.tile((a + np.pi) / 2 / np.pi, len(Y)), np.repeat((2.37 - Y) / .385, m)], 1)), 'cabeca', 1.)
    # ---- cabeça de pincel: o miolo e mechas em volta, em S
    es = curva(A((0, 2.33, .02), (-.075, 2.52, .0), (-.02, 2.68, -.04), (.075, 2.80, -.07), (.03, 2.95, -.12), (-.05, 3.12, -.17)), 11); u = np.linspace(0, 1, 11); pt = lambda t: cadeia(t, ['topete_0', 'topete_1', 'topete_2'], (0, .30, .60), .22); la = .205 * (1 + .22 * np.sin(np.pi * np.minimum(u * 1.7, 1))) * (1 - u**1.7) + .004; c.fio(es, la, 9, 'topete', pt, (.82, 1.), (1, 0, 0), livre=.5)
    for g, k, l, f in ((-70, .75, .10, .80), (62, .62, .10, .78), (140, .80, .09, .70), (205, .70, .10, .88), (15, .52, .085, .60)):
        b = np.radians(g); q = np.linspace(0, 1, 7); e = A(np.sin(b), 0, np.cos(b)); ce = np.stack([np.interp(q * f, u, es[:, j]) for j in range(3)], 1); c.fio(ce + np.outer(la[0] * k * (1 - .35 * q) + .10 * q**2.2, e) + np.outer(-.02 * q, A(0, 1, 0)), l * (1 - q**2) + .003, 5, 'topete', lambda t, f=f: pt(t * f), (1., .55), tuple(e), u=(.0, .34) if g > 0 else (.66, 1.), livre=.8)
    # ---- manto de cerdas: duas camadas de mechas e fios soltos na barra
    ch = [f'manto_{k}' for k in range(6)]; an = A(*MANTO) % 360
    def pele_manto(ang, comp):
        g = ang % 360; k = int(np.clip(np.searchsorted(an, g) - 1, 0, 4)); m = float(np.clip((g - an[k]) / (an[k + 1] - an[k]), 0, 1)); f = lambda q: (lambda t: cadeia(t * comp, [f'{ch[q]}_{j}' for j in range(3)], U_MANTO, .20)); return lambda t: junta(f(k)(t), f(k + 1)(t), m)
    fora = [(56, .93), (78, 1.), (99, .90), (121, 1.02), (143, .94), (165, 1.0), (187, .95), (209, 1.02), (231, .92), (253, 1.), (274, .92), (296, 1.), (306, .90)]; dentro = [(66, .80), (92, .86), (118, .80), (146, .88), (180, .84), (214, .88), (242, .80), (268, .86), (294, .80)]
    for lista, fr, l0, l1 in ((fora, 1., .105, .150), (dentro, .86, .10, .125)):
        for j, (g, comp) in enumerate(lista):
            u = np.linspace(0, 1, 8); gg = g + r.uniform(-3, 3) + 5 * np.sin(u * 4 + j) * u; q = no_manto(gg, u * comp, fr); b = np.radians(g); lar = (l0 + (l1 - l0) * np.sin(np.pi * np.minimum(u * .82, 1))) * np.clip((1 - u) / .30, 0, 1)**.62 + .003; w0 = r.uniform(0, .5); c.fio(q, lar, 6, 'manto', pele_manto(g, comp), (1., .30), (np.sin(b), .25, np.cos(b)), u=(w0, w0 + .5), livre=.30)
    for j in range(26):
        g = 56 + 250 * (j + .5) / 26 + r.uniform(-4, 4); u = np.linspace(0, 1, 4); ini, fim = r.uniform(.55, .66), r.uniform(1.0, 1.10); v = ini + (fim - ini) * u; b = np.radians(g); w0 = r.uniform(0, .9); c.fio(no_manto(g + r.uniform(-9, 9) * u**2, np.minimum(v, 1.04), 1.03 + .05 * u), A(.016, .019, .013, .002), 3, 'manto', (lambda t, g=g, i=ini, f=fim: pele_manto(g, 1.)(i + (f - i) * t)), (1., .6), (np.sin(b), .2, np.cos(b)), v=(.55, 1), u=(w0, w0 + .08), traco=.25, livre=.55)
    # rabo de cerdas entre as pernas e as duas abas em ponta
    for x, k in ((-.075, .92), (.075, 1.), (0, .84)): u = np.linspace(0, 1, 6); c.fio(np.stack([x * (1 + .5 * u), 1.10 - .98 * k * u, -.13 - .12 * u], 1), (.085 + .03 * np.sin(np.pi * u)) * np.clip((1 - u) / .35, 0, 1)**.6 + .003, 5, 'manto', lambda t, k=k: cadeia(t * k, ['rabo_0', 'rabo_1'], (0, .48), .2), (1., .4), (0, 0, -1), u=(.1 + x, .55 + x), livre=.3)
    for l, s in (('L', 1), ('R', -1)):
        u = np.linspace(0, 1, 6); c.fio(np.stack([s * (.135 - .02 * u), 1.17 - .64 * u, .13 + .075 * np.sin(np.pi * u * .7) + 0 * u], 1), A(.115, .135, .125, .095, .055, .004), 8, 'aba', lambda t, l=l: cadeia(t, ['quadril', f'aba_{l}'], (0, .16), .2), (1., .30), (0, 0, 1), traco=1.)
    # ---- braços, ombreiras, virolas e mãos de pincel
    for l, s in (('L', 1), ('R', -1)):
        sh, el, ma = POS[f'braco_{l}'], POS[f'ante_{l}'], POS[f'mao_{l}']; b, f_, m_ = f'braco_{l}', f'ante_{l}', f'mao_{l}'
        q = curva(np.vstack([sh + A(-s * .10, .03, 0), sh, (sh + el) / 2 + A(s * .035, .02, 0), el + A(s * .012, 0, -.015), (el + ma) / 2 + A(s * .035, 0, 0), ma]), 10); u = np.linspace(0, 1, 10); c.fio(q, A(.10, .118, .112, .100, .086, .082, .100, .094, .076, .066), 8, 'casca', lambda t, b=b, f_=f_, l=l: cadeia(t, [f'ombro_{l}', b, f_], (0, .10, .545), .14), u=(0, .55), v=(.02, .98), traco=1.)
        # braçadeira em bico no antebraço
        d = uni(ma - el); c.fio(el + np.outer((.03, .035, .20, .40, .405), d) + A(s * .012, 0, 0), A(.08, .125, .128, .096, .07), 8, 'casca', f_, u=(.5, 1.), v=(.2, .75), traco=1.)
        # ombreira: uma placa curva que cai para fora
        nn, mm = 9, 5; th = np.linspace(0, np.pi * 2, nn + 1); ro = np.linspace(0, 1, mm); P = []; uv = []
        for rr in ro:
            x = rr * np.cos(th); z = rr * np.sin(th); h = np.sqrt(1 - (rr * .93)**2) + 0 * x; loc = np.stack([x * .315, h * .185 - .060, z * .245], 1); an_ = np.radians(-30 * s); R = A((np.cos(an_), -np.sin(an_), 0), (np.sin(an_), np.cos(an_), 0), (0, 0, 1)); P.append(loc * [s, 1, 1] @ R.T + sh + A(-s * .015, .055, 0)); uv.append(np.stack([.5 + .485 * x, .5 + .485 * z], 1))
        P = np.vstack(P); k = nn + 1; i = (np.arange(mm - 1)[:, None] * k + np.arange(nn)[None]).ravel(); F = np.vstack([np.stack([i, i + 1, i + k], 1), np.stack([i + 1, i + k + 1, i + k], 1)]); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]).sum(0); F = F if fn[1] > 0 else F[:, ::-1]; F = np.vstack([F]); borda = P[-k:]; c.poe(P, F, reg('placa', np.vstack(uv)), f'ombro_{l}', 1.); cen = borda[:-1].mean(0); Q = np.vstack([borda, cen + A(0, .04, 0)]); c.poe(Q, np.array([(j + 1, j, k) if fn[1] > 0 else (j, j + 1, k) for j in range(nn)]), reg('casca', np.tile(A(.5, .5), (len(Q), 1))), f'ombro_{l}', .5)
        # virola de metal, anel aceso, cerdas
        y = ma[1]; e = lambda dy: ma + A(0, dy, 0); c.fio(np.array([e(v) for v in (.045, .04, -.05, -.115, -.12)]), A(.05, .080, .096, .118, .08), 9, 'casca', m_, u=(.1, .5), v=(.1, .35), traco=1.); c.fio(np.array([e(v) for v in (-.083, -.086, -.122, -.125)]), A(.09, .127, .131, .09), 9, 'aceso', m_, traco=.6)
        ps = lambda t, l=l: cadeia(t * .86, [f'cerda_{l}_{j}' for j in range(3)], (0, .29, .57), .16); u = np.linspace(0, 1, 7); c.fio(np.stack([ma[0] + 0 * u, y - .11 - .75 * u, ma[2] + 0 * u], 1), A(.105, .128, .140, .138, .118, .070, .004), 8, 'mao', ps, livre=.25)
        for j in range(9):
            g = 2 * np.pi * j / 9 + .2; L_ = r.uniform(.62, .80); u = np.linspace(0, 1, 5); ab = r.uniform(.10, .19); q = np.stack([ma[0] + np.sin(g) * (.088 + ab * u**1.6), y - .11 - L_ * u, ma[2] + np.cos(g) * (.088 + ab * u**1.6)], 1); w0 = j / 9; c.fio(q, A(.038, .046, .042, .026, .002), 4, 'mao', ps, (1., .55), (np.sin(g), 0, np.cos(g)), u=(w0 * .8, w0 * .8 + .2), traco=.45, livre=.6)
        # ---- pernas e botas
        co, ca, pe = POS[f'coxa_{l}'], POS[f'canela_{l}'], POS[f'pe_{l}']; q = curva(np.vstack([co + A(0, .06, 0), (co + ca) / 2 + A(0, 0, .015), ca, (ca + pe) / 2 + A(0, 0, -.02), pe + A(0, -.01, 0)]), 8); c.fio(q, A(.120, .125, .108, .088, .084, .092, .074, .070), 7, 'casca', lambda t, l=l: cadeia(t, [f'coxa_{l}', f'canela_{l}'], (0, .52), .16), u=(.3, .75), v=(.1, .9), traco=1.)
        b0 = pe * [1, 0, 1]; P = c.fio(b0 + A((0, .068, -.095), (0, .072, -.085), (0, .080, .0), (0, .068, .10), (0, .050, .20), (0, .036, .275), (0, .034, .285)), A(.03, .074, .088, .080, .070, .042, .01), 8, 'casca', f'pe_{l}', (1.05, .86), (0, 1, 0), u=(.0, .4), v=(.3, .8), traco=1.); c.q[-1][0][:, 1] = np.maximum(P[:, 1], .004)
        c.fio(pe + A((0, -.030, 0), (0, -.026, 0), (0, .05, -.005), (0, .055, -.005)), A(.07, .098, .102, .07), 7, 'casca', f'pe_{l}', u=(.6, .9), v=(0, .2), traco=1.)
    return c

def faz(pasta, com_anim=True):
    c = corpo(); V = np.vstack([q[0] for q in c.q]); b = np.cumsum([0] + [len(q[0]) for q in c.q]); F = np.vstack([q[1] + b[k] for k, q in enumerate(c.q)]); M0 = Malha(O); [M0.soma(q[0], q[1], q[2], q[3]) for q in c.q]; N = np.vstack(M0.n); ao = np.clip(oclusao(V, N, V[F], 40, .40) * 1.25, 0, 1); M = Malha(O); [M.soma(q[0], q[1], q[2], q[3], ao=ao[b[k]:b[k + 1]], traco=q[4], livre=q[5]) for k, q in enumerate(c.q)]
    os.makedirs(pasta, exist_ok=True); atlas().save(os.path.join(pasta, 'caligrafo_cor.png'), optimize=True); an = None
    if com_anim: import caligrafo_anim; an = caligrafo_anim.todas(O, PONTAS)
    grava_glb(os.path.join(pasta, 'caligrafo.glb'), [('tinta', M)], O, an, 'caligrafo'); print(len(F), 'triângulos', len(V), 'vértices', len(O), 'ossos', V.min(0).round(2), V.max(0).round(2))
if __name__ == '__main__': faz(sys.argv[1], '--sem-anim' not in sys.argv)
