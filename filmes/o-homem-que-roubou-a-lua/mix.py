"""O Homem que Roubou a Lua — score + foley + narration for the whole timeline → out/mix.wav.
python mix.py    (run with the library's .venv python; LIB = library folder)"""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or '/home/user/lemomo-ai/lemo-opuscar'
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio import pluck as PL
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, env_exp, whoosh, thump, limit, creak, step
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json')))
H, L, DUR = TL['HIT'], TL['L'], TL['DUR']
N = int(DUR * SR) + SR
tt = np.arange(N) / SR
S.seed(5); rng = np.random.default_rng(4)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)

# ———————————————— score ————————————————
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
mus = np.zeros((N, 2))
def pl(t, preset, p, v=.5, pan=0., g=1., **k): add(mus, PL.pluck(preset, p, vel=v, **k), t, g, pan)
# the moon's lullaby (G major)
THEME = [('D5', 1), ('B4', 1), ('G4', 1), ('A4', .5), ('B4', .5), ('C5', 1), ('B4', 1), ('A4', 2), ('D5', 1), ('E5', 1), ('D5', 1), ('B4', 1), ('A4', 1), ('G4', 2)]
def theme_pl(a, B, preset='music_box', v=.5, g=1., oct=0, pan=.2):
    t = a
    for p, d in THEME:
        if oct: p = p[:-1] + str(int(p[-1]) + oct)
        pl(t, preset, p, v, pan, g); t += d * B
    return t
def theme_n(a, B, inst, v=.4, oct=0, pan=.15):
    t = a
    for p, d in THEME:
        if oct: p = p[:-1] + str(int(p[-1]) + oct)
        n(t, inst, p, d * B * .96, v, pan, attack=.06, release=.3); t += d * B
    return t
CH = [['G2', 'D3', 'G3', 'B3'], ['E2', 'B2', 'E3', 'G3'], ['C3', 'G3', 'C4', 'E4'], ['D3', 'A3', 'D4', 'F#4']]
# the hook: a low hit and a bright chime at frame 0, a harp run up to the moon
add(mus, thump(.9, 55), 0, db(-8), 0)
for k, p in enumerate(['G3', 'B3', 'D4', 'G4', 'B4', 'D5']): pl(.05 + k * .06, 'harp', p, .5, -.25 + k * .1, .85)
pl(.45, 'music_box', 'D6', .55, .1, 1.); pl(.95, 'music_box', 'B5', .45, .15, .8)
# the village (mischief): a plucked guitar figure in E minor, a flute answering; the gust = a harp smear
FIG = ['E3', 'B3', 'G3', 'B3', 'E3', 'B3', 'A3', 'B3']
for i, t in enumerate(np.arange(1.6, 14.6, .36)):
    p = FIG[i % 8] if (i // 16) % 2 == 0 else ['C3', 'G3', 'E3', 'G3', 'D3', 'A3', 'F#3', 'A3'][i % 8]
    pl(t, 'nylon_guitar', p, .42 if i % 4 == 0 else .32, -.2, .75)
for t, p, d in [(4.3, 'B4', .5), (4.8, 'A4', .5), (5.3, 'G4', 1.2), (8.6, 'E5', .4), (9.0, 'D5', .4), (9.4, 'B4', 1.4), (12.2, 'G4', .5), (12.7, 'A4', .5), (13.2, 'B4', 1.5)]: n(t, 'flute', p, d, .32, .3, attack=.04, release=.2)
for k, p in enumerate(['D6', 'B5', 'G5', 'E5', 'D5']): pl(H['gust'] + .05 + k * .05, 'harp', p, .35, .3, .5)
# the notebook: the guitar keeps going, lighter; the music box marks each proof
for i, t in enumerate(np.arange(15.2, 29.4, .48)): pl(t, 'nylon_guitar', CH[(i // 6) % 4][1 + i % 3], .3, -.2, .6)
for t in H['draw']: pl(t + .1, 'music_box', 'G5', .4, .2, .7); pl(t + .35, 'music_box', 'D6', .35, .2, .6)
# the wall: a low cello pedal, slow pizzicato steps, tension
n(30.0, 'cellos', 'E2', 14.0, .22, 0, attack=2.0, release=1.5); n(36.0, 'violas', 'B2', 8.0, .14, -.1, attack=2.5, release=1.5)
for i, t in enumerate(np.arange(30.4, 43.8, .9)): pl(t, 'nylon_guitar', ['E2', 'B2', 'E2', 'F#2', 'G2', 'F#2'][i % 6], .4, -.25, .7)
# the reveal: the moon is paper (harp + celesta shimmer), then the window: the lullaby on the music box
for k, p in enumerate(['G4', 'B4', 'D5', 'G5', 'B5', 'D6']): pl(45.2 + k * .09, 'harp', p, .45, -.2 + k * .08, .85)
n(45.4, 'celesta', 'B5', 2.0, .3, .3); n(45.9, 'celesta', 'D6', 2.0, .25, .3)
for p, v in [('G2', .2), ('D3', .17), ('B3', .14)]: n(45.0, 'cellos' if p != 'B3' else 'violas', p, 13.0, v, 0, attack=2.5, release=2.0)
theme_pl(52.4, .62, g=.8)
# the memory: the old road: guitar chords and the accordion takes the lullaby
for i, t in enumerate(np.arange(58.0, 72.6, 1.8)):
    ch = CH[i % 4]; [pl(t + j * .03, 'nylon_guitar', p, .4, -.25, .55) for j, p in enumerate(ch)]
    pl(t + .9, 'nylon_guitar', ch[2], .32, -.25, .45)
theme_n(59.2, .66, 'accordion', .36, pan=.2)
for p, v in [('G2', .18), ('D3', .14)]: n(58.0, 'cellos', p, 15.0, v, 0, attack=2.5, release=2.0)
# together: the lullaby in full; the real moon rises: a chord opens, celesta; last two music-box notes
for p, v, pan in [('G2', .22, -.2), ('D3', .2, -.1), ('B3', .18, .1), ('D4', .16, .2), ('G4', .14, .3)]:
    n(73.4, 'cellos' if p in ('G2', 'D3') else 'violas' if p == 'B3' else 'violins', p, 16.0, v, pan, attack=3.0, release=2.5)
theme_pl(74.4, .7, preset='harp', v=.45, g=.75, pan=-.15)
theme_n(H['rise'][0] - .2, .72, 'violins', .26, pan=.2)
for k, p in enumerate(['G5', 'B5', 'D6', 'G6']): n(H['rise'][0] + .3 + k * .25, 'celesta', p, 1.6, .26, .35)
for k, p in enumerate(['G3', 'D4', 'G4', 'B4', 'D5', 'G5']): pl(86.6 + k * .08, 'harp', p, .45, -.2 + k * .07, .8)
pl(88.0, 'music_box', 'B5', .5, 0, .9); pl(88.6, 'music_box', 'G5', .45, .1, .8)

smp = S.render(ev, dur=DUR + 1); smp = np.pad(smp, ((0, max(0, N - len(smp))), (0, 0)))[:N]
music = mus + smp * db(-2)
music = S.room(music, size=.55, mix=.22); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]

# ———————————————— foley ————————————————
fx = np.zeros((N, 2))
def crickets(d):
    x = t_(d); out = np.zeros_like(x)
    for f, rate, ph in [(4300, 2.3, 0), (4700, 1.7, .4), (3900, 2.9, .8)]:
        gate = (np.sin(2 * np.pi * rate * x + ph * 6) > .55) * (np.sin(2 * np.pi * 28 * x) > 0); out += np.sin(2 * np.pi * f * x) * uniform_filter1d(gate.astype(float), 60)
    return out / 3
def scratch(d=1.2): x = t_(d); return norm(bp(noise(d), 2500, 7000) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 6.5 * x))) * np.minimum(1, x / .05) * np.minimum(1, (d - x) / .1))
def scrape(d=.6): x = t_(d); return norm(bp(noise(d), 600, 3000) * np.sin(np.pi * x / d) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 11 * x))))
def rope_pull(d=.5): x = t_(d); return norm(bp(noise(d), 1200, 5000) * np.sin(np.pi * x / d) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 30 * x)))
def bark(v=1.): d = .35; x = t_(d); f = 480 * (1 + .4 * np.exp(-x / .05)); return norm(bp(noise(d), 500, 2200) * .4 * env_exp(d, .07) + np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .08)) * v
add(fx, lp(brown(DUR + 1), 160)[:N] * db(-46), 0, 1, 0)
cr = crickets(DUR + 1)[:N]
add(fx, cr * env_lin([(0, .5), (14.6, .5), (15.4, 0), (29.6, 0), (30.4, .8), (57.5, .7), (58.5, .2), (72.5, .2), (73.5, .7), (DUR + 1, .5)]) * db(-36), 0, 1, .3)
wind = bp(noise(DUR + 1), 200, 900)[:N] * (.5 + .5 * np.sin(2 * np.pi * tt / 6.1) ** 2)
add(fx, wind * env_lin([(0, .4), (14.6, .4), (15.4, 0), (29.6, 0), (30.4, .35), (57.5, .3), (58.5, 0), (72.5, 0), (73.5, .35), (DUR + 1, .3)]) * db(-40), 0, 1, -.2)
add(fx, whoosh(1.6), H['gust'] - .4, db(-26), .2); add(fx, creak(), H['gust'] + .2, db(-30), .3); add(fx, creak(), H['gust'] + .9, db(-34), .3)
add(fx, bark(.8), 6.8, db(-38), -.6); add(fx, bark(.7), 7.15, db(-40), -.6)
for k3 in range(3): add(fx, step(.6), H['point'] - .2 + k3 * .3, db(-38), -.2 + k3 * .2)
# notebook: pencil
roomt = lp(brown(DUR + 1), 180)[:N]; add(fx, roomt * env_lin([(0, 0), (14.8, 0), (15.3, 1), (29.6, 1), (30.2, 0), (DUR + 1, 0)]) * db(-40), 0, 1, 0)
for t, d in zip(H['draw'], [1.0, 2.2, 2.2]): add(fx, scratch(d), t, db(-30), -.1)
# the wall: scrambling up, then the rope over the pulley, hand over hand
for k3 in range(4): add(fx, scrape(.5), H['climb'][0] + k3 * .75, db(-31), -.2)
add(fx, step(.8), H['climb'][1] - .1, db(-34), -.2)
for t in np.arange(H['hoist'][0], H['hoist'][1], .92): add(fx, rope_pull(.5), t, db(-32), .25); add(fx, creak(), t + .2, db(-38), .25)
for t in np.arange(H['hoist2'][0], H['hoist2'][1], .92): add(fx, rope_pull(.5), t, db(-32), .1); add(fx, creak(), t + .2, db(-38), .1)
# the memory: the old truck, an engine hum that passes; a horn at home
eng = lp(brown(DUR + 1), 140)[:N] * (1 + .4 * np.sin(2 * np.pi * 31 * tt)) + lp(noise(DUR + 1), 400)[:N] * .3
add(fx, eng * env_lin([(0, 0), (57.6, 0), (59, 1), (68.5, 1), (70.5, .1), (72.5, 0), (DUR + 1, 0)]) * db(-33), 0, 1, 0)
hx = t_(.9); add(fx, norm((np.sin(2 * np.pi * 330 * hx) + np.sin(2 * np.pi * 415 * hx)) * np.minimum(1, hx / .03) * np.minimum(1, (.9 - hx) / .08)), H['drive'][1] - .3, db(-34), .1)
fx *= env_lin([(0, 1), (DUR - .6, 1), (DUR, 0), (DUR + 1, 0)])[:, None]

# ———————————————— voice ————————————————
vo = np.zeros(N)
for i, l in L.items():
    w, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav'), dtype='float32')
    if w.ndim > 1: w = w.mean(1)
    w = soxr.resample(w, sr, SR); s = int(l['at'] * SR); vo[s:s + len(w)] += w[:N - s]
vo = hp(vo, 80)
def comp(x, thr_db=-24, ratio=3.):
    e = np.sqrt(uniform_filter1d(x ** 2, int(.02 * SR)) + 1e-12); ed = 20 * np.log10(e)
    gdb = np.where(ed > thr_db, (thr_db - ed) * (1 - 1 / ratio), 0); gdb = uniform_filter1d(gdb, int(.01 * SR)); return x * db(gdb)
vo = comp(vo); act = np.abs(vo) > 1e-4; vo *= db(-18) / rms(vo[act])
mact = np.abs(music).max(1) > 1e-4; music *= db(-27) / rms(music[mact])
speak = uniform_filter1d(maximum_filter1d((np.abs(vo) > 1e-3).astype(float), int(.25 * SR)), int(.25 * SR))
music = music * db(-5.5 * speak)[:, None]
mix = music + fx + vo[:, None]
mix *= env_lin([(0, 1), (DUR - .5, 1), (DUR, 0), (DUR + 1, 0)])[:, None]
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR); print('full', DUR)
print('instruments', sorted({e['inst'] for e in ev}))
