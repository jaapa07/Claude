"""As três propostas de inimigo da tinta da raiva, desenhadas no mesmo traço dos monstros do jogo: corpo quase preto em facetas,
beirada de vermelhão, riscos acesos de laranja e cerdas de pincel. Só estudo: nada aqui entra no jogo.
uso: python3 desenhos.py <pasta de saída>"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from malha import curva, ruido, uni
A = lambda *v: np.array(v, float); S = 1100
VERM, FOGO, OURO, CARNE = A(240, 40, 18), A(255, 78, 24), A(255, 172, 84), A(24, 12, 20)


def fecha(p, n=220): p = A(*p); k = len(p); return curva(np.vstack([p[-2:], p, p[:3]]), n * 2)[int(2 * n * 2 / (k + 4)):int((k + 2) * n * 2 / (k + 4)) + 1]
def gomo(pts, l0, l1=None, n=80, meio=1.):
    """Pincelada: larguras no começo e no fim, mais gorda no meio."""
    q = curva(A(*pts), n); t = uni(np.gradient(q, axis=0)); nn = np.stack([-t[:, 1], t[:, 0]], 1); u = np.linspace(0, 1, n); w = (l0 + ((l0 if l1 is None else l1) - l0) * u) * (1 + (meio - 1) * np.sin(np.pi * u)) / 2; return np.vstack([q + nn * w[:, None], (q - nn * w[:, None])[::-1]])
def bola(c, k, e=1.): q = np.linspace(0, 2 * np.pi, 40); return np.stack([c[0] + k * np.cos(q), c[1] + k * e * np.sin(q)], 1)
def osso(pts, l0, l1): return [gomo(pts, l0, l1), bola(pts[0], l0 / 2), bola(pts[-1], l1 / 2)]
def espiral(c, r, voltas, larg, sinal=1, ini=0., fim=.12, n=120):
    a = ini + np.linspace(0, voltas * 2 * np.pi, n); k = np.linspace(1, fim, n)[:, None]; p = A(*c) + np.stack([np.cos(a) * sinal, np.sin(a)], 1) * r * k; t = uni(np.gradient(p, axis=0)); nn = np.stack([-t[:, 1], t[:, 0]], 1); w = larg * np.linspace(1, .12, n)[:, None] / 2; return np.vstack([p + nn * w, (p - nn * w)[::-1]])


class Folha:
    def __init__(s, semente): s.r = np.random.default_rng(semente); s.C = np.zeros((S, S, 3)); s.a = np.zeros((S, S)); s.luz = np.zeros((S, S)); s.y, s.x = (np.mgrid[0:S, 0:S] + .5) / S; s.n1 = ruido(S, S, 60, 3, 3); s.n2 = ruido(S, S, 26, 9, 2)
    def m(s, *ps, bruto=.0):
        im = Image.new('L', (S * 2, S * 2)); d = ImageDraw.Draw(im)
        for p in ps: d.polygon([(x * S * 2, y * S * 2) for x, y in p], fill=255)
        m = np.asarray(im.resize((S, S), Image.LANCZOS)) / 255.
        return m if bruto == 0 else np.clip((nd.gaussian_filter(m, 3) + (s.n2 - .5) * bruto - .5) * 6 + .5, 0, 1)
    def poe(s, m, cor, k=1., luz=0.): a = np.clip(m * k, 0, 1); s.C = s.C * (1 - a[..., None]) + np.asarray(cor, float) * a[..., None]; s.a = s.a + a * (1 - s.a); s.luz = np.maximum(s.luz * (1 - a), luz * a)
    def tinta(s, m, facetas=70, veias=.22, beira=.7, claro=(.38, .25), larg=.0055, sombra=.5):
        """Um pedaço do corpo: facetas quase pretas que pegam luz de vermelhão, veios e a beirada acesa e falhada."""
        if sombra: s.C *= (1 - sombra * np.clip(nd.gaussian_filter(m, .016 * S) * 1.6, 0, 1) * (s.a > .5))[..., None]
        ys, xs = np.where(m > .5); lo, hi = A(xs.min(), ys.min()) / S, A(xs.max(), ys.max()) / S; p = lo + s.r.random((facetas, 2)) * (hi - lo); q = np.stack([s.x.ravel() + .03 * (s.n1.ravel() - .5), s.y.ravel()], 1); k, i = cKDTree(p).query(q, k=2); t = s.r.random(facetas)[i[:, 0]].reshape(S, S); bo = (k[:, 1] - k[:, 0]).reshape(S, S); D = nd.distance_transform_edt(m > .5) / S
        l = np.clip(1.15 - 1.5 * np.hypot((s.x - lo[0]) / max(hi[0] - lo[0], .05) - claro[0], (s.y - lo[1]) / max(hi[1] - lo[1], .05) - claro[1]), 0, 1); C = A(13, 7, 13) + (t * (.25 + l))[..., None] * A(66, 14, 16); v = np.exp(-(bo / .0030)**2) * (t > 1 - veias * 1.7); C = C + (v * (.35 + .65 * l))[..., None] * A(225, 40, 14)
        s.poe(m, 0, 1); a = m[..., None]; s.C = s.C * (1 - a) + C * a; s.luz = np.maximum(s.luz, .4 * v * m); b = np.clip(1 - np.abs(D - larg * 1.5) / larg, 0, 1) * (s.n1 > .5 - beira * .35) * m; s.poe(b, VERM, 1, .55); s.poe(np.clip(1 - np.abs(D - larg * 1.5) / (larg * .45), 0, 1) * (s.n1 > .55) * m, FOGO, 1, .7)
    def aceso(s, m, halo=.018, k=1.): h = np.clip(nd.gaussian_filter(m, halo * S) * 1.7, 0, 1) * (s.a > .2); s.poe(h, VERM * .85, .8 * k, .5); s.poe(m, FOGO, 1, 1); d = nd.distance_transform_edt(m > .5) / S; s.poe(np.clip((d - .0025) / .006, 0, 1) * m, OURO, 1, 1)
    def cerdas(s, pts, l0, l1, n=46, cor=(CARNE, VERM), falha=.5, fino=2.2, abre=1., aceso=.12, cheio=True):
        """Pincelada seca: cada cerda é um fio com começo, fim e tinta próprios."""
        base = curva(A(*pts), 90); t = uni(np.gradient(base, axis=0)); nn = np.stack([-t[:, 1], t[:, 0]], 1); u = np.linspace(0, 1, 90); im = Image.new('RGBA', (S * 2, S * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        s.poe(s.m(np.vstack([base[:80] + (nn * (l0 + (l1 - l0) * u**abre)[:, None] * .40 * (1 - u**3)[:, None])[:80], (base[:80] - (nn * (l0 + (l1 - l0) * u**abre)[:, None] * .40 * (1 - u**3)[:, None])[:80])[::-1]])) if cheio else np.zeros((S, S)), CARNE)
        for i in s.r.permutation(n):
            v = (i + .5) / n * 2 - 1; v += s.r.normal(0, .03); w = (l0 + (l1 - l0) * u**abre) / 2; fio = base + nn * (w * v)[:, None] + nn * (np.sin(u * 7 + v * 9) * .0025)[:, None]; a, b = int(s.r.uniform(0, .10) * 90), int((1 - falha * s.r.random() * (.35 + .65 * abs(v))) * 90); q = s.r.random(); c = cor[1] if q < aceso else (cor[0] + s.r.random() * A(34, 6, 6)); q2 = [(x * S * 2, y * S * 2) for x, y in fio[a:max(b, a + 4)]]; g = max(2, int((l0 / n * S * 2) * fino * 1.35 * s.r.uniform(.5, 1.1)))
            for j in range(0, len(q2) - 1, 3): f = j / len(q2); d.line(q2[j:j + 4], fill=(*[int(e) for e in c], 255), width=max(1, int(g * (1 - .65 * f))))
        o = np.asarray(im.resize((S, S), Image.LANCZOS)).astype(float); al = o[..., 3] / 255; s.poe(al, 0); s.C = s.C + (o[..., :3] / np.maximum(al, .01)[..., None]) * al[..., None] * 1. * (al > .01)[..., None]
        return al
    def gotas(s, n, c, r0, r1, tam=.012, quente=.35):
        for _ in range(n):
            a = s.r.uniform(0, 2 * np.pi); q = s.r.uniform(r0, r1); e = A(np.cos(a), np.sin(a)); p = A(*c) + e * q; k = tam * s.r.uniform(.3, 1.2); g = s.m(bola(p, k * .62), gomo([p, p + e * k * 1.4, p + e * k * 3.0], k * 1.2, .001)); s.poe(g, VERM if s.r.random() < quente else CARNE, 1, .3)
    def sai(s): h = np.clip(nd.gaussian_filter(s.luz, .012 * S) * .9, 0, 1)[..., None]; C = s.C + (255 - s.C) * h * (VERM / 255) * .55; return Image.fromarray(np.dstack([np.clip(C, 0, 255), s.a * 255]).astype('u1'), 'RGBA')


def pincel(f, raiz, joelho, pulso, ponta, g=.05):
    """Perna que é um pincel dobrado: cabo, virola e cerdas molhadas."""
    a, b, c, d = (A(*v) for v in (raiz, joelho, pulso, ponta)); f.tinta(f.m(gomo([a, (a + b) / 2 + A(0, -.012), b], g * 1.25, g * .9)), 26, .2); f.tinta(f.m(gomo([b, (b + c) / 2 + (b - a) * .06, c], g * .95, g * .62)), 26, .2)
    e = uni(d - c); n = A(-e[1], e[0]); f.poe(f.m([b + (np.cos(q), np.sin(q)) * A(1, 1) * g * .60 for q in np.linspace(0, 6.28, 30)]), CARNE); f.aceso(f.m(espiral(b, g * .40, 1.6, g * .16)), .008)
    v = c + e * g * .9; f.cerdas([v, v + (d - v) * .5 + n * g * .15, d], g * 1.35, g * .10, 40, falha=.12, fino=2.6, aceso=.30); k = v + (d - v) * .55; f.aceso(f.m(gomo([k, k + (d - k) * .5 + n * g * .1, d], g * .42, .002)), .012); f.tinta(f.m(gomo([c - e * g * .3, v + e * g * .2], g * .85, g * 1.15)), 8, .1, 1.)
    f.aceso(f.m(gomo([c + e * g * .25 - n * g * .42, c + e * g * .30 + n * g * .42], g * .13)), .006)


def tinteiro():
    f = Folha(4); f.cerdas([(.12, .93), (.45, .955), (.90, .925)], .05, .10, 44, falha=.6, aceso=.35, fino=1.6, cheio=False)
    pincel(f, (.36, .50), (.19, .33), (.135, .57), (.085, .80), .046); pincel(f, (.64, .50), (.81, .33), (.865, .57), (.915, .80), .046)
    for p, l in (([(.44, .36), (.36, .24), (.42, .14), (.33, .05)], .11), ([(.56, .36), (.66, .25), (.60, .15), (.70, .07)], .10), ([(.50, .36), (.46, .22), (.55, .12), (.50, .01)], .13)): f.cerdas(p, l, .006, 54, falha=.25, aceso=.22, fino=2.4)
    f.aceso(f.m(gomo([(.50, .35), (.475, .24), (.53, .15), (.505, .075)], .045, .002)), .02); f.aceso(f.m(gomo([(.44, .34), (.385, .25), (.415, .17)], .024, .002)), .014); f.aceso(f.m(gomo([(.57, .34), (.635, .25), (.61, .18)], .024, .002)), .014)
    corpo = fecha([(.50, .375), (.66, .395), (.765, .50), (.765, .63), (.66, .745), (.50, .775), (.34, .745), (.235, .63), (.235, .50), (.34, .395)]); f.tinta(f.m(corpo, bruto=.06), 60, .30, 1., (.35, .22), .007)
    f.tinta(f.m(fecha([(.345, .335), (.50, .315), (.655, .335), (.675, .37), (.64, .405), (.50, .425), (.36, .405), (.325, .37)])), 22, .15, 1., larg=.006); f.aceso(f.m(fecha([(.375, .352), (.50, .336), (.625, .352), (.50, .374)])), .016)
    # transborda: pigmento grosso que abraça o bojo e termina em ponta redonda
    lin = [gomo([(.345, .392), (.330, .44), (.300, .505)], .050, .026), bola((.299, .508), .0155), gomo([(.385, .400), (.372, .43), (.362, .465)], .034, .020), bola((.362, .467), .012), gomo([(.640, .395), (.668, .45), (.690, .535)], .056, .028), bola((.691, .538), .0165), gomo([(.600, .402), (.612, .43), (.618, .455)], .030, .018), bola((.618, .457), .011)]; f.aceso(f.m(*lin), .012)
    # a cara: dois olhos de uma pincelada só e a rachadura que desce da boca do pote e parte a testa
    for s_ in (-1, 1): e = lambda x, y: (.5 + s_ * x, y); f.poe(nd.gaussian_filter(f.m(gomo([e(.030, .625), e(.095, .600), e(.185, .535)], .030, .030, meio=2.6)), 6), (5, 3, 7), 1.5); f.aceso(f.m(gomo([e(.040, .618), e(.095, .598), e(.180, .528)], .004, .006, meio=7.5)), .018)
    for p, l in (([(.505, .425), (.525, .465), (.488, .500), (.515, .545), (.497, .585), (.512, .625), (.480, .665), (.500, .715), (.488, .760)], .016), ([(.488, .500), (.450, .515), (.432, .545)], .009), ([(.515, .545), (.552, .530), (.580, .488)], .009), ([(.480, .665), (.425, .690), (.390, .725)], .010), ([(.500, .700), (.560, .690), (.615, .715), (.650, .690)], .010)): f.aceso(f.m(np.vstack([A(*p) + A(l / 2, 0) * np.linspace(1, .15, len(p))[:, None], (A(*p) - A(l / 2, 0) * np.linspace(1, .15, len(p))[:, None])[::-1]])), .012)
    pincel(f, (.34, .665), (.225, .610), (.275, .765), (.245, .955), .058); pincel(f, (.66, .665), (.775, .610), (.725, .765), (.755, .955), .058); f.gotas(30, (.5, .42), .40, .52); return f.sai()


def ariete():
    f = Folha(7); f.cerdas([(.05, .92), (.5, .945), (.95, .915)], .05, .09, 44, falha=.6, aceso=.35, fino=1.6, cheio=False)
    for p, l in (([(.40, .40), (.24, .34), (.12, .42), (.01, .36)], .19), ([(.38, .55), (.20, .52), (.10, .60), (.02, .58)], .16), ([(.42, .30), (.30, .20), (.17, .22), (.08, .15)], .11)): f.cerdas(p, l, .05, 74, falha=.65, aceso=.20, fino=2.2, abre=.6)
    for x, y, g in ((.255, .58, .055), (.545, .62, .070)): f.tinta(f.m(*osso([(x, y), (x - .035, y + .13), (x + .02, .87)], g * 1.7, g * .8)), 18, .15); f.aceso(f.m(gomo([(x - .010, .868), (x + .015, .890), (x + .062, .895)], g * .5, .008)), .012)
    f.tinta(f.m(fecha([(.20, .47), (.29, .31), (.45, .175), (.62, .185), (.74, .30), (.76, .46), (.68, .62), (.52, .70), (.33, .665), (.21, .59)]), bruto=.08), 80, .25, 1., (.55, .15), .007)
    for p in ([(.30, .37), (.42, .27), (.56, .24), (.66, .29)], [(.29, .47), (.43, .37), (.56, .345)], [(.31, .57), (.42, .49), (.53, .46)]): f.aceso(f.m(gomo(p, .004, .018)), .012)
    for x, y, g in ((.355, .60, .070), (.655, .60, .085)): f.tinta(f.m(*osso([(x, y), (x - .045, y + .13), (x + .012, .91)], g * 1.9, g * .8)), 20, .2, 1.); f.aceso(f.m(gomo([(x - .020, .905), (x + .010, .932), (x + .072, .937)], g * .5, .008)), .014)
    f.tinta(f.m(fecha([(.63, .36), (.75, .33), (.86, .42), (.925, .56), (.945, .67), (.885, .715), (.80, .66), (.70, .60), (.63, .50)])), 34, .25, 1.)
    f.poe(f.m([(.795, .500), (.880, .545), (.855, .575), (.805, .555)]), (6, 3, 8)); f.aceso(f.m([(.806, .513), (.870, .549), (.850, .565), (.812, .546)]), .016); f.aceso(f.m(gomo([(.905, .655), (.925, .640), (.918, .620)], .010, .003)), .010)
    f.cerdas([(.80, .245), (.71, .165), (.64, .135), (.575, .145), (.50, .06)], .125, .004, 50, falha=.3, aceso=.3, abre=1.3)
    f.tinta(f.m(espiral((.660, .395), .205, 1.62, .125, 1, -1.05, .16)), 50, .1, 1., larg=.007)                       # o chifre: um traço só, em espiral
    c = A(.660, .395)
    for a in np.linspace(-.7, 5.6, 12): k = .205 * (1 - .84 * (a + 1.05) / (1.62 * 2 * np.pi)); w = .060 * (1 - .88 * (a + 1.05) / (1.62 * 2 * np.pi)); e = A(np.cos(a), np.sin(a)); f.aceso(f.m(gomo([c + e * (k - w * .75), c + e * (k + w * .75) + A(-e[1], e[0]) * .012], .007, .003)), .007)
    f.gotas(26, (.5, .45), .46, .54); return f.sai()


def caligrafo():
    f = Folha(12); f.cerdas([(.14, .95), (.5, .965), (.88, .945)], .04, .07, 40, falha=.6, aceso=.35, fino=1.6, cheio=False)
    for p, l in (([(.50, .34), (.36, .52), (.33, .75), (.20, .95)], .17), ([(.52, .34), (.62, .55), (.66, .76), (.80, .95)], .17), ([(.50, .40), (.48, .62), (.50, .80), (.46, .96)], .22)): f.cerdas(p, l, l * 1.5, 84, falha=.42, aceso=.14, fino=2.2)
    f.tinta(f.m(fecha([(.42, .30), (.50, .27), (.59, .30), (.655, .37), (.60, .52), (.60, .68), (.55, .80), (.50, .72), (.44, .82), (.41, .68), (.42, .52), (.35, .37)]), bruto=.07), 60, .28, 1.)
    f.cerdas([(.50, .245), (.47, .15), (.53, .08), (.49, .005)], .155, .004, 70, falha=.12, aceso=.28, fino=2.4, abre=1.5); f.aceso(f.m(gomo([(.505, .225), (.49, .15), (.52, .09), (.498, .03)], .052, .002)), .02)
    f.tinta(f.m(fecha([(.425, .235), (.50, .222), (.578, .235), (.575, .285), (.545, .325), (.50, .338), (.458, .325), (.428, .285)])), 18, .1, 1.); f.aceso(f.m(gomo([(.447, .270), (.50, .290), (.555, .268)], .006, .006, meio=3.0)), .016)
    for s_ in (-1, 1):
        e = lambda x, y: (.5 + s_ * x, y); f.tinta(f.m(gomo([e(.12, .355), e(.235, .43), e(.275, .55)], .080, .042), bola(e(.275, .55), .024)), 22, .2); f.tinta(f.m(gomo([e(.275, .53), e(.33, .62), e(.30, .70)], .052, .036)), 18, .2)
        v, d = A(*e(.295, .725)), A(*e(.36, .985)); f.cerdas([v, (v + d) / 2 + A(s_ * -.01, 0), d], .062, .135, 60, falha=.22, aceso=.30, fino=2.4); f.tinta(f.m(gomo([e(.305, .685), e(.300, .750)], .050, .078)), 8, .1, 1.); f.aceso(f.m(gomo([e(.262, .738), e(.338, .738)], .008)), .008)
        f.tinta(f.m(fecha([e(.06, .315), e(.15, .300), e(.225, .345), e(.215, .405), e(.13, .400)])), 14, .2, 1.)
    f.aceso(f.m(espiral((.50, .455), .058, 2., .015)), .014)
    for p in ([(.50, .52), (.485, .60), (.51, .67)], [(.44, .50), (.455, .58), (.44, .66)], [(.56, .50), (.55, .58), (.565, .64)]): f.aceso(f.m(gomo(p, .012, .002)), .010)
    f.gotas(24, (.5, .45), .44, .54); return f.sai()


if __name__ == '__main__':
    p = sys.argv[1]; os.makedirs(p, exist_ok=True)
    for n, q in enumerate((tinteiro, ariete, caligrafo), 1):
        if len(sys.argv) < 3 or q.__name__ in sys.argv[2:]: q().save(os.path.join(p, f'{n}_{q.__name__}.png')); print(q.__name__, flush=True)
