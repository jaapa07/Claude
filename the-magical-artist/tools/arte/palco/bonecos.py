"""Os dois monstros do capítulo 8, feitos por conta: a Marionete (armadura vazia pendurada em fios) e o Contrarregra (o ajudante de palco, de preto, com o véu sem rosto).
Peças rígidas, uma por osso, todos os ossos soltos (filhos da raiz): quem os articula, desmonta e puxa de volta pelos fios é scripts/enemy_ai/puppet_rig.gd.
Uma textura para os dois (1024, alfa = brilho). As cores acesas são do sombreador da tinta da raiva, em roxo. +Z = frente, +X = esquerda dele.
uso: python3 bonecos.py [pasta]"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from malha import Malha, grava_glb, caixa, curva, elipsoide, faces_grade, rot, tubo, uni
RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')); T = 1024; A = lambda *v: np.array(v, float)
REG = dict(placa=(0, 0, 400, 400), pano=(408, 0, 300, 400), ferro=(716, 0, 308, 300), lamina=(716, 308, 90, 300), aceso=(816, 308, 60, 60), madeira=(886, 308, 138, 140), veu=(0, 408, 400, 330), robe=(408, 408, 300, 616), pele=(716, 616, 308, 200), vazio=(816, 380, 60, 60), papel=(886, 456, 138, 150), cor=(716, 824, 308, 200), manga=(0, 746, 400, 278))

# ================================================================ pintura
r0 = np.random.default_rng(3)
def ruido(w, h, a, b, s=0): x = nd.gaussian_filter(np.random.default_rng(s).random((h, w)), (b, a)); return (x - x.min()) / np.ptp(x)
def base(w, h, c0, c1, s, sx=2., sy=18.): n = ruido(w, h, sx, sy, s); return (A(*c0) + (A(*c1) - A(*c0)) * n[..., None]**1.5), np.zeros((h, w))
def risca(w, h, f, borra=0.):
    im = Image.new('L', (w * 3, h * 3), 0); f(ImageDraw.Draw(im), lambda *p: [(x * w * 3, y * h * 3) for x, y in p], w * 3); im = im.resize((w, h), Image.LANCZOS); im = im.filter(ImageFilter.GaussianBlur(borra)) if borra else im; return np.asarray(im, float) / 255
def acende(C, L, m, cor, k): return C * (1 - m[..., None]) + A(*cor) * m[..., None], np.maximum(L, m * k)
CLARO = 1.55                                                                  # dentro do castelo a luz é forte: o preto precisa de um pouco de corpo
ROXO, LILAS, OURO_ = (124, 62, 232), (176, 120, 255), (150, 112, 60)

def placa(w, h):
    """Lamelas laqueadas presas por cordões: as fileiras da armadura."""
    C, L = base(w, h, (12, 10, 26), (34, 24, 62), 1, 3, 3); y, x = np.mgrid[0:h, 0:w]; nf, nc = 7, 16; fy = (y / h * nf) % 1; fx = (x / w * nc + .5 * (np.floor(y / h * nf) % 2)) % 1; C *= (.62 + .62 * np.clip(1 - fy, 0, 1) * np.clip(fy * 7, 0, 1))[..., None]; C *= (1 - .55 * (np.minimum(fx, 1 - fx) < .05))[..., None]; m = ((np.abs(fx - .5) < .13) & (fy > .30) & (fy < .58)).astype(float); m = nd.gaussian_filter(m, .8) * (.45 + .55 * ruido(w, h, 20, 20, 5)); C, L = acende(C, L, m, ROXO, .30); b = (fy < .05).astype(float); C = C * (1 - b[..., None] * .8); return C, L
def pano(w, h):
    C, L = base(w, h, (14, 12, 34), (44, 34, 86), 7, 7, 60)
    def f(d, m, s): d.ellipse(m((.30, .22), (.70, .52)), outline=255, width=int(s * .022)); [d.line(m((.5 + .13 * np.cos(a), .37 + .098 * np.sin(a)), (.5 - .02 * np.cos(a), .37 - .015 * np.sin(a))), fill=255, width=int(s * .03)) for a in (-.5, 1.6, 3.7)]
    C, L = acende(C, L, risca(w, h, f, .6) * (.5 + .5 * ruido(w, h, 6, 6, 2)), ROXO, .34); y = np.linspace(0, 1, h)[:, None]; n = ruido(w, h, 1.2, 14, 11); m = np.clip((y - .80 - .16 * n) / .05, 0, 1) * (n > .35); return acende(C, L, m * .8, ROXO, .40)
def robe(w, h):
    """O pano preto do contrarregra: quase nada se vê, só os fios soltos na barra."""
    C, L = base(w, h, (7, 6, 16), (26, 21, 48), 21, 5, 70); y = np.linspace(0, 1, h)[:, None]; n = ruido(w, h, 1., 22, 23); q = ruido(w, h, .8, 60, 24); C, L = acende(C, L, ((q > .70) * np.clip((y - .30) * 1.6, 0, 1)) * .55, (70, 44, 140), .10); return acende(C, L, np.clip((y - .86 - .22 * (n - .4)) / .05, 0, 1) * (n > .30), ROXO, .42)
def manga(w, h): C, L = robe(w, 616); i = np.linspace(0, 615, h).astype(int); return C[i], L[i]
def ferro(w, h):
    C, L = base(w, h, (12, 11, 24), (46, 38, 78), 31, 14, 14)
    def f(d, m, s):
        g = np.random.default_rng(9)
        for _ in range(7):
            p = [g.random(2)]; a = g.uniform(0, 6.28)
            for _ in range(6): a += g.uniform(-.8, .8); p.append(p[-1] + .075 * A(np.cos(a), np.sin(a)))
            d.line(m(*[tuple(q) for q in p]), fill=255, width=int(s * .008))
    C, L = acende(C, L, risca(w, h, f, .5), LILAS, .55); y = np.mgrid[0:h, 0:w][0] / h; m = (np.abs(y - .93) < .035).astype(float); return acende(C, L, m, OURO_, 0.)
def lamina(w, h): x = np.mgrid[0:h, 0:w][1] / w; C, L = base(w, h, (20, 14, 48), (60, 40, 120), 41, 2, 40); return acende(C, L, np.clip((x - .62) / .12, 0, 1), LILAS, .75)
def chapado(c, l): return lambda w, h: (np.ones((h, w, 3)) * A(*c), np.ones((h, w)) * l)
def madeira(w, h): C, L = base(w, h, (34, 20, 26), (98, 62, 52), 51, 22, 1.4); return C, L
def papel(w, h): C, L = base(w, h, (196, 180, 170), (232, 218, 200), 61, 9, 9); return C, L
def pele(w, h): C, L = base(w, h, (10, 8, 22), (32, 25, 58), 71, 5, 30); return acende(C, L, np.clip((ruido(w, h, 1.2, 16, 72) - .72) / .06, 0, 1), ROXO, .26)
def veu(w, h):
    """Um véu sem rosto, com uma pincelada só atravessada, como quem riscou a cara fora."""
    C, L = base(w, h, (16, 13, 34), (48, 39, 86), 81, 10, 34)
    def f(d, m, s):
        t = np.linspace(0, 1, 40); x = .08 + .84 * t; y = .66 - .34 * np.sin(t * 2.6) + .16 * t; e = (.030 + .095 * np.sin(np.pi * np.minimum(t * 1.25, 1))) * (1 - .7 * t**3)
        d.polygon(m(*zip(x, y - e), *zip(x[::-1], (y + e)[::-1])), fill=255)
    m = risca(w, h, f, .5) * np.clip(1.25 - 1.3 * ruido(w, h, 26, 1., 83)**2.2, 0, 1); C, L = acende(C, L, m, LILAS, .85); y = np.linspace(0, 1, h)[:, None]; n = ruido(w, h, 1.4, 8, 84); return acende(C, L, np.clip((y - .90 - .08 * n) / .03, 0, 1) * (n > .4), ROXO, .4)
def cor(w, h): C, L = base(w, h, (30, 16, 78), (84, 44, 180), 91, 3, 24); return C, L + .10
def atlas():
    P = dict(placa=placa, pano=pano, robe=robe, ferro=ferro, lamina=lamina, aceso=chapado(LILAS, .95), vazio=chapado((3, 2, 9), 0.), madeira=madeira, papel=papel, pele=pele, veu=veu, cor=cor, manga=manga); im = np.zeros((T, T, 4))
    for q, (x, y, w, h) in REG.items(): C, L = P[q](w, h); im[y:y + h, x:x + w, :3] = C * (1. if q in ('papel', 'madeira', 'aceso', 'vazio') else CLARO); im[y:y + h, x:x + w, 3] = 24 + 215 * np.clip(L, 0, 1)
    i = nd.distance_transform_edt(im[..., 3] == 0, return_distances=False, return_indices=True); return Image.fromarray(np.clip(im[i[0], i[1]], 0, 255).astype('u1'), 'RGBA')
def reg(q, uv): x, y, w, h = REG[q]; uv = np.asarray(uv, float).reshape(-1, 2); return np.stack([x + 2 + np.clip(uv[:, 0], 0, 1) * (w - 4), y + 2 + np.clip(uv[:, 1], 0, 1) * (h - 4)], 1) / T

# ================================================================ peças
class Corpo:
    def __init__(s, O): s.M = Malha([(n, None if n == 'raiz' else 'raiz', c) for n, c in O]); s.O = [(n, None if n == 'raiz' else 'raiz', c) for n, c in O]
    def tub(s, osso, q, pts, ra, rb=None, seg=9, frente=(0, 0, 1), u=(0, 1), v=(0, 1), traco=1., livre=0., pele=None, tampa=False):
        P, uv, o = tubo(pts, ra, rb, seg, frente); n = P.shape[0]; U = np.stack([u[0] + (u[1] - u[0]) * np.abs(((uv[..., 0] * 2) % 2) - 1), v[0] + (v[1] - v[0]) * uv[..., 1]], -1); s.M.soma(P, faces_grade(n, seg + 1), reg(q, U), pele or osso, traco=traco, livre=(uv[..., 1]**1.6 * livre).ravel(), orienta=o)
        if tampa:
            for k in (0, -1): c = P[k].mean(0); m = P[k]; Q = np.vstack([m, c]); F = [[i, i + 1, len(m)] for i in range(len(m) - 1)]; s.M.soma(Q, F, reg(q, np.ones((len(Q), 2)) * .5), osso, traco=traco, orienta=c - (c - P[1 if k == 0 else -2].mean(0)) * 1.)
    def cx(s, osso, q, c, tam, r=None, ch=.12, u=(0, 1), v=(0, 1), traco=1.):
        k = caixa(c, tam, r, ch); P, F = k[0], k[1]; L = (P - np.asarray(c, float)) @ (np.eye(3) if r is None else np.asarray(r)); a = np.argsort(tam)[::-1]; uv = np.stack([.5 + L[..., a[1]] / tam[a[1]], .5 - L[..., a[0]] / tam[a[0]]], -1) if tam[1] == max(tam) else np.stack([.5 + L[..., 0] / tam[0], .5 - L[..., 1] / max(tam[1], 1e-3)], -1); uv = uv.reshape(-1, 2); s.M.soma(P, F, reg(q, np.stack([u[0] + (u[1] - u[0]) * uv[:, 0], v[0] + (v[1] - v[0]) * uv[:, 1]], 1)), osso, traco=traco, orienta=A(*c))
    def ov(s, osso, q, c, r, seg=11, an=8, u=(0, 1), v=(0, 1), traco=1.): k = elipsoide(c, r, seg, an); P, uv = k[0], k[1]; uv = np.asarray(uv).reshape(-1, 2); s.M.soma(P, faces_grade(*np.asarray(P).shape[:2]) if np.asarray(P).ndim == 3 else k[2], reg(q, np.stack([u[0] + (u[1] - u[0]) * np.abs(uv[:, 0] * 2 - 1), v[0] + (v[1] - v[0]) * uv[:, 1]], 1)), osso, traco=traco, orienta=A(*c))
    def lam(s, osso, q, P, uv=None, orienta=None, livre=None, traco=1., dupla=True):
        P = np.asarray(P, float); n, m = P.shape[:2]; uv = np.stack(np.meshgrid(np.linspace(0, 1, m), np.linspace(0, 1, n)), -1) if uv is None else uv; f = faces_grade(n, m); c = P.reshape(-1, 3); d = np.cross(P[0, -1] - P[0, 0], P[-1, 0] - P[0, 0]); d /= np.linalg.norm(d) + 1e-9
        for k in ((1, -1) if dupla else (1,)): s.M.soma(c + d * .004 * k, f, reg(q, uv), osso, traco=traco, livre=0. if livre is None else np.asarray(livre).ravel(), orienta=c - d * k if orienta is None or k < 0 or True else orienta)
    def fio(s, de, osso, para, ate, r=.007):
        """Um fio: em cima preso num osso, embaixo em outro. Estica sozinho."""
        P, uv, o = tubo(np.array([de, ate], float), r, None, 3, (1, 0, 0)); w = uv[..., 1].ravel(); s.M.soma(P, faces_grade(2, 4), reg('aceso', np.ones((8, 2)) * .5), {osso: 1 - w, para: w}, traco=0., orienta=o)
    def grava(s, pasta, nome): M = s.M.junta(); grava_glb(os.path.join(pasta, nome + '.glb'), [('tinta', s.M)], s.O, None, nome); print(nome, len(M['f']), 'triângulos', len(s.O), 'ossos', M['p'].min(0).round(2), M['p'].max(0).round(2))

def leque(c, r0_, r1, y0, y1, a0, a1, n=9, m=4, ab=0.):
    """Uma chapa curva em volta de um eixo: saiote, ombreira, gola do elmo."""
    a = np.radians(np.linspace(a0, a1, n)); t = np.linspace(0, 1, m)[:, None]; r = r0_ + (r1 - r0_) * t + ab * np.sin(np.pi * t); return np.stack([c[0] + r * np.sin(a), y0 + (y1 - y0) * t + 0 * a, c[2] + r * np.cos(a)], -1)

def marionete(pasta):
    """1,95 m até a testa do elmo; a cruzeta que segura os fios fica a 3,3 m."""
    O = [('raiz', (0, 0, 0)), ('quadril', (0, .98, 0)), ('tronco', (0, 1.12, 0)), ('cabeca', (0, 1.60, .01)), ('cruz', (0, 3.3, 0))]
    for l, s in (('L', 1), ('R', -1)): O += [('braco_' + l, (s * .27, 1.50, 0)), ('ante_' + l, (s * .33, 1.20, 0)), ('mao_' + l, (s * .35, .92, .03)), ('perna_' + l, (s * .12, .93, 0)), ('canela_' + l, (s * .14, .50, .02))]
    c = Corpo(O); C0 = A(0, 0, 0)
    # tronco: couraça de lamelas, gola escura por onde se vê que não há ninguém
    c.tub('tronco', 'placa', [(0, 1.10, 0), (0, 1.13, 0), (0, 1.28, .01), (0, 1.42, .015), (0, 1.53, .0), (0, 1.57, -.01)], [.17, .195, .215, .235, .215, .13], [.13, .145, .165, .175, .150, .10], 12, u=(.05, .95), v=(1, 0)); c.tub('tronco', 'vazio', [(0, 1.56, -.01), (0, 1.565, -.01)], [.13, .01], [.10, .01], 10, traco=0.); c.cx('tronco', 'pano', (0, 1.115, .01), (.40, .075, .31), u=(.1, .9), v=(.05, .12)); c.ov('tronco', 'aceso', (0, 1.115, .17), (.035, .035, .02), 8, 5, traco=.5)
    for s in (-1, 1): c.tub('tronco', 'cor', curva(A((s * .13, 1.45, .155), (s * .17, 1.56, .06), (s * .16, 1.55, -.08), (s * .12, 1.44, -.165)), 7), .024, None, 5, frente=(1, 0, 0))
    # saiote: quatro chapas soltas
    for a in (0, 90, 180, 270): c.lam('quadril', 'placa', leque(C0, .17, .27 if a % 180 else .25, 1.09, .70, a - 38, a + 38, 6, 4, .02), livre=np.repeat(np.linspace(0, .4, 4)[:, None], 6, 1))
    c.ov('quadril', 'vazio', (0, 1.0, 0), (.15, .12, .12), 9, 6, traco=.4)
    # elmo: cuia, aba, gola, meia-lua; dentro, só escuro e duas brasas
    c.tub('cabeca', 'ferro', [(0, 1.735, 0), (0, 1.76, 0), (0, 1.86, -.005), (0, 1.94, -.015), (0, 1.985, -.02), (0, 2.0, -.02)], [.165, .180, .172, .130, .065, .012], [.18, .195, .188, .142, .07, .012], 12, v=(1, 0)); c.lam('cabeca', 'ferro', leque(A(0, 0, .02), .175, .30, 1.775, 1.715, -62, 62, 9, 3), uv=np.stack(np.meshgrid(np.linspace(0, 1, 9), np.linspace(.75, 1, 3)), -1))
    for y, r1, r2 in ((1.76, .185, .245), (1.695, .215, .285), (1.63, .245, .325)): c.lam('cabeca', 'placa', leque(C0, r1, r2, y, y - .085, 72, 288, 11, 2), uv=np.stack(np.meshgrid(np.linspace(0, 1, 11), np.linspace(.02, .14, 2)), -1))
    c.ov('cabeca', 'vazio', (0, 1.68, .02), (.14, .14, .14), 10, 7, traco=.3); [c.ov('cabeca', 'aceso', (s * .058, 1.672, .160), (.036, .017, .012), 7, 4, traco=0.) for s in (-1, 1)]
    a = np.linspace(-1.15, 1.15, 13); g = np.stack([.27 * np.sin(a), 2.12 - .27 * np.cos(a) + .02, 0 * a + .165], 1); c.tub('cabeca', 'cor', g, .006 + .034 * np.cos(a / 1.15 * np.pi / 2), .012, 5, frente=(0, 0, 1), traco=1.); c.cx('cabeca', 'ferro', (0, 1.84, .185), (.07, .11, .03))
    for l, s in (('L', 1), ('R', -1)):
        # ombreira quadrada de lamelas, manga larga de pano, braçadeira, mão
        c.tub('braco_' + l, 'manga', [(s * .24, 1.52, 0), (s * .27, 1.50, 0), (s * .31, 1.34, 0), (s * .335, 1.19, 0), (s * .335, 1.17, 0)], [.05, .085, .092, .080, .03], None, 8, u=(.1, .6)); y = np.linspace(0, 1, 5); z = np.linspace(-1, 1, 5); Y, Z = np.meshgrid(y, z, indexing='ij'); c.lam('braco_' + l, 'placa', np.stack([s * (.285 + .115 * np.sin(Y * 1.9) + .012 * (1 - Z**2)), 1.60 - .36 * Y, .155 * Z], -1))
        c.tub('ante_' + l, 'manga', [(s * .33, 1.22, 0), (s * .335, 1.18, 0), (s * .345, 1.02, .015), (s * .35, .93, .025)], [.06, .082, .072, .05], None, 8, u=(.4, .9)); c.tub('ante_' + l, 'ferro', [(s * .338, 1.12, .0), (s * .345, .97, .022)], [.088, .078], None, 8, u=(0, .6), v=(.2, .8)); c.ov('mao_' + l, 'pele', (s * .352, .88, .035), (.045, .062, .055), 8, 6); [c.tub('mao_' + l, 'pele', [(s * .352, .86, .035 + k * .028), (s * (.352 - .02), .80, .055 + k * .026), (s * (.352 - .045), .79, .07 + k * .02)], [.017, .015, .009], None, 5, traco=.6) for k in (-1, 0, 1)]
        # calça larga que acaba em nada
        c.tub('perna_' + l, 'pano', [(s * .10, .98, 0), (s * .12, .92, 0), (s * .14, .70, .01), (s * .15, .49, .02), (s * .15, .47, .02)], [.09, .125, .135, .115, .05], [.09, .125, .13, .11, .05], 9, v=(0, .6)); c.tub('canela_' + l, 'pano', [(s * .14, .53, .02), (s * .145, .48, .02), (s * .15, .28, .02), (s * .155, .10, .02), (s * .16, .05, .02)], [.06, .108, .125, .150, .165], None, 9, v=(.35, 1), livre=.7); c.tub('canela_' + l, 'ferro', [(s * .145, .44, .05), (s * .15, .20, .06)], [.098, .105], [.085, .09], 7, v=(.2, .8)); c.tub('canela_' + l, 'vazio', [(s * .16, .055, .02), (s * .16, .06, .02)], [.16, .01], None, 9, traco=0.)
    # a espada de tinta, na mão direita, apontada para a frente
    p = A(-.332, .82, .06); L = 1.02; t = np.linspace(0, 1, 8); q = np.stack([0 * t + p[0], p[1] + .02 + .075 * t**2, p[2] + .06 + L * t], 1); w = .036 * (1 - t**6) + .002; lam = np.stack([q + np.outer(w, A(0, 1, 0)), q - np.outer(w, A(0, 1, 0))], 1); c.lam('mao_R', 'lamina', lam, uv=np.stack([np.tile([0., 1.], (8, 1)), np.repeat(t[:, None], 2, 1)], -1)); c.tub('mao_R', 'madeira', [p + A(0, 0, -.20), p + A(0, 0, .05)], .020, None, 6, frente=(1, 0, 0), tampa=True); c.tub('mao_R', 'ferro', [p + A(0, 0, .04), p + A(0, 0, .062)], .062, None, 9, frente=(1, 0, 0), tampa=True)
    # a cruzeta e os fios
    c.cx('cruz', 'madeira', (0, 3.3, 0), (.86, .05, .07)); c.cx('cruz', 'madeira', (0, 3.32, .02), (.07, .05, .62)); [c.fio((x, 3.3, z), 'cruz', o, e) for x, z, o, e in ((-.40, 0, 'mao_R', (-.35, .93, .05)), (.40, 0, 'mao_L', (.35, .93, .05)), (-.14, 0, 'braco_R', (-.29, 1.60, 0)), (.14, 0, 'braco_L', (.29, 1.60, 0)), (0, .26, 'cabeca', (0, 1.99, 0)), (-.07, -.26, 'canela_R', (-.15, .46, .06)), (.07, -.26, 'canela_L', (.15, .46, .06)))]
    c.grava(pasta, 'marionete')

def contrarregra(pasta):
    """Em pé teria 2,9 m; vive pendurado. Os braços têm 3 m, com mãos do tamanho de um banquinho."""
    O = [('raiz', (0, 0, 0)), ('tronco', (0, 1.55, 0)), ('cabeca', (0, 2.20, .03)), ('veu', (0, 2.62, .20)), ('barra', (0, 1.45, 0)), ('gancho', (0, 4.4, -.1))]
    for l, s in (('L', 1), ('R', -1)): O += [('braco_' + l, (s * .36, 2.08, 0)), ('ante_' + l, (s * .36, .78, 0)), ('mao_' + l, (s * .36, -.62, 0)), ('dedos_' + l, (s * .36, -.86, .06))]
    c = Corpo(O); r = np.random.default_rng(5)
    c.tub('tronco', 'robe', [(0, 2.24, -.02), (0, 2.18, 0), (0, 2.06, .0), (0, 1.86, .02), (0, 1.62, .01), (0, 1.44, 0), (0, 1.40, 0)], [.10, .22, .40, .38, .30, .31, .20], [.10, .18, .25, .27, .22, .22, .15], 13, v=(0, .45)); c.tub('tronco', 'cor', [(0, 1.60, .01), (0, 1.50, .005)], [.315, .325], [.235, .24], 13, u=(0, .9), v=(.2, .8)); c.cx('tronco', 'cor', (0, 1.55, -.25), (.42, .24, .10)); [c.lam('tronco', 'robe', np.stack([np.stack([s * (.07 + .02 * k) + .10 * u * s, 2.20 - .60 * u, .16 + .11 * np.sin(np.pi * u * .8) + .012 * k + 0 * u], -1) for k, u in ((0, np.linspace(0, 1, 6)), (5, np.linspace(0, 1, 6)))], 1), traco=.8) for s in (-1, 1)]
    # a barra: tiras compridas que viram tinta escorrendo
    for j in range(15):
        a = 2 * np.pi * j / 15 + .1; L = r.uniform(.95, 1.45); u = np.linspace(0, 1, 7); R = .26 + .30 * u + .04 * np.sin(u * 7 + j); P = np.stack([np.sin(a) * R * 1.15, 1.47 - L * u, np.cos(a) * R * .85], 1); w0 = r.uniform(0, .6); c.tub('barra', 'robe', P, .115 * np.clip((1 - u) / .5, 0, 1)**.7 + .004, .022, 5, frente=tuple(A(np.sin(a), 0, np.cos(a))), u=(w0, w0 + .4), v=(.35, 1), livre=.9)
    c.tub('barra', 'vazio', [(0, 1.44, 0), (0, 1.38, 0)], [.27, .02], [.2, .02], 10, traco=0.)
    # capuz e véu
    c.tub('cabeca', 'robe', [(0, 2.16, .0), (0, 2.22, .01), (0, 2.36, .0), (0, 2.52, -.01), (0, 2.66, -.03), (0, 2.76, -.06), (0, 2.80, -.09)], [.15, .20, .235, .235, .19, .10, .01], [.15, .20, .235, .245, .21, .12, .01], 13, v=(.0, .4)); c.tub('cabeca', 'cor', [(0, 2.58, -.01), (0, 2.63, -.015)], [.232, .215], [.247, .23], 13, v=(.3, .7)); nx, ny = 9, 7; X, Y = np.meshgrid(np.linspace(-1, 1, nx), np.linspace(0, 1, ny)); c.lam('veu', 'veu', np.stack([X * (.225 + .03 * Y), 2.62 - .66 * Y + .02 * X**2, .245 * np.sqrt(np.clip(1.06 - X**2 * .82, .02, 2)) + .05 * Y + .012 * np.sin(X * 9) * Y], -1), livre=Y * .8)
    for l, s in (('L', 1), ('R', -1)):
        x = s * .36; c.tub('braco_' + l, 'manga', [(x - s * .12, 2.13, 0), (x, 2.08, 0), (x + s * .015, 1.60, 0), (x, 1.10, 0), (x, .80, 0), (x, .74, 0)], [.10, .165, .150, .165, .205, .12], [.10, .15, .13, .14, .17, .10], 9, u=(0, .6), v=(.0, .6)); [c.lam('braco_' + l, 'manga', np.stack([np.stack([x + w * (1 + .3 * u), .95 - .62 * u, z * (1 + .4 * u)], -1) for w in (-.13, .13)], 1), uv=np.stack([np.tile([.2, .6], (5, 1)), np.repeat(np.linspace(.5, 1, 5)[:, None], 2, 1)], -1), livre=np.repeat(np.linspace(0, .9, 5)[:, None], 2, 1)) for z, u in ((-.13, np.linspace(0, 1, 5)), (.12, np.linspace(0, .8, 5)))]
        c.tub('ante_' + l, 'pele', [(x, .86, 0), (x, .78, 0), (x + s * .02, .20, .01), (x, -.40, .0), (x, -.62, 0), (x, -.66, 0)], [.05, .085, .066, .055, .072, .03], None, 8, v=(0, 1)); [c.tub('ante_' + l, 'cor', [(x, y, 0), (x, y - .05, 0)], [.082, .080], None, 8, v=(.2, .6)) for y in (.52, .44, -.46)]
        c.ov('mao_' + l, 'pele', (x, -.76, .02), (.155, .17, .075), 10, 7)
        for k in range(4): dx = (k - 1.5) * .082; c.tub('dedos_' + l, 'pele', curva(A((x + dx * .8, -.84, .02), (x + dx * 1.3, -1.02, .07), (x + dx * 1.6, -1.20, .05), (x + dx * 1.75, -1.36 + .03 * abs(k - 1.5), -.02)), 7), A(.040, .043, .038, .036, .030, .022, .006), None, 6, u=(.1 * k, .1 * k + .5))
        c.tub('mao_' + l, 'pele', curva(A((x - s * .12, -.70, .03), (x - s * .23, -.80, .10), (x - s * .25, -.95, .12)), 5), A(.045, .044, .038, .028, .006), None, 6)
    [c.fio((x, 4.4, -.1), 'gancho', 'tronco', (x * 1.6, 2.12, -.14), .012) for x in (-.14, -.05, .05, .14)]; c.grava(pasta, 'contrarregra')

if __name__ == '__main__':
    p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, 'assets/creatures'); os.makedirs(p, exist_ok=True); atlas().save(os.path.join(p, 'palco_cor.png'), optimize=True); marionete(p); contrarregra(p)
