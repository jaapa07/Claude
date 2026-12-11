"""Dez Minutos de Escuro — trilha + foley + narração → out/mix.wav. Rode com o python do .venv da biblioteca (LIB)."""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or '/home/user/lemomo-ai/lemo-opuscar'
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio import pluck as PL
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, env_exp, whoosh, thump, limit, clack, ding, radio, pop
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json')))
H, L, DUR = TL['HIT'], TL['L'], TL['DUR']
N = int(DUR * SR) + SR; tt = np.arange(N) / SR
S.seed(11); rng = np.random.default_rng(5)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
mus = np.zeros((N, 2))
def pl(t, preset, p, v=.5, pan=0., g=1., **k): add(mus, PL.pluck(preset, p, vel=v, **k), t, g, pan)
# o tema (Mi maior, uma canção de ninar): a mão direita do piano
THEME = [('B4', 1), ('E5', 1), ('G#5', 1), ('F#5', 2), ('E5', 1), ('C#5', 1), ('E5', 1), ('B4', 3), ('A4', 1), ('C#5', 1), ('E5', 1), ('D#5', 2), ('E5', 1), ('F#5', 1), ('G#5', 1), ('E5', 3)]
CH = [['E2', 'B2', 'E3', 'G#3'], ['C#2', 'G#2', 'C#3', 'E3'], ['A1', 'E2', 'A2', 'C#3'], ['B1', 'F#2', 'B2', 'D#3']]
def theme(a, B, inst='piano', v=.42, pan=.1, upto=16, oct=0):
    t = a
    for p, d in THEME[:upto]:
        if oct: p = p[:-1] + str(int(p[-1]) + oct)
        n(t, inst, p, d * B * .95, v, pan, release=.6); t += d * B
    return t
def chords(a, B, bars, v=.26, inst='piano'):
    for i in range(bars):
        c = CH[i % 4]; t = a + i * 4 * B
        n(t, inst, c[0], 4 * B, v, -.2, release=.8); [n(t + B * (1 + j * .5), inst, p, 2.5 * B, v * .8, -.1, release=.6) for j, p in enumerate(c[1:])]

# — capa: um acorde grave no t=0 + brilho de celesta; a cidade em cordas; cada quarteirão que apaga leva um pedaço da música
n(0.0, 'piano', 'E1', 3.5, .55, 0, release=1.2); n(0.0, 'piano', 'B1', 3.5, .45, 0, release=1.2); n(.02, 'piano', 'G#3', 3.0, .35, .1, release=1.0)
for k, p in enumerate(['E6', 'B5', 'G#5', 'E5']): n(.05 + k * .09, 'celesta', p, 1.2, .4, .3 - k * .1)
for p, v, inst in [('E3', .22, 'cellos'), ('B3', .2, 'violas'), ('G#4', .16, 'violins'), ('E5', .12, 'violins')]: n(.1, inst, p, 4.6, v, 0, attack=.4, release=.8)
n(H['out'][-1] + .9, 'celesta', 'B5', 2.2, .4, .2)                       # "Quem pediu fui eu."
# — o quarto: o tema no piano, sem pressa
B1 = .62; chords(6.8, B1, 6, .22); theme(7.8, B1, v=.36, upto=8)
n(H['ask'] + .4, 'celesta', 'G#5', 1.5, .3, .3); n(H['ask'] + .8, 'celesta', 'B5', 1.5, .28, .3)
theme(17.6, B1, v=.34, upto=8, oct=-1)
for p, v in [('E2', .18), ('B2', .15)]: n(16.0, 'cellos', p, 8.2, v, 0, attack=2.0, release=1.5)
# — a rádio: vinheta de glockenspiel; violão batendo leve
for k, p in enumerate(['E5', 'G#5', 'B5', 'E6']): n(H['onair'] - .3 + k * .14, 'glockenspiel', p, .8, .45, .2)
for i, t in enumerate(np.arange(25.6, 38.6, .62)):
    c = CH[(i // 4) % 4]; pl(t, 'nylon_guitar', c[i % 2 * 2 + 1].replace('1', '2'), .38, -.25, .5)
    if i % 4 == 0: pl(t, 'nylon_guitar', c[0].replace('1', '2'), .5, -.25, .55)
# — a rua: pizzicato do violão mais animado; um sino de vidro por estrela de papel
for i, t in enumerate(np.arange(39.2, 53.8, .31)):
    c = CH[(i // 8) % 4]; pl(t, 'nylon_guitar', [c[1], c[2], c[3], c[2]][i % 4].replace('1', '2'), .34 + .1 * (i % 4 == 0), -.2, .5)
theme(40.4, .31 * 2, inst='flute', v=.32, pan=.25, upto=16)
for k, (key, t) in enumerate(H['yes'].items()): n(t, 'glockenspiel', ['B5', 'E6', 'G#6', 'B6', 'E6', 'G#6'][k], 1.0, .45, .3)
# — sábado, nove em ponto: cordas graves; a cidade apaga e a música também; silêncio; as estrelas, uma a uma; a Via Láctea
for p, v in [('E2', .2), ('B2', .17), ('G#3', .14)]: n(54.2, 'cellos' if p != 'G#3' else 'violas', p, H['out4'][1] - 54.0, v, 0, attack=1.5, release=.3)
stars = ['E6', 'B5', 'G#6', 'E6', 'C#6', 'B6', 'F#6', 'E7', 'G#6', 'B6', 'E6', 'D#6']
for i, p in enumerate(stars): n(H['stars'][0] + i * (H['stars'][1] - H['stars'][0] + 1.5) / len(stars), 'celesta', p, 1.8, .26 + .02 * (i % 3), -.4 + .07 * i)
m0 = H['milky'][0]
for p, v, pan, inst in [('E2', .2, -.3, 'cellos'), ('B2', .18, -.2, 'cellos'), ('G#3', .17, 0, 'violas'), ('B3', .16, .1, 'violas'), ('E4', .16, .2, 'violins'), ('G#4', .15, .3, 'violins'), ('B4', .13, .35, 'violins')]:
    n(m0, inst, p, 74.6 - m0, v, pan, attack=3.5, release=1.2)
for k, p in enumerate(['E4', 'G#4', 'B4', 'E5', 'G#5', 'B5', 'E6']): pl(m0 + 1.5 + k * .22, 'harp', p, .45, -.3 + k * .1, .8)
theme(m0 + 4.0, .7, inst='celesta', v=.3, pan=.2, upto=8)
# — as luzes voltam: o tema inteiro, piano e cordas; lanternas: um acorde de harpa; final
B5 = .6; chords(75.5, B5, 5, .24); theme(76.1, B5, v=.4, upto=16)
for p, v, pan, inst in [('E3', .18, -.2, 'cellos'), ('B3', .16, 0, 'violas'), ('G#4', .14, .2, 'violins')]: n(75.4, inst, p, 13.6, v, pan, attack=2.5, release=1.5)
for k, p in enumerate(['E5', 'G#5', 'B5', 'E6']): pl(H['reply'] + k * .12, 'harp', p, .45, .2, .8)
n(H['stars2'] + .1, 'celesta', 'E6', 2.2, .32, 0); n(H['stars2'] + 1.5, 'celesta', 'B6', 1.4, .26, .1)

smp = S.render(ev, dur=DUR + 1); smp = np.pad(smp, ((0, max(0, N - len(smp))), (0, 0)))[:N]
music = mus + smp * db(-2)
music = S.room(music, size=.55, mix=.22); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# a música apaga com a cidade (gancho) e no sábado (silêncio real antes das estrelas)
o0, o1 = H['out'][0], H['out'][-1]
music *= env_lin([(0, 1), (o0, 1), (o1 + .3, .12), (H['out'][-1] + .85, .12), (H['out'][-1] + .9, 1), (H['out4'][0] - .2, 1), (H['out4'][1] + .2, 0), (H['stars'][0] - .3, 0), (H['stars'][0], 1), (DUR + 1, 1)])[:, None]

# ———————————————— foley ————————————————
fx = np.zeros((N, 2))
def switch(v=1.): x = clack(.6, 1) * .7; y = thump(.4, 60)[:len(x)]; return norm(x + y * .5) * v
def beep(): d = .14; x = t_(d); return np.sin(2 * np.pi * 1760 * x) * np.minimum(1, x / .005) * np.minimum(1, (d - x) / .02) * .5
def static(d): x = t_(d); return bp(noise(d), 1500, 6000) * (.5 + .5 * (rng.random(len(x)) > .7)) * np.minimum(1, x / .05) * np.minimum(1, (d - x) / .2)
def hum(d, f=120): x = t_(d); return np.sin(2 * np.pi * f * x) * .6 + np.sin(2 * np.pi * f * 2 * x) * .3 + bp(noise(d), 2000, 5000) * .05
city = bp(brown(DUR + 1), 80, 900)[:N] * (.8 + .2 * np.sin(2 * np.pi * tt / 5.3))
cityenv = env_lin([(0, 1), (o0, 1), (o1 + .3, .15), (6.4, .15), (6.6, .2), (24, .2), (24.5, .8), (39, .8), (39.5, 1), (54, 1), (54.5, .2), (H['out4'][1], .15), (H['out4'][1] + .4, .0), (75, 0), (77.6, .8), (DUR + 1, .6)])
add(fx, city * cityenv * db(-38), 0, 1, 0)
crick = np.zeros(N)
for f, rate, ph in [(4300, 2.3, 0), (4700, 1.7, .4)]:
    gate = (np.sin(2 * np.pi * rate * tt + ph * 6) > .55) * (np.sin(2 * np.pi * 28 * tt) > 0); crick += np.sin(2 * np.pi * f * tt) * uniform_filter1d(gate.astype(float), 60)
add(fx, crick * env_lin([(0, 0), (o1, 0), (o1 + .6, .7), (6.5, .5), (6.7, 0), (H['out4'][1] + .3, 0), (H['out4'][1] + 1.2, .7), (75.5, .7), (77, .3), (DUR + 1, .3)]) * db(-40), 0, 1, .3)
# o gancho: um estalo de chave por quarteirão, cada vez mais perto
for i, t in enumerate(H['out']): add(fx, switch(.6 + .08 * i), t, db(-26 + i), rng.uniform(-.6, .6))
add(fx, whoosh(.8), o1 + .1, db(-36), 0)
# o hospital: monitor ao fundo
for t in np.arange(7.0, 23.8, 1.15): add(fx, beep(), t, db(-44), .4)
for t in np.arange(54.3, H['out4'][1], 1.15): add(fx, beep(), t, db(-46), .4)
# a rádio: chiado ao ligar, sinal no ar
add(fx, static(1.2), H['onair'] - .8, db(-34), .2); add(fx, pop(.6), H['onair'], db(-36), .2)
# a rua: estrelas de papel (papel + brilho), o letreiro do posto zumbe e falha
for t in H['yes'].values(): add(fx, bp(noise(.25), 2000, 7000) * env_exp(.25, .05), t - .05, db(-36), .2)
d = 8.0; ht = 46 + t_(d); add(fx, hum(d) * np.where((ht > H['postoTest'][0]) & (ht < H['postoTest'][1]), 0, 1) * np.minimum(1, ht - 46) * np.minimum(1, 54 - ht), 46, db(-40), .4)
for t in H['postoTest']: add(fx, clack(1.3, .8), t, db(-32), .4)
# sábado: a cidade apaga lá fora (dois estalos longe), a lâmpada do quarto (perto)
for t in H['out4']: add(fx, switch(.5), t, db(-34), -.3)
add(fx, clack(1.0, 1.), H['lampOff'], db(-24), .3)
# o final: as luzes voltam (estalos), lanternas piscando (cliques), a resposta da janela
for i, t in enumerate(H['on']): add(fx, switch(.5), t, db(-32 + i * .5), rng.uniform(-.5, .5))
for t in np.arange(H['flash'][0], H['flash'][1], .23): add(fx, clack(1.8, .4), t + rng.uniform(-.05, .05), db(-44), rng.uniform(-.7, .7))
fx *= env_lin([(0, 1), (DUR - .6, 1), (DUR, 0), (DUR + 1, 0)])[:, None]

# ———————————————— voz ————————————————
vo = np.zeros(N)
for i, l in L.items():
    w, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav'), dtype='float32')
    if w.ndim > 1: w = w.mean(1)
    w = soxr.resample(w, sr, SR)
    if i == 'L7': w = radio(w) * .8                                         # o pedido, lido no ar
    s = int(l['at'] * SR); vo[s:s + len(w)] += w[:N - s]
vo = hp(vo, 80)
def comp(x, thr_db=-24, ratio=3.):
    e = np.sqrt(uniform_filter1d(x ** 2, int(.02 * SR)) + 1e-12); ed = 20 * np.log10(e)
    gdb = np.where(ed > thr_db, (thr_db - ed) * (1 - 1 / ratio), 0); gdb = uniform_filter1d(gdb, int(.01 * SR)); return x * db(gdb)
vo = comp(vo); act = np.abs(vo) > 1e-4; vo *= db(-18) / rms(vo[act])
mact = np.abs(music).max(1) > 1e-4; music *= db(-26) / rms(music[mact])
speak = uniform_filter1d(maximum_filter1d((np.abs(vo) > 1e-3).astype(float), int(.25 * SR)), int(.25 * SR))
music = music * db(-5.5 * speak)[:, None]
mix = music + fx + vo[:, None]
mix *= env_lin([(0, 1), (DUR - .5, 1), (DUR, 0), (DUR + 1, 0)])[:, None]
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR); print('mix ok', DUR, 's')
print('instrumentos', sorted({e['inst'] for e in ev}))
