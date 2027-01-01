#!/usr/bin/env python3
"""Todos os efeitos do jogo, feitos de ruído, gotas, vidro e pedra. O que tem nota toca na escala da música (ré, fá, sol, lá, dó).

python3 tools/audio/efeitos.py [nome ...]
"""
import sys
import numpy as np
from numba import njit
from som import *

R = np.random.default_rng(20)


# ---------------------------------------------------------------- matéria-prima
def tempo(seg): return np.arange(int(seg * TAXA)) / TAXA
def branco(seg): return R.normal(0, 1, int(seg * TAXA)) * 0.35
def marrom(seg): x = signal.lfilter([1], [1, -0.995], R.normal(0, 1, int(seg * TAXA))); return x / (np.abs(x).max() + 1e-9)


def curva(seg, pontos, forma=1.0):
    """Envelope por pontos [(tempo, valor)]; `forma` > 1 deixa as quedas mais secas."""
    t = tempo(seg); a = np.interp(t, [p[0] for p in pontos], [p[1] for p in pontos]); return a ** forma


def cai(seg, meia, ataque=0.002): t = tempo(seg); return np.minimum(t / ataque, 1.0) * np.exp(-t / meia)


@njit(cache=False)
def _svf(x, f, q, modo):
    y = np.empty(len(x)); lo = 0.0; ba = 0.0
    for i in range(len(x)):
        g = 2.0 * np.sin(np.pi * min(f[i], 9500.0) / 44100.0)
        for _ in range(2): hi = x[i] - lo - ba / q; ba += g * 0.5 * hi * 1.0; lo += g * 0.5 * ba
        y[i] = ba if modo == 0 else (lo if modo == 1 else hi)
    return y


def varre(x, f, q=2.0, modo='banda'):
    """Filtro que anda: `f` é uma curva de frequências (mesmo tamanho de x) ou um número."""
    f = np.full(len(x), float(f)) if np.isscalar(f) else np.asarray(f, float); return _svf(x.astype(float), f, q, {'banda': 0, 'baixa': 1, 'alta': 2}[modo])


def seno(f, seg=None, fase=0.0):
    """Seno com frequência fixa ou em curva."""
    if np.isscalar(f): return np.sin(2 * np.pi * f * tempo(seg) + fase)
    return np.sin(2 * np.pi * np.cumsum(f) / TAXA + fase)


def desliza(seg, f0, f1, forma=1.0): u = np.linspace(0, 1, int(seg * TAXA)) ** forma; return f0 * (f1 / f0) ** u


def soma(seg, camadas):
    """[(som, quando, ganho)] em um som só."""
    y = np.zeros(int(seg * TAXA))
    for x, t0, g in camadas: i = int(t0 * TAXA); n = min(len(x), len(y) - i); y[i:i + n] += x[:n] * g if n > 0 else 0
    return y


def eco(x, seg=0.8, mistura=0.25, escuro=3500, rabo=True):
    """Sala pequena: convolução com ruído que se apaga."""
    h = branco(seg) * np.exp(-tempo(seg) / (seg / 5.5)); h = filtra(h, 'lowpass', escuro); h = filtra(h, 'highpass', 180); h /= np.sqrt((h ** 2).sum()); y = signal.fftconvolve(x, h); y = y if rabo else y[:len(x)]
    y *= mistura; y[:len(x)] += x; return y


def modal(seg, freqs, meias, ganhos): t = tempo(seg); return sum(g * np.sin(2 * np.pi * f * t + i) * np.exp(-t / m) for i, (f, m, g) in enumerate(zip(freqs, meias, ganhos))) * np.minimum(t / 0.0008, 1)


def gota(f=900.0, seg=0.09, sobe=1.6): """Uma bolha que estoura na tinta."""; t = tempo(seg); return seno(f * (1 + (sobe - 1) * (t / seg) ** 1.5)) * np.exp(-t / (seg * 0.28)) * np.minimum(t / 0.0015, 1)


def gotas(seg, n, f0, f1, dens=lambda u: u, tam=(0.03, 0.10), sobe=(1.3, 2.2)):
    """Muitas bolhas: `dens` diz onde cada uma cai (0 a 1), as frequências vão de f0 a f1."""
    y = np.zeros(int(seg * TAXA) + 8000)
    for u in np.sort(R.random(n)):
        k = float(np.clip(dens(u), 0, 1)); d = R.uniform(*tam); g = gota(f0 * (f1 / f0) ** k * R.uniform(0.75, 1.35), d, R.uniform(*sobe)) * R.uniform(0.35, 1.0); i = int(k * (seg - d) * TAXA); y[i:i + len(g)] += g
    return y[:int(seg * TAXA)]


def caco(): """Um estilhaço de porcelana."""; f = R.uniform(1900, 5200); k = R.integers(3, 6); return modal(R.uniform(0.05, 0.28), [f * r for r in (1, 1.47, 2.09, 2.76, 3.4)[:k]], R.uniform(0.010, 0.060, k), [1, .6, .45, .3, .2][:k])


def pedras(seg, n, meia=0.22):
    y = np.zeros(int(seg * TAXA) + 9000)
    for _ in range(n): f = R.uniform(260, 1500); g = modal(0.07, [f, f * 1.6, f * 2.7], [0.012, 0.008, 0.005], [1, .6, .5]) * R.uniform(0.2, 1); i = int(min(R.exponential(meia), seg - 0.08) * TAXA); y[i:i + len(g)] += g
    return y[:int(seg * TAXA)]


def sopro(seg, f0, f1, f2=None, q=1.6, pico=0.4, forma=1.6):
    """Um objeto que corta o ar: ruído com o filtro andando e o volume em sino."""
    f = np.concatenate([desliza(seg * pico, f0, f1), desliza(seg - seg * pico + 1e-3, f1, f2 or f0)])[:int(seg * TAXA)]; f = np.pad(f, (0, max(int(seg * TAXA) - len(f), 0)), mode='edge'); return varre(branco(seg), f, q) * curva(seg, [(0, 0), (seg * pico, 1), (seg, 0)], forma)


def baque(f0, f1, seg, meia, sujo=2.2): """Pancada grave que também se ouve no alto-falante do celular."""; return np.tanh(seno(desliza(seg, f0, f1, 0.45)) * cai(seg, meia) * sujo) / np.tanh(sujo)


def cerdas(seg, f0=1800, f1=4800, grao=180, curva_=None):
    """Cerdas do pincel arrastando no papel."""
    r = np.interp(tempo(seg), np.linspace(0, seg, max(int(seg * grao), 4)), R.uniform(0.15, 1, max(int(seg * grao), 4))); x = varre(branco(seg), desliza(seg, f0, f1), 1.1) * r; return x * (curva_ if curva_ is not None else curva(seg, [(0, 0), (seg * .18, 1), (seg * .7, .7), (seg, 0)]))


def garganta(seg, tom, aspereza=30.0, chiado=0.35, bocas=((420, 5, 1.0), (930, 6, .7), (1900, 5, .35))):
    """Voz de bicho: dente de serra tremido passando por três bocas."""
    n = int(seg * TAXA); jit = np.interp(np.arange(n), np.linspace(0, n, int(seg * 90) + 2), R.normal(1, 0.06, int(seg * 90) + 2)); f = np.asarray(tom) * jit; fase = np.cumsum(f) / TAXA; s = 2 * (fase % 1) - 1; s += 0.6 * (2 * ((fase * 0.5) % 1) - 1); am = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * np.cumsum(aspereza * jit) / TAXA)) * R.uniform(0.6, 1, n).mean(); am = filtra(am, 'lowpass', 140)
    x = s * am + chiado * branco(seg) * 2.2; return np.tanh(sum(varre(x, fr, q) * g for fr, q, g in bocas) * 1.4)


# ---------------------------------------------------------------- os efeitos: nome -> (som, volume no trecho mais forte em dB)
def pulo(): return soma(.30, [(sopro(.26, 420, 1500, 900, 1.3, .35), 0, 1), (gota(520, .10, 1.9), .01, .25)]), -21
def pouso(): return soma(.30, [(baque(150, 62, .22, .05), 0, .8), (varre(branco(.16), 900, 1.0, 'baixa') * cai(.16, .035), 0, .7), (pedras(.2, 6, .05), .01, .10)]), -19
def esquiva(): return soma(.46, [(sopro(.34, 700, 3600, 1000, 1.8, .36, 1.8), 0, 1.2), (gotas(.36, 10, 1500, 2600), .06, .12)]), -18
def mergulho(): return soma(.56, [(sopro(.50, 2600, 900, 380, 1.6, .72, 1.3), 0, 1.2), (seno(desliza(.45, 700, 180)) * curva(.45, [(0, 0), (.35, .5), (.45, 0)]), 0, .25)]), -18
def dano(): return soma(.50, [(baque(210, 70, .26, .07, 3), 0, .8), (varre(branco(.12), 1700, .9) * cai(.12, .022), 0, 1.0), (seno(desliza(.40, 392, 233)) * cai(.40, .10), .02, .30), (gotas(.4, 9, 700, 300), .05, .30)]), -15
def corte(): return soma(.42, [(sopro(.26, 900, 4600, 1500, 2.4, .42, 2.0), 0, 1.3), (modal(.30, [2350, 3520, 5290], [.05, .035, .02], [1, .6, .3]), .07, .07), (gotas(.28, 8, 1400, 700), .12, .16)]), -17
def estocada(): return soma(.46, [(sopro(.22, 1300, 5600, 2200, 2.8, .30, 1.8), 0, 1.3), (baque(230, 90, .16, .04), .06, .45), (modal(.34, [1760, 2640, 4400], [.09, .05, .03], [1, .5, .3]), .07, .10), (gotas(.3, 8, 1200, 600), .14, .16)]), -16
def gira(): s = .62; return soma(s, [(varre(branco(s), 1500 + 900 * np.sin(2 * np.pi * 11 * tempo(s)), 1.8) * (0.55 + 0.45 * np.sin(2 * np.pi * 11 * tempo(s))) * curva(s, [(0, 0), (.08, 1), (.40, .8), (s, 0)]), 0, 1.2), (seno(294, s) * curva(s, [(0, 0), (.1, 1), (s, 0)]), 0, .10)]), -20
def guia(): s = .85; v = 1 + 0.006 * np.sin(2 * np.pi * 6 * tempo(s)); e = curva(s, [(0, 0), (.12, 1), (.5, .7), (s, 0)]); return eco(soma(s, [(seno(293.7 * v) * e, 0, .5), (seno(440 * v) * e, .03, .35), (seno(587.3 * v) * e, .06, .22), (varre(branco(s), desliza(s, 900, 3200), 4) * e, 0, .30)]), .7, .3), -24
def impacto(): return soma(.42, [(baque(190, 58, .22, .055, 3), 0, .85), (varre(branco(.10), 2300, .8) * cai(.10, .018, .0006), 0, 1.4), (gotas(.32, 16, 1300, 420, lambda u: u ** 1.8), .015, .38), (modal(.12, [1320, 2130, 3400], [.018, .012, .008], [1, .7, .5]), 0, .30)]), -14
def bloqueio(): return eco(soma(.42, [(modal(.36, [415, 905, 1490, 2230, 3350], [.10, .075, .05, .035, .02], [1, .8, .6, .45, .3]), 0, .5), (varre(branco(.05), 3000, .8) * cai(.05, .008, .0005), 0, 1.0), (baque(170, 80, .14, .04), 0, .45), (gotas(.25, 6, 900, 600), .04, .16)]), .5, .18), -15
def aparada(): return eco(soma(1.0, [(modal(1.0, [1174.7, 1760, 2349, 3520, 4699, 7040], [.34, .28, .22, .15, .10, .06], [1, .8, .7, .5, .35, .2]), 0, .42), (varre(branco(.04), 5200, .8) * cai(.04, .007, .0004), 0, 1.2), (baque(240, 60, .30, .09, 3), 0, .55), (sopro(.40, 1800, 6500, 4000, 2, .25), 0, .5)]), .9, .28), -13
def cheio(): return eco(soma(1.2, [(modal(.9, [f, f * 2.0, f * 3.01], [.32, .16, .08], [1, .35, .15]), i * .075, .5) for i, f in enumerate((587.3, 880, 1174.7, 1396.9))] + [(sopro(.7, 2500, 7500, 6000, 2.5, .7), 0, .22)]), .9, .3), -18


def portal():
    s = 2.1; c = gm([('vozes', 0, 1.7, n, 92) for n in ('D4', 'A4', 'D5', 'F5')] + [('pad', 0, 1.8, n, 84) for n in ('D3', 'A3', 'E5')], s); return soma(s, [(c * curva(s, [(0, .2), (.5, 1), (1.4, .8), (s, 0)]), 0, 1.6), (baque(130, 34, .7, .22, 3), 0, .75), (sopro(1.3, 300, 5200, 2600, 1.6, .55), 0, 1.0), (gotas(1.3, 26, 1500, 5200, tam=(.02, .06)), .15, .12)]), -14


def nasce(): return soma(.85, [(gotas(.75, 34, 240, 1100, lambda u: u ** .8), 0, .55), (varre(marrom(.7), desliza(.7, 180, 900), 2.0) * curva(.7, [(0, 0), (.45, 1), (.7, 0)]), 0, .9), (sopro(.35, 500, 1800, 900), .40, .35)]), -19
def desfaz(): return eco(soma(.95, [(gotas(.85, 36, 1500, 260, lambda u: u ** 1.3), 0, .5), (varre(branco(.8), desliza(.8, 3800, 260), 1.2) * curva(.8, [(0, 0), (.05, 1), (.3, .5), (.8, 0)]), 0, .75), (seno(desliza(.6, 420, 90)) * cai(.6, .18), 0, .30)]), .6, .2), -17
def rosna(): s = 1.05; return garganta(s, curva(s, [(0, 58), (.3, 74), (.7, 66), (s, 50)]), 27, .28) * curva(s, [(0, 0), (.14, .9), (.65, 1), (s, 0)]), -17


def ruge():
    s = 1.9; tom = curva(s, [(0, 82), (.22, 158), (.75, 132), (1.3, 88), (s, 60)]); x = garganta(s, tom, 34, .55, ((520, 4, 1.0), (1080, 5, .85), (2350, 4, .5))) * curva(s, [(0, 0), (.10, .9), (.5, 1), (1.2, .6), (s, 0)])
    return eco(soma(s, [(x, 0, 1), (baque(110, 42, .8, .30, 3), .05, .5), (varre(branco(s), curva(s, [(0, 700), (.3, 2600), (s, 600)]), 1.0) * curva(s, [(0, 0), (.2, .7), (s, 0)]), 0, .4)]), 1.4, .32, 2600), -12


def galope(): return soma(.62, [(soma(.2, [(baque(150, 58, .16, .040, 3), 0, .9), (varre(branco(.08), 1100, .8, 'baixa') * cai(.08, .018), 0, .7), (pedras(.15, 5, .03), 0, .14)]), t, g) for t, g in ((0, 1), (.105, .75), (.255, .95), (.36, .7))]), -17
def bote(): s = .55; return soma(.62, [(garganta(s, curva(s, [(0, 90), (.18, 170), (s, 90)]), 38, .5) * curva(s, [(0, 0), (.08, 1), (.3, .6), (s, 0)]), 0, .8), (sopro(.42, 500, 2600, 700, 1.4, .45), .04, 1.0)]), -16
def mira(): s = .85; f = desliza(s, 330, 1174.7, 1.4); am = 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(desliza(s, 7, 26)) / TAXA); return soma(s, [(seno(f) * am * curva(s, [(0, 0), (.7, 1), (s, 0)]), 0, .5), (seno(f * 1.5) * am * curva(s, [(0, 0), (.75, 1), (s, 0)]), 0, .22), (varre(branco(s), f * 3, 5) * curva(s, [(0, 0), (.75, 1), (s, 0)]), 0, .6)]), -21
def orbe(): return soma(.46, [(seno(desliza(.26, 1050, 240, .7)) * cai(.26, .09), 0, .7), (gotas(.3, 8, 900, 380), .03, .4), (sopro(.32, 2400, 1200, 500, 1.6, .2), 0, .9)]), -17
def golem(): s = 1.5; atrito = varre(marrom(s), 320 + 180 * np.sin(2 * np.pi * 2.1 * tempo(s)), 1.2) * (0.5 + 0.5 * np.abs(filtra(R.normal(0, 1, int(s * TAXA)), 'lowpass', 16) * 22).clip(0, 1)); return eco(soma(s, [(garganta(s, curva(s, [(0, 44), (.4, 58), (1.0, 50), (s, 38)]), 17, .20, ((210, 4, 1.0), (460, 5, .7), (980, 5, .3))) * curva(s, [(0, 0), (.25, 1), (.9, .8), (s, 0)]), 0, .9), (atrito * curva(s, [(0, 0), (.2, 1), (1.1, .7), (s, 0)]), 0, 1.6), (pedras(s, 26, .5), 0, .18)]), 1.0, .22, 2000), -14
def passo_golem(): return eco(soma(.62, [(baque(120, 36, .42, .10, 3.2), 0, 1), (varre(marrom(.3), 700, .9, 'baixa') * cai(.3, .07), 0, 1.0), (pedras(.4, 14, .08), .01, .22)]), .7, .2, 1800), -14


def pancada():
    return eco(soma(1.3, [(baque(150, 30, 1.0, .24, 3.6), 0, 1), (varre(branco(.5), desliza(.5, 3200, 260), .8, 'baixa') * cai(.5, .09, .0008), 0, 1.5), (pedras(1.2, 46, .22), .02, .30), (gotas(.8, 18, 700, 240), .05, .25)]), 1.5, .30, 2400), -10


def folheada(seg=.22, f=3200): return cerdas(seg, f * .7, f * 1.5, 260, curva(seg, [(0, 0), (seg * .3, 1), (seg, 0)], 1.4))
def livro(): c = gm([('harpa', .10, 1.2, 'D5', 60), ('harpa', .17, 1.2, 'A5', 58), ('celesta', .26, 1.2, 'E6', 50)], 1.4); return soma(1.4, [(baque(140, 80, .12, .03), 0, .35)] + [(folheada(.16 + .02 * i, 2500 + 350 * i), .03 + .085 * i, .9 - .07 * i) for i in range(5)] + [(c, 0, 1.5)]), -19
def papel(): s = .62; g = np.interp(tempo(s), np.linspace(0, s, 90), R.uniform(0, 1, 90) ** 2.2); return soma(.75, [(varre(branco(s), 3600, .9) * g * curva(s, [(0, .2), (.10, 1), (.4, .7), (s, 0)]), 0, 1.4), (sopro(.5, 700, 1700, 900), 0, .45), (baque(180, 110, .08, .02), .56, .3)]), -20
def traco(): s = .50; return soma(.58, [(cerdas(s, 1500, 4200, 210), 0, 1.4), (sopro(s, 500, 1300, 700, 1.2, .5), 0, .5), (gotas(.4, 7, 900, 1500), .10, .16)]), -21
def pena(): s = .26; return cerdas(s, 2600, 5600, 330, curva(s, [(0, 0), (.03, 1), (.11, .35), (.14, .9), (s, 0)])), -23
def pincelada(): s = .80; return eco(soma(.9, [(cerdas(s, 700, 2600, 150, curva(s, [(0, 0), (.16, 1), (.5, .8), (s, 0)])), 0, 1.6), (sopro(s, 260, 900, 420, 1.0, .4), 0, 1.0), (gotas(.6, 14, 700, 1700), .22, .20)]), .7, .18), -18
def completo(): return gm([('harpa', i * .07, 1.4, n, 92) for i, n in enumerate(('D5', 'F5', 'A5', 'D6'))] + [('celesta', .24, 1.4, 'A6', 74), ('celesta', .32, 1.4, 'D7', 66), ('sino', .28, 1.2, 'D6', 40)], 1.9, .7, .6) * curva(1.9, [(0, 1), (1.3, 1), (1.9, 0)]), -17


def nota(): return gm([('koto', 0, .55, 'D4', 100), ('harpa', 0, .6, 'D4', 62)], .75) * curva(.75, [(0, 1), (.4, .7), (.75, 0)]), -19                   # o golpe misturado: o jogo afina pela escala
def nota_alta(): return gm([('koto', 0, .55, 'D5', 96), ('celesta', 0, .5, 'D5', 44)], .75) * curva(.75, [(0, 1), (.4, .7), (.75, 0)]), -19
def sobe(): return soma(1.0, [(gm([('koto', i * .045, .9, n, 88) for i, n in enumerate(('D5', 'A5', 'D6'))] + [('taiko', 0, .5, 'D3', 70)], 1.0, .5, .35), 0, 1.0), (cerdas(.30, 1500, 4600, 210), 0, .55), (gotas(.4, 9, 900, 1700), .05, .20)]), -18
def perfeita(): return eco(soma(1.25, [(sopro(.55, 5200, 1500, 420, 2.4, .10, 1.2), 0, .9), (seno(desliza(.55, 330, 98, .6)) * cai(.55, .16), 0, .42), (gm([('celesta', .05, 1.0, 'A6', 74), ('celesta', .12, 1.0, 'D7', 62), ('koto', .05, .9, 'A5', 70), ('sino', .05, 1.0, 'D6', 30)], 1.2), 0, .85), (gotas(.55, 14, 700, 2300, lambda u: u ** .7), .06, .24)]), 1.0, .30), -16
def retoque(): s = .95; return soma(s, [(cerdas(.80, 900, 3400, 190, curva(.80, [(0, 0), (.08, .7), (.6, 1), (.80, 0)])), 0, .9), (sopro(.80, 380, 1900, 2600, 1.5, .85, 1.3), 0, .5), (gm([('harpa', i * .16, .8, n, 74 + i * 5) for i, n in enumerate(('D4', 'F4', 'A4', 'D5', 'F5'))], s, .55, .35), 0, .9), (gotas(.8, 14, 500, 1700, lambda u: u ** .8), 0, .16)]), -19
def refeito(): return gm([('harpa', i * .035, 1.2, n, 88) for i, n in enumerate(('D5', 'A5', 'D6', 'F6'))] + [('celesta', .10, 1.1, 'A6', 60), ('cordas', 0, .8, 'D4', 62), ('cordas', 0, .8, 'A4', 58)], 1.4, .6, .5) * curva(1.4, [(0, 1), (.8, .9), (1.4, 0)]), -18
def carimbo(): return eco(soma(.62, [(baque(150, 58, .20, .048, 3.2), 0, 1.0), (modal(.16, [410, 760, 1180], [.030, .020, .012], [1, .6, .35]), 0, .55), (varre(branco(.06), 1500, .9) * cai(.06, .010, .0005), 0, .9), (cerdas(.22, 700, 2100, 170, curva(.22, [(0, 0), (.03, 1), (.22, 0)])), .10, .45)]), .5, .16), -14
def em_cheio(): return eco(soma(.80, [(baque(176, 46, .28, .075, 3.4), 0, 1.0), (varre(branco(.09), 2700, .9) * cai(.09, .015, .0005), 0, 1.2), (modal(.60, [587.3, 880, 1174.7, 1760, 2349], [.20, .15, .11, .07, .04], [1, .75, .6, .4, .2]), .004, .50), (cerdas(.24, 1100, 4600, 230, curva(.24, [(0, 0), (.02, 1), (.24, 0)])), .01, .55)]), .5, .16), -14
def riso():
    """A Máscara Risonha: cinco 'ha' ocos, descendo, com estalo de madeira e uma borbulha no fim."""
    c = []
    for i, (f, g) in enumerate(((430, 1), (400, .95), (372, .9), (340, .8), (300, .65))): e = curva(.13, [(0, 0), (.018, 1), (.06, .7), (.13, 0)]); c += [(garganta(.13, curva(.13, [(0, f), (.04, f * 1.16), (.13, f * .8)]), 34, .45, ((760, 5, 1.0), (1250, 6, .8), (2700, 5, .4))) * e, i * .135, 1), (modal(.06, [980, 1630], [.014, .008], [1, .5]), i * .135, .22)]
    return eco(soma(.95, c + [(gotas(.4, 8, 700, 1700), .45, .22)]), .5, .16), -17
def racha_mascara():
    """Madeira pintada que racha: um estalo seco, a fenda que corre e lasquinhas."""
    return eco(soma(.75, [(modal(.20, [620, 1180, 2050, 3300], [.045, .030, .018, .010], [1, .8, .5, .35]), 0, .9), (varre(branco(.05), 2600, .8) * cai(.05, .009, .0004), 0, 1.6), (rasgo(.30, 1500, 3800, 26, 3.0) * curva(.30, [(0, 1), (.30, 0)]), .03, 1.0)] + [(modal(.05, [f, f * 1.7], [.012, .006], [1, .5]), t, .3) for f, t in ((1500, .22), (1900, .31), (1300, .42), (2200, .47))]), .6, .16), -15
def arranha(): return soma(.30, [(varre(branco(.17), desliza(.17, 2900, 1000), 3.0) * curva(.17, [(0, 0), (.015, 1), (.06, .55), (.17, 0)]), 0, 1.0), (modal(.12, [305, 498, 771], [.026, .018, .012], [1, .7, .5]), 0, .75), (cerdas(.13, 1500, 700, 190), .02, .35)]), -20
def pincel(): return soma(.36, [(sopro(.24, 520, 2500, 800, 1.5, .40, 1.7), 0, 1.0), (cerdas(.24, 1300, 3600, 240), 0, .9), (gotas(.26, 7, 900, 1700), .09, .22)]), -19
def pingo(): return soma(.46, [(gm([('harpa', 0, .4, 'D5', 86), ('celesta', 0, .4, 'D5', 58)], .46) * curva(.46, [(0, 1), (.25, .7), (.46, 0)]), 0, 1.0), (gota(1174.7, .07, 1.5), 0, .05)]), -20
def pingo_alto(): return soma(.40, [(gm([('harpa', 0, .35, 'D6', 84), ('celesta', 0, .35, 'D6', 60)], .40) * curva(.40, [(0, 1), (.2, .7), (.40, 0)]), 0, 1.0), (gota(1568, .06, 1.5), 0, .05)]), -21
def quebra_vaso():
    s = .70; y = np.zeros(int(s * TAXA) + 14000)
    for k in np.sort(np.minimum(R.exponential(.075, 15), .5)): g = caco() * R.uniform(.35, 1) * np.exp(-k * 2.2); i = int(k * TAXA); y[i:i + len(g)] += g
    return eco(soma(s, [(baque(330, 130, .12, .030, 2.4), 0, .8), (varre(branco(.07), 2700, .8) * cai(.07, .012, .0005), 0, 1.3), (modal(.20, [620, 1130, 1790, 2600], [.035, .026, .018, .012], [1, .7, .5, .3]), 0, .55), (y[:int(s * TAXA)], .006, .55), (gotas(.4, 9, 700, 1500), .06, .22)]), .35, .14), -15
def quebra_madeira():
    s = .62; y = np.zeros(int(s * TAXA) + 9000)
    for k in np.sort(np.minimum(R.exponential(.09, 9), .45)): f = R.uniform(210, 620); g = modal(.09, [f, f * 1.73, f * 2.9], [.022, .013, .008], [1, .6, .35]) * R.uniform(.3, 1) * np.exp(-k * 2.0); i = int(k * TAXA); y[i:i + len(g)] += g
    return eco(soma(s, [(baque(200, 78, .18, .045, 3), 0, .9), (varre(branco(.09), 1500, .7) * cai(.09, .014, .0005), 0, 1.5), (varre(branco(.05), 2600, 1.2) * cai(.05, .007, .0004), .028, 1.0), (y[:int(s * TAXA)], .02, .75), (gotas(.35, 7, 700, 1400), .07, .20)]), .35, .14), -15
def capim(): return soma(.30, [(sopro(.20, 2200, 5200, 3000, 1.4, .30, 1.6), 0, 1.0), (cerdas(.20, 2600, 5200, 420), .01, .9)]), -23
def estoura(): return soma(.42, [(gota(380, .12, 2.6), 0, .9), (baque(300, 95, .12, .030, 2.6), 0, .6), (varre(branco(.05), 1900, .9) * cai(.05, .010, .0005), 0, .8), (gotas(.36, 16, 800, 2600, lambda u: u ** 1.5), .015, .40)]), -16
def guincho(): s = .26; return soma(.30, [(garganta(s, curva(s, [(0, 330), (.07, 620), (.17, 520), (s, 700)]), 46, .10, ((1150, 5, 1.0), (2300, 6, .7), (3300, 6, .4))) * curva(s, [(0, 0), (.03, 1), (.16, .8), (s, 0)]), 0, .8), (gota(700, .10, 1.8), .02, .35)]), -21
def captura():
    c = gm([('vozes', 0, 1.2, n, 90) for n in ('D4', 'A4', 'D5')] + [('harpa', 0, 1.2, n, 90) for n in ('D4', 'A4', 'E5', 'A5')], 1.3)[::-1]                 # tudo volta para dentro da página
    f = gm([('celesta', 0, 1.2, n, 88) for n in ('D6', 'A6')] + [('harpa', 0, 1.3, n, 88) for n in ('D5', 'A5', 'D6')], 1.4); return soma(2.7, [(c, 0, 1.5), (sopro(1.35, 500, 5200, 6500, 1.8, .92, 1.2), 0, .9), (gotas(1.2, 34, 500, 2600, lambda u: u ** .7), .05, .22), (f, 1.27, 1.5), (baque(170, 60, .3, .08), 1.27, .45)]), -14


def invoca():
    c = gm([('koto', i * .045, 1.4, n, 96) for i, n in enumerate(('D4', 'A4', 'D5', 'G5', 'A5', 'D6'))] + [('vozes', .34, 1.0, n, 78) for n in ('D4', 'A4', 'F5')] + [('taiko', .34, .8, 'D2', 112)], 1.9); return soma(1.9, [(c * curva(1.9, [(0, 1), (1.2, 1), (1.9, 0)]), 0, 1.5), (sopro(.42, 400, 3800, 5000, 1.6, .85, 1.3), 0, 1.1), (baque(160, 44, .5, .14, 3), .34, .8), (gotas(.7, 18, 600, 1800), .34, .22)]), -13


def defensor():
    s = 3.4; c = gm([('coro', .10, 2.6, n, 112) for n in ('D3', 'A3', 'D4', 'F4', 'A4')] + [('metais', .30, 1.6, n, 84) for n in ('D2', 'A2', 'D3')] + [('taiko', t, .8, 'D2', v) for t, v in ((0, 120), (.18, 88), (.34, 124))] + [('orgao', .3, 2.2, 'D2', 74)], s, .8, .6); return eco(soma(s, [(c * curva(s, [(0, .8), (.5, 1), (2.2, .9), (s, 0)]), 0, 1.7), (baque(120, 28, 1.4, .42, 3.4), .34, 1), (sopro(1.6, 160, 1600, 500, 1.0, .35), .1, 1.3), (gotas(1.8, 40, 300, 3000), .3, .18)]), 1.2, .15), -10


def nega(): return soma(.36, [(baque(190, 120, .12, .035, 1.6), 0, .8), (baque(165, 104, .16, .045, 1.6), .13, .9), (cerdas(.1, 900, 700), .13, .3)]), -20
def letra(): return soma(.045, [(varre(branco(.030), 2300, 2.2) * cai(.030, .006, .001), 0, 1), (seno(740, .035) * cai(.035, .008, .001), 0, .35)]), -24
def vira(): return soma(.42, [(folheada(.24, 2700), 0, 1.3), (folheada(.14, 3900), .13, .6), (baque(200, 130, .06, .015), .23, .18)]), -22
def voz(): return eco(soma(.50, [(gota(587, .14, 1.35), 0, .8), (gota(880, .16, 1.30), .10, .8), (gota(1174, .10, 1.2), .20, .25)]), .8, .35), -20


def conquista():
    s = 3.2; gl = ('D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'D6'); c = gm([('harpa', i * .036, 1.6, n, 78 + i * 2) for i, n in enumerate(gl)] + [('cordas', .36, 2.0, n, 88) for n in ('D3', 'A3', 'D4', 'F4', 'A4')] + [('trompa', .36, 1.7, n, 76) for n in ('D3', 'A3')] + [('celesta', .42 + i * .11, 1.5, n, 80) for i, n in enumerate(('A5', 'D6', 'E6', 'A6'))] + [('taiko', .36, .8, 'D2', 84)], s, .75, .6)
    return soma(s, [(c * curva(s, [(0, 1), (2.2, 1), (s, 0)]), 0, 1), (sopro(.9, 3000, 7000, 5000, 2, .4), .30, .10)]), -15


def coracao(): return soma(1.15, [(baque(98, 46, .28, .075, 3.0), 0, 1), (baque(84, 42, .34, .090, 3.0), .27, .8), (varre(branco(.1), 300, .8, 'baixa') * cai(.1, .03), 0, .4)]), -14
def ronrona(): s = 2.6; t = tempo(s); sopro_ = 0.55 + 0.45 * np.sin(2 * np.pi * .85 * t - 1.2); am = np.maximum(np.sin(2 * np.pi * np.cumsum(25 + 3 * sopro_) / TAXA), 0) ** 1.5; return soma(s, [((varre(branco(s), 240 + 120 * sopro_, 1.4) * 1.4 + .6 * seno(62 + 10 * sopro_) + .3 * varre(branco(s), 900, 2)) * am * sopro_ * curva(s, [(0, 0), (.3, 1), (2.1, 1), (s, 0)]), 0, 1)]), -19
def escorre(): s = 2.3; return eco(soma(s, [(gotas(s, 46, 1500, 330, lambda u: u ** 1.15, (.05, .16)), 0, .5), (varre(branco(s), 1300 + 500 * np.sin(2 * np.pi * 3.1 * tempo(s)) + 300 * np.sin(2 * np.pi * 7.3 * tempo(s)), 3) * curva(s, [(0, 0), (.3, .8), (1.5, .4), (s, 0)]), 0, .35)]), 1.0, .3), -20
def lanterna(): c = gm([('celesta', .32, 1.6, 'D6', 70), ('celesta', .46, 1.6, 'A6', 56), ('harpa', .32, 1.6, 'D5', 60)], 2.1); return soma(2.1, [(varre(marrom(.9), curva(.9, [(0, 200), (.12, 1500), (.9, 500)]), .8, 'baixa') * curva(.9, [(0, 0), (.07, 1), (.35, .4), (.9, 0)]), .05, 1.6), (varre(branco(.05), 4200, 1) * cai(.05, .010), 0, .5), (c, 0, 1.8)]), -19
def porta(): s = .62; return eco(soma(.95, [(varre(marrom(s), curva(s, [(0, 420), (.4, 760), (s, 500)]), 1.1) * np.interp(tempo(s), np.linspace(0, s, 60), R.uniform(.35, 1, 60)) * curva(s, [(0, 0), (.06, 1), (.5, .8), (s, 0)]), 0, 1.8), (cerdas(s, 900, 1300, 90), 0, .4), (modal(.16, [330, 610, 1040, 1720], [.030, .022, .014, .008], [1, .8, .5, .3]), .61, .8), (baque(140, 80, .1, .03), .61, .5)]), .5, .18), -17
def vento(): s = 3.4; f = 520 + 260 * np.sin(2 * np.pi * .42 * tempo(s) - 1) + 130 * np.sin(2 * np.pi * 1.3 * tempo(s)); return soma(s, [(varre(branco(s), f, 4.5) * curva(s, [(0, 0), (1.1, 1), (2.2, .75), (s, 0)]), 0, 1.4), (varre(branco(s), f * 2.3, 7) * curva(s, [(0, 0), (1.4, 1), (s, 0)]), 0, .5), (varre(marrom(s), 200, .8, 'baixa') * curva(s, [(0, 0), (1.2, 1), (s, 0)]), 0, .4)]), -20


# ---------------------------------------------------------------- fechaduras de tinta e baús
def rasgo(seg, f0, f1, n=70, forca=2.4):
    """Papel que se rasga: muitos estalinhos seguidos, cada vez mais agudos."""
    g = np.interp(tempo(seg), np.linspace(0, seg, n), R.uniform(0, 1, n) ** forca); return varre(branco(seg), desliza(seg, f0, f1, .7), .8) * (.18 + g)


def lacre(): return soma(.95, [(rasgo(.10, 2400, 3200, 12), 0, .7), (rasgo(.46, 1700, 5200, 60) * curva(.46, [(0, .3), (.30, 1), (.46, 0)]), .13, 1.5), (sopro(.30, 900, 2600, 1500, 1.4, .5), .40, .5), (gotas(.4, 9, 800, 2000), .46, .22), (baque(210, 120, .07, .016), .56, .25)]), -18


def cipo():
    """Fibra que range, estala e solta as folhas."""
    s = 1.25; y = np.zeros(int(s * TAXA) + 9000)
    for k in (.10, .24, .33, .46, .52, .60): f = R.uniform(240, 520); g = modal(.09, [f, f * 1.9, f * 3.2], [.020, .010, .006], [1, .7, .5]) + varre(branco(.09), 1900, .8) * cai(.09, .008, .0004) * 2.0; i = int(k * TAXA); y[i:i + len(g)] += g * R.uniform(.5, 1)
    tom = desliza(.55, 118, 205, .8); fibra = varre(np.sign(np.sin(2 * np.pi * np.cumsum(tom * np.interp(tempo(.55), np.linspace(0, .55, 40), R.normal(1, .10, 40))) / TAXA)) * .5, 900, 3.0) * curva(.55, [(0, 0), (.1, .6), (.45, 1), (.55, 0)])
    return soma(s, [(fibra, .02, .45), (rasgo(.55, 900, 2600, 50, 2.0) * curva(.55, [(0, .2), (.4, 1), (.55, 0)]), .06, 1.1), (y[:int(s * TAXA)], 0, .8), (cerdas(.60, 2300, 5200, 300, curva(.60, [(0, 0), (.12, 1), (.6, 0)])), .58, .55)]), -17


def laje():
    """Pedra pesada: raspa no batente, sobe e assenta."""
    s = 1.75; g = np.interp(tempo(s), np.linspace(0, s, 80), R.uniform(.3, 1, 80)); a = curva(s, [(0, 0), (.10, 1), (1.45, .85), (s, 0)])
    return eco(soma(2.5, [(varre(marrom(s), curva(s, [(0, 260), (.8, 420), (s, 330)]), 1.0) * g * a, 0, 2.2), (varre(branco(s), curva(s, [(0, 900), (1.0, 1500), (s, 1100)]), 1.3) * g ** 3 * a, 0, .75), (np.tanh(seno(desliza(s, 46, 58)) * 1.8) * a * .6, 0, .6), (pedras(1.3, 34, .5), .15, .5), (baque(120, 40, .45, .11, 3.2), 1.72, 1.0), (pedras(.6, 22, .16), 1.74, .8), (varre(branco(.25), 700, .7, 'baixa') * cai(.25, .06), 1.72, .8)]), .9, .22, 2400), -14


def destranca():
    """Alguém do lado de dentro: a trava de madeira corre, bate, e a porta cede."""
    trava = varre(marrom(.30), curva(.30, [(0, 700), (.25, 1100), (.30, 900)]), 1.2) * np.interp(tempo(.30), np.linspace(0, .30, 26), R.uniform(.3, 1, 26)) * curva(.30, [(0, 0), (.05, 1), (.30, .5)]); bate = modal(.16, [285, 540, 910, 1500], [.034, .022, .014, .008], [1, .8, .5, .3])
    tom = desliza(.55, 230, 340, .6); range_ = varre(2 * ((np.cumsum(tom * np.interp(tempo(.55), np.linspace(0, .55, 60), R.normal(1, .05, 60))) / TAXA) % 1) - 1, 1250, 4.0) * curva(.55, [(0, 0), (.15, .8), (.35, .4), (.45, .7), (.55, 0)])
    return eco(soma(1.55, [(gotas(.35, 8, 500, 1300), 0, .35), (trava, .26, 1.6), (bate, .56, 1.0), (baque(150, 84, .10, .03), .56, .6), (range_, .78, .22), (baque(110, 70, .12, .04), 1.30, .35)]), .5, .18), -16


def tampa(): return eco(soma(1.05, [(modal(.12, [360, 700, 1180], [.030, .018, .010], [1, .6, .4]), 0, .55), (rasgo(.40, 1300, 3400, 34, 1.6) * curva(.40, [(0, 0), (.14, 1), (.40, 0)]), .04, .85), (sopro(.50, 260, 1100, 700, 1.3, .55), .06, .9), (gotas(.5, 12, 700, 2400, lambda u: u ** .8), .34, .20), (modal(.10, [240, 470], [.028, .016], [1, .5]), .52, .35)]), .5, .16), -18


def premio():
    """O traço se fecha e vira coisa: uma gota que sobe, o arpejo e o brilho."""
    c = gm([('harpa', .16 + i * .05, 1.3, n, 92) for i, n in enumerate(('D5', 'F5', 'A5', 'C6', 'D6'))] + [('celesta', .42, 1.2, n, 78) for n in ('A6', 'D7')] + [('cordas', .30, 1.0, n, 60) for n in ('D4', 'A4', 'F5')] + [('sino', .42, 1.2, 'D6', 44)], 2.0, .7, .6)
    return soma(2.0, [(c * curva(2.0, [(0, 1), (1.4, 1), (2.0, 0)]), 0, 1.5), (gota(420, .22, 2.6), 0, .9), (gotas(.5, 16, 600, 3000), .06, .22), (sopro(.34, 700, 4200, 5200, 1.8, .85, 1.3), .08, .5), (baque(150, 60, .22, .06), .42, .35)]), -15


def obra():
    """Uma página sobe de nível: a luz corre pelos traços e o desenho respira."""
    s = 2.9; gl = ('A4', 'D5', 'F5', 'A5', 'C6', 'D6', 'F6', 'A6'); c = gm([('harpa', i * .055, 1.7, n, 80 + i * 2) for i, n in enumerate(gl)] + [('vozes', .44, 1.9, n, 86) for n in ('D4', 'A4', 'D5', 'F5')] + [('cordas', .44, 1.9, n, 78) for n in ('D3', 'A3', 'F4')] + [('celesta', .50 + i * .10, 1.5, n, 82) for i, n in enumerate(('D6', 'A6', 'D7'))] + [('taiko', .44, .8, 'D2', 78)], s, .8, .6)
    return soma(s, [(c * curva(s, [(0, 1), (2.0, 1), (s, 0)]), 0, 1.4), (sopro(.48, 600, 5200, 7000, 1.9, .9, 1.2), 0, .7), (gotas(.9, 22, 900, 3600), .44, .16), (baque(140, 48, .4, .10, 2.6), .44, .55)]), -14


def sombra():
    s = 4.0; c = gm([('coro', 0, 3.2, n, 96) for n in ('D2', 'Eb2', 'A2')] + [('tremolo', .2, 3.0, n, 70) for n in ('D2', 'Ab2')], s, .9, .7) * curva(s, [(0, 0), (1.2, 1), (2.6, .9), (s, 0)]); suss = sum(varre(branco(s), fr, 8) * g for fr, g in ((900, 1), (1500, .7), (2700, .4))) * np.interp(tempo(s), np.linspace(0, s, 34), R.uniform(0, 1, 34) ** 1.6) * curva(s, [(0, 0), (.9, 1), (2.8, .8), (s, 0)])
    return eco(soma(s, [(c, 0, 1.8), (suss[::-1], 0, .55), (np.tanh(seno(desliza(s, 52, 44)) * 1.8) * curva(s, [(0, 0), (1.0, 1), (s, 0)]), 0, .35)]), 1.8, .35, 2400), -15


def fio(): s = 1.5; t = tempo(s); y = sum(seno(desliza(s, f, f * 2.0, .8)) * g for f, g in ((587.3, .5), (880, .4), (1174.7, .3))) * curva(s, [(0, 0), (.35, 1), (1.0, .7), (s, 0)]) * (0.75 + 0.25 * np.sin(2 * np.pi * 9 * t)); return eco(soma(s, [(y, 0, .6), (soma(s, [(modal(.3, [f, f * 2.01], [.08, .04], [1, .4]), k, .5) for k, f in zip(np.sort(R.uniform(.1, 1.2, 14)), R.choice([1760, 2093, 2349, 2794, 3520, 4186], 14))]), 0, .30), (varre(branco(s), desliza(s, 2500, 7000), 3) * curva(s, [(0, 0), (.6, 1), (s, 0)]), 0, .25)]), 1.1, .4), -20


def junta():
    """Porcelana que se junta: um estilhaço de trás para a frente, cada caco chegando mais perto do outro, até o encaixe."""
    s = 1.75; q = np.zeros(int(s * TAXA) + 20000)
    for _ in range(58): k = min(R.exponential(.42), s - .3); g = caco() * R.uniform(.25, 1) * np.exp(-k * .8); i = int(k * TAXA); q[i:i + len(g)] += g
    q = eco(q[:int(s * TAXA)], .6, .35, 7000, False)[::-1]; fim = gm([('celesta', 0, 1.0, 'D6', 78), ('celesta', .05, 1.0, 'A6', 64), ('sino', .02, .8, 'D6', 34)], 1.1)
    return soma(2.9, [(q, .05, 1.0), (sopro(1.7, 1500, 6500, 7500, 2.2, .96, 1.6), .05, .35), (modal(.14, [1480, 2620, 4100, 5900], [.022, .015, .010, .006], [1, .8, .6, .4]), 1.80, .9), (fim, 1.82, 1.7)]), -16


def _forte(x): n = int(.05 * TAXA); return np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same')).max()


def no_celular(x, folga=7.0):
    """O alto-falante do celular não toca graves. Aos sons que só têm grave, soma os harmônicos deles: o ouvido completa o resto."""
    alto = _forte(filtra(x, 'highpass', 350)); alvo = _forte(x) * 10 ** (-folga / 20)
    if alto >= alvo: return x
    g = filtra(x, 'lowpass', 280); g = g / (np.abs(g).max() + 1e-9); h = np.tanh(g * 5) + 0.6 * np.abs(np.tanh(g * 3)); h = filtra(filtra(h, 'highpass', 330), 'lowpass', 1500); return x + h * (alvo - alto) / max(_forte(h), 1e-9)


def pronto(x, alvo):
    """Tira o grave que não se ouve, nivela pelo trecho mais forte (50 ms) e segura os picos."""
    x = no_celular(filtra(x, 'highpass', 34)); n = int(.05 * TAXA); e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same')); x = x * 10 ** ((alvo + 3.5) / 20) / max(e.max(), 1e-6); x = teto(x, .94); vivos = np.nonzero(np.abs(x) > 10 ** (-62 / 20))[0]; x = x[:min(vivos[-1] + int(.02 * TAXA), len(x))] if len(vivos) else x; f = min(int(.012 * TAXA), len(x) // 3); x[-f:] *= np.linspace(1, 0, f); return x


# ---------------------------------------------------------------- a noite
def puxa_ar(): s = 2.2; return soma(s, [(sopro(s, 260, 700, 1900, 1.8, .9, .8) * curva(s, [(0, 0), (1.9, 1), (s, 0)]), 0, 1.3), (garganta(s, curva(s, [(0, 70), (s, 150)]), 22, .5) * curva(s, [(0, 0), (.5, .5), (2.0, 1), (s, 0)]), 0, .35)]), -19
def apagao(): return eco(soma(.95, [(sopro(.60, 1900, 900, 320, 1.3, .22, 1.2), 0, 1.4), (varre(branco(.5), desliza(.5, 3600, 500), 1.2) * cai(.5, .12, .02), .12, .8), (baque(130, 55, .20, .05), .10, .5)]), .6, .22), -17      # sopro.ogg: a chama que se apaga
def vulto(): return eco(soma(.42, [(sopro(.34, 1500, 520, 260, 1.5, .30, 1.4), 0, 1.2), (modal(.30, [311, 466], [.09, .06], [1, .5]), .04, .20)]), .6, .35, 1800), -20
def molha(): return eco(soma(.95, [(gota(300, .20, 2.4), 0, 1.0), (gotas(.6, 16, 420, 1500), .10, .6), (modal(.7, [587.3, 880, 1174.7], [.26, .20, .12], [1, .7, .4]), .16, .45)]), .8, .25), -16
def grilo():
    s = 1.3; x = np.zeros(int(s * TAXA))
    for b in (0, .42, .84):
        for k in range(3): i = int((b + k * .055) * TAXA); g = seno(4300 + 60 * k, .042) * curva(.042, [(0, 0), (.012, 1), (.042, 0)]); x[i:i + len(g)] += g
    return x, -30
def uivo():
    s = 3.4; f = curva(s, [(0, 250), (.55, 470), (1.5, 520), (2.5, 470), (s, 300)]) * (1 + .008 * seno(5.2, s)); e = curva(s, [(0, 0), (.5, .8), (1.6, 1), (2.6, .6), (s, 0)])
    return eco(soma(s, [((seno(f) + .35 * seno(f * 2) + .12 * seno(f * 3)) * e, 0, 1.0), (varre(branco(s), f * 2, 9) * e, 0, .35)]), 2.2, .60, 1500), -21
def galo():
    def canta(seg, p): f = curva(seg, p); return varre(seno(f) + .7 * seno(f * 2) + .5 * seno(f * 3) + .3 * branco(seg), 1700, .9) * curva(seg, [(0, 0), (.03, 1), (seg * .8, .8), (seg, 0)])
    return eco(soma(2.2, [(canta(.20, [(0, 480), (.2, 640)]), 0, .7), (canta(.16, [(0, 640), (.16, 700)]), .27, .7), (canta(.34, [(0, 700), (.12, 940), (.34, 880)]), .50, 1.0), (canta(1.0, [(0, 860), (.25, 900), (1.0, 520)]), .92, 1.0)]), 1.6, .45, 2200), -20

def folhas(): s = .55; g = np.interp(tempo(s), np.linspace(0, s, 70), R.uniform(0, 1, 70) ** 1.8); return soma(.62, [(varre(branco(s), 4200, .8) * g * curva(s, [(0, 0), (.06, 1), (.35, .7), (s, 0)]), 0, 1.3), (cerdas(.40, 2100, 4800, 330), .02, .7), (sopro(.45, 700, 1900, 800, 1.3, .35), 0, .5)]), -21      # folhas secas que alguém afasta com a mão

def tambor(): return eco(soma(.95, [(baque(128, 58, .80, .20, 3.0), 0, 1), (modal(.5, [92, 147, 211], [.22, .12, .07], [1, .5, .3]), 0, .7), (varre(branco(.09), 1500, .9) * cai(.09, .02), 0, .5)]), .9, .25, 2000), -13      # o tambor da festa

# ---------------------------------------------------------------- o deserto (capítulo 10)
def aldrava(): return eco(soma(.7, [(modal(.55, [293.7, 587.3, 1108.7, 1661.2], [.20, .13, .07, .04], [1, .6, .35, .2]), 0, .8), (baque(170, 92, .16, .04), 0, .9), (varre(branco(.05), 2400, 1.0) * cai(.05, .012), 0, .5)]), .7, .22, 2600), -15      # a argola batendo no papiro grosso
def responde(): return eco(soma(.6, [(baque(140, 74, .20, .05), 0, 1.0), (modal(.35, [196, 293.7], [.10, .06], [1, .4]), 0, .4), (cerdas(.18, 500, 1400, 160), .02, .25)]), 1.1, .45, 1100), -18      # do outro lado da porta: abafado
def seca(): s = .9; g = np.interp(tempo(s), np.linspace(0, s, 90), R.uniform(0, 1, 90) ** 2.2); return soma(s, [(varre(branco(s), desliza(s, 2600, 6200), 1.4) * g * curva(s, [(0, 0), (.08, 1), (.5, .5), (s, 0)]), 0, 1.2), (gotas(.6, 9, 900, 2400), .05, .30)]), -25      # a tinta que o sol bebe
def toldo(): return eco(soma(1.0, [(sopro(.42, 420, 1500, 700, 1.2, .5, 1.1), 0, 1.0), (baque(150, 70, .16, .05), .30, .9), (cerdas(.45, 900, 3200, 260), .04, .45), (varre(branco(.10), 1500, .9) * cai(.10, .03), .31, .7), (modal(.5, [440, 587.3], [.14, .10], [.7, .5]), .34, .25)]), .6, .20), -15      # o pano enche de vento e estala
def areia(): s = .75; g = np.interp(tempo(s), np.linspace(0, s, 130), R.uniform(.3, 1, 130)); return soma(s, [(varre(branco(s), desliza(s, 3400, 1300), .8) * g * curva(s, [(0, 0), (.07, 1), (.30, .6), (s, 0)]), 0, 1.3), (varre(branco(s), 5200, 1.0) * g * cai(s, .16, .02), 0, .4)]), -19      # cavar, ou alguém saindo de baixo dela
def raspa(): s = .95; g = np.interp(tempo(s), np.linspace(0, s, 46), R.uniform(.25, 1, 46)); return eco(soma(s, [(varre(branco(s), desliza(s, 700, 1700), 2.4) * g * curva(s, [(0, 0), (.15, 1), (.7, .8), (s, 0)]), 0, 1.2), (garganta(s, desliza(s, 62, 48), 18, .5) * curva(s, [(0, 0), (.3, 1), (s, 0)]), 0, .35)]), .9, .30, 1600), -20      # uma mão enorme passando na duna
def onda_longe():
    s = 4.6; vai = curva(s, [(0, 0), (1.3, .55), (1.9, 1), (2.6, .55), (s, 0)], 1.2); return eco(soma(s, [(varre(marrom(s) * 3 + branco(s) * .35, curva(s, [(0, 260), (1.9, 900), (s, 300)]), .8) * vai, 0, 1.1), (varre(branco(s), curva(s, [(0, 1800), (2.0, 3600), (s, 1500)]), .7) * curva(s, [(0, 0), (1.7, 0), (2.1, 1), (3.4, .25), (s, 0)]), 0, .22)]), 1.2, .35, 1500), -21      # onda quebrando debaixo da areia
def concha(): return eco(soma(1.6, [(modal(1.5, [587.3, 880, 1318.5, 1760], [.50, .38, .24, .14], [1, .55, .3, .15]), 0, .7), (varre(branco(1.4), desliza(1.4, 900, 1500), 6.0) * curva(1.4, [(0, 0), (.4, 1), (1.4, 0)]), .05, .5)]), 1.2, .35), -19

def corda(): s = .62; g = np.interp(tempo(s), np.linspace(0, s, 26), R.uniform(.15, 1, 26)); return soma(s, [(varre(branco(s), desliza(s, 500, 1500), 5.0) * g * curva(s, [(0, 0), (.08, .6), (.5, 1), (s, 0)]), 0, .9), (seno(desliza(s, 110, 220)) * curva(s, [(0, 0), (.2, .5), (.5, .8), (s, 0)]), 0, .28)]), -21      # a corda do arco esticando
def flecha(): return soma(.60, [(np.tanh(seno(desliza(.30, 330, 196, .5)) * cai(.30, .07) * 2) * .8, 0, .55), (sopro(.34, 1800, 6400, 1500, 2.6, .22, 1.7), .01, 1.2), (modal(.30, [1174.7, 1760], [.06, .04], [1, .5]), .01, .10), (gotas(.34, 9, 1500, 700), .10, .15)]), -17
def ancora(): return eco(soma(1.5, [(baque(150, 38, .42, .12, 3.2), .0, 1.0), (modal(1.3, [146.8, 311, 523, 872, 1310], [.50, .34, .22, .12, .07], [1, .7, .5, .3, .2]), .0, .42), (pedras(.6, 22, .16), .03, .22)] + [(modal(.12, [f, f * 1.7, f * 2.6], [.04, .025, .012], [1, .6, .4]), .16 + i * .075, .16) for i, f in enumerate((1250, 980, 1420, 1100, 1330, 900))]), .9, .25, 2600), -14      # ferro no chão, e a corrente chega depois
def ferrao(): return soma(.46, [(sopro(.13, 1600, 5200, 3000, 3.0, .6), 0, 1.0), (baque(320, 120, .12, .03), .09, .5), (gotas(.32, 12, 900, 300, lambda u: u ** 1.5, sobe=(.5, .9)), .11, .6)]), -17
def pinca(): return soma(.26, [(modal(.08, [1480, 2350, 3900], [.018, .012, .007], [1, .7, .4]), .0, .6), (modal(.08, [1180, 1990, 3300], [.020, .012, .007], [1, .7, .4]), .085, .8), (varre(branco(.05), 2600, 1.0) * cai(.05, .010), .085, .7)]), -19
def muralha(): s = .95; g = np.interp(tempo(s), np.linspace(0, s, 60), R.uniform(.35, 1, 60)); return eco(soma(1.1, [(varre(branco(s), desliza(s, 900, 3200), 1.0) * g * curva(s, [(0, 0), (.06, .9), (.34, 1), (.5, .3), (s, 0)]), 0, 1.2), (baque(170, 70, .22, .06), .33, .6), (varre(branco(.12), 1400, .9) * cai(.12, .03), .33, .9)]), .5, .16, 3000), -17      # papiro grosso se desenrolando e batendo de pé
def copia(): return eco(soma(1.0, [(modal(.8, [f, f * 2.01, f * 3.02], [.26, .13, .06], [1, .35, .15]), t0, g) for f, t0, g in ((587.3, 0, .5), (587.3 * 1.012, .09, .4), (880, .16, .4), (880 * 1.012, .25, .3))] + [(sopro(.5, 2200, 6400, 3000, 2.4, .5), 0, .25)]), .9, .32), -20      # cada nota tem a sua dupla, um pouco desafinada

def bronze(): return eco(soma(4.2, [(baque(150, 62, .20, .05, 1.6), 0, .8), (modal(4.1, [73.4, 74.1, 146.8, 176.2, 220.6, 293.7, 295.1, 392, 523], [1.7, 1.7, 1.25, .9, .7, .5, .5, .24, .14], [.8, .7, 1, .45, .4, .5, .4, .25, .16]), 0, 1.0), (varre(branco(.10), 900, .9) * cai(.10, .03), 0, .5)]), 2.4, .34, 2400), -15      # o sino grande do mosteiro: a tora bate e o bronze fica ondulando
def sininho(): return eco(soma(2.2, [(modal(2.1, [587.3, 590, 1174.7, 1409.5, 1975.5, 2637], [.70, .70, .42, .30, .18, .10], [1, .7, .6, .4, .3, .2]), 0, .9), (varre(branco(.03), 3600, 1.0) * cai(.03, .008), 0, .4)]), 1.6, .32, 5200), -19
def pesado(): return eco(soma(1.1, [(baque(190, 34, .46, .10, 3.0), .0, 1.1), (varre(branco(.16), 1100, .8) * cai(.16, .045), 0, .9), (pedras(.5, 16, .18), .05, .30), (modal(.5, [110, 146.8, 220], [.22, .16, .10], [1, .6, .4]), 0, .35)]), .7, .24, 2200), -13      # a arma inteira caindo do alto
def cinzel(): return eco(soma(2.4, [(modal(1.6, [932, 1397, 2489, 3729, 5274], [.16, .30, .22, .12, .07], [1, .6, .5, .35, .2]), 0, .8), (baque(210, 70, .20, .05, 2.4), 0, .8), (varre(branco(.03), 4200, 1.0) * cai(.03, .006), 0, .8), (pedras(.5, 9, .2), .05, .25)]), 1.9, .42, 3200), -14      # uma batida de martelo no cinzel, longe, num lugar grande

SAI = {'apagao': 'sopro'}                                                                      # "sopro" já é uma ferramenta deste arquivo
NOMES = [k for k, v in list(globals().items()) if callable(v) and getattr(v, '__module__', '') == '__main__' and k not in ('tempo', 'branco', 'marrom', 'curva', 'cai', 'varre', 'seno', 'desliza', 'soma', 'eco', 'modal', 'gota', 'gotas', 'caco', 'pedras', 'sopro', 'baque', 'cerdas', 'garganta', 'folheada', 'rasgo', 'pronto', 'no_celular', '_forte', '_svf')]

if __name__ == '__main__':
    total = 0
    for n in sys.argv[1:] or NOMES:
        R = np.random.default_rng(sum(map(ord, n)) * 7919); x, alvo = globals()[n](); x = pronto(x, alvo); t = grava('sfx/' + SAI.get(n, n), x, 2.0); total += t; print('%-12s %.2f s %5.1f KB pico %.2f' % (n, len(x) / TAXA, t / 1024, np.abs(x).max()), flush=True)
    print('%d efeitos, %.2f MB' % (len(sys.argv[1:] or NOMES), total / 1048576))
