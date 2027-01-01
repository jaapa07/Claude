"""As cinco páginas do mundo 2 (escorpiao, arco, ancora, muralha, copia), na tinta das outras: corpo quase preto em facetas, beirada elétrica, veios acesos.
Saída: assets/parchment/<nome>.png e ordem_<nome>.png, o segundo atlas do livro (assets/parchment/paginas2.png, 4 x 2), as cartas dos níveis (assets/ui/veios/<nome>.png e assets/parchment/niveis2.webp),
a pintura da Muralha (assets/parchment/muralha_cor.png) e as pinceladas delas em data/pinceladas.json.   uso: python3 desenhos_deserto.py [pasta de prova]"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from malha import curva, ruido, uni
from paginas import PG, RAIZ, letra, pagina, traco
import tracos as T
sys.path.insert(0, os.path.join(RAIZ, 'tools', 'ui')); import veios as V
NOVAS = ['escorpiao', 'arco', 'ancora', 'muralha', 'copia', 'raposa', 'sino', 'espadas', 'armadura']                 # da raposa em diante são do mundo 3 (capítulos 20, 21, 25 e 26)
A = lambda *v: np.array(v, float)
AZUL = dict(fundo=(7, 6, 36), tom=(30, 30, 128), aresta=(24, 66, 196), beira=(44, 156, 255), luz=(150, 246, 255)); ROXO = dict(fundo=(20, 6, 44), tom=(84, 30, 140), aresta=(130, 70, 220), beira=(170, 100, 255), luz=(232, 206, 255)); OURO = dict(fundo=(52, 26, 6), tom=(120, 70, 14), aresta=(220, 150, 40), beira=(255, 196, 70), luz=(255, 244, 196))
PAPIRO = dict(fundo=(196, 156, 92), tom=(46, 48, 44), aresta=(150, 108, 54), beira=(255, 236, 184), luz=(255, 250, 226))


class Tela:
    """Peças empilhadas: cada uma tem as suas facetas e a sua beirada acesa, então as de cima se destacam das de baixo."""
    def __init__(s, W, H): s.W, s.H = W, H; s.C = np.zeros((H, W, 3)); s.a = np.zeros((H, W)); s.k = 0; s.y, s.x = np.mgrid[0:H, 0:W]
    def mascara(s, *des):
        im = Image.new('L', (s.W, s.H)); d = ImageDraw.Draw(im)
        for f in des: f(d)
        return np.asarray(im) / 255.
    def peca(s, m, cor=AZUL, passo=74, beira=1., treme=.18, veio=.5):
        s.k += 1; W, H = s.W, s.H; r = np.random.default_rng(s.k * 7); yy, xx = np.where(m > .3); y0, y1, x0, x1 = max(yy.min() - 24, 0), min(yy.max() + 24, H), max(xx.min() - 24, 0), min(xx.max() + 24, W); h, w = y1 - y0, x1 - x0; J = np.s_[y0:y1, x0:x1]
        n = ruido(H, W, 46, s.k % 9, 3)[J]; mm = nd.gaussian_filter(m[J], 2.5) + (n - .5) * treme > .5; D = nd.distance_transform_edt(np.pad(mm, 2))[2:-2, 2:-2]; q = max(int(h * w / passo**2), 5); p = r.uniform(0, 1, (q, 2)) * [w, h]
        X, Y = s.x[J] - x0, s.y[J] - y0; k, i = cKDTree(p).query(np.stack([X.ravel() + 26 * (n.ravel() - .5), Y.ravel()], 1), k=2); bo = (k[:, 1] - k[:, 0]).reshape(h, w); tom = r.uniform(0, 1, q)[i[:, 0]].reshape(h, w)
        luz = np.clip(1.15 - 1.1 * np.hypot((X / w - .36), (Y / h - .24)), .25, 1); C = A(*cor['fundo']) + tom[..., None] * A(*cor['tom']) * luz[..., None] * np.clip((D[..., None] - 5) / 22, 0, 1); ar = np.exp(-(bo / 4.2)**2) * (tom > .35); C += (ar * luz * .9)[..., None] * A(*cor['aresta']) * .8
        if veio: v = np.exp(-(bo / 3.2)**2) * (tom > 1 - veio * .30) * np.clip((D - 9) / 9, 0, 1); C = C * (1 - v[..., None]) + v[..., None] * A(*cor['luz']); hv = nd.gaussian_filter(v, 9)[..., None] * 1.1; C += hv * A(*cor['beira']) * .8
        L = np.clip(1 - np.abs(D - 8) / 5.5, 0, 1) * (ruido(H, W, 90, (s.k + 4) % 9, 2)[J] > .30) * beira; C = C * (1 - L[..., None] * .92) + L[..., None] * A(*cor['beira']) * .92
        al = np.clip(nd.gaussian_filter(mm.astype(float), 1.3), 0, 1); fora = np.clip(nd.gaussian_filter(nd.binary_dilation(mm, iterations=7).astype(float), 2.5) - al, 0, 1) * s.a[J]; s.C[J] = s.C[J] * (1 - .85 * fora[..., None]) + A(3, 3, 20) * .85 * fora[..., None]      # sombra escura em volta, só por cima do que já há
        s.C[J] = s.C[J] * (1 - al[..., None]) + C * al[..., None]; s.a[J] = np.maximum(s.a[J], al)
    def aceso(s, m, cor=AZUL, halo=16, k=1.):
        """Luz: miolo quase branco, com o halo da cor."""
        h = np.clip(nd.gaussian_filter(m, halo) * 1.6, 0, 1)[..., None] * s.a[..., None] * .8 * k; s.C = s.C * (1 - h) + A(*cor['beira']) * h; a = nd.gaussian_filter(m, 1.2)[..., None]; s.C = s.C * (1 - a) + A(*cor['luz']) * a; s.a = np.maximum(s.a, a[..., 0])
    def fim(s, lado=440): o = Image.fromarray(np.clip(np.dstack([s.C, s.a * 255]), 0, 255).astype('u1'), 'RGBA'); o = o.crop(o.getbbox()); o.thumbnail((lado, lado), Image.LANCZOS); return o


def gomo(pts, larg, n=90, ini=.05, fim=.05, gordo=.75):
    """Pincelada em polígono: larga no meio, `ini` e `fim` dizem quanto sobra nas pontas."""
    q = curva(A(*pts), n); t = uni(np.gradient(q, axis=0)); nn = np.stack([-t[:, 1], t[:, 0]], 1); u = np.linspace(0, 1, n); w = larg * np.maximum(np.sin(np.pi * u)**gordo, np.maximum(ini * (1 - u * 2), fim * (u * 2 - 1))) / 2; return np.vstack([q + nn * w[:, None], (q - nn * w[:, None])[::-1]])
def cano(pts, w0, w1, n=90): q = curva(A(*pts), n); t = uni(np.gradient(q, axis=0)); nn = np.stack([-t[:, 1], t[:, 0]], 1); w = np.linspace(w0, w1, n) / 2; return np.vstack([q + nn * w[:, None], (q - nn * w[:, None])[::-1]])
pol = lambda p: lambda d: d.polygon([tuple(v) for v in p], fill=255)
eli = lambda x, y, rx, ry=None: lambda d: d.ellipse([x - rx, y - (ry or rx), x + rx, y + (ry or rx)], fill=255)
def ovo(x, y, rx, ry, g): t = np.linspace(0, 2 * np.pi, 50); g = np.radians(g); a, b = rx * np.cos(t), ry * np.sin(t); return pol(np.stack([x + a * np.cos(g) - b * np.sin(g), y + a * np.sin(g) + b * np.cos(g)], 1))

def chamas(s, l, cor=AZUL):
    """Línguas de tinta soltas e pingos, como nas outras páginas."""
    for P, w in l: s.peca(s.mascara(pol(gomo(P, w, ini=.5))), cor, beira=.9, veio=0)
def pingos(s, lista, cor=AZUL):
    r = np.random.default_rng(4)
    for x, y, k in lista: a = r.uniform(0, 6.3); s.peca(s.mascara(pol(gomo([(x, y), (x + 1.6 * k * np.cos(a), y + 1.6 * k * np.sin(a)), (x + 3.4 * k * np.cos(a), y + 3.4 * k * np.sin(a))], k * 1.5, ini=.9))), cor, veio=0, treme=.05)


def escorpiao():
    s = Tela(1300, 1060); m = s.mascara
    chamas(s, [([(420, 640), (300, 560), (240, 610), (150, 520), (170, 440)], 62), ([(380, 700), (250, 700), (170, 760), (90, 700)], 50), ([(470, 560), (400, 470), (430, 400), (370, 330)], 46)])
    for x, k in ((500, -1.25), (580, -.75), (700, .55), (780, 1.0)): s.peca(m(pol(cano([(x, 720), (x + 70 * k, 760), (x + 165 * k, 700), (x + 205 * k, 800), (x + 215 * k, 965)], 40, 8))), passo=50, veio=.2)                   # pernas de lá
    cauda = curva(A((420, 660), (290, 560), (240, 400), (300, 240), (450, 150), (600, 150)), 60)
    for i, k in enumerate((4, 15, 26, 36, 46, 55)): p = cauda[k]; t = cauda[min(k + 3, 59)] - cauda[k - 3]; s.peca(m(ovo(p[0], p[1], 82 - i * 4, 74 - i * 7, np.degrees(np.arctan2(t[1], t[0])))), passo=46, veio=.55)
    s.peca(m(pol(gomo([(590, 90), (690, 110), (770, 200), (800, 330), (770, 420)], 118, ini=.6, fim=.0, gordo=.9))), passo=44, veio=.3); s.aceso(m(pol(gomo([(700, 150), (770, 250), (780, 330), (768, 408)], 26))), halo=20)                                                      # o ferrão aceso
    s.aceso(m(pol(gomo([(764, 440), (762, 470), (766, 505)], 26, ini=.2))), ROXO, 12); s.aceso(m(eli(768, 548, 11)), ROXO, 8)
    for x, y, rx, ry, g in ((455, 690, 120, 92, 14), (560, 715, 128, 104, 4), (680, 720, 132, 108, -3)): s.peca(m(ovo(x, y, rx, ry, g)), passo=56, veio=.7)
    s.peca(m(ovo(815, 725, 135, 98, -4)), passo=54, veio=.4)
    for x, k in ((500, -1.2), (590, -.62), (690, .5), (775, 1.0)): s.peca(m(pol(cano([(x, 770), (x + 80 * k, 830), (x + 190 * k, 760), (x + 235 * k, 870), (x + 262 * k, 1045)], 66, 11))), passo=46, veio=.45)                    # pernas de cá
    for dx, dy, e in ((40, -120, .82), (0, 0, 1.)):                                                                                                                                                                  # pinças: a de lá e a de cá
        q = lambda *P: [(850 + dx + (x - 850) * e, 760 + dy + (y - 760) * e) for x, y in P]; s.peca(m(pol(cano(q((840, 770), (930, 850), (1010, 800), (1050, 720)), 58 * e, 66 * e))), passo=46, veio=.3)
        s.peca(m(pol(gomo(q((1000, 740), (1060, 640), (1170, 590), (1270, 640), (1262, 700)), 170 * e, ini=.5, fim=0, gordo=.8))), passo=52, veio=.6); s.peca(m(pol(gomo(q((1040, 760), (1120, 760), (1210, 760), (1250, 712)), 78 * e, ini=.6, fim=0))), passo=44, veio=.3)
    s.aceso(m(ovo(868, 668, 26, 13, 24), ovo(918, 690, 20, 11, 24)), halo=14); s.aceso(m(pol(gomo([(900, 770), (930, 800), (924, 835)], 16))), halo=8, k=.6)
    pingos(s, [(120, 330, 15), (180, 260, 9), (520, 40, 12), (880, 90, 14), (960, 180, 9), (1010, 470, 15), (1180, 440, 10), (60, 860, 13), (330, 900, 10), (1130, 900, 12), (860, 300, 8)]); return s.fim(460)

def arco():
    s = Tela(1000, 1300); m = s.mascara; esp = lambda P: [(x, 1300 - y) for x, y in P]
    chamas(s, [([(640, 330), (760, 260), (730, 170), (840, 90)], 60), ([(700, 420), (820, 400), (860, 300), (930, 320)], 46), ([(640, 970), (770, 1010), (760, 1110), (880, 1180)], 60), ([(700, 880), (830, 900), (870, 1000), (940, 970)], 46)])
    fio = m(lambda d: d.line([(296, 80), (120, 650), (296, 1220)], fill=255, width=9)); s.peca(m(lambda d: d.line([(296, 80), (120, 650), (296, 1220)], fill=255, width=22)), veio=0, treme=0, beira=0); s.aceso(fio, halo=8)
    for f in (lambda P: P, esp):
        s.peca(m(pol(gomo(f([(700, 660), (690, 470), (560, 300), (380, 210), (290, 80), (350, 20)]), 118, ini=.9, fim=.0, gordo=.55))), passo=58, veio=.75); s.peca(m(pol(gomo(f([(690, 500), (780, 450), (800, 360), (770, 300)]), 62, ini=.8, fim=0))), passo=44, veio=.3); s.peca(m(pol(gomo(f([(560, 300), (600, 220), (570, 140)]), 50, ini=.8, fim=0))), passo=44, veio=.2)
    s.peca(m(pol(cano([(708, 540), (722, 650), (708, 760)], 92, 92))), passo=46, veio=.3); 
    for y in (560, 610, 690, 740): s.aceso(m(lambda d: d.line([(668, y + 6), (764, y - 6)], fill=255, width=9)), halo=8, k=.7)
    s.peca(m(pol(cano([(110, 650), (500, 650), (850, 650)], 26, 26))), passo=40, veio=.6, treme=.05); s.peca(m(pol([(985, 650), (830, 585), (862, 650), (830, 715)])), passo=40, veio=.4, treme=.05); s.aceso(m(pol([(960, 650), (872, 616), (888, 650), (872, 684)])), halo=18)                                    # a flecha
    for k in (1, -1): s.peca(m(pol(gomo([(120, 650), (90, 650 - 40 * k), (20, 650 - 70 * k), (150, 650 - 66 * k), (230, 650 - 10 * k)], 44, ini=.4))), passo=36, veio=0)
    pingos(s, [(470, 480, 12), (520, 860, 10), (380, 380, 9), (930, 520, 11), (900, 800, 14), (150, 260, 12), (180, 1050, 12), (640, 60, 10), (620, 1250, 12)]); return s.fim(440)

def ancora():
    s = Tela(1000, 1300); m = s.mascara; c = 500
    chamas(s, [([(300, 900), (170, 800), (190, 690), (90, 600), (130, 520)], 60), ([(700, 900), (830, 800), (810, 690), (910, 600), (870, 520)], 60), ([(500, 1180), (470, 1240), (500, 1295)], 40)])
    for i, (x, y, g) in enumerate(((560, 60, 62), (640, 130, 24), (560, 190, 118))):                                                                                                                                  # três elos subindo
        a = m(ovo(x, y, 62, 38, g)) * (1 - m(ovo(x, y, 34, 14, g))); s.peca(a, passo=34, veio=.3, treme=.04)
    s.peca(m(eli(c, 300, 92)) * (1 - m(eli(c, 300, 50))), passo=40, veio=.4, treme=.06); s.peca(m(pol(cano([(c, 370), (c, 700), (c, 1090)], 84, 118))), passo=58, veio=.8)
    s.peca(m(pol(cano([(270, 470), (c, 452), (730, 470)], 62, 62)), eli(262, 470, 48), eli(738, 470, 48)), passo=48, veio=.4)
    for k in (-1, 1):
        f = lambda *P: [(c + (x - c) * k, y) for x, y in P]; s.peca(m(pol(gomo(f((c - 20, 1080), (640, 1100), (780, 1020), (850, 880), (860, 760)), 150, ini=.95, fim=.0, gordo=.5))), passo=58, veio=.7); s.peca(m(pol(f((872, 690), (720, 800), (800, 830), (826, 960), (930, 870)))), passo=48, veio=.4); s.aceso(m(pol(f((868, 722), (780, 792), (838, 812)))), halo=14, k=.8)
    s.peca(m(pol([(c - 78, 1040), (c + 78, 1040), (c + 46, 1130), (c, 1190), (c - 46, 1130)])), passo=44, veio=.3)
    t = np.linspace(0, 1, 60); s.aceso(m(pol(gomo([(c, 560), (c - 22, 640), (c + 18, 720), (c - 8, 830), (c + 4, 930)], 24))), halo=18); s.aceso(m(eli(c, 300, 60)) * (1 - m(eli(c, 300, 50))), halo=8, k=.7)
    s.peca(m(pol(gomo([(330, 620), (440, 560), (620, 640), (560, 760), (380, 800), (420, 900), (640, 880), (700, 960)], 40, ini=.3))), passo=40, veio=.2)                                                                    # a corda de tinta enrolada na haste
    pingos(s, [(330, 330, 12), (690, 360, 13), (250, 600, 10), (760, 600, 12), (90, 980, 14), (930, 1010, 12), (280, 1180, 12), (720, 1200, 14), (420, 120, 9)]); return s.fim(440)

def muralha():
    s = Tela(1300, 1000); m = s.mascara
    chamas(s, [([(120, 860), (40, 780), (70, 660), (10, 560)], 56), ([(1180, 860), (1265, 780), (1230, 660), (1290, 560)], 56), ([(180, 180), (110, 110), (150, 40)], 44), ([(1120, 180), (1190, 110), (1150, 40)], 44), ([(400, 880), (500, 950), (640, 900), (800, 960), (900, 890)], 70)])
    t = np.linspace(0, 1, 50); topo = np.stack([200 + 900 * t, 250 - 40 * np.sin(np.pi * t)], 1); base = np.stack([200 + 900 * t, 850 + 30 * np.sin(np.pi * t)], 1)[::-1]; f = np.vstack([topo, base]); s.peca(m(pol(f)), PAPIRO, passo=150, veio=0, treme=.08)
    for y0 in (300, 790): s.aceso(m(lambda d: d.line([(x, y0 - (40 if y0 < 500 else -26) * np.sin(np.pi * (x - 200) / 900)) for x in range(236, 1066, 12)], fill=255, width=7)), dict(beira=(60, 110, 220), luz=(20, 40, 150)), 4, .5)
    muro = Image.new('L', (1300, 1000)); d = ImageDraw.Draw(muro)                                                                                                                                                     # um muro de pedras desenhado no papiro
    for j in range(4):
        for i in range(-1, 6): x = 300 + i * 150 + (75 if j % 2 else 0); y = 345 + j * 104; x0, x1 = max(x, 285), min(x + 134, 1015); (x1 - x0 > 26) and d.rounded_rectangle([x0, y + 5 * np.sin(i * 2.1 + j), x1, y + 88 + 4 * np.cos(i + j)], 20, fill=255)
    s.peca(np.asarray(muro) / 255., passo=88, veio=.6, treme=.12); s.aceso(m(eli(650, 558, 86)) * (1 - m(eli(650, 558, 68))), halo=14); s.aceso(m(pol(gomo([(650, 505), (612, 560), (650, 606), (688, 560), (650, 512)], 20, gordo=.3, ini=.6, fim=.6))), halo=12)
    for x in (165, 1135):                                                                                                                                                                                             # os dois rolos
        s.peca(m(lambda d: d.rounded_rectangle([x - 74, 150, x + 74, 905], 34, fill=255)), PAPIRO, passo=170, veio=0, treme=.05); s.peca(m(lambda d: d.rounded_rectangle([x - 88, 190, x + 88, 250], 18, fill=255), lambda d: d.rounded_rectangle([x - 88, 806, x + 88, 866], 18, fill=255)), passo=50, veio=.4, treme=.05)
        s.peca(m(lambda d: d.rounded_rectangle([x - 34, 70, x + 34, 160], 14, fill=255), eli(x, 66, 48), lambda d: d.rounded_rectangle([x - 34, 895, x + 34, 950], 14, fill=255), eli(x, 950, 42)), passo=40, veio=.4, treme=.05)
        a = np.linspace(0, 3.6 * np.pi, 60); s.aceso(m(lambda d: d.line([(x + (6 + 2.7 * v) * np.cos(v), 528 + (6 + 2.7 * v) * np.sin(v) * 1.5) for v in a], fill=255, width=8)), dict(beira=(60, 110, 220), luz=(24, 44, 150)), 4, .5)
    pingos(s, [(330, 60, 13), (640, 90, 11), (960, 60, 14), (60, 420, 10), (1240, 430, 12), (300, 960, 12), (1010, 960, 12)]); return s.fim(440)

def copia():
    s = Tela(1200, 1200); m = s.mascara
    def gota(x, y, e, g, cor, k):
        q = lambda P: [(x + ((px * np.cos(g) - py * np.sin(g)) * e) * k, y + (px * np.sin(g) + py * np.cos(g)) * e) for px, py in P]
        chamas(s, [(q([(-150, 180), (-260, 120), (-250, 0), (-340, -60), (-310, -150)]), 56 * e), (q([(150, 220), (260, 190), (280, 80)]), 44 * e)], cor)
        t = np.linspace(0, 1, 70); lx = 205 * np.sin(np.pi * t**1.55)**.86; yy = -400 + 720 * t; s.peca(m(pol(q([*zip(lx, yy), *zip(-lx[::-1], yy[::-1])]))), cor, passo=84, veio=.8)
        s.aceso(m(pol(gomo(q([(-120, 90), (-128, 170), (-80, 240)]), 30 * e))), cor, 14, .9)
        for i in (-1, 1): s.aceso(m(pol(gomo(q([(i * 84, 62), (i * 62, 34), (i * 30, 60)] if i < 0 else [(30, 60), (62, 34), (84, 62)]), 30 * e, gordo=.5))), cor, 12)                                                         # os olhinhos
        s.aceso(m(pol(gomo(q([(-52, 136), (0, 168), (52, 136)]), 22 * e))), cor, 9)
    gota(760, 560, .98, .10, ROXO, -1); s.peca(m(pol(gomo([(560, 180), (640, 420), (560, 640), (640, 860), (580, 1080)], 26, ini=.2))), OURO, passo=40, veio=0, treme=.05); gota(420, 640, 1.08, -.06, AZUL, 1)
    for x, y, r_ in ((1010, 250, 40), (930, 960, 28), (640, 1090, 22), (1090, 760, 20)): s.aceso(m(pol([(x, y - r_ * 1.6), (x + r_ * .42, y - r_ * .42), (x + r_ * 1.6, y), (x + r_ * .42, y + r_ * .42), (x, y + r_ * 1.6), (x - r_ * .42, y + r_ * .42), (x - r_ * 1.6, y), (x - r_ * .42, y - r_ * .42)])), OURO, 10)
    pingos(s, [(160, 250, 13), (90, 760, 12), (260, 1090, 12), (520, 90, 12)]); pingos(s, [(1080, 430, 14), (900, 90, 11), (1000, 1080, 12)], ROXO); return s.fim(440)

def raposa():
    """A raposa sentada, de lado, com as nove caudas abertas em leque; três delas já são outra coisa (roxa)."""
    s = Tela(1500, 1360); m = s.mascara; o = A(640, 1130)
    for i in (0, 8, 1, 7, 2, 6, 3, 5, 4):                                                       # as de trás primeiro: compridas, finas na raiz, gordas na ponta
        g = np.radians(176 + 13.2 * i); k = (.80, .90, .96, 1.02, 1.06, 1.04, 1.0, .94, .86)[i]; cor = ROXO if i in (1, 4, 7) else AZUL; d = A(np.cos(g), np.sin(g)); n = A(-d[1], d[0]); c = -1 if i < 5 else -.6
        q = curva(np.stack([o + d * 60, o + d * 230 * k - n * 60 * c, o + d * 420 * k - n * 20 * c, o + d * 560 * k + n * 60 * c, o + d * 655 * k + n * 66 * c]), 90); t_ = uni(np.gradient(q, axis=0)); nn = np.stack([-t_[:, 1], t_[:, 0]], 1); u = np.linspace(0, 1, 90); w = (24 + 74 * np.sin(np.pi * np.clip(u, 0, 1)**1.9)**.9) * np.clip((1 - u) / .10, 0, 1)**.6 * .78
        s.peca(m(pol(np.vstack([q + nn * w[:, None], (q - nn * w[:, None])[::-1]]))), cor, passo=60, veio=.4); s.aceso(m(pol(gomo([q[66] + nn[66] * 20, q[76] + nn[76] * 15, q[86]], 20))), cor, 14, .9)
    f = lambda *P: pol(curva(A(*P), 120))
    s.peca(m(f((760, 800), (700, 900), (560, 1000), (520, 1140), (560, 1260), (700, 1290), (860, 1280), (930, 1280), (985, 1285), (975, 1180), (965, 1060), (985, 920), (960, 800), (900, 720), (820, 720), (760, 800))), passo=66, veio=.55)      # corpo sentado, peito alto
    s.peca(m(f((560, 1180), (600, 1060), (720, 1030), (800, 1110), (790, 1220), (850, 1270), (800, 1300), (640, 1300), (560, 1180))), passo=54, veio=.5); s.peca(m(pol(cano([(930, 980), (945, 1120), (935, 1250), (1000, 1290)], 92, 48))), passo=44, veio=.35)       # coxa e pata da frente
    for x, y, e in ((846, 560, .92), (948, 548, 1.)): s.peca(m(f((x - 58 * e, y + 90), (x - 62 * e, y - 30), (x - 34 * e, y - 150 * e), (x - 12 * e, y - 205 * e), (x + 26 * e, y - 120 * e), (x + 58 * e, y - 10), (x + 56 * e, y + 90))), passo=42, veio=.3)
    s.peca(m(f((790, 690), (800, 590), (880, 545), (980, 560), (1050, 640), (1130, 700), (1186, 742), (1176, 768), (1080, 780), (1010, 800), (930, 850), (850, 830), (800, 770), (790, 690))), passo=52, veio=.45)          # cabeça e focinho fino
    s.peca(m(ovo(1184, 748, 21, 17, 20)), passo=30, veio=0); s.aceso(m(pol(gomo([(966, 690), (1010, 662), (1068, 690)], 30, gordo=.6))), halo=16); s.aceso(m(pol(gomo([(1030, 782), (1090, 768), (1150, 764)], 8))), halo=7, k=.6)
    s.aceso(m(pol(gomo([(850, 700), (890, 726), (884, 790)], 16)), pol(gomo([(896, 664), (930, 690), (926, 746)], 13))), ROXO, 9)                                              # as marcas do rosto que falta
    for x, y, r_ in ((1260, 420, 36), (1350, 560, 22), (1160, 320, 22)): s.aceso(m(pol([(x, y - r_ * 1.6), (x + r_ * .42, y - r_ * .42), (x + r_ * 1.6, y), (x + r_ * .42, y + r_ * .42), (x, y + r_ * 1.6), (x - r_ * .42, y + r_ * .42), (x - r_ * 1.6, y), (x - r_ * .42, y - r_ * .42)])), OURO, 10)
    pingos(s, [(1130, 960, 13), (1210, 1080, 10), (1110, 1200, 12), (1320, 880, 11)]); return s.fim(440)


def sino():
    """O sino de bronze do mosteiro: pendurado, com a tora encostada e três arcos de som saindo dele."""
    s = Tela(1400, 1400); m = s.mascara; cx = 760; f = lambda *P: pol(curva(A(*P), 140))
    for k, r_ in enumerate((560, 470, 380)):                                                    # o som, à esquerda e à direita
        for l in (-1, 1):
            a = np.radians(np.linspace(-34 + 4 * k, 34 - 4 * k, 40)); P = [(cx + l * r_ * 1.06 * np.cos(v), 730 + r_ * np.sin(v)) for v in a]; s.aceso(m(pol(gomo(P, 15 - 3 * k, ini=.3, fim=.3))), (AZUL, AZUL, OURO)[k], 13, .85)
    s.peca(m(lambda d: d.rounded_rectangle([cx - 430, 70, cx + 430, 150], 26, fill=255)), passo=90, veio=.5, treme=.06)                                                          # a trave
    s.peca(m(lambda d: d.line([(cx - 60, 330), (cx - 74, 250), (cx, 176), (cx + 74, 250), (cx + 60, 330)], fill=255, width=44, joint='curve')), OURO, passo=40, veio=.3)           # a alça
    s.peca(m(f((cx - 70, 316), (cx - 190, 336), (cx - 244, 420), (cx - 262, 620), (cx - 282, 860), (cx - 306, 1020), (cx - 356, 1120), (cx - 340, 1168), (cx, 1186), (cx + 340, 1168), (cx + 356, 1120), (cx + 306, 1020), (cx + 282, 860), (cx + 262, 620), (cx + 244, 420), (cx + 190, 336), (cx + 70, 316), (cx - 70, 316))), passo=74, veio=.5)
    for y, w, g in ((470, 250, 17), (850, 282, 17), (1066, 322, 20)): s.aceso(m(pol(gomo([(cx - w, y), (cx, y + 20), (cx + w, y)], g, ini=.7, fim=.7))), OURO, 10, .9)
    for l in (-1, 1):
        s.aceso(m(pol(gomo([(cx + l * 78, 494), (cx + l * 84, 660), (cx + l * 92, 846)], 12, ini=.7, fim=.7))), OURO, 9, .8)
        for i in range(2):
            for j in range(3): x, y = cx + l * (136 + 66 * i), 540 + 62 * j; s.aceso(m(eli(x, y, 15)), AZUL, 9, .9)
    s.aceso(m(eli(cx, 950, 62)) * (1 - m(eli(cx, 950, 46))), halo=12); s.aceso(m(pol(gomo([(cx, 912), (cx - 26, 950), (cx, 986), (cx + 26, 950), (cx, 916)], 13, gordo=.3, ini=.6, fim=.6))), halo=10)        # onde a tora bate
    s.peca(m(pol(cano([(60, 968), (250, 960), (424, 952)], 46, 52))), ROXO, passo=70, veio=.5, treme=.08); s.peca(m(lambda d: d.rounded_rectangle([372, 892, 430, 1012], 14, fill=255)), OURO, passo=34, veio=.3)   # a tora
    for x in (130, 300): s.peca(m(pol(cano([(x, 920), (x + 26, 560), (x + 40, 150)], 9, 8))), OURO, passo=60, veio=0, treme=.04)
    pingos(s, [(70, 420, 13), (1330, 300, 12), (1290, 1180, 14), (120, 1180, 12), (1060, 1280, 11), (420, 1260, 12)]); return s.fim(440)


def espadas():
    """As Espadas Flutuantes: três lâminas de gelo de pé no ar, em leque, e o traço do espelho que as liga."""
    s = Tela(1400, 1400); m = s.mascara
    def lamina(x, y, g, k, cor=AZUL):
        a = np.radians(g); R = lambda u, v: (x + k * (u * np.cos(a) - v * np.sin(a)), y + k * (u * np.sin(a) + v * np.cos(a))); P = lambda *l: pol([R(*q) for q in l]); c = lambda *l: pol(curva(A(*[R(*q) for q in l]), 90))
        s.peca(m(c((-44, 250), (-50, -40), (-40, -320), (4, -520), (40, -330), (50, -40), (44, 250), (0, 262), (-44, 250))), cor, passo=62, veio=.55, treme=.07); s.aceso(m(pol(gomo([R(10, 220), R(14, -60), R(8, -420)], 15 * k, ini=.8, fim=.2))), cor, 12, .9)
        s.peca(m(P((-118, 250), (118, 250), (126, 296), (-126, 296))), OURO, passo=34, veio=.3, treme=.06); s.peca(m(P((-32, 296), (32, 296), (27, 500), (-27, 500))), ROXO, passo=36, veio=.45, treme=.05)
        for v in (338, 390, 442): s.aceso(m(pol(gomo([R(-28, v - 16), R(0, v), R(28, v - 16)], 9 * k, ini=.8, fim=.8))), OURO, 7, .7)
        s.peca(m(eli(*R(0, 516), 36 * k)), OURO, passo=26, veio=.2)
    b = np.radians(np.linspace(18, 162, 70)); s.aceso(m(pol(gomo([(700 + 590 * np.cos(v), 640 + 560 * np.sin(v)) for v in b], 13, ini=.3, fim=.3))), AZUL, 12, .7)
    lamina(316, 690, -24, .88); lamina(1084, 690, 24, .88); lamina(700, 640, 0, 1.06)
    for x, y, r_ in ((520, 180, 24), (900, 210, 20), (700, 1290, 26)): s.aceso(m(pol([(x, y - r_ * 1.6), (x + r_ * .42, y - r_ * .42), (x + r_ * 1.6, y), (x + r_ * .42, y + r_ * .42), (x, y + r_ * 1.6), (x - r_ * .42, y + r_ * .42), (x - r_ * 1.6, y), (x - r_ * .42, y - r_ * .42)])), OURO, 10)
    pingos(s, [(150, 1130, 13), (1260, 1140, 12), (110, 420, 11), (1300, 400, 12)]); return s.fim(440)


def armadura():
    """A armadura que o Escultor fez para a esposa: um peitoral de lâminas de gelo, ombreiras, e cinco placas soltas em volta."""
    s = Tela(1400, 1400); m = s.mascara; cx = 700; f = lambda *P: pol(curva(A(*P), 140))
    def placa(x, y, r_, g, cor=AZUL): a = np.radians(g + np.arange(6) * 60); P = [(x + r_ * .78 * np.cos(v), y + r_ * np.sin(v)) for v in a]; s.peca(m(pol(P)), cor, passo=46, veio=.35, treme=.05); Q = [(x + r_ * .46 * np.cos(v), y + r_ * .60 * np.sin(v)) for v in a]; M = m(pol(Q)); s.aceso(np.clip(M - nd.binary_erosion(M > .5, iterations=7), 0, 1), cor, 9, .9)
    a = np.radians(np.linspace(200, 340, 60)); s.aceso(m(pol(gomo([(cx + 590 * np.cos(v), 820 + 560 * np.sin(v)) for v in a], 12, ini=.4, fim=.4))), AZUL, 12, .7)            # o arco por onde as placas giram
    for x, y, g in ((150, 660, 20), (360, 330, 8), (1040, 330, -8), (1250, 660, -20)): placa(x, y, 104, 30 + g)
    for l in (-1, 1): s.peca(m(f((cx + l * 150, 1000), (cx + l * 260, 1010), (cx + l * 300, 1120), (cx + l * 330, 1270), (cx + l * 200, 1300), (cx + l * 120, 1280), (cx + l * 120, 1100), (cx + l * 150, 1000))), passo=56, veio=.4)      # as abas de baixo
    s.peca(m(f((cx - 90, 1000), (cx + 90, 1000), (cx + 108, 1160), (cx + 96, 1310), (cx, 1330), (cx - 96, 1310), (cx - 108, 1160), (cx - 90, 1000))), passo=52, veio=.4)
    s.peca(m(f((cx - 120, 420), (cx - 60, 500), (cx, 520), (cx + 60, 500), (cx + 120, 420), (cx + 220, 440), (cx + 250, 600), (cx + 272, 800), (cx + 236, 1010), (cx, 1050), (cx - 236, 1010), (cx - 272, 800), (cx - 250, 600), (cx - 220, 440), (cx - 120, 420))), passo=70, veio=.55)
    for k, y in enumerate((640, 740, 840, 940)): w = (246, 262, 262, 240)[k]; s.aceso(m(pol(gomo([(cx - w, y - 12), (cx, y + 22), (cx + w, y - 12)], 13, ini=.7, fim=.7))), AZUL if k % 2 else OURO, 9, .8)
    for l in (-1, 1):
        for k in range(3): y = 470 + 104 * k; x = cx + l * (312 + 26 * k); s.peca(m(f((x - l * 96, y - 46), (x + l * 40, y - 30), (x + l * 104, y + 34), (x + l * 110, y + 92), (x - l * 20, y + 84), (x - l * 104, y + 70), (x - l * 96, y - 46))), passo=48, veio=.35)
        s.aceso(m(pol(gomo([(cx + l * 150, 430), (cx + l * 130, 500), (cx + l * 60, 560)], 18))), OURO, 9, .9)
    s.peca(m(f((cx, 560), (cx + 52, 610), (cx, 668), (cx - 52, 610), (cx, 560))), OURO, passo=30, veio=.3); s.aceso(m(eli(cx, 612, 17)), AZUL, 12)                              # o nó do peito
    for l in (-1, 1): s.peca(m(pol(gomo([(cx + l * 24, 300), (cx + l * 130, 250), (cx + l * 190, 130), (cx + l * 176, 40)], 52, ini=.9))), OURO, passo=44, veio=.3)                # a lua do elmo
    s.peca(m(f((cx - 150, 380), (cx - 140, 270), (cx, 200), (cx + 140, 270), (cx + 150, 380), (cx + 70, 350), (cx, 344), (cx - 70, 350), (cx - 150, 380))), passo=50, veio=.4); s.aceso(m(eli(cx, 282, 22)), halo=14)
    for x, y, r_ in ((1290, 960, 30), (110, 980, 24), (700, 90, 22)): s.aceso(m(pol([(x, y - r_ * 1.6), (x + r_ * .42, y - r_ * .42), (x + r_ * 1.6, y), (x + r_ * .42, y + r_ * .42), (x, y + r_ * 1.6), (x - r_ * .42, y + r_ * .42), (x - r_ * 1.6, y), (x - r_ * .42, y - r_ * .42)])), OURO, 10)
    pingos(s, [(210, 1160, 13), (1180, 1180, 13), (90, 420, 11), (1320, 430, 12)]); return s.fim(440)


circ = T.circ
TRACOS = dict(
    escorpiao=[[(.44, .70), (.27, .58), (.19, .40), (.23, .21), (.36, .11), (.48, .10), (.58, .20), (.59, .40)], [(.36, .64), (.50, .69), (.66, .69), (.76, .74), (.82, .66), (.90, .58), (.98, .62)], [(.38, .72), (.28, .75), (.21, .72), (.17, .84), (.14, .97)], [(.60, .74), (.70, .72), (.77, .80), (.80, .97)]],
    arco=[[(.36, .02), (.30, .09), (.42, .18), (.60, .27), (.70, .40), (.71, .50), (.70, .60), (.60, .73), (.42, .82), (.30, .91), (.36, .98)], [(.30, .07), (.12, .50), (.30, .93)], [(.04, .50), (.34, .50), (.66, .50), (.98, .50)]],
    ancora=[[(.50, .20), (.50, .40), (.50, .60), (.50, .86)], [(.24, .36), (.50, .345), (.76, .36)], [(.12, .56), (.14, .70), (.28, .82), (.50, .87), (.72, .82), (.86, .70), (.88, .56)]],
    muralha=[[(.13, .08), (.13, .34), (.13, .62), (.13, .92)], [(.16, .24), (.38, .21), (.62, .21), (.84, .24)], [(.87, .08), (.87, .34), (.87, .62), (.87, .92)], [(.84, .86), (.62, .89), (.38, .89), (.16, .86)]],
    copia=[[(.36, .18), (.27, .38), (.19, .58), (.24, .74), (.38, .80), (.50, .72), (.53, .58), (.45, .38), (.37, .20)], [(.64, .13), (.58, .30), (.56, .40), (.60, .68), (.70, .72), (.82, .62), (.82, .46), (.72, .28), (.65, .14)]],
    raposa=[[(.61, .955), (.47, .95), (.42, .84), (.44, .68), (.545, .54), (.555, .36), (.59, .14), (.66, .27), (.75, .36), (.85, .45), (.72, .53), (.70, .72), (.70, .955)], [(.43, .78), (.25, .75), (.045, .82)], [(.42, .70), (.27, .52), (.09, .39)], [(.47, .60), (.455, .42), (.405, .245)]],
    sino=[[(.50, .20), (.40, .22), (.365, .30), (.345, .50), (.325, .68), (.27, .83), (.255, .885), (.38, .905), (.54, .91), (.70, .905), (.82, .885), (.80, .83), (.75, .68), (.73, .50), (.71, .30), (.675, .22), (.58, .20)], [(.01, .735), (.14, .73), (.28, .725)], [(.955, .31), (.99, .52), (.92, .78)], [(.155, .29), (.09, .48), (.155, .78)]],
    espadas=[[(.485, .02), (.485, .25), (.485, .50), (.485, .70), (.485, .89)], [(.025, .155), (.10, .33), (.18, .50), (.26, .67), (.325, .81)], [(.94, .155), (.865, .33), (.785, .50), (.705, .67), (.64, .81)], [(.03, .59), (.22, .82), (.48, .895), (.74, .82), (.93, .59)]],
    armadura=[[(.41, .29), (.50, .36), (.59, .29), (.66, .31), (.69, .44), (.69, .58), (.66, .72), (.50, .75), (.34, .72), (.31, .58), (.31, .44), (.34, .31), (.41, .29)], [(.33, .33), (.22, .34), (.20, .42), (.18, .56)], [(.67, .33), (.78, .34), (.80, .42), (.82, .56)], [(.37, .02), (.38, .12), (.50, .19), (.62, .12), (.63, .02)]],
)

def folha_da_muralha(S=(512, 256)):
    """O papel da parede: papiro com fibras, moldura e um muro de pedras em tinta azul."""
    W, H = S[0] * 2, S[1] * 2; n = ruido(H, W, 130, 3, 3)[..., None]; f = nd.gaussian_filter(np.random.default_rng(2).normal(0, 1, (H, W)), (.7, 26)); f = (f / f.std())[..., None]; g = nd.gaussian_filter(np.random.default_rng(3).normal(0, 1, (H, W)), (20, .7)); g = (g / g.std())[..., None]
    C = A(238, 218, 172) - A(30, 38, 50) * n - A(9, 11, 13) * f - A(6, 7, 9) * g; im = Image.fromarray(np.clip(C, 0, 255).astype('u1')); t = Image.new('L', (W, H)); d = ImageDraw.Draw(t); r = np.random.default_rng(7)
    for y in (26, H - 26): traco(d, [(0, y), (W / 2, y + 5), (W, y - 3)], 10, n=60, ini=1.); traco(d, [(0, y + (16 if y < 99 else -16)), (W / 2, y + (12 if y < 99 else -12)), (W, y + (16 if y < 99 else -16))], 5, n=60, ini=1.)
    for j in range(4):
        for i in range(-1, 9): x = i * 128 + (64 if j % 2 else 0) + r.uniform(-6, 6); y = 66 + j * 98; w = 116 + r.uniform(-8, 6); traco(d, [(x, y + 40), (x + 8, y + 4), (x + w / 2, y + r.uniform(-4, 4)), (x + w - 6, y + 6), (x + w, y + 44), (x + w - 10, y + 82), (x + w / 2, y + 86), (x + 8, y + 80), (x, y + 38)], 8, n=70, ini=.8); (r.random() < .5) and t.paste(255, (int(x + 34), int(y + 20)), letra(int(r.integers(16))).resize((48, 48)))
    b = nd.gaussian_filter(np.asarray(t) / 255., 1.)[..., None] * (1 - .45 * (ruido(H, W, 9, 5, 2)[..., None] > .62)); o = np.asarray(im).astype(float) * (1 - b) + A(26, 40, 140) * b; Image.fromarray(np.clip(o, 0, 255).astype('u1')).resize(S, Image.LANCZOS).save(os.path.join(PG, 'muralha_cor.png'), optimize=True)


if __name__ == '__main__':
    so = [a for a in sys.argv[2:]] or NOVAS; prova = sys.argv[1] if len(sys.argv) > 1 else ''
    for n in so: globals()[n]().save(os.path.join(PG, n + '.png'), optimize=True); print(n, flush=True)
    at = Image.new('RGB', (1024, 352 * ((len(NOVAS) + 3) // 4)), (236, 222, 190)); [at.paste(pagina(n, 12 + k, PG), ((k % 4) * 256, (k // 4) * 352)) for k, n in enumerate(NOVAS)]; at.save(os.path.join(PG, 'paginas2.png'), optimize=True); folha_da_muralha()
    arq = os.path.join(RAIZ, 'data', 'pinceladas.json'); J = json.load(open(arq))
    for n in NOVAS: w, h = Image.open(os.path.join(PG, n + '.png')).size; L = [T.linha(t, h / w) for t in TRACOS[n]]; J[n] = [[[round(float(x), 4), round(float(y), 4)] for x, y in t] for t in L]; T.ordem(n, L).save(os.path.join(PG, 'ordem_' + n + '.png'))
    json.dump(J, open(arq, 'w'), separators=(',', ':')); W, H = V.W, V.H; folha = np.zeros((H * 2, W * len(NOVAS), 4), 'f4')
    for k, n in enumerate(NOVAS):
        r, borda, im = V.mapa(n, 9 + k); Image.fromarray((r * 255).round().astype('u1'), 'RGB').save(os.path.join(V.UI, 'veios', n + '.png'), optimize=True)
        for i in (2, 3): folha[(i - 2) * H:(i - 1) * H, k * W:(k + 1) * W] = V.carta(n, r, borda, im, i, 9 + k)
    Image.fromarray((np.clip(folha, 0, 1) * 255).round().astype('u1'), 'RGBA').save(os.path.join(PG, 'niveis2.webp'), quality=88, method=6)
    if prova:
        o = Image.new('RGB', (2300, 940), (240, 228, 200)); f = Image.fromarray((np.clip(folha, 0, 1) * 255).astype('u1'), 'RGBA')
        for k, n in enumerate(NOVAS):
            g = Image.open(os.path.join(PG, n + '.png')); d = ImageDraw.Draw(o); o.paste(g, (k * 460, 0), g); [d.line([(k * 460 + x * g.width, y * g.height) for x, y in t], fill=(255, 60 + 60 * i, 30), width=2) for i, t in enumerate(J[n])]
            c = at.crop(((k % 4) * 256, (k // 4) * 352, (k % 4) * 256 + 256, (k // 4) * 352 + 352)); o.paste(c, (k * 460, 470)); q = c.resize((W, H)).convert('RGBA'); q.alpha_composite(f.crop((k * W, H, (k + 1) * W, H * 2))); o.paste(q.convert('RGB'), (k * 460 + 262, 470))
        o.save(os.path.join(prova, 'prova.jpg'), quality=88)
