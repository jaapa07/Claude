"""As máscaras da festa (capítulo 4): desenhadas a pincel, em atlas 4x2 de 256 px.   uso: python3 mascaras_festa.py <pintura da carpa>
Saída: assets/environments/mascaras.webp e mascaras_festa.json (contorno de cada uma, para festa.py recortar)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
AQUI = os.path.dirname(os.path.abspath(__file__)); T = 1024; g = np.random.default_rng(4)
TINTA = (38, 20, 52)

def spline(P, n=14, fecha=False):
    P = np.array(P, float); Q = np.vstack([P[-1], P, P[:2]]) if fecha else np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]
        for t in np.linspace(0, 1, n, endpoint=False): o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    return np.array(o if fecha else o + [P[-1]])
def espelho(P): P = np.array(P, float); return P * [-1, 1] + [1, 0]
def grao(s, k=1.): v = nd.gaussian_filter(g.standard_normal((T, T)), s, mode='wrap'); return k * v / v.std()

class Tela:
    def __init__(s): s.im = Image.new('RGB', (T, T), (128, 128, 128)); s.d = ImageDraw.Draw(s.im)
    def mancha(s, P, cor): s.d.polygon([tuple(q) for q in np.asarray(P) * T], fill=cor)
    def m(s, P): i = Image.new('L', (T, T)); ImageDraw.Draw(i).polygon([tuple(q) for q in np.asarray(P) * T], fill=255); return i
    def suave(s, P, cor, k=1., b=18): s.im.paste(Image.new('RGB', (T, T), cor), (0, 0), s.m(P).filter(ImageFilter.GaussianBlur(b)).point(lambda v: int(v * k))); s.d = ImageDraw.Draw(s.im)
    def traco(s, P, w, cor=TINTA, pontas=True, suaviza=True):
        """Pincelada: grossa no meio, fina nas pontas."""
        q = spline(P) if suaviza else np.asarray(P); q = q * T; n = np.gradient(q, axis=0); n = np.stack([-n[:, 1], n[:, 0]], -1) / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6); t = np.linspace(0, 1, len(q)); r = w * T * (np.sin(np.pi * t)**.55 * .92 + .08 if pontas else 1 + 0 * t)[:, None] * (1 + .10 * np.sin(t * 9))[:, None]; s.d.polygon([tuple(v) for v in np.vstack([q + n * r, (q - n * r)[::-1]])], fill=cor)
    def dois(s, f, P, *a, **k): f(P, *a, **k); f(espelho(P), *a, **k)

def lua(c, w, h, esp, giro=0.):
    """Olho fechado em meia-lua, como quem ri."""
    t = np.linspace(0, np.pi, 24); a = np.stack([-np.cos(t) * w, -np.sin(t) * h], -1); b = np.stack([np.cos(t) * w * .96, -np.sin(t) * (h - esp)], -1); P = np.vstack([a, b]); r = np.radians(giro); return P @ np.array([[np.cos(r), np.sin(r)], [-np.sin(r), np.cos(r)]]) + c

ROSTO = dict(okame=[(.5, .05), (.76, .10), (.93, .30), (.97, .56), (.88, .80), (.70, .93), (.5, .965)], risonha=[(.5, .03), (.72, .07), (.87, .24), (.895, .48), (.82, .72), (.66, .91), (.5, .975)], raposa=[(.5, .27), (.63, .22), (.80, .02), (.88, .16), (.90, .36), (.86, .56), (.72, .78), (.58, .93), (.5, .965)], ogro=[(.5, .17), (.64, .17), (.70, .02), (.79, .08), (.82, .24), (.93, .44), (.95, .66), (.84, .86), (.66, .95), (.5, .965)])
def contorno(k): D = np.array(ROSTO[k]); return np.vstack([D, espelho(D[1:-1])[::-1]])
def rosto(k, base, luz, sombra):
    C = contorno(k); P = spline(C, 12, True) if k in ('okame', 'risonha') else np.vstack([spline(D_, 8) for D_ in _partes(C, k)]); t = Tela(); t.im = Image.new('RGB', (T, T), base); t.d = ImageDraw.Draw(t.im); c = P.mean(0)
    t.suave(c + (P - c) * [.60, .52] - [.09, .14], luz, .9, 70); y, x = np.mgrid[:T, :T] / T; m = np.asarray(t.m(P), float) / 255; d = nd.distance_transform_edt(m > .5) / T
    a = np.asarray(t.im, float); s = np.clip(1 - d / .13, 0, 1)**1.6 * np.clip(.35 + (x - .35) * .9 + (y - .4) * .9, 0, 1); a = a * (1 - s[..., None] * .85) + np.array(sombra) * s[..., None] * .85; t.im = Image.fromarray(a.clip(0, 255).astype('u1')); t.d = ImageDraw.Draw(t.im); return t, P
def _partes(C, k): i = [0, 2, len(C) - 2]; return [C[a:b + 1] for a, b in zip(i, i[1:])] + [np.vstack([C[-2:], C[:1]])]

def okame():
    t, P = rosto('okame', (246, 236, 224), (255, 252, 246), (170, 140, 176))
    for s in (0, 1): e = lambda q: espelho(q) if s else np.array(q, float); a = np.linspace(0, 6.283, 30); t.suave(e(np.stack([.23 + .115 * np.cos(a), .60 + .10 * np.sin(a)], -1)), (232, 96, 104), .75, 26); t.mancha(e(lua((.295, .475), .115, .085, .040, -6)), TINTA); t.mancha(e(np.stack([.335 + .05 * np.cos(a), .235 + .030 * np.sin(a)], -1)), (52, 34, 70)); t.traco(e([(.46, .60), (.45, .625), (.475, .64)]), .007, (150, 90, 110))
    cab = [(.5, .035), (.24, .06), (.05, .30), (.02, .5), (.0, .0), (.5, -.02)]; [t.mancha(np.vstack([spline(q[:4], 12), q[4:]]), (38, 26, 58)) for q in (np.array(cab), espelho(cab))]
    t.mancha(spline([(.395, .735), (.45, .725), (.5, .745), (.55, .725), (.605, .735), (.56, .79), (.5, .805), (.44, .79)], 10, True), (206, 34, 44)); t.traco([(.34, .705), (.40, .748), (.5, .764), (.60, .748), (.66, .705)], .008); return t, P
def risonha():
    t, P = rosto('risonha', (240, 232, 216), (255, 252, 242), (128, 112, 164))
    for s in (0, 1): e = lambda q: espelho(q) if s else np.array(q, float); t.mancha(e(lua((.315, .455), .125, .105, .046, -8)), TINTA); t.traco(e([(.20, .275), (.30, .225), (.41, .27)]), .012, (120, 96, 140)); a = np.linspace(0, 6.283, 30); t.suave(e(np.stack([.235 + .07 * np.cos(a), .585 + .045 * np.sin(a)], -1)), (226, 110, 110), .42, 22); t.traco(e([(.135, .545), (.115, .575), (.15, .60)]), .008, (190, 30, 44))
    t.traco([(.5, .40), (.478, .555), (.462, .60), (.5, .625)], .006, (150, 126, 160)); b = [(.13, .575), (.22, .715), (.36, .815), (.5, .845), (.64, .815), (.78, .715), (.87, .575)]; t.traco(b, .021, (196, 26, 40)); t.traco(b, .0055, (70, 8, 30))
    a = np.linspace(0, 4.4 * np.pi, 120); r = .012 + .054 * a / a[-1]; t.traco(np.stack([.5 + r * np.cos(a), .185 + r * np.sin(a)], -1), .0085, (30, 84, 190), suaviza=False); return t, P
def raposa():
    t, P = rosto('raposa', (246, 240, 232), (255, 255, 250), (150, 128, 176)); V = (204, 34, 42)
    for s in (0, 1):
        e = lambda q: espelho(q) if s else np.array(q, float); t.mancha(spline(e([(.19, .115), (.155, .22), (.17, .33), (.27, .29), (.30, .235)]), 10, True), V); t.mancha(e(lua((.315, .475), .115, .075, .036, 14)), TINTA); t.traco(e([(.17, .47), (.29, .372), (.42, .47)]), .012, V); t.traco(e([(.20, .50), (.13, .455), (.115, .40)]), .012, V)
        for k in range(3): t.traco(e([(.19 + .03 * k, .58 + .055 * k), (.26 + .03 * k, .595 + .05 * k), (.33 + .02 * k, .632 + .036 * k)]), .010, V)
        t.traco(e([(.5, .80), (.43, .825), (.34, .775), (.285, .70)]), .011)
    t.mancha(spline([(.44, .725), (.5, .712), (.56, .725), (.525, .772), (.5, .785), (.475, .772)], 10, True), TINTA); t.traco([(.5, .78), (.5, .81)], .006); t.mancha(spline([(.5, .30), (.545, .39), (.5, .47), (.455, .39)], 10, True), (222, 160, 50)); t.mancha(spline([(.5, .345), (.52, .39), (.5, .43), (.48, .39)], 10, True), V); return t, P
def ogro():
    t, P = rosto('ogro', (206, 48, 44), (236, 92, 66), (92, 14, 58)); O = (236, 178, 66)
    for s in (0, 1): e = lambda q: espelho(q) if s else np.array(q, float); t.mancha(e([(.375, .185), (.30, -.02), (.17, .05), (.175, .25), (.28, .235)]), O); [t.traco(e([(.20 + .015 * k, .20 - .055 * k), (.27, .215 - .06 * k), (.335 - .012 * k, .175 - .05 * k)]), .007, (150, 88, 40)) for k in range(3)]; t.traco(e([(.165, .275), (.28, .235), (.385, .19)]), .010); t.mancha(e(lua((.30, .505), .115, .085, .040, -4)), TINTA); t.mancha(spline(e([(.17, .39), (.27, .315), (.42, .375), (.44, .42), (.29, .375)]), 10, True), (44, 18, 48)); a = np.linspace(0, 6.283, 30); t.suave(e(np.stack([.215 + .08 * np.cos(a), .60 + .055 * np.sin(a)], -1)), (250, 140, 90), .6, 24)
    t.mancha(spline([(.44, .545), (.5, .50), (.56, .545), (.605, .61), (.5, .645), (.395, .61)], 10, True), (226, 76, 58)); t.traco([(.395, .605), (.44, .64), (.5, .628), (.56, .64), (.605, .605)], .008)
    B = np.vstack([spline([(.20, .675), (.35, .73), (.5, .742), (.65, .73), (.80, .675)], 12), spline([(.80, .675), (.70, .815), (.5, .875), (.30, .815), (.20, .675)], 12)]); t.mancha(B, (250, 240, 214)); [t.traco([(x, .735 - .1 * abs(x - .5)**1.0), (x + .004, .865 - .75 * (x - .5)**2 * 1.6)], .0055) for x in np.linspace(.29, .71, 8)]; t.traco([(.27, .755), (.5, .806), (.73, .755)], .005); t.traco(np.vstack([B, B[:1]]), .010, pontas=False, suaviza=False); return t, P
def lisa():
    t, P = rosto('risonha', (242, 236, 224), (255, 253, 246), (150, 134, 178)); [t.mancha(e(lua((.315, .455), .10, .05, .024, -6)), (170, 156, 180)) for e in (np.array, espelho)]; t.traco([(.5, .42), (.482, .565), (.47, .605), (.5, .622)], .005, (176, 160, 186)); return t, P

def carpa(arq):
    im = Image.open(arq).convert('RGB').rotate(-38, Image.BICUBIC, fillcolor=(150, 150, 150)); a = np.asarray(im, float); fundo = nd.gaussian_filter(a, (40, 40, 0)); sat = a.max(2) - a.min(2); m = (sat > 55) | (a.mean(2) > 212); m = nd.binary_fill_holes(nd.binary_closing(m, iterations=7)); m = nd.binary_opening(m, iterations=5); l, n = nd.label(m); m = l == 1 + np.argmax(nd.sum(m, l, range(1, n + 1))); y, x = np.where(m); x0, x1, y0, y1 = x.min(), x.max(), y.min(), y.max(); L = max(x1 - x0, y1 - y0) * 1.06; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; cx2 = tuple(int(v) for v in (cx - L / 2, cy - L / 2, cx + L / 2, cy + L / 2)); im = im.crop(cx2).resize((T, T), Image.LANCZOS); M = np.asarray(Image.fromarray((m * 255).astype('u1')).crop(cx2).resize((T, T))) > 127
    t = Tela(); a = np.asarray(im, float); M = nd.binary_dilation(M, iterations=6); i = nd.distance_transform_edt(~nd.binary_erosion(M, iterations=14), return_distances=False, return_indices=True); a = np.where(M[..., None], a, a[i[0], i[1]]); t.im = Image.fromarray(a.astype('u1')); c = np.array(np.where(M))[::-1].mean(1); th = np.linspace(-np.pi, np.pi, 361); y, x = np.where(M ^ nd.binary_erosion(M)); an = np.arctan2(y - c[1], x - c[0]); r = np.hypot(x - c[0], y - c[1]); R = np.array([r[np.abs(np.angle(np.exp(1j * (an - q)))) < .03].max(initial=8) for q in th[:-1]]); P = (np.stack([np.cos(th[:-1]) * R, np.sin(th[:-1]) * R], -1) + c) / T; return t, P[::6]

def pincel(a, P):
    """Grão de guache, traço escuro na beirada e a cor estendida para fora do recorte."""
    i = Image.new('L', (T, T)); ImageDraw.Draw(i).polygon([tuple(q) for q in P * T], fill=255); m = np.asarray(i) > 127; a = np.asarray(a, float); y, x = np.mgrid[:T, :T]; a = np.stack([nd.map_coordinates(a[..., c], [y + QY, x + QX], order=1, mode='nearest') for c in range(3)], -1); a = a * (1 + .035 * G1 + .02 * G2)[..., None]; d = nd.distance_transform_edt(m); e = np.clip((17 + 5 * G3 - d) / 5, 0, 1)[..., None]; return a * (1 - e) + np.array(TINTA) * e
if __name__ == '__main__':
    QX, QY = grao(26, 2.6), grao(26, 2.6); G1 = nd.gaussian_filter1d(grao(5), 22, 1); G1 /= G1.std(); G2, G3 = grao(2), grao(40); A = np.full((512, 1024, 3), 128.); J = {}
    for k, f in enumerate([okame, raposa, ogro, risonha, lisa, lambda: carpa(sys.argv[1])]):
        t, P = f(); a = pincel(t.im, P); a = np.asarray(Image.fromarray(a.clip(0, 255).astype('u1')).resize((256, 256), Image.LANCZOS)); A[256 * (k // 4):256 * (k // 4) + 256, 256 * (k % 4):256 * (k % 4) + 256] = a
        c = P.mean(0); Q = c + (P - c) * .985; n = 60 if k == 5 else 22; keep = [0]                # simplifica guardando as quinas
        def simp(a_, b_):
            if b_ - a_ < 2: return []
            u, v = Q[a_], Q[b_ % len(Q)]; w = v - u; L = np.hypot(*w) + 1e-9; dd = np.abs(w[0] * (Q[a_:b_, 1] - u[1]) - w[1] * (Q[a_:b_, 0] - u[0])) / L; j = int(np.argmax(dd)); return [] if dd[j] < (.012 if k == 5 else .008) else simp(a_, a_ + j) + [a_ + j] + simp(a_ + j, b_)
        h = len(Q) // 2; ids = [0] + simp(0, h) + [h] + simp(h, len(Q)); J[k] = np.round(Q[ids], 4).tolist(); print(k, len(ids))
    Image.fromarray(A.clip(0, 255).astype('u1')).save(os.path.join(AQUI, '../../assets/environments/mascaras.webp'), quality=88, method=6); json.dump(J, open(os.path.join(AQUI, 'mascaras_festa.json'), 'w'))
