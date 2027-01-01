"""Texturas de pincel da interface: barras, placas, papel rasgado, círculos, ícones e a mancha das transições.
Tudo nasce de ruído e de curvas; nada vem de fora. Uso: python pincel.py [pasta de saída]"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = sys.argv[1] if __name__ == '__main__' and len(sys.argv) > 1 else os.path.join(RAIZ, 'assets', 'ui')
os.makedirs(os.path.join(SAIDA, 'icones'), exist_ok=True)

def ruido(h, w, ey, ex, semente, volta=False):
    """Ruído suave: ey, ex = tamanho das manchas em pixels."""
    g = np.random.default_rng(semente); a = g.random((max(int(np.ceil(h / ey)) + 3, 4), max(int(np.ceil(w / ex)) + 3, 4)))
    if volta: a[:, -2:] = a[:, :2]
    y = np.linspace(1, 1 + h / ey, h); x = np.linspace(1, 1 + w / ex, w)
    r = nd.map_coordinates(a, np.meshgrid(y, x, indexing='ij'), order=3, mode='nearest'); return (r - r.min()) / (np.ptp(r) + 1e-9)

def liso(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def traco(w, h, semente, seco=.55, ponta=.10, cauda=.22, onda=.05, sobra=.06):
    """Uma pincelada da esquerda para a direita: entra cheia e termina com as cerdas falhando."""
    X, Y = np.meshgrid(np.linspace(0, 1, w), np.linspace(-1, 1, h)); g = np.random.default_rng(semente)
    centro = onda * np.sin(X * 3.1 + g.random() * 6) + onda * .5 * np.sin(X * 7.7 + g.random() * 6)
    cerda = ruido(h, w, max(h / 34, 1.1), w * .9, semente + 1) * .62 + ruido(h, w, max(h / 12, 2), w * 1.4, semente + 2) * .38                # cada cerda corre a pincelada toda
    beira = 1 - sobra - .10 * ruido(h, w, h, w / 9, semente + 3) - .05 * ruido(h, w, h, w / 42, semente + 4)
    v = np.abs(Y - centro); cobre = 1 - liso(beira - .05, beira + .02, v)
    ini = ponta * (.25 + .75 * v ** 2) * (.6 + .8 * cerda); fim = 1 - cauda * (.10 + .90 * (1 - cerda)) * (.35 + .65 * v ** .7)
    corpo = liso(ini - .012, ini + .004, X) * (1 - liso(fim - .03, fim + .006, X))
    tinta = 1 - seco * liso(.15, 1.05, X) ** 1.3; falha = cerda * .72 + ruido(h, w, max(h / 60, 1), w / 14, semente + 5) * .28
    return np.clip(cobre * corpo * liso(-.10, .16, tinta - (1 - falha) * .92), 0, 1)

def grava(nome, rgba):
    Image.fromarray((np.clip(rgba, 0, 1) * 255).round().astype(np.uint8), 'RGBA').save(os.path.join(SAIDA, nome), **({'quality': 90, 'method': 6} if nome.endswith('.webp') else {})); print(nome, rgba.shape[1], 'x', rgba.shape[0], os.path.getsize(os.path.join(SAIDA, nome)))

def branco(a): return np.dstack([np.ones_like(a)] * 3 + [a])

# ---------------------------------------------------------------- pinceladas
def barras():
    grava('barra.png', branco(traco(768, 72, 11, .34, .035, .10, .05, .10)))
    grava('barra_fina.png', branco(traco(768, 40, 23, .30, .03, .08, .06, .10)))
    grava('placa.png', branco(traco(896, 176, 37, .30, .05, .13, .03, .07)))
    grava('placa_b.png', branco(traco(640, 128, 52, .42, .06, .20, .05, .08)))
    grava('sublinha.png', branco(traco(640, 30, 71, .62, .05, .30, .22, .20)))

def risco(w=640, h=80, semente=64):
    """O golpe em cheio (scripts/combat/weakness.gd): a mesma pincelada, apertada nas duas pontas, com as cerdas abrindo no fim."""
    a = traco(w, h, semente, .74, .02, .30, .03, .02); Y, X = np.mgrid[0:h, 0:w].astype(float); u = X / (w - 1); meia = np.clip(np.sin(np.pi * u ** .62) ** .75, .03, 1)
    y = (h - 1) / 2 + (Y - (h - 1) / 2 - 3 * np.sin(u * 3.2)) / (meia * .90); a = nd.map_coordinates(a, [y, X], order=1, mode='constant'); grava('risco.png', branco(a))

def fita_menu():
    """A pincelada larga atrás da opção escolhida do menu."""
    grava('faixa.png', branco(traco(1024, 120, 90, .50, .04, .34, .04, .06)))

# ---------------------------------------------------------------- papel rasgado
def papel(nome, w, h, semente, rasga=13, cor=(.965, .915, .785), escuro=(.86, .74, .52), moldura=False):
    Y, X = np.mgrid[0:h, 0:w].astype(float); d = np.minimum.reduce([X, w - 1 - X, Y, h - 1 - Y])
    n = ruido(h, w, 26, 26, semente) * .55 + ruido(h, w, 9, 9, semente + 1) * .30 + ruido(h, w, 3, 3, semente + 2) * .15
    k = d - 3 - rasga * n; a = liso(-1.0, 1.2, k); fibra = liso(5.5, .5, k) * a
    m = ruido(h, w, 120, 160, semente + 3) * .6 + ruido(h, w, 34, 44, semente + 4) * .4; grao = nd.gaussian_filter(np.random.default_rng(semente).random((h, w)), .7); grao = (grao - grao.mean()) / grao.std()
    c = np.array(cor)[None, None] * (1 - .55 * liso(.45, 1.0, m)[..., None]) + np.array(escuro)[None, None] * (.55 * liso(.45, 1.0, m)[..., None]); c = c * (1 + .013 * grao[..., None])
    beira = liso(46, 2, k)[..., None]; c = c * (1 - .20 * beira) + np.array([.70, .50, .28]) * .20 * beira; c = c * (1 - fibra[..., None] * .5) + np.array([1, .97, .88]) * fibra[..., None] * .5
    if moldura:
        r = np.abs(d - 26 - 1.6 * (ruido(h, w, 60, 60, semente + 6) - .5)); f = (1 - liso(.7, 1.9, r)) * (.45 + .55 * liso(.25, .6, ruido(h, w, 14, 14, semente + 7))); c = c * (1 - .62 * f[..., None]) + np.array([.62, .17, .13]) * .62 * f[..., None]
    grava(nome, np.dstack([c, a]))

def papeis():
    papel('papel_fala.webp', 1040, 236, 5, 12); papel('papel_carta.webp', 660, 640, 9, 16, moldura=True); papel('papel_nota.webp', 560, 132, 14, 9)

# ---------------------------------------------------------------- círculos
def enso(nome, tam, semente, grosso=.17, falha=.55):
    """Círculo de um traço só. A cor guarda a ordem do pincel (0 a 1), para encher aos poucos."""
    q = tam * 2; Y, X = np.mgrid[0:q, 0:q] / (q - 1) * 2 - 1; r = np.hypot(X, Y); ang = np.mod(np.arctan2(X, -Y) - .30, 2 * np.pi) / (2 * np.pi)
    u = (r - (.82 - grosso / 2 + .02 * np.sin(ang * 9))) / (grosso / 2); iu = np.clip(((u + 1) / 2) * 127, 0, 127); ia = ang * 1023
    T = traco(1024, 128, semente, falha, .02, .10, .10, .10); a = nd.map_coordinates(T, [iu, ia], order=1) * (np.abs(u) < 1.0)
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((tam, tam), Image.LANCZOS)) / 255.; o = np.asarray(Image.fromarray((ang * 255).astype(np.uint8)).resize((tam, tam), Image.NEAREST)) / 255.
    grava(nome, np.dstack([o, o, o, a]))

def gota_cheia(nome, tam, semente, r0=.80):
    """Mancha redonda, com a borda irregular: fundo de botão."""
    q = tam * 2; Y, X = np.mgrid[0:q, 0:q] / (q - 1) * 2 - 1; r = np.hypot(X, Y); ang = np.arctan2(Y, X); g = np.random.default_rng(semente)
    b = r0 + sum(.022 / (k ** .7) * np.sin(ang * k + g.random() * 6.28) for k in range(2, 15)); a = 1 - liso(b - .012, b + .012, r)
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((tam, tam), Image.LANCZOS)) / 255.; grava(nome, branco(a))

def respingo(nome, tam, semente, raios=26):
    q = tam * 2; Y, X = np.mgrid[0:q, 0:q] / (q - 1) * 2 - 1; r = np.hypot(X, Y); ang = np.arctan2(Y, X); g = np.random.default_rng(semente); b = np.full_like(r, .40)
    for _ in range(raios): a0 = g.random() * 6.283; l = g.gamma(2.2, .075); w = g.uniform(.03, .11); b += l * np.exp(-(np.angle(np.exp(1j * (ang - a0))) / w) ** 2)
    m = 1 - liso(-.01, .01, r - b)
    for _ in range(46): a0 = g.random() * 6.283; d = g.uniform(.52, .97); s = g.gamma(1.6, .011) + .005; m = np.maximum(m, 1 - liso(s * .85, s * 1.1, np.hypot(X - np.cos(a0) * d, Y - np.sin(a0) * d)))
    a = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((tam, tam), Image.LANCZOS)) / 255.; grava(nome, branco(a))

def carimbo(nome='selo.png', tam=224, semente=23):
    """O selo dos traços: quadrado de pedra com um filete por dentro, gasto nas beiras como carimbo de verdade."""
    q = tam * 2; Y, X = np.mgrid[0:q, 0:q] / (q - 1) * 2 - 1; r = .30; torto = (ruido(q, q, 46, 46, semente) - .5) * .050 + (ruido(q, q, 13, 13, semente + 1) - .5) * .026; lado = lambda m: np.hypot(np.maximum(np.abs(X) - m + r, 0), np.maximum(np.abs(Y) - m + r, 0)) - r + torto
    fora = 1 - liso(-.012, .012, lado(.90)); d = lado(.74); filete = liso(.010, .026, np.abs(d)); m = fora * (.0 + 1.0 * filete); gasto = ruido(q, q, 7, 7, semente + 2) * .55 + ruido(q, q, 30, 30, semente + 3) * .45; m *= 1 - liso(.70, .78, gasto + .16 * liso(.45, 1.0, np.maximum(np.abs(X), np.abs(Y)))) * .92
    a = np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).resize((tam, tam), Image.LANCZOS)) / 255.; grava(nome, branco(a))

# ---------------------------------------------------------------- transição: ordem em que o pincel cobre a tela
def transicao():
    w, h = 640, 360; ordem = np.full((h, w), 1.0); n = 6; g = np.random.default_rng(4)
    for i in range(n):
        yc = (i + .5) / n * h; alt = h / n * 1.72; y0, y1 = int(max(yc - alt / 2, 0)), int(min(yc + alt / 2, h)); hh = y1 - y0
        ce = ruido(hh, w, 2.4, w, 60 + i) * .6 + ruido(hh, w, 11, w, 80 + i) * .4; v = np.abs(np.linspace(-1, 1, hh))[:, None]; X = np.linspace(0, 1, w)[None]
        x = X if i % 2 == 0 else 1 - X; t = (i * .62 + x * 1.25 + (1 - ce) * .22 + v ** 3 * .30 + .05 * ruido(hh, w, 4, 30, 95 + i)) / (n * .62 + 1.35); t = np.where(v > .97 - .10 * ce, 1.0, t); ordem[y0:y1] = np.minimum(ordem[y0:y1], t)
    ordem = nd.gaussian_filter(ordem, .7); ordem = (ordem - ordem.min()) / np.ptp(ordem); Image.fromarray((ordem * 255).round().astype(np.uint8), 'L').save(os.path.join(SAIDA, 'transicao.png')); print('transicao.png')

# ---------------------------------------------------------------- ícones: desenhados grandes, com o contorno tremido do pincel
def icone(nome, desenha, semente=1, treme=1.0, tam=112, pasta='icones'):
    q = 512; im = Image.new('L', (q, q), 0); d = ImageDraw.Draw(im); desenha(d, im); a = np.asarray(im).astype(float) / 255
    dx = (ruido(q, q, 40, 40, semente) - .5) * 15 * treme + (ruido(q, q, 13, 13, semente + 1) - .5) * 6 * treme; dy = (ruido(q, q, 40, 40, semente + 2) - .5) * 15 * treme + (ruido(q, q, 13, 13, semente + 3) - .5) * 6 * treme
    Y, X = np.mgrid[0:q, 0:q].astype(float); a = nd.map_coordinates(a, [Y + dy, X + dx], order=1, mode='constant'); a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((tam, tam), Image.LANCZOS)) / 255.; grava('%s/%s.png' % (pasta, nome), branco(a))

def linha(d, pts, larg, fino=.25, cor=255):
    """Traço que engrossa no meio e afina nas pontas."""
    p = np.array(pts, float); s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; n = max(int(s[-1] / 3), 8); t = np.linspace(0, s[-1], n); x, y = np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])
    for i in range(n): u = i / (n - 1); r = larg / 2 * (fino + (1 - fino) * np.sin(np.pi * min(max(u * .92 + .06, 0), 1)) ** .6); d.ellipse([x[i] - r, y[i] - r, x[i] + r, y[i] + r], fill=cor)

def arco(cx, cy, r, a0, a1, n=40, ry=None): t = np.radians(np.linspace(a0, a1, n)); return np.stack([cx + r * np.cos(t), cy + (ry or r) * np.sin(t)], 1)

def icones():
    def espada(d, im):
        d.polygon([(420, 60), (452, 92), (214, 356), (156, 300)], fill=255); d.polygon([(420, 60), (452, 92), (450, 58)], fill=255); linha(d, [(108, 262), (180, 322), (250, 404)], 34, .5); linha(d, [(176, 336), (92, 420)], 40, .7); d.ellipse([52, 398, 112, 458], fill=255); linha(d, [(408, 100), (202, 326)], 10, .3, 0)
    def lanca(d, im):
        linha(d, [(330, 182), (70, 442)], 30, .75); d.polygon([(462, 50), (420, 196), (352, 232), (280, 160), (316, 92)], fill=255); linha(d, [(436, 78), (322, 190)], 12, .3, 0); linha(d, [(266, 168), (344, 246)], 30, .5)
        linha(d, arco(250, 290, 196, 25, 118), 26, .12); d.ellipse([92, 268, 126, 302], fill=255); d.ellipse([140, 226, 160, 246], fill=255)
    def pulo(d, im):
        linha(d, [(256, 400), (256, 120)], 52, .5); linha(d, [(132, 236), (256, 96), (380, 236)], 50, .4); linha(d, arco(256, 420, 130, 200, 340, ry=44), 26, .2)
    def esquiva(d, im):
        linha(d, [(210, 110), (360, 256), (210, 402)], 54, .35); linha(d, [(330, 130), (452, 256), (330, 382)], 36, .3); [linha(d, [(x, y), (x + l, y)], 24, .1) for x, y, l in ((52, 178, 150), (30, 256, 210), (66, 334, 130))]
    def escudo(d, im):
        t = [(256, 58), (430, 116), (418, 286), (256, 456), (94, 286), (82, 116)]; d.polygon(t, fill=255); c = np.array([256, 246]); d.polygon([tuple(c + (np.array(p) - c) * .80) for p in t], fill=0); d.polygon([tuple(c + (np.array(p) - c) * .66) for p in t], fill=255); linha(d, [(256, 130), (256, 372)], 22, .6, 0); linha(d, [(150, 212), (362, 212)], 22, .6, 0)
    def livro(d, im):
        for s in (-1, 1): d.polygon([(256, 150), (256 + s * 60, 116), (256 + s * 196, 118), (256 + s * 214, 380), (256 + s * 70, 372), (256, 408)], fill=255); [linha(d, [(256 + s * 58, y), (256 + s * 164, y - 4)], 13, .4, 0) for y in (190, 240, 290)]
        linha(d, [(256, 146), (256, 408)], 14, .8, 0)
    def pausa(d, im): [linha(d, [(x, 116), (x + 4, 396)], 74, .6) for x in (178, 332)]
    def sol(d, im):
        d.ellipse([172, 172, 340, 340], fill=255)
        for i in range(12): a = np.radians(i * 30 + 8); r1, r2 = 112, (226 if i % 2 == 0 else 178); linha(d, [(256 + r1 * np.cos(a), 256 + r1 * np.sin(a)), (256 + r2 * np.cos(a), 256 + r2 * np.sin(a))], 30, .15)
        d.ellipse([214, 214, 298, 298], fill=0); d.ellipse([234, 234, 278, 278], fill=255)
    def gota(d, im):
        p = arco(256, 318, 136, -28, 208); d.polygon([(256, 52)] + [tuple(q) for q in p[::1]] , fill=255); linha(d, arco(256, 318, 88, 100, 170), 22, .2, 0)
    def coracao(d, im):
        t = np.linspace(0, 2 * np.pi, 120); d.polygon([(256 + 12.4 * 16 * np.sin(a) ** 3, 250 - 12.4 * (13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a) - np.cos(4 * a))) for a in t], fill=255); linha(d, arco(178, 196, 50, 150, 280), 18, .2, 0)
    def avanca(d, im): d.polygon([(150, 150), (362, 150), (256, 356)], fill=255)
    def seta(d, im): linha(d, [(70, 256), (420, 256)], 50, .35); linha(d, [(290, 116), (442, 256), (290, 396)], 50, .35)
    def musica(d, im): d.ellipse([96, 338, 214, 432], fill=255); d.ellipse([298, 298, 416, 392], fill=255); linha(d, [(204, 384), (204, 130)], 24, .8); linha(d, [(406, 344), (406, 90)], 24, .8); linha(d, [(200, 146), (410, 96)], 52, .8)
    def som(d, im): d.polygon([(70, 196), (150, 196), (256, 100), (256, 412), (150, 316), (70, 316)], fill=255); linha(d, arco(262, 256, 92, -48, 48), 28, .3); linha(d, arco(262, 256, 162, -48, 48), 28, .3)
    def mao(d, im): linha(d, arco(256, 256, 178, 0, 360, 90), 26, .9); d.ellipse([196, 196, 316, 316], fill=255)
    def casa(d, im): d.polygon([(256, 80), (462, 262), (404, 262), (404, 430), (108, 430), (108, 262), (50, 262)], fill=255); d.rectangle([214, 300, 298, 432], fill=0)
    def pincel(d, im):
        linha(d, [(446, 62), (276, 236)], 40, .55); d.polygon([(300, 176), (338, 214), (258, 300), (212, 256)], fill=255); d.polygon([(200, 268), (246, 312), (196, 372), (84, 432), (132, 322)], fill=255); linha(d, [(196, 292), (150, 366)], 14, .3, 0); linha(d, [(196, 452), (300, 424), (404, 452)], 30, .25)
    def cadeado(d, im): linha(d, arco(256, 214, 92, 180, 360), 44, .9); d.rectangle([120, 220, 392, 430], fill=255); d.ellipse([226, 282, 286, 342], fill=0); d.rectangle([244, 320, 268, 384], fill=0)
    def corte(d, im):                                                                            # o corte largo: uma meia-lua que varre
        linha(d, arco(176, 322, 250, -92, 14, 80), 96, .04); linha(d, arco(150, 344, 158, -84, 6, 60), 34, .06); d.ellipse([430, 418, 466, 454], fill=255); d.ellipse([392, 466, 414, 488], fill=255)
    def devolve(d, im):                                                                          # o tiro bate no círculo de tinta e volta
        linha(d, arco(60, 256, 236, -58, 58, 60), 52, .15); linha(d, [(330, 372), (452, 446)], 26, .1); d.ellipse([356, 214, 436, 294], fill=255); linha(d, [(330, 196), (462, 92)], 34, .4); d.polygon([(486, 70), (474, 176), (392, 84)], fill=255)
    def pena(d, im):                                                                             # a pena que termina um desenho
        e = np.array([(96, 446), (150, 372), (236, 262), (330, 164), (430, 74)], float); s = np.linspace(0, 1, 60); x = np.interp(s, np.linspace(0, 1, 5), e[:, 0]); y = np.interp(s, np.linspace(0, 1, 5), e[:, 1]); dx, dy = np.gradient(x), np.gradient(y); n = np.hypot(dx, dy); w = 96 * np.clip((s - .20) / .80, 0, 1) ** .45 * np.clip((1.03 - s) / .42, 0, 1) ** .55
        d.polygon([(x[i] - dy[i] / n[i] * w[i], y[i] + dx[i] / n[i] * w[i]) for i in range(60)] + [(x[i] + dy[i] / n[i] * w[i] * .72, y[i] - dx[i] / n[i] * w[i] * .72) for i in range(59, -1, -1)], fill=255); linha(d, [(x[i], y[i]) for i in range(8, 54)], 13, .3, 0)
        for i, l in ((24, 1), (36, 1), (30, -1), (44, -1)): v = np.array([dy[i], -dx[i]]) / n[i] * -l; u = np.array([dx[i], dy[i]]) / n[i]; p = np.array([x[i], y[i]]); linha(d, [tuple(p + v * 16), tuple(p + v * 128 + u * 74)], 12, .3, 0)
        linha(d, [(x[i], y[i]) for i in range(0, 20)], 24, .5)
    def bau(d, im):
        t = [tuple(p) for p in arco(256, 214, 196, 180, 360, 50, 128)]; d.polygon([(60, 226)] + t + [(452, 226)], fill=255); d.rectangle([60, 246, 452, 430], fill=255); d.rectangle([212, 196, 300, 318], fill=0); d.polygon([(256, 206), (290, 262), (256, 308), (222, 262)], fill=255); [linha(d, [(x_, 252), (x_, 424)], 16, .8, 0) for x_ in (128, 384)]; [linha(d, [(x_, 218), (x_, 130)], 16, .8, 0) for x_ in (128, 384)]
    def portao(d, im):                                                                           # a laje de pedra entre dois pilares
        d.rectangle([52, 96, 124, 440], fill=255); d.rectangle([388, 96, 460, 440], fill=255); d.polygon([(30, 100), (52, 56), (460, 56), (482, 100)], fill=255); d.rectangle([146, 124, 366, 440], fill=255); linha(d, [(146, 232), (366, 232)], 14, .9, 0); linha(d, [(146, 338), (366, 338)], 14, .9, 0); linha(d, [(256, 130), (256, 226)], 12, .9, 0); linha(d, [(214, 238), (214, 332)], 12, .9, 0)
    def porta(d, im):                                                                            # a trava passada do lado de dentro
        d.rectangle([116, 60, 396, 446], fill=255); [linha(d, [(x_, 72), (x_, 436)], 12, .9, 0) for x_ in (186, 256, 326)]; d.rectangle([82, 226, 430, 286], fill=0); d.rectangle([90, 236, 422, 276], fill=255); d.ellipse([352, 318, 380, 346], fill=0)
    def pesado(d, im):                                                                           # a arma cai de ponta e o chão abre
        d.polygon([(206, 40), (306, 40), (300, 214), (388, 206), (256, 356), (124, 206), (212, 214)], fill=255); linha(d, [(256, 74), (256, 250)], 14, .3, 0); linha(d, arco(256, 300, 214, 32, 148, ry=128), 34, .2); [linha(d, p, 24, .2) for p in ([(118, 326), (54, 262)], [(394, 326), (458, 262)], [(64, 400), (24, 372)], [(448, 400), (488, 372)])]
    for i, (n, f) in enumerate(dict(espada=espada, pulo=pulo, esquiva=esquiva, escudo=escudo, livro=livro, pausa=pausa, sol=sol, gota=gota, coracao=coracao, avanca=avanca, seta=seta, musica=musica, som=som, mao=mao, casa=casa, cadeado=cadeado, pincel=pincel, lanca=lanca, corte=corte, devolve=devolve, pena=pena, bau=bau, portao=portao, porta=porta, pesado=pesado).items()): icone(n, f, 7 + i * 5, .9)
    respingo('icones/mancha.png', 112, 41, 15)

# ---------------------------------------------------------------- símbolos dos traços (data/tracos.json): um desenho por traço, com a mesma mão dos ícones
def tracos():
    os.makedirs(os.path.join(SAIDA, 'tracos'), exist_ok=True)
    def gotinha(d, x, y, r): d.polygon([(x, y - r * 1.9)] + [tuple(p) for p in arco(x, y, r, -28, 208)], fill=255)
    def corte_que_volta(d, im):                                                                  # o corte e o eco dele, voltando pelo mesmo caminho
        linha(d, arco(210, 300, 226, -78, 24, 60), 64, .08); linha(d, arco(196, 306, 128, 28, -92, 60), 34, .2); d.polygon([(196, 118), (196, 238), (108, 178)], fill=255); d.ellipse([414, 402, 446, 434], fill=255); d.ellipse([376, 448, 398, 470], fill=255)
    def ponta_molhada(d, im):                                                                    # a ponta da lança escorrendo
        linha(d, [(256, 30), (256, 190)], 34, .8); d.polygon([(256, 396), (164, 236), (206, 160), (306, 160), (348, 236)], fill=255); linha(d, [(256, 206), (256, 346)], 16, .3, 0); linha(d, [(176, 160), (336, 160)], 32, .5); gotinha(d, 256, 456, 27); gotinha(d, 146, 372, 23); gotinha(d, 366, 372, 23)
    def espelho(d, im):                                                                          # o escudo e a onda que ele solta
        t = [(256, 118), (352, 152), (344, 266), (256, 376), (168, 266), (160, 152)]; d.polygon(t, fill=255); linha(d, [(256, 160), (256, 322)], 16, .6, 0)
        for r, w in ((176, 30), (232, 22)): linha(d, arco(256, 246, r, -52, 52), w, .15); linha(d, arco(256, 246, r, 128, 232), w, .15)
    def rascunho(d, im):                                                                         # ele já saiu dali; ficou o rascunho
        def gente(x, y, w, cor=255): d.ellipse([x + 26 - 36, y - 128 - 36, x + 26 + 36, y - 128 + 36], fill=cor); linha(d, [(x + 14, y - 84), (x - 14, y + 40)], w * 1.35, .8, cor); linha(d, [(x + 12, y - 60), (x + 84, y - 18)], w * .8, .5, cor); linha(d, [(x + 6, y - 60), (x - 72, y - 24)], w * .8, .5, cor); linha(d, [(x - 12, y + 34), (x + 62, y + 96), (x + 54, y + 180)], w, .5, cor); linha(d, [(x - 14, y + 34), (x - 44, y + 110), (x - 108, y + 160)], w, .5, cor)
        gente(366, 236, 50); a = im.copy(); d.rectangle([0, 0, 512, 512], fill=0); gente(140, 250, 62); so = np.asarray(im).astype(float) / 255; borda = so * (nd.uniform_filter((nd.binary_erosion(so > .5, iterations=13)).astype(float), 3) < .5); Y, X = np.mgrid[0:512, 0:512]; borda *= ((X + Y) % 96 < 70); im.paste(Image.fromarray((np.maximum(borda, np.asarray(a) / 255.) * 255).astype(np.uint8)))
    def garra_funda(d, im):                                                                      # três riscos de garra que escorrem tinta
        [linha(d, [(250 + k * 112, 52 + abs(k - 1) * 26), (214 + k * 108, 236), (92 + k * 104, 432 - k * 14)], 74, .06) for k in range(3)]; gotinha(d, 214, 470, 22); gotinha(d, 330, 452, 17); d.ellipse([438, 372, 466, 400], fill=255)
    def tinta_fiel(d, im):                                                                       # a tinta que dá a volta e retorna
        linha(d, arco(256, 262, 188, -42, 250, 90), 42, .3); d.polygon([(446, 196), (340, 156), (428, 72)], fill=255); d.polygon([(256, 146)] + [tuple(p) for p in arco(256, 296, 74, -28, 208)], fill=255); linha(d, arco(256, 296, 44, 100, 170), 14, .2, 0)
    def passo_de_nanquim(d, im):                                                                 # duas subidas e a poça no ar
        linha(d, [(140, 214), (256, 76), (372, 214)], 50, .35); linha(d, [(162, 336), (256, 222), (350, 336)], 42, .35); d.polygon([tuple(p) for p in arco(256, 418, 176, 0, 360, 60, 34)], fill=255); d.ellipse([60, 362, 92, 394], fill=255); d.ellipse([418, 352, 458, 392], fill=255); gotinha(d, 210, 486, 15); gotinha(d, 322, 482, 12)
    def vento_da_pagina(d, im):                                                                  # o vento carrega a lâmina
        d.polygon([(486, 236), (366, 176), (306, 236), (366, 296)], fill=255); linha(d, [(44, 236), (330, 236)], 34, .3); linha(d, np.r_[[(70, 156), (250, 156)], arco(262, 112, 46, 90, -170, 30)], 30, .25); linha(d, np.r_[[(96, 318), (276, 318)], arco(286, 366, 48, -90, 170, 30)], 30, .25); linha(d, [(36, 398), (176, 398)], 24, .2)
    def contorno_vivo(d, im):                                                                    # o coração refeito por um contorno que ainda não fechou
        t = np.linspace(.35, 2 * np.pi - .5, 130); c = lambda k, a: (256 + k * 16 * np.sin(a) ** 3, 246 - k * (13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a) - np.cos(4 * a))); d.polygon([c(7.2, a) for a in np.linspace(0, 2 * np.pi, 120)], fill=255); linha(d, [c(13.4, a) for a in t], 34, .35); d.ellipse([276, 58, 306, 88], fill=255)
    for i, (n, f) in enumerate(dict(corte_que_volta=corte_que_volta, ponta_molhada=ponta_molhada, espelho=espelho, rascunho=rascunho, garra_funda=garra_funda, tinta_fiel=tinta_fiel, passo_de_nanquim=passo_de_nanquim, vento_da_pagina=vento_da_pagina, contorno_vivo=contorno_vivo).items()): icone(n, f, 207 + i * 5, .8, 192, 'tracos')

def pincel_grande(tam=320, k=4):
    """O pincel que segue o dedo: cabo de laca, anel de ouro e a ponta molhada de tinta, no canto de baixo à esquerda."""
    q = tam * k; im = Image.new('RGBA', (q, q), (0, 0, 0, 0)); d = ImageDraw.Draw(im); ponta = np.array([.045, .965]); topo = np.array([.955, .055]); e = (topo - ponta) / np.linalg.norm(topo - ponta); n = np.array([-e[1], e[0]]); L = np.linalg.norm(topo - ponta)
    def forma(perfil, cor, fora=0.0, lado=0.0, junto=1.0):
        s_, w_ = zip(*perfil); x = np.linspace(s_[0], s_[-1], 40); perfil = list(zip(x, np.maximum(PchipInterpolator(s_, w_)(x), 1e-4)))      # curva, não quina
        esq = [ponta + e * L * s + n * (lado + w * junto + (fora if w > 0 else 0)) for s, w in perfil]; dr = [ponta + e * L * s + n * (lado - w * junto - (fora if w > 0 else 0)) for s, w in perfil]
        d.polygon([tuple(p * q) for p in esq + dr[::-1]], fill=cor)
    ink, cabo, ouro = (16, 20, 58, 255), [(.40, .030), (.44, .034), (.90, .024), (.97, .018), (1.0, .010)], [(.355, .038), (.40, .040), (.425, .036)]
    cerda = [(0.0, 0.0), (.05, .016), (.12, .040), (.20, .058), (.28, .060), (.36, .040)]
    for pf in (cerda, ouro, cabo): forma(pf, ink, .013)
    forma(cabo, (168, 32, 38, 255)); forma(cabo, (222, 84, 66, 255), 0, -.010, .30); forma(cabo, (104, 14, 30, 255), 0, .017, .32); forma([(.93, .022), (.955, .020)], (240, 190, 84, 255))
    forma(ouro, (236, 182, 74, 255)); forma(ouro, (255, 232, 158, 255), 0, -.012, .26)
    forma(cerda, (34, 62, 196, 255)); forma([(.02, .004), (.12, .022), (.24, .030), (.34, .016)], (22, 32, 118, 255), 0, .018); forma([(.10, .004), (.18, .010), (.27, .010), (.33, .003)], (130, 214, 255, 255), 0, -.026)
    im = im.resize((tam, tam), Image.LANCZOS); im.save(os.path.join(SAIDA, 'icones', 'pincel_grande.png')); print('pincel_grande', im.size)

def pena_grande(tam=360, k=4):
    """A pena que segue o dedo na tela dos níveis: a ponta fica no canto de baixo à esquerda. Branca e dourada, com a beira de tinta."""
    q = tam * k; im = Image.new('RGBA', (q, q), (0, 0, 0, 0)); d = ImageDraw.Draw(im); g = np.random.default_rng(12); s = np.linspace(0, 1, 240)
    x = np.interp(s, [0, .25, .55, .8, 1], [.045, .20, .44, .68, .93]); y = np.interp(s, [0, .25, .55, .8, 1], [.965, .70, .42, .21, .06]); x, y = nd.gaussian_filter1d(x, 22, mode='nearest'), nd.gaussian_filter1d(y, 22, mode='nearest'); x[0], y[0] = .045, .965; dx, dy = np.gradient(x), np.gradient(y); n = np.hypot(dx, dy); tx, ty = dx / n, dy / n
    w = .155 * np.clip((s - .24) / .76, 0, 1) ** .42 * np.clip((1.02 - s) / .45, 0, 1) ** .55
    def barba(lado, cor, larg, fora=0.0, claro=None):                                             # a lâmina da pena, com os dentes e as falhas de uma pena de verdade
        pts = []; dente = nd.gaussian_filter1d(g.normal(0, 1, 240), 2.0) * .010
        for i in range(56, 240): f = larg * w[i] + dente[i] * lado * (0 if fora else 1) + fora; pts.append(((x[i] - ty[i] * f * lado + tx[i] * f * .55) * q, (y[i] + tx[i] * f * lado + ty[i] * f * .55) * q))
        d.polygon([(x[i] * q, y[i] * q) for i in range(56, 240)] + pts[::-1], fill=cor)
        if claro:
            for i in range(66, 226, 5): f = larg * w[i]; a = np.array([x[i], y[i]]); v = np.array([-ty[i] * lado + tx[i] * .55, tx[i] * lado + ty[i] * .55]); d.line([tuple((a + v * f * .10) * q), tuple((a + v * f * g.uniform(.72, .95)) * q)], fill=claro, width=int(.0042 * q))
    tinta, ouro = (18, 20, 52, 255), (232, 170, 58, 255)
    for lado, larg in ((1, 1.0), (-1, .74)): barba(lado, tinta, larg, .016)
    def cano(i0, i1, a, b, cor): t = np.linspace(a, b, i1 - i0); d.polygon([((x[i] - ty[i] * r) * q, (y[i] + tx[i] * r) * q) for i, r in zip(range(i0, i1), t)] + [((x[i] + ty[i] * r) * q, (y[i] - tx[i] * r) * q) for i, r in reversed(list(zip(range(i0, i1), t)))], fill=cor)
    cano(0, 42, .006, .034, tinta); cano(40, 78, .034, .024, tinta)
    barba(1, (250, 243, 226, 255), 1.0, 0, (214, 196, 160, 255)); barba(-1, (255, 226, 150, 255), .74, 0, (226, 170, 74, 255))
    for i, lado in ((120, 1), (168, 1), (140, -1), (196, -1)): a = np.array([x[i], y[i]]); v = np.array([-ty[i] * lado + tx[i] * .55, tx[i] * lado + ty[i] * .55]); d.polygon([tuple((a + v * .02) * q), tuple((a + v * .30 + np.array([tx[i], ty[i]]) * .012) * q), tuple((a + v * .30 - np.array([tx[i], ty[i]]) * .012) * q)], fill=(0, 0, 0, 0))
    d.line([(a * q, b * q) for a, b in zip(x[26:], y[26:])], fill=ouro, width=int(.018 * q), joint='curve'); d.line([(a * q, b * q) for a, b in zip(x[60:200], y[60:200])], fill=(255, 240, 190, 255), width=int(.006 * q), joint='curve')
    cano(38, 62, .017, .012, ouro); cano(3, 40, .001, .022, (34, 78, 214, 255)); cano(12, 34, .001, .008, (140, 216, 255, 255)); im = im.resize((tam, tam), Image.LANCZOS); im.save(os.path.join(SAIDA, 'icones', 'pena_grande.png')); print('pena_grande', im.size)

if __name__ == '__main__':
    barras(); risco(); fita_menu(); papeis(); enso('enso.png', 256, 6); enso('enso_fino.png', 256, 19, .075, .35); gota_cheia('botao.png', 224, 3); respingo('respingo.png', 512, 8); carimbo(); transicao(); icones(); tracos(); pincel_grande(); pena_grande()
