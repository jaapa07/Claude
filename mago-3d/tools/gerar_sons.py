#!/usr/bin/env python3
"""Sintetiza todos os sons e as duas músicas do RPG Arcano (composição e timbres originais, só numpy).
Uso: python3 tools/gerar_sons.py   → v3_godot/assets/sons/*.ogg (precisa do ffmpeg)."""
import os, subprocess
import numpy as np

SR = 44100
SAIDA = os.path.join(os.path.dirname(__file__), "..", "v3_godot", "assets", "sons")
rng = np.random.default_rng(7)


def t(d):
    return np.arange(round(d * SR)) / SR


def ruido(d):
    return rng.standard_normal(round(d * SR))


def filtro(x, lo=0.0, hi=20000.0):
    """Passa-faixa suave no domínio da frequência."""
    n = len(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = 1 / (1 + (f / max(hi, 1)) ** 6)
    if lo > 0:
        g *= 1 - 1 / (1 + (f / lo) ** 6)
    return np.fft.irfft(np.fft.rfft(x) * g, n)


def varre(x, f0, f1, q=0.5, blocos=40):
    """Ruído com o centro do filtro andando de f0 a f1 (vento, sopros)."""
    n = len(x)
    jan = n // blocos * 2
    out = np.zeros(n + jan)
    w = np.hanning(jan)
    for i, a in enumerate(range(0, n, jan // 2)):
        s = x[a:a + jan]
        s = np.pad(s, (0, jan - len(s))) * w
        fc = f0 * (f1 / f0) ** (a / n)
        f = np.fft.rfftfreq(jan, 1 / SR)
        g = np.exp(-(np.log2(np.maximum(f, 1) / fc) / q) ** 2)
        out[a:a + jan] += np.fft.irfft(np.fft.rfft(s) * g, jan)
    return out[:n] * 3


def env(n, a=0.005, curva=4.0):
    e = np.exp(-np.linspace(0, curva, n))
    k = min(n, max(1, int(a * SR)))
    e[:k] *= np.linspace(0, 1, k)
    fim = min(n, int(0.02 * SR))
    e[-fim:] *= np.linspace(1, 0, fim)
    return e


def glis(d, f0, f1, forma=np.sin):
    f = f0 * (f1 / f0) ** np.linspace(0, 1, round(d * SR))
    return forma(2 * np.pi * np.cumsum(f) / SR)


def sino(f, d, brilho=1.0, curva=6.0):
    x = t(d)
    s = np.zeros(len(x))
    for r, a, k in [(1, 1, 1), (2.01, .5, 1.6), (3.02, .28, 2.4), (4.7, .16 * brilho, 3.6), (6.3, .1 * brilho, 5)]:
        if f * r < 16000:
            s += a * np.sin(2 * np.pi * f * r * x) * np.exp(-x * k * curva / d)
    return s * env(len(x), 0.003, 1.0)


def soma(d, *partes):
    out = np.zeros(round(d * SR))
    for ini, x, g in partes:
        i = int(ini * SR)
        x = x[: max(0, len(out) - i)]
        out[i:i + len(x)] += x * g
    return out


def eco(x, dur=0.9, mix=0.25, cauda=True):
    """Reverberação por convolução com ruído decaindo."""
    n = int(dur * SR)
    ir = filtro(rng.standard_normal(n) * np.exp(-np.linspace(0, 7, n)), 200, 5000)
    ir /= np.sqrt(np.sum(ir ** 2))
    m = len(x) + n if cauda else len(x)
    w = np.fft.irfft(np.fft.rfft(x, 2 * m) * np.fft.rfft(ir, 2 * m), 2 * m)
    seco = np.pad(x, (0, m - len(x)))
    return seco + mix * w[:m]


def gravar(nome, x, pico=0.8, q=4):
    x = np.asarray(x, float)
    canais = 1 if x.ndim == 1 else 2
    x = np.tanh(x / np.max(np.abs(x)) * 1.15) / np.tanh(1.15) * pico
    pcm = (x.T if canais == 2 else x).astype("<f4").tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", str(canais), "-i", "-",
                    "-c:a", "libvorbis", "-q:a", str(q), os.path.join(SAIDA, nome + ".ogg")], input=pcm, check=True)


def nota(m):
    return 440 * 2 ** ((m - 69) / 12)


# ------------------------------------------------------------------ efeitos
def efeitos():
    v = lambda d, a, b, q=.6, c=3.0, at=.03: varre(ruido(d), a, b, q) * env(round(d * SR), at, c)
    grave = lambda d, a, b, c=5.0: glis(d, a, b) * env(round(d * SR), .002, c)
    estalos = lambda d, qtd: soma(d, *[(rng.random() * d * .8, filtro(ruido(.02), 900, 7000) * env(882, .001, 6), rng.random()) for _ in range(qtd)])
    gravar("lancar_fogo", eco(soma(.6, (0, v(.55, 250, 1500, .8), 1), (0, grave(.3, 160, 70), .5), (.05, estalos(.5, 24), .8)), .4, .15))
    gravar("lancar_agua", eco(soma(.45, (0, v(.35, 1200, 3200, .5), .7), *[(k * .045, glis(.07, 500 + 260 * k, 900 + 320 * k) * env(3087, .004, 4), .45) for k in range(5)]), .4, .2))
    gravar("lancar_terra", eco(soma(.6, (0, grave(.5, 110, 45), 1), (0, filtro(ruido(.5), 80, 700) * env(22050, .02, 5), .8), (.06, estalos(.4, 14), .5)), .4, .15))
    gravar("lancar_ar", v(.35, 900, 5200, .45, 3.5, .04))
    gravar("impacto_fogo", eco(soma(1.2, (0, grave(.9, 130, 32, 6), 1.3), (0, filtro(ruido(1.1), 40, 1800) * env(48510, .002, 7), 1), (.05, estalos(1.0, 40), .6)), .8, .25))
    gravar("impacto_agua", eco(soma(.7, (0, v(.5, 2600, 600, .9, 5, .003), 1), *[(.04 + rng.random() * .4, glis(.05, 600 + rng.random() * 900, 1600 + rng.random() * 900) * env(2205, .003, 5), .3) for _ in range(9)]), .5, .25))
    gravar("impacto_terra", eco(soma(.9, (0, grave(.6, 95, 35, 5), 1.2), (0, filtro(ruido(.7), 120, 1300) * env(30870, .002, 8), 1), (.08, estalos(.7, 26), .9)), .6, .2))
    gravar("impacto_ar", eco(soma(.4, (0, v(.3, 5200, 1400, .5, 5, .003), 1), (0, sino(2300, .25, .5), .12)), .3, .15))
    gravar("linhagem", eco(soma(1.8, (0, v(.9, 200, 2600, .8, 1.5, .4), .8), (.35, grave(1.2, 90, 28, 4), 1.4), (.35, filtro(ruido(1.2), 60, 1500) * env(52920, .004, 6), .8), *[(.3 + k * .06, sino(nota(n), 1.1), .25) for k, n in enumerate([62, 69, 74, 77, 81])]), 1.2, .35))
    gravar("convergencia", eco(soma(2.8, (0, v(1.2, 150, 3500, .8, 1, .7), .8), (.45, grave(1.8, 80, 24, 4), 1.6), (.45, filtro(ruido(1.6), 40, 1200) * env(70560, .004, 5), .9), *[(.1 + k * .11, sino(nota(n), 1.6), .3) for k, n in enumerate([50, 57, 62, 65, 69, 74, 77, 81, 86])]), 1.6, .4))
    gravar("fusao", eco(soma(1.0, *[(k * .05, sino(nota(n), .8), .5) for k, n in enumerate([69, 76, 81, 88])], (0, v(.5, 800, 5000), .4)), .9, .35))
    gravar("escudo", eco(soma(1.1, *[(0, np.sin(2 * np.pi * f * t(1.0) + 2 * np.sin(2 * np.pi * 5 * t(1.0))) * env(SR, .12, 4), .35) for f in (294, 441, 588, 882)], (0, v(.6, 500, 3500), .4)), .9, .35))
    gravar("escudo_absorve", eco(soma(.6, (0, sino(880, .5), .6), (0, sino(1320, .5), .4), (0, grave(.2, 200, 90), .6)), .5, .3))
    gravar("fraco", soma(.4, (0, sino(1568, .35, .6), .7), (.05, sino(2349, .35, .6), .6), (0, grave(.12, 240, 90), .7)))
    gravar("acerto", soma(.16, (0, grave(.14, 260, 80, 5), 1), (0, filtro(ruido(.08), 600, 4000) * env(3528, .001, 7), .6)))
    gravar("tiro_inimigo", eco(soma(.4, (0, glis(.32, 720, 210) * env(14112, .005, 4), .6), (0, v(.35, 1600, 500), .7)), .4, .25))
    gravar("golpe_inimigo", soma(.5, (0, grave(.4, 120, 40, 5), 1), (0, filtro(ruido(.3), 100, 1600) * env(13230, .002, 7), .8)))
    gravar("criatura_morre", eco(soma(.9, (0, glis(.6, 520, 90) * env(26460, .01, 3), .5), (0, v(.7, 3000, 400, .8), .8), *[(.15 + k * .06, sino(nota(n), .5), .2) for k, n in enumerate([81, 77, 74, 69])]), .8, .35))
    gravar("essencia", soma(.4, (0, sino(1760, .35, .3), .5), (.05, sino(2637, .3, .3), .35)), .5)
    ronco = lambda d, f: filtro(np.sign(glis(d, f, f * .55)) * (1 + .6 * np.sin(2 * np.pi * 23 * t(d))) + ruido(d) * .5, 50, 900) * env(round(d * SR), .15, 2.5)
    gravar("guardiao_ruge", eco(soma(2.2, (0, ronco(1.9, 92), 1), (.02, ronco(1.8, 61), .9), (0, grave(1.5, 60, 28, 3), .8)), 1.6, .5))
    gravar("guardiao_golpe", eco(soma(1.6, (0, grave(1.4, 85, 22, 5), 1.6), (0, filtro(ruido(1.2), 30, 1000) * env(52920, .002, 6), 1), (.03, estalos(1.0, 30), .7)), 1.2, .35))
    gravar("nivel", eco(soma(1.8, *[(k * .09, sino(nota(n), 1.3), .5) for k, n in enumerate([62, 66, 69, 74, 78, 81])], *[(.54, sino(nota(n), 1.2), .35) for n in (74, 78, 81, 86)]), 1.4, .4))
    gravar("missao", eco(soma(2.0, *[(a, sino(nota(n), 1.3), .5) for a, n in [(0, 69), (.16, 74), (.32, 76), (.48, 81), (.48, 74), (.48, 66)]]), 1.4, .4))
    gravar("dano", soma(.35, (0, grave(.25, 190, 60, 5), 1), (0, filtro(ruido(.2), 300, 2400) * env(8820, .002, 6), .7)))
    gravar("derrota", eco(soma(2.4, *[(k * .28, sino(nota(n), 1.6), .5) for k, n in enumerate([69, 65, 62, 57])], (0, grave(2.0, 80, 35, 3), .6)), 1.6, .5))
    gravar("esquiva", v(.3, 500, 3800, .5, 3, .05))
    gravar("esquiva_perfeita", eco(soma(.9, (0, v(.5, 5000, 700, .6), .6), (0, sino(1175, .7), .5), (.08, sino(1760, .7), .5)), .9, .4))
    gravar("pulo", v(.2, 350, 1300, .6, 4, .02), .5)
    gravar("clique", soma(.12, (0, sino(1047, .1, .4), .6), (0, filtro(ruido(.02), 1500, 6000) * env(882, .001, 6), .3)), .5)
    gravar("negado", soma(.25, (0, glis(.1, 220, 200) * env(4410, .004, 3), 1), (.1, glis(.13, 185, 160) * env(5733, .004, 3), 1)), .4)
    for i, (lo, hi) in enumerate([(260, 2100), (320, 2600), (220, 1800)]):
        gravar("passo%d" % i, soma(.14, (0, filtro(ruido(.12), lo, hi) * env(5292, .008, 5), 1), (0, grave(.07, 110, 60, 5), .5)), .5)


# ------------------------------------------------------------------ música (laços perfeitos: tudo é somado em círculo)
class Faixa:
    def __init__(self, seg):
        self.n = int(seg * SR)
        self.l = np.zeros(self.n)
        self.r = np.zeros(self.n)

    def poe(self, seg, x, g=1.0, pan=0.0):
        i = (int(seg * SR) + np.arange(len(x))) % self.n
        np.add.at(self.l, i, x * g * np.sqrt((1 - pan) / 2))
        np.add.at(self.r, i, x * g * np.sqrt((1 + pan) / 2))

    def fim(self, dur=2.6, mix=0.35):
        out = []
        for c in (self.l, self.r):
            k = int(dur * SR)
            ir = filtro(rng.standard_normal(k) * np.exp(-np.linspace(0, 7, k)), 180, 4200)
            ir /= np.sqrt(np.sum(ir ** 2))
            w = np.fft.irfft(np.fft.rfft(c) * np.fft.rfft(ir, self.n), self.n)
            out.append(c + mix * w)
        return np.array(out)


def harpa(m, d=2.2, g=1.0):
    f, x = nota(m), t(d)
    s = sum(np.sin(2 * np.pi * f * k * (1 + .0003 * k * k) * x) * np.exp(-x * (1.6 + .9 * k)) / k ** 1.25 for k in range(1, 9) if f * k < 12000)
    s[:90] *= np.linspace(0, 1, 90)
    s[-2000:] *= np.linspace(1, 0, 2000)
    return s * g


def cordas(m, d, corte=6, at=.9, sol=1.2):
    f, x = nota(m), t(d + sol)
    s = np.zeros(len(x))
    for det in (-.0035, 0, .004):
        ph = rng.random() * 6.28
        vib = .0018 * np.sin(2 * np.pi * (4.6 + det * 90) * x + ph)
        for k in range(1, corte + 1):
            s += np.sin(2 * np.pi * f * (1 + det) * k * x + k * vib * f / 5 + ph * k) / k ** 1.5
    e = np.minimum(1, x / at) * np.minimum(1, (d + sol - x) / sol)
    return s * e ** 1.4 / 3


def flauta(m, d, g=1.0):
    f, x = nota(m), t(d + .15)
    vib = np.minimum(1, x / .5) * .02 * np.sin(2 * np.pi * 5.1 * x)
    fase = 2 * np.pi * f * x + vib * f / 12
    s = np.sin(fase) + .22 * np.sin(2 * fase) + .09 * np.sin(3 * fase)
    s += filtro(ruido(d + .15)[: len(x)], f * .9, f * 3) * .05
    e = np.minimum(1, x / .09) * np.minimum(1, (d + .15 - x) / .15)
    return s * e * g


def tambor(f0=78, d=.7, pele=.35):
    n = round(d * SR)
    return glis(d, f0 * 1.7, f0 * .75) * env(n, .001, 6) + pele * filtro(ruido(d), 150, 1900) * env(n, .001, 16)


def exploracao():
    b = 60 / 76
    c = 4 * b
    F = Faixa(c * 24)
    Dm, C, G, F_, Am, Bb = [38, 50, 57, 62, 65, 69], [36, 48, 55, 60, 64, 67], [43, 50, 55, 59, 62, 67], [41, 48, 57, 60, 65, 69], [45, 52, 57, 60, 64, 69], [46, 53, 58, 62, 65, 70]
    acordes = [Dm, Dm, C, G, Dm, F_, C, G, Dm, Dm, C, G, F_, C, Am, Dm, Bb, F_, C, Dm, Bb, F_, Am, Dm]
    desenho = [0, 2, 3, 4, 5, 4, 3, 2]
    for i, a in enumerate(acordes):
        for k in range(8):
            if i % 8 == 7 and k > 4:
                continue
            F.poe(i * c + k * b / 2 + rng.normal(0, .006), harpa(a[desenho[k]] + (12 if k and i >= 8 else 0) * (1 if a[desenho[k]] < 62 else 0)), .30 if k % 4 else .42, -.35 + .1 * k)
        for v in (a[0], a[1]):
            F.poe(i * c, cordas(v, c * .95, 5), .34, .25)
        for v in a[2:5]:
            F.poe(i * c, cordas(v, c * .95, 4), .13, -.2 + .15 * (v % 3))
        if i >= 8 and i % 2 == 0:
            F.poe(i * c, tambor(62, .9, .12), .35)
            F.poe(i * c + 2.5 * b, tambor(70, .6, .12), .2)
    # melodia (compasso, tempo, duração em tempos, nota)
    mel = [(4, 0, 1.5, 74), (4, 1.5, .5, 76), (4, 2, 2, 77), (5, 0, 1, 76), (5, 1, 1, 74), (5, 2, 2, 72), (6, 0, 1.5, 76), (6, 1.5, .5, 74), (6, 2, 2, 72), (7, 0, 3, 71),
           (8, 0, 1.5, 74), (8, 1.5, .5, 76), (8, 2, 1, 77), (8, 3, 1, 81), (9, 0, 3, 81), (10, 0, 1, 79), (10, 1, 1, 77), (10, 2, 2, 76), (11, 0, 1, 74), (11, 1, 2, 79),
           (12, 0, 1.5, 81), (12, 1.5, .5, 79), (12, 2, 2, 77), (13, 0, 1, 76), (13, 1, 1, 79), (13, 2, 2, 76), (14, 0, 1, 72), (14, 1, 1, 74), (14, 2, 2, 76), (15, 0, 3.5, 74),
           (18, 0, 1, 72), (18, 1, 1, 76), (18, 2, 2, 79), (19, 0, 3, 77), (20, 0, 2, 74), (20, 2, 2, 77), (21, 0, 1.5, 81), (21, 1.5, .5, 79), (21, 2, 2, 77), (22, 0, 2, 76), (22, 2, 2, 72), (23, 0, 3, 74)]
    for comp, tp, d, m in mel:
        F.poe(comp * c + tp * b, flauta(m, d * b * .96), .17, .15)
    gravar("musica_exploracao", F.fim(3.0, .45), .55, 3)


def batalha():
    b = 60 / 132
    c = 4 * b
    F = Faixa(c * 24)
    raiz = [38, 38, 41, 36, 38, 38, 46, 45] * 3
    ost = [0, 0, 12, 0, 7, 0, 12, 10]
    for i, r in enumerate(raiz):
        parte = i // 8
        for k in range(8):
            F.poe(i * c + k * b / 2, cordas(r + ost[k] % 13, b * .34, 9, .012, .08), .5 if k in (0, 3, 6) else .34, -.25)
            if parte == 2:
                F.poe(i * c + k * b / 2, cordas(r + 12 + ost[k] % 13, b * .3, 7, .012, .08), .22, .35)
        for k, g in [(0, 1), (1.5, .7), (3, .85)] + ([(2.5, .5), (3.5, .6)] if parte else []):
            F.poe(i * c + k * b, tambor(58), .95 * g)
        for k in range(8):
            F.poe(i * c + k * b / 2, filtro(ruido(.05), 4500, 12000) * env(2205, .001, 6), .10 if k % 2 else .05, .4)
        for k in (1, 3):
            F.poe(i * c + k * b, tambor(150, .25, .9), .32, .15)
        if i % 8 == 7:
            for k in range(8):
                F.poe(i * c + 2 * b + k * b / 4, tambor(90 + 8 * k, .35), .3 + .05 * k, -.4 + .1 * k)
        menor = 3 if r in (38, 45) else 4
        for v in (r + 12, r + 12 + menor, r + 19):
            F.poe(i * c, cordas(v + (12 if parte else 0), c * .9, 5, .15, .3), .15, .1)
    mel = [(0, 3, 74), (3, 1, 76), (4, 2, 77), (6, 2, 74), (8, 3, 81), (11, 1, 79), (12, 2, 79), (14, 2, 76), (16, 3, 77), (19, 1, 76), (20, 2, 74), (22, 2, 69), (24, 3, 70), (27, 1, 74), (28, 3.5, 73)]
    for parte in (1, 2):
        for tp, d, m in mel:
            x = parte * 8 * c + tp * b
            F.poe(x, cordas(m - 12, d * b * .92, 8, .05, .12), .34, -.1)
            if parte == 2:
                F.poe(x, cordas(m, d * b * .92, 6, .05, .12), .2, .25)
    gravar("musica_batalha", F.fim(1.6, .25), .6, 3)


if __name__ == "__main__":
    import sys
    os.makedirs(SAIDA, exist_ok=True)
    partes = sys.argv[1:] or ["efeitos", "exploracao", "batalha"]
    for p in partes:
        globals()[p]()
