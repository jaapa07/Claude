"""Os desenhos do capítulo 8: os três das portas de correr (onda, sol, vento) e os bonecos de papel do teatro de sombras.
Cada textura guarda dados, não cores: R = onde há tinta, G = a ordem em que o pincel passa (0 a 1), B = os recortes por onde a luz vaza (ou a espuma branca). As cores são do sombreador.
Grava assets/environments/portas.png, assets/environments/sombras.png e data/palco.json (onde está cada boneco e os traços que o jogador conduz).
uso: python3 desenhos_palco.py"""
import json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.interpolate import splprep, splev
from scipy.spatial import cKDTree
RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')); SS = 3
A = lambda *v: np.array(v, float)

def liso(pts, n=60, fecha=False, s=0.):
    p = np.asarray(pts, float); p = np.vstack([p, p[:1]]) if fecha else p; k = min(3, len(p) - 1); t, _ = splprep(p.T, s=s, k=k, per=fecha); return np.stack(splev(np.linspace(0, 1, n), t), 1)

class Folha:
    """Um quadro de w x h (unidades: a altura vale 1, a origem no meio de baixo, y para cima)."""
    def __init__(s, w, h): s.w, s.h = w, h; s.im = Image.new('L', (w * SS, h * SS), 0); s.d = ImageDraw.Draw(s.im); s.co = Image.new('L', (w * SS, h * SS), 0); s.c = ImageDraw.Draw(s.co); s.tr = []
    def m(s, p): p = np.asarray(p, float).reshape(-1, 2); return [((x * s.h + s.w / 2) * SS, (1 - y) * s.h * SS) for x, y in p]
    def cheio(s, p, fura=False, v=255): (s.c if fura else s.d).polygon(s.m(p), fill=v)
    def mancha(s, pts, fura=False, n=90): s.cheio(liso(pts, n, True), fura)
    def traco(s, pts, l0, l1=None, meio=None, fura=False, n=50, reto=False):
        """Pincelada de largura l0 a l1 (meio = largura no centro)."""
        q = np.asarray(pts, float) if reto else liso(pts, n); u = np.linspace(0, 1, len(q)); l1 = l0 if l1 is None else l1; w = np.interp(u, (0, .5, 1), (l0, (l0 + l1) / 2 if meio is None else meio, l1)) / 2; t = np.gradient(q, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9; k = np.stack([-t[:, 1], t[:, 0]], 1); s.cheio(np.vstack([q + k * w[:, None], (q - k * w[:, None])[::-1]]), fura)
        for c, r in ((q[0], w[0]), (q[-1], w[-1])): s.roda(c, r, fura=fura)
    def roda(s, c, r, r2=None, fura=False): r2 = r if r2 is None else r2; a = np.linspace(0, 2 * np.pi, 40); s.cheio(np.stack([c[0] + r * np.cos(a), c[1] + r2 * np.sin(a)], 1), fura)
    def guia(s, *pts): s.tr.append(liso(pts, 41))
    def fim(s, seco=.0, semente=1):
        a = np.asarray(s.im.resize((s.w, s.h), Image.LANCZOS), float) / 255; b = np.asarray(s.co.resize((s.w, s.h), Image.LANCZOS), float) / 255; g = np.zeros_like(a)
        if s.tr:
            y, x = np.mgrid[0:s.h, 0:s.w]; q = np.stack([(x + .5 - s.w / 2) / s.h, 1 - (y + .5) / s.h], -1).reshape(-1, 2); n = len(s.tr); P = np.vstack(s.tr); o = np.concatenate([(k + np.linspace(0, 1, len(t))) / n for k, t in enumerate(s.tr)]); d, i = cKDTree(P).query(q, k=6); w = 1 / (d + .004)**2; g = ((o[i] * w).sum(1) / w.sum(1)).reshape(s.h, s.w)
        if seco: r = np.random.default_rng(semente); f = nd.gaussian_filter(r.random((s.h, s.w)), (1.2, 9)); f = (f - f.min()) / np.ptp(f); a = a * np.clip(1 - seco * np.clip((f - .56) * 7, 0, 1), 0, 1)
        return np.stack([a, .02 + .96 * g, b * a], -1)

# ================================================================ portas (3 x 2,7 m vira 512 x 460)
def onda():
    f = Folha(512, 460); f.mancha([(-.50, .06), (-.44, .30), (-.28, .56), (-.02, .73), (.22, .74), (.37, .62), (.40, .46), (.31, .36), (.20, .38), (.17, .47), (.24, .52), (.14, .56), (.05, .48), (.05, .34), (.16, .20), (.36, .13), (.54, .10), (.54, .02), (0, .015), (-.50, .02)], n=160)
    for a, b, c, d in (((-.40, .10), (-.30, .34), (-.10, .54), (.10, .60)), ((-.26, .08), (-.18, .28), (-.06, .42), (.00, .52)), ((-.10, .07), (-.04, .20), (.02, .28), (.02, .34))): f.traco([a, b, c, d], .008, .010, .026, True)
    r = np.random.default_rng(4)
    for x, y in ((.40, .56), (.42, .44), (.35, .34), (.27, .72), (.36, .68), (.12, .77), (-.06, .74), (.24, .36)): f.roda((x, y), .034); f.roda((x, y), .021, fura=True)
    for _ in range(12): x, y = r.uniform(-.1, .5), r.uniform(.74, .93); f.roda((x, y), r.uniform(.006, .016))
    f.traco([(-.5, .03), (-.2, .055), (.1, .03), (.5, .06)], .05, .04); f.guia((-.44, .10), (-.36, .40), (-.12, .66), (.16, .72), (.35, .58), (.27, .40), (.13, .46)); return f.fim(.35, 2)
def sol():
    f = Folha(512, 460); c = A(0, .50); a = np.linspace(np.pi * .55, np.pi * .55 - 2 * np.pi * 1.02, 90); f.traco(np.stack([c[0] + .235 * np.cos(a), c[1] + .235 * np.sin(a)], 1), .085, .035, .075, reto=True); f.roda(c, .165)
    for k in range(12): g = 2 * np.pi * k / 12 + .12; e = A(np.cos(g), np.sin(g)); f.traco([c + e * .315, c + e * (.40 + .035 * (k % 2)), c + e * (.44 + .05 * (k % 2))], .034, .006)
    for r_, y in ((.10, .44), (.12, .505), (.09, .565)): f.traco([(-r_, y), (0, y + .012), (r_, y)], .006, .006, .014, True)
    f.guia(*[(c[0] + .24 * np.cos(q), c[1] + .24 * np.sin(q)) for q in np.linspace(np.pi * .55, np.pi * .55 - 2 * np.pi * 1.0, 16)]); return f.fim(.35, 5)
def vento():
    f = Folha(512, 460); f.traco([(-.50, .40), (-.20, .52), (.10, .46), (.32, .54), (.36, .72), (.22, .78), (.13, .68), (.20, .62)], .02, .03, .085, n=80); f.traco([(-.46, .24), (-.14, .33), (.16, .27), (.42, .31), (.47, .44), (.38, .49), (.33, .42)], .012, .018, .055, n=80); f.traco([(-.40, .60), (-.18, .70), (-.02, .67), (.03, .78), (-.05, .85), (-.12, .79)], .012, .016, .045, n=60); f.traco([(-.30, .12), (.0, .17), (.30, .12), (.48, .17)], .006, .004, .026)
    for x, y, g in ((-.30, .80, .4), (.44, .86, -.5), (-.42, .50, .9), (.30, .18, -.2), (.08, .90, .2)): e = A(np.cos(g), np.sin(g)); k = A(-e[1], e[0]); p = A(x, y); f.mancha([p - e * .035, p + k * .016, p + e * .035, p - k * .016])
    f.traco([(-.30, .475), (.02, .505), (.22, .50)], .004, .004, .012, True); f.guia((-.46, .41), (-.20, .52), (.10, .46), (.32, .54), (.36, .72), (.22, .78), (.13, .68)); return f.fim(.35, 8)

# ================================================================ bonecos de papel (de lado, olhando para a direita)
def cabeca(f, c, r, coque=True, riso=True, olha=1):
    """Cabeça de recorte: rosto com nariz, coque, e o sorriso vazado."""
    x, y = c; X = lambda a, b: (x + olha * a * r, y + b * r); f.mancha([X(-.95, .1), X(-.7, .8), X(0, 1.02), X(.7, .72), X(.90, .15), X(1.10, -.12), X(.88, -.25), X(.80, -.62), X(.3, -1.0), X(-.45, -.9)])
    if coque: f.roda(X(-.75, .98), .34 * r); f.traco([X(-.5, .7), X(-.8, 1.05)], .22 * r, .22 * r, reto=True)
    if riso: f.traco([X(.18, -.45), X(.48, -.58), X(.74, -.34)], .05 * r, .05 * r, .17 * r, True)
    f.traco([X(.38, .12), X(.55, .22), X(.70, .12)], .05 * r, .05 * r, .10 * r, True)
def mascara(f, c, r, riso=True, g=0.):
    R = A((np.cos(g), -np.sin(g)), (np.sin(g), np.cos(g))); M = lambda *p: [tuple(A(*c) + R @ (A(*q) * r)) for q in p]; f.mancha(M((-.8, .5), (-.4, 1.), (.4, 1.), (.8, .5), (.7, -.4), (0, -1.05), (-.7, -.4))); [f.traco(M((s * .55, .22), (s * .33, .34), (s * .13, .22)), .05 * r, .05 * r, .16 * r, True) for s in (-1, 1)]; k = 1 if riso else -1; f.traco(M((-.42, -.30 - .1 * (1 - k)), (0, -.30 - .32 * k), (.42, -.30 - .1 * (1 - k))), .06 * r, .06 * r, .22 * r, True)
def estampa(f, pts, r): [f.roda(p, r, fura=True) for p in pts]

def riso():
    """O homem que fazia rir: um pé no ar, as mangas abertas, três máscaras dançando em cima dele."""
    f = Folha(480, 512); f.mancha([(-.13, .66), (.10, .67), (.13, .52), (.20, .30), (.17, .23), (-.02, .20), (-.20, .24), (-.21, .34), (-.13, .50)]); f.traco([(.02, .30), (.05, .17), (.01, .03)], .085, .045); f.traco([(.01, .02), (.09, .015)], .035, .02, reto=True); f.traco([(.08, .30), (.24, .25), (.22, .12)], .085, .045); f.traco([(.22, .12), (.31, .14)], .034, .02, reto=True)
    f.mancha([(.05, .64), (.20, .66), (.33, .80), (.40, .74), (.36, .56), (.24, .50), (.10, .54)]); f.traco([(.32, .76), (.39, .86)], .035, .028, reto=True); f.mancha([(-.08, .64), (-.24, .64), (-.36, .74), (-.43, .66), (-.36, .50), (-.22, .48), (-.10, .54)]); f.traco([(-.37, .71), (-.42, .82)], .035, .028, reto=True)
    cabeca(f, (.03, .76), .088); f.traco([(-.16, .46), (.0, .43), (.16, .46)], .012, .012, .02, True); estampa(f, [(-.09, .36), (.02, .33), (.12, .36), (-.03, .56), (.25, .62), (-.27, .60)], .017)
    mascara(f, (-.30, .91), .062, True, .3); mascara(f, (.02, .945), .055, True, -.1); mascara(f, (.31, .935), .058, True, -.3); f.guia((.0, .06), (.05, .30), (-.05, .52), (.03, .76)); f.guia((-.40, .78), (-.25, .56), (.0, .60), (.24, .58), (.40, .82)); return f.fim()
def riso_so():
    """O mesmo homem na estrada: o guarda-chuva aberto para o lado, cobrindo o vazio."""
    f = Folha(560, 512); f.mancha([(-.27, .60), (-.07, .61), (-.05, .46), (-.01, .22), (-.10, .14), (-.33, .15), (-.35, .26), (-.29, .44)]); f.traco([(-.20, .22), (-.14, .12), (-.17, .03)], .075, .04); f.traco([(-.17, .02), (-.08, .015)], .034, .02, reto=True); f.traco([(-.26, .22), (-.33, .12), (-.38, .05)], .07, .04); f.traco([(-.39, .05), (-.32, .015)], .034, .02, reto=True)
    f.mancha([(-.12, .59), (.0, .58), (.10, .52), (.07, .40), (-.04, .43), (-.13, .48)]); f.traco([(.07, .50), (.115, .54)], .03, .028, reto=True); cabeca(f, (-.15, .69), .078, riso=False); f.traco([(.10, .44), (.12, .60), (.15, .80)], .014, .014); a = np.linspace(0, np.pi, 30); g = -.16; c = A(.155, .755); R = A((np.cos(g), -np.sin(g)), (np.sin(g), np.cos(g))); f.cheio([tuple(c + R @ A(.345 * np.cos(q), .195 * np.sin(q))) for q in a] + [tuple(c + R @ A(-.345 + .69 * k / 6, .020 * (k % 2) - .012)) for k in range(7)])
    [f.traco([tuple(c + R @ A(0, .19)), tuple(c + R @ A(x * .55, .125)), tuple(c + R @ A(x, .01))], .006, .006, fura=True) for x in (-.23, -.08, .08, .23)]; estampa(f, [(-.24, .30), (-.13, .27), (-.19, .40), (-.02, .49)], .016); f.traco([(-.30, .40), (-.18, .375), (-.06, .40)], .012, .012, .02, True)
    f.guia((-.18, .02), (-.18, .30), (-.20, .52), (-.13, .72)); f.guia((-.18, .72), (-.06, .90), (.16, .95), (.38, .86), (.49, .68)); return f.fim()
def puxa():
    """Puxando a carroça, curvado."""
    f = Folha(420, 512); f.mancha([(-.02, .56), (.12, .64), (.20, .58), (.14, .42), (.06, .34), (.10, .20), (-.04, .17), (-.24, .20), (-.24, .30), (-.13, .40)]); f.traco([(.13, .58), (.18, .66)], .06, .05, reto=True); f.traco([(-.06, .28), (.05, .16), (.02, .03)], .08, .045); f.traco([(.02, .02), (.11, .015)], .035, .02, reto=True); f.traco([(-.18, .27), (-.25, .15), (-.34, .07)], .08, .045); f.traco([(-.35, .06), (-.28, .02)], .035, .02, reto=True); f.mancha([(.02, .60), (.14, .58), (.10, .40), (-.04, .34), (-.10, .42)]); f.traco([(.02, .40), (-.10, .35), (-.38, .33)], .035, .02); cabeca(f, (.20, .70), .085, riso=False); estampa(f, [(-.08, .36), (-.14, .28), (.02, .50), (-.02, .27)], .017); return f.fim()
def menina():
    """Quem falta: miúda, de laço, na ponta dos pés, a mão para cima à espera de outra."""
    f = Folha(456, 512); f.mancha([(-.15, .56), (.10, .57), (.17, .40), (.27, .17), (.18, .11), (-.05, .09), (-.27, .13), (-.27, .24), (-.19, .40)]); f.traco([(-.08, .14), (-.08, .04)], .06, .04, reto=True); f.traco([(.07, .14), (.08, .04)], .06, .04, reto=True); [f.traco([(x, .03), (x + .07, .02)], .038, .022, reto=True) for x in (-.09, .07)]
    f.mancha([(.02, .56), (.14, .58), (.27, .74), (.35, .66), (.27, .48), (.12, .43)]); f.traco([(.28, .70), (.35, .82)], .045, .038, reto=True); f.roda((.355, .83), .026); f.mancha([(-.10, .55), (-.22, .50), (-.32, .36), (-.24, .30), (-.13, .38)])
    c = (-.01, .73); f.roda(c, .155, .15); f.mancha([(-.17, .72), (-.20, .56), (-.12, .54), (-.08, .66)]); f.mancha([(.12, .72), (.15, .58), (.10, .55), (.06, .66)]); f.mancha([(-.03, .87), (-.16, .97), (-.20, .86), (-.10, .82)]); f.mancha([(-.03, .87), (.10, .98), (.15, .87), (.04, .82)]); f.roda((-.03, .875), .026)
    f.traco([(.02, .68), (.07, .655), (.115, .69)], .008, .008, .024, True); f.roda((.03, .745), .013, fura=True); f.roda((.105, .745), .012, fura=True); f.traco([(-.17, .43), (.0, .40), (.16, .43)], .03, .03, .04, True); estampa(f, [(-.16, .24), (-.03, .19), (.11, .22), (.03, .31), (-.10, .33), (.26, .62), (-.24, .40)], .020)
    f.guia((-.06, .04), (-.20, .16), (.0, .22), (.12, .36), (-.04, .55)); f.guia((-.05, .60), (-.14, .72), (-.03, .87), (.12, .76), (.05, .62)); f.guia((.06, .54), (.22, .60), (.35, .82)); return f.fim()
def pede():
    """De joelhos, entregando uma máscara pequena com as duas mãos."""
    f = Folha(500, 512); f.mancha([(-.18, .56), (.02, .58), (.08, .40), (.18, .18), (.16, .03), (-.10, .02), (-.38, .03), (-.36, .14), (-.24, .22), (-.22, .40)]); f.mancha([(-.04, .56), (.10, .54), (.24, .52), (.26, .42), (.10, .40), (-.02, .44)]); f.traco([(.24, .47), (.34, .48)], .035, .03, reto=True); cabeca(f, (.0, .65), .085, riso=False); mascara(f, (.40, .53), .066, True, -.2); estampa(f, [(-.12, .30), (.0, .26), (-.05, .14), (-.20, .11), (.08, .11), (.12, .47)], .017); return f.fim()
def vulto():
    """O único espectador que ficou: alto, sem rosto, sem recorte nenhum."""
    f = Folha(440, 512); f.mancha([(-.10, .80), (-.07, .93), (.02, .97), (.11, .92), (.13, .80), (.22, .70), (.27, .50), (.30, .22), (.38, .03), (.20, .0), (.0, .02), (-.22, .0), (-.36, .02), (-.28, .22), (-.25, .50), (-.20, .70)], n=120); r = np.random.default_rng(2); [f.traco([(x, .16), (x + r.uniform(-.05, .05), .07), (x + r.uniform(-.08, .08), .0)], .06, .012) for x in np.linspace(-.3, .32, 11)]; f.mancha([(-.20, .60), (-.36, .52), (-.44, .44), (-.38, .40), (-.24, .44)]); [f.traco([(-.42, .43), (-.47 - .01 * k, .40 - .02 * k)], .018, .006, reto=True) for k in range(3)]; return f.fim()
def carroca():
    """A carroça da trupe, com lanternas, bandeirinha e máscaras penduradas."""
    f = Folha(696, 512); f.cheio([(-.52, .24), (.42, .24), (.42, .30), (-.52, .30)]); f.cheio([(-.46, .30), (.34, .30), (.34, .62), (-.46, .62)]); f.mancha([(-.58, .62), (-.44, .74), (-.06, .82), (.32, .74), (.46, .62), (.30, .645), (-.06, .66), (-.42, .645)]); f.cheio([(-.42, .37), (.30, .37), (.30, .58), (-.42, .58)], True); [f.traco([(x, .36), (x, .59)], .014, .014, reto=True) for x in (-.24, -.06, .12)]; f.traco([(.40, .27), (.70, .33)], .024, .02, reto=True)
    for x, k in ((-.33, 1), (-.15, 1), (.03, 0), (.21, 1)): mascara(f, (x, .48), .058, bool(k))
    f.co.paste(0, (0, 0, *f.co.size)) if False else None; c = A(-.10, .19); a = np.linspace(0, 2 * np.pi, 60); f.traco(np.stack([c[0] + .165 * np.cos(a), c[1] + .165 * np.sin(a)], 1), .04, .04, reto=True); [f.traco([tuple(c), tuple(c + .15 * A(np.cos(q), np.sin(q)))], .022, .018, reto=True) for q in np.linspace(0, 2 * np.pi, 9)[:-1]]; f.roda(c, .035)
    for x in (-.54, .42): f.traco([(x, .64), (x, .57)], .008, .008, reto=True); f.roda((x, .52), .038, .05); [f.traco([(x - .03, y), (x + .03, y)], .006, .006, fura=True, reto=True) for y in (.50, .53)]
    f.traco([(-.06, .80), (-.06, .97)], .012, .010, reto=True); f.cheio([(-.06, .97), (.10, .93), (-.06, .88)]); return f.fim()
def banco():
    f = Folha(112, 90); f.cheio([(-.52, .62), (.52, .62), (.52, .80), (-.52, .80)]); [f.traco([(s * .34, .62), (s * .42, .02)], .11, .10, reto=True) for s in (-1, 1)]; f.traco([(-.36, .28), (.36, .28)], .07, .07, reto=True); return f.fim()
def plateia():
    """As cabeças da primeira fila, vistas de costas, com um lugar baixinho vazio."""
    f = Folha(960, 200); r = np.random.default_rng(6)
    for i, x in enumerate(np.linspace(-2.2, 2.2, 11)):
        if i == 5: continue
        h = .56 + .20 * r.random(); f.roda((x, h), .13, .15); f.mancha([(x - .22, 0), (x - .19, h - .26), (x - .07, h - .12), (x + .07, h - .12), (x + .19, h - .26), (x + .22, 0)]); (i % 3 == 0) and f.roda((x, h + .17), .06); (i % 4 == 1) and f.mancha([(x - .22, h + .06), (x, h + .26), (x + .22, h + .06)])
    return f.fim()
def arvore():
    f = Folha(400, 512); f.traco([(-.05, .0), (.0, .25), (-.09, .48), (.06, .70)], .075, .03, .05); f.traco([(-.05, .42), (.14, .50), (.26, .50)], .035, .014); [f.mancha([(x - w, y), (x - w * .5, y + .075), (x, y + .10), (x + w * .55, y + .07), (x + w, y), (x, y - .025)]) for x, y, w in ((.05, .80, .22), (-.10, .64, .24), (.24, .54, .15), (.02, .90, .13))]; [f.traco([(x - .08, y + .03), (x + .08, y + .035)], .005, .005, .012, True) for x, y in ((.05, .81), (-.10, .65), (.24, .55))]; return f.fim()
def mao():
    """A mão do contrarregra atrás do papel."""
    f = Folha(512, 460); f.mancha([(-.16, -.05), (-.17, .20), (-.24, .40), (-.14, .56), (.10, .56), (.20, .42), (.16, .20), (.15, -.05)])
    for a, b, c, w in (((-.18, .48), (-.26, .68), (-.24, .88), .070), ((-.07, .54), (-.10, .78), (-.04, .97), .072), ((.04, .54), (.07, .77), (.13, .93), .070), ((.14, .50), (.22, .68), (.29, .80), .062), ((-.17, .28), (-.36, .36), (-.44, .52), .070)): f.traco([a, b, c], w, .028, w * .82)
    return f.fim()

BONECOS = dict(riso=riso, chuva=riso_so, puxa=puxa, menina=menina, pede=pede, vulto=vulto, carroca=carroca, banco=banco, plateia=plateia, arvore=arvore, mao=mao); PORTAS = dict(onda=onda, sol=sol, vento=vento)
def grava(a, arq): Image.fromarray(np.clip(a * 255, 0, 255).astype('u1'), 'RGB').save(os.path.join(RAIZ, 'assets/environments', arq), optimize=True)
if __name__ == '__main__':
    d = dict(portas={}, bonecos={}); P = np.zeros((460, 1536, 3)); red = lambda t: [[round(float(x), 4), round(float(y), 4)] for x, y in t]
    for k, (n, q) in enumerate(PORTAS.items()):
        f = Folha.fim; guarda = {}; Folha.fim = lambda s, *a, _g=guarda: (_g.update(t=s.tr), f(s, *a))[1]; P[:, 512 * k:512 * (k + 1)] = q(); Folha.fim = f; d['portas'][n] = [red(t) for t in guarda['t']]
    grava(P, 'portas.png'); T = np.zeros((1024, 2048, 3)); pos = dict(riso=(0, 0), chuva=(484, 0), puxa=(1048, 0), menina=(1472, 0), pede=(0, 512), vulto=(504, 512), arvore=(948, 512), carroca=(1352, 512), banco=(1932, 60), plateia=None, mao=None)
    M = np.zeros((664, 1536, 3))
    for n, q in BONECOS.items():
        guarda = {}; f = Folha.fim; Folha.fim = lambda s, *a, _g=guarda: (_g.update(t=s.tr), f(s, *a))[1]; im = q(); Folha.fim = f; h, w = im.shape[:2]; alvo = T
        if n == 'plateia': y, x = 860 - 0, 0; alvo = None
        elif n == 'mao': y, x = 0, 0; alvo = None
        else: x, y = pos[n]
        if alvo is None: grava(im, 'sombra_mao.png') if n == 'mao' else grava(im, 'sombra_plateia.png'); reg = [0, 0, 1, 1]
        else: T[y:y + h, x:x + w] = im; reg = [round(x / 2048, 5), round(y / 1024, 5), round(w / 2048, 5), round(h / 1024, 5)]
        d['bonecos'][n] = dict(reg=reg, prop=round(w / h, 4), tracos=[red(t) for t in guarda['t']])
    grava(T, 'sombras.png'); json.dump(d, open(os.path.join(RAIZ, 'data/palco.json'), 'w'), separators=(',', ':')); print({k: len(v['tracos']) for k, v in d['bonecos'].items()})
