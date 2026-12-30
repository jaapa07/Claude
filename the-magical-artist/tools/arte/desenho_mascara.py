"""A página Máscara Risonha, na tinta dos outros desenhos: corpo quase preto em facetas, beirada elétrica, e o riso aceso por dentro.
Saída: assets/parchment/mascara.png, o lugar dela no atlas do livro (o da serpente, que não era usado) e o corpo dela: assets/creatures/mascara.glb e mascara_cor.png.
uso: python3 desenho_mascara.py [--so-desenho]"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import Delaunay, cKDTree
from malha import Malha, curva, grava_glb, ruido, uni
from paginas import PG, PAGINAS, RAIZ, pagina
A = lambda *v: np.array(v, float)
# contorno do rosto e linha em que o queixo se solta (0..1, y para baixo)
MEIO = [(.50, .040), (.70, .070), (.865, .175), (.945, .345), (.935, .53), (.865, .70), (.745, .86), (.61, .955), (.50, .975)]
CONT = np.vstack([curva(A(*MEIO), 60), curva(A(*MEIO), 60)[-2:0:-1] * [-1, 1] + [1, 0]])
BOCA = A((.115, .505), (.20, .625), (.33, .705), (.50, .735), (.67, .705), (.80, .625), (.885, .505))      # o meio dos dentes
corte = lambda x: np.interp(x, *curva(BOCA, 80).T) if np.ndim(x) else float(np.interp(x, *curva(BOCA, 80).T))
C1, C2 = (np.array(v, float) for v in ([150, 246, 255], [40, 150, 255]))


def poli(S, *ps):
    im = Image.new('L', (S * 2, S * 2)); d = ImageDraw.Draw(im)
    for p in ps: d.polygon([(x * S * 2, y * S * 2) for x, y in p], fill=255)
    return np.asarray(im.resize((S, S), Image.LANCZOS)) / 255.
def gomo(pts, larg, n=60, fim=.04):
    """Pincelada gorda no meio: devolve o polígono."""
    q = curva(A(*pts), n); t = uni(np.gradient(q, axis=0)); nn = np.stack([-t[:, 1], t[:, 0]], 1); u = np.linspace(0, 1, n); w = larg * (fim + (1 - fim) * np.sin(np.pi * u)**.75) / 2; return np.vstack([q + nn * w[:, None], (q - nn * w[:, None])[::-1]])
def espiral(c, r, voltas, larg, sinal=1): a = np.linspace(0, voltas * 2 * np.pi, 90); k = np.linspace(1, .10, 90)[:, None]; return gomo([tuple(p) for p in A(*c) + np.stack([np.cos(a) * sinal, np.sin(a)], 1) * r * k][::6], larg)
esp = lambda p: A(*p) * [-1, 1] + [1, 0]

def rosto(S=512):
    """Cor (0..1) e brilho do rosto num quadrado S x S, e a máscara dele."""
    y, x = (np.mgrid[0:S, 0:S] + .5) / S; m = poli(S, CONT); n = ruido(S, S, S // 7, 3, 3); r = np.random.default_rng(8); D = nd.distance_transform_edt(m > .5) / S
    s = r.uniform(0, 1, (95, 2)); k, i = cKDTree(s).query(np.stack([x.ravel() + .05 * (n.ravel() - .5), y.ravel()], 1), k=2); bo = (k[:, 1] - k[:, 0]).reshape(S, S); tom = r.uniform(0, 1, 95)[i[:, 0]].reshape(S, S); luz = np.clip(1.15 - 1.3 * np.hypot(x - .40, y - .30), 0, 1)
    C = A(7, 7, 36) + tom[..., None] * A(26, 30, 128) * (.35 + .9 * luz[..., None]); ar = np.exp(-(bo / .006)**2) * (tom > .30); C = C + ar[..., None] * A(20, 62, 190) * (.35 + .75 * luz[..., None]); br = .12 * ar
    def poe(mask, cor, k=1., brilho=0.): nonlocal C, br; a = np.clip(mask * k, 0, 1)[..., None]; C = C * (1 - a) + A(*cor) * a; br = np.maximum(br * (1 - a[..., 0]), brilho * a[..., 0])
    def aceso(mask, larg=.022, k=1.): h = nd.gaussian_filter(mask, larg * S); poe(np.clip(h * 1.5, 0, 1), C2 * .75, .75 * k, .30); poe(mask, C1, 1, 1.); ce = np.clip(nd.distance_transform_edt(mask > .5) / S / .012, 0, 1); poe(ce * mask, (238, 254, 255), 1, 1.)
    poe(np.clip(1 - np.abs(D - .018) / .012, 0, 1) * (ruido(S, S, S // 6, 9, 2) > .36), C2, .95, .45)                                                                    # beirada elétrica
    olho = lambda f: gomo([f(p) for p in ((.175, .435), (.215, .345), (.305, .300), (.395, .345), (.430, .430))], .072); so = lambda f: gomo([f(p) for p in ((.150, .270), (.255, .190), (.385, .205), (.455, .275))], .044)
    for f in (lambda p: p, lambda p: tuple(esp(p))): poe(nd.gaussian_filter(poli(S, olho(f)), .02 * S), (3, 3, 18), 1.4); poe(poli(S, so(f)), (4, 4, 22)); poe(np.clip(poli(S, gomo([f(p) for p in ((.17, .252), (.265, .178), (.385, .190))], .010)), 0, 1), C2, .9, .35)
    for f in (lambda p: p, lambda p: tuple(esp(p))): aceso(poli(S, olho(f)))
    aceso(poli(S, espiral((.50, .175), .062, 2.1, .016)), .014); poe(poli(S, gomo([(.505, .36), (.515, .45), (.545, .515), (.50, .545), (.455, .525)], .020)), C2, .9, .4)                       # espiral da testa e o nariz
    for sx, f in ((1, lambda p: p), (-1, lambda p: tuple(esp(p)))): poe(poli(S, [f(p) for p in espiral((.205, .535), .048, 1.6, .013)]), C2, .95, .55)
    b = curva(BOCA, 90); u = np.linspace(-1, 1, 90); alt = (1 - np.abs(u)**2.6); boca = np.vstack([b - np.stack([0 * u, .070 * alt], 1), (b + np.stack([0 * u, .088 * alt], 1))[::-1]]); gr = nd.binary_dilation(poli(S, boca) > .5, iterations=int(S * .020)); poe(nd.gaussian_filter(gr.astype(float), S * .004), (3, 3, 16)); den = poli(S, boca); poe(nd.gaussian_filter(den, .03 * S), C2 * .8, .55, .3); poe(den, (188, 240, 255), 1, .85)
    ri = [[(b[i, 0] - .004, b[i, 1] - .09), (b[i, 0] + .004, b[i, 1] - .09), (b[i, 0] + .004, b[i, 1] + .10), (b[i, 0] - .004, b[i, 1] + .10)] for i in np.linspace(7, 82, 11).astype(int)]; poe(poli(S, *ri) * den, (6, 10, 62)); poe(poli(S, gomo([tuple(p) for p in b[::8]], .013, fim=.9)), (4, 5, 34)); poe(np.clip(1 - np.abs(nd.distance_transform_edt(~gr) / S - .006) / .005, 0, 1), C2, .9, .5)
    return np.clip(C / 255, 0, 1), np.clip(br, 0, 1), m


def fio(d, pts, larg, fim=.05, n=90):
    q = curva(A(*pts), n); u = np.linspace(0, 1, n); r = larg * (1 + (fim - 1) * u**.8) * (1 + .20 * np.sin(u * 9 + larg)) / 2
    for (x, y), k in zip(q, r): d.ellipse([x - k, y - k, x + k, y + k], fill=255)

def desenha():
    W, H = 1200, 1200; im = Image.new('L', (W, H)); d = ImageDraw.Draw(im); r = np.random.default_rng(6)
    for P, l in (([(330, 420), (210, 330), (120, 400), (60, 300), (110, 190)], 74), ([(330, 470), (190, 520), (150, 660), (50, 700), (30, 820), (90, 880)], 82), ([(320, 500), (240, 640), (260, 780), (170, 900), (190, 1040)], 50), ([(870, 420), (1000, 340), (1070, 420), (1150, 340), (1120, 210)], 74), ([(870, 470), (1010, 540), (1040, 670), (1140, 730), (1150, 860), (1080, 900)], 82), ([(880, 500), (970, 640), (940, 780), (1040, 890), (1010, 1050)], 50), ([(560, 1010), (590, 1080), (560, 1180)], 40), ([(640, 1010), (650, 1100), (700, 1160)], 34)): fio(d, P, l)
    for _ in range(26):
        a = r.uniform(0, 2 * np.pi); q = r.uniform(430, 585); x, y = 600 + q * np.cos(a), 600 + q * np.sin(a); k = r.uniform(6, 22); fio(d, [(x, y), (x + 26 * np.cos(a), y + 26 * np.sin(a)), (x + 60 * np.cos(a), y + 60 * np.sin(a))], k * 2)
    S = 860; C, br, m = rosto(S); f = Image.fromarray((np.dstack([C, m]) * 255).astype('u1'), 'RGBA'); cheio = Image.new('RGBA', (W, H)); cheio.paste(f, (170, 150)); cheio = cheio.rotate(8, Image.BICUBIC, center=(600, 580)); F = np.asarray(cheio) / 255.; b = np.asarray(im) > 127; n = ruido(H, W, 60, 3, 3); b = nd.gaussian_filter(b.astype(float), 4) + (n - .5) * .22 > .5; D = nd.distance_transform_edt(b)
    tom = r.uniform(0, 1, 220); s = r.uniform(0, 1, (220, 2)) * [W, H]; y, x = np.mgrid[0:H, 0:W]; k, i = cKDTree(s).query(np.stack([x.ravel() + 26 * n.ravel(), y.ravel()], 1), k=2); t = tom[i[:, 0]].reshape(H, W); bo = (k[:, 1] - k[:, 0]).reshape(H, W); Q = A(8, 6, 40) + t[..., None] * A(30, 34, 140) * np.clip((D[..., None] - 4) / 30, 0, 1); Q += (np.exp(-(bo / 5)**2) * (t > .35))[..., None] * A(24, 60, 190); L = np.clip(1 - np.abs(D - 9) / 6, 0, 1) * (ruido(H, W, 90, 9, 2) > .40); Q = Q * (1 - .85 * L[..., None]) + .85 * L[..., None] * A(40, 150, 255)
    a = F[..., 3:]; esc = nd.gaussian_filter(a[..., 0], 14)[..., None]; Q = Q * (1 - .6 * esc) * (1 - a) + F[..., :3] * 255 * a; al = np.maximum(nd.gaussian_filter(b.astype(float), 1.4), a[..., 0]); o = Image.fromarray(np.clip(np.dstack([Q, al * 255]), 0, 255).astype('u1'), 'RGBA'); o = o.crop(o.getbbox()); o.thumbnail((440, 440), Image.LANCZOS); return o


# ================================================================ o corpo: a mesma cara em relevo, com o queixo solto
def corpo():
    TAM = .92; S = 512; C, br, m = rosto(S); i = nd.distance_transform_edt(m < .98, return_distances=False, return_indices=True); C, br = C[i[0], i[1]], br[i[0], i[1]]; Image.fromarray((np.dstack([C, (24 + br * 231) / 255]) * 255).round().astype('u1'), 'RGBA').save(os.path.join(RAIZ, 'assets', 'creatures', 'mascara_cor.png'), optimize=True)
    from festeiros import borda, dentro
    P = CONT[::3]; B = borda(P, .04); xs = np.linspace(.09, .91, 26); cor = np.stack([xs, [corte(v) for v in xs]], 1); pts = [B, cor[dentro(cor, P)]]; g = np.stack(np.meshgrid(np.arange(.02, 1, .030), np.arange(.02, 1, .030)), -1).reshape(-1, 2); g = g[dentro(g, P)]; dd = np.minimum(cKDTree(pts[0]).query(g)[0], cKDTree(pts[1]).query(g)[0]); pts.append(g[dd > .022]); p = np.vstack(pts); f = Delaunay(p).simplices; f = f[dentro(p[f].mean(1), P)]; a = p[f]; f = np.where(((a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]) > 0)[:, None], f[:, ::-1], f)
    d = cKDTree(borda(P, .01)).query(p)[0]; x, y = p[:, 0] - .5, p[:, 1] - .5; e = lambda cx, cy, sx, sy: np.exp(-((x - cx) / sx)**2 - ((y - cy) / sy)**2); lin = np.array([corte(v) for v in p[:, 0]]) - p[:, 1]
    z = .34 * (1 - (1 - np.clip(d / .46, 0, 1))**2.3) - .50 * x**2 + .10 * e(0, -.01, .055, .10) - .035 * (e(-.20, -.12, .13, .06) + e(.20, -.12, .13, .06)) + .05 * (e(-.29, .02, .10, .08) + e(.29, .02, .10, .08)) + .035 * (e(-.18, -.27, .13, .05) + e(.18, -.27, .13, .05)) - .045 * np.exp(-(lin / .055)**2) * (np.abs(x) < .36) + .035 * e(0, .38, .12, .06)
    q = np.stack([(p[:, 0] - .5) * TAM, (.5 - p[:, 1]) * TAM, z * TAM], 1); O = [('raiz', None, (0, 0, 0)), ('queixo', 'raiz', (0, (.5 - .50) * TAM, .02))]; M = Malha(O); c = p[f].mean(1); baixo = c[:, 1] > np.array([corte(v) for v in c[:, 0]]); baixo &= (c[:, 0] > .09) & (c[:, 0] < .91)
    N = np.zeros_like(q); np.add.at(N, f.ravel(), np.repeat(np.cross(q[f[:, 1]] - q[f[:, 0]], q[f[:, 2]] - q[f[:, 0]]), 3, 0)); N = uni(N)
    for k, osso in ((~baixo, 'raiz'), (baixo, 'queixo')):
        t = f[k]; u, j = np.unique(t, return_inverse=True); j = j.reshape(-1, 3); M.soma(q[u], j, p[u], osso, N=N[u], traco=.8); ar = np.vstack([j[:, [0, 1]], j[:, [1, 2]], j[:, [2, 0]]]); ch = {(a, b) for a, b in ar}; bo = np.array([(a, b) for a, b in ch if (b, a) not in ch]); tr = q[u] * [.96, .96, 1] - A(0, 0, .055); n = len(u); M.soma(np.vstack([q[u], tr]), np.vstack([[(b, a, a + n), (b, a + n, b + n)] for a, b in bo]).reshape(-1, 3), np.tile(A(.5, .60), (2 * n, 1)) * 0 + A(.30, .115), osso, ao=.5, traco=.5); M.soma(tr, j[:, ::-1], np.zeros((n, 2)) + A(.30, .115), osso, ao=.4, traco=.5)
    grava_glb(os.path.join(RAIZ, 'assets', 'creatures', 'mascara.glb'), [('tinta', M)], O, nome='mascara')



def imitador():
    """O retrato dele no livro: a máscara risonha rachada, com a tinta roxa escorrendo por trás."""
    m = Image.open(os.path.join(RAIZ, 'assets', 'environments', 'mascaras.webp')).convert('RGB').crop((770, 0, 1024, 256)); a = np.asarray(m).astype(float); lb, n = nd.label(a.max(2) > 95); k = nd.sum(a.max(2) > 95, lb, range(1, n + 1)).argmax() + 1; al = nd.binary_fill_holes(lb == k); f = Image.fromarray(np.dstack([a, nd.gaussian_filter(al * 255., .7)]).astype('u1'), 'RGBA').resize((580, 585), Image.LANCZOS)
    W, H = 900, 940; t = Image.new('L', (W, H)); d = ImageDraw.Draw(t); d.ellipse((165, 90, 735, 700), fill=255)
    for P, l in (([(200, 300), (90, 240), (40, 330), (20, 200)], 80), ([(210, 480), (90, 520), (70, 660), (20, 740)], 84), ([(700, 300), (810, 230), (850, 320), (885, 190)], 80), ([(690, 480), (810, 520), (820, 660), (880, 750)], 84), ([(330, 640), (300, 780), (330, 910)], 74), ([(450, 660), (460, 800), (440, 925)], 90), ([(570, 640), (610, 770), (580, 890)], 66), ([(300, 130), (260, 60), (290, 15)], 56), ([(600, 130), (650, 60), (620, 10)], 56)): fio(d, P, l)
    b = nd.gaussian_filter(np.asarray(t) / 255., 4) + (ruido(H, W, 60, 3, 3) - .5) * .22 > .5; D = nd.distance_transform_edt(b); Q = np.ones((H, W, 3)) * A(26, 9, 52); L = np.clip(1 - np.abs(D - 9) / 7, 0, 1)[..., None]; Q = Q * (1 - L) + A(150, 60, 255) * L; o = Image.fromarray(np.dstack([Q, nd.gaussian_filter(b * 255., 1.4)]).astype('u1'), 'RGBA'); o.alpha_composite(f, (160, 90)); d = ImageDraw.Draw(o)
    for P, l in (([(560, 90), (520, 190), (560, 260), (500, 350), (540, 430), (480, 520)], 20), ([(560, 260), (640, 300), (735, 290)], 13), ([(500, 350), (420, 370), (380, 440)], 12)):
        for cor, e in (((178, 70, 255, 255), 1.9), ((22, 6, 44, 255), 1.)):
            for i in range(len(P) - 1): d.line([P[i], P[i + 1]], fill=cor, width=int(l * e * (1 - .5 * i / len(P)))) if e > 1 else None
        for i in range(len(P) - 1): d.line([P[i], P[i + 1]], fill=(22, 6, 44, 255), width=int(l * (1 - .5 * i / len(P))))
    o = o.crop(o.getbbox()); o.thumbnail((400, 400), Image.LANCZOS); return o


if __name__ == '__main__':
    imitador().save(os.path.join(PG, 'imitador.png'), optimize=True)
    desenha().save(os.path.join(PG, 'mascara.png'), optimize=True)
    if 'mascara' in PAGINAS: k = PAGINAS.index('mascara'); at = Image.open(os.path.join(PG, 'paginas.png')).convert('RGB'); at.paste(pagina('mascara', k, PG), ((k % 4) * 256, (k // 4) * 352)); at.save(os.path.join(PG, 'paginas.png'), optimize=True)
    if '--so-desenho' not in sys.argv: corpo()
