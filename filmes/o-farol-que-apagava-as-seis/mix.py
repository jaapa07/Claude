"""O Farol que Apagava às Seis — score + foley + narration for the whole timeline → out/mix.wav.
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
S.seed(3); rng = np.random.default_rng(5)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)

# ———————————————— score (A minor → A major at the end) ————————————————
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
mus = np.zeros((N, 2))
def pl(t, preset, p, v=.5, pan=0., g=1., **k): add(mus, PL.pluck(preset, p, vel=v, **k), t, g, pan)
# the beacon motif: three notes, like a light turning
THEME = [('E5', 1), ('A4', 1), ('C5', 2), ('B4', 1), ('E4', 1), ('A4', 2), ('C5', 1), ('D5', 1), ('E5', 1.5), ('D5', .5), ('C5', 1), ('B4', 1), ('A4', 2)]
def theme(a, B, preset='music_box', v=.5, g=1., pan=.15):
    t = a
    for p, d in THEME: pl(t, preset, p, v, pan, g); t += d * B
    return t
# t=0: a hit and a harp run, the lamp's low cello under the cover
for k, p in enumerate(['A2', 'E3', 'A3', 'C4', 'E4', 'A4']): pl(.02 + k * .06, 'harp', p, .55, -.25 + k * .1, .9)
n(0, 'cellos', 'A2', H['off'] - .05, .3, 0, attack=.05, release=.08); n(0, 'cellos', 'E3', H['off'] - .05, .22, .1, attack=.05, release=.08)
# the light comes back: the theme starts, small
theme(H['on'] + .3, .48, v=.42, g=.8)
# the village: nylon guitar, Am F C G
GCH = [['A2', 'E3', 'A3', 'C4'], ['F2', 'C3', 'F3', 'A3'], ['C3', 'G3', 'C4', 'E4'], ['G2', 'D3', 'G3', 'B3']]
for i, t in enumerate(np.arange(9.0, 28.6, .62)):
    ch = GCH[(i // 4) % 4]; pl(t, 'nylon_guitar', ch[[0, 2, 3, 1][i % 4]], .42 if i % 4 else .55, -.2, .75)
for p, v in [('A2', .18), ('E3', .14)]: n(19.2, 'cellos', p, 9.6, v, 0, attack=2.5, release=1.5)
# the stairs: the harp climbs, one note per two steps
SC = ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5']
cl = np.linspace(28.8, H['top'] - .2, 29)
for i, t in enumerate(cl): pl(t, 'harp', SC[min(len(SC) - 1, int(i / 29 * len(SC)))], .34, -.3 + .6 * (i % 2), .6)
for p, v in [('A2', .16), ('E3', .14), ('A3', .12)]: n(28.6, 'cellos' if p != 'A3' else 'violas', p, H['top'] - 28.6 + 5, v, 0, attack=3, release=1.5)
pl(H['top'] + .2, 'music_box', 'E6', .4, .2, .7)
# six o'clock: off → nothing; three far blinks → three music-box notes; he speaks → strings; back on → harp chord
for k, t in enumerate(H['blink']): pl(t, 'music_box', ['E6', 'E6', 'A6'][k], .45, .35, .9)
for p, v, pan in [('A2', .16, -.2), ('E3', .15, 0), ('C#4', .14, .15), ('A4', .12, .3)]:
    n(H['talk'] - .2, 'cellos' if p in ('A2', 'E3') else 'violas' if p == 'C#4' else 'violins', p, H['on2'] - H['talk'] + 1.2, v, pan, attack=2.5, release=1.6)
for k, p in enumerate(['A2', 'E3', 'A3', 'C#4', 'E4', 'A4', 'C#5']): pl(H['on2'] + .05 + k * .05, 'harp', p, .5, -.25 + k * .08, .85)
# years go by: the theme on the harp, strings under it; it goes out again
theme(65.2, .62, preset='harp', v=.44, g=.85, pan=-.1)
for p, v in [('A2', .16), ('E3', .14), ('C4', .12)]: n(64.8, 'cellos' if p != 'C4' else 'violas', p, H['off3'] - 64.8, v, 0, attack=2.5, release=.15)
# the last scene: the far blinks (music box), her answer (harp, an octave lower); the lamp on: full A major
for k, t in enumerate(H['blink2']): pl(t, 'music_box', ['E6', 'E6', 'A6'][k], .45, .35, .9)
for k, t in enumerate(H['answer']): pl(t, 'harp', ['E5', 'E5', 'A5'][k], .55, -.15, 1.)
for p, v, pan in [('A2', .2, -.3), ('E3', .2, -.15), ('A3', .18, 0), ('C#4', .18, .1), ('E4', .17, .2), ('A4', .16, .3)]:
    n(H['on4'] - .3, 'cellos' if p in ('A2', 'E3') else 'violas' if p in ('A3', 'C#4') else 'violins', p, DUR - H['on4'] + .5, v, pan, attack=1.2, release=1.0)
for k, p in enumerate(['A2', 'E3', 'A3', 'C#4', 'E4', 'A4', 'C#5', 'E5']): pl(H['on4'] + k * .06, 'harp', p, .55, -.3 + k * .08, .9)
pl(H['on4'] + 1.2, 'music_box', 'A5', .45, .1, .8); pl(H['on4'] + 1.7, 'music_box', 'E6', .4, .15, .7)

smp = S.render(ev, dur=DUR + 1); smp = np.pad(smp, ((0, max(0, N - len(smp))), (0, 0)))[:N]
music = mus + smp * db(-2)
music = S.room(music, size=.6, mix=.25); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# the silences: when the lamp goes out the music stops with it
quiet = [(H['off'], H['on']), (H['off2'], H['talk'] - .3), (H['off3'], H['blink2'][0] - .2)]
g = np.ones(N)
for a, b in quiet: g *= 1 - np.clip((tt - a) / .08, 0, 1) * np.clip((b - tt) / .25, 0, 1)
# …except the notes placed inside them on purpose (the theme after the light returns starts after 'on'; blinks are inside the quiet ones)
keep = np.zeros(N)
for t in H['blink'] + H['blink2']: keep = np.maximum(keep, (tt >= t - .02) * (tt < t + 2.2))
music *= np.maximum(g, keep)[:, None]

# ———————————————— foley ————————————————
fx = np.zeros((N, 2))
def tick(v=1.): d = .03; x = t_(d); return norm(hp(noise(d), 3000) * env_exp(d, .002) + np.sin(2 * np.pi * 2600 * x) * env_exp(d, .004) * .4) * v
def click(v=1.): d = .12; x = t_(d); return norm(hp(noise(d), 1200) * env_exp(d, .006) + np.sin(2 * np.pi * 180 * x) * env_exp(d, .02) + lp(noise(d), 300) * env_exp(d, .03) * .6) * v
def splash(v=1.): d = .7; x = t_(d); return norm(bp(noise(d), 500, 4000) * np.minimum(1, x / .04) * np.exp(-x / .22) + lp(noise(d), 500) * env_exp(d, .08) * .6) * v
def chime(): d = 3.; x = t_(d); return norm(sum(np.sin(2 * np.pi * f * x) * a * np.exp(-x / dd) for f, a, dd in [(440, 1, 1.4), (1108, .5, .8), (1760, .3, .5), (2640, .15, .3)]))
# the lamp's hum: on whenever the light is on
lampk = np.ones(N)
for a, b in [(H['off'], H['on']), (H['off2'], H['on2']), (H['off3'], H['on4'])]: lampk *= 1 - np.clip((tt - a) / .05, 0, 1) * np.clip((b - tt) / .3, 0, 1)
hum = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(100, 1), (200, .5), (300, .25), (400, .12)]) * (1 + .1 * np.sin(2 * np.pi * .7 * tt))
near = env_lin([(0, .6), (8, .5), (8.5, .1), (28, .1), (29, .2), (35, .5), (40.5, .9), (64.5, .9), (65, .35), (74.5, .35), (75, .9), (DUR + 1, .9)])
add(fx, (hum * lampk * near) * db(-46), 0, 1, .1)
# sea + wind beds
sea = norm(bp(brown(DUR + 1), 120, 1600))[:N] * (.5 + .5 * np.sin(2 * np.pi * tt / 5.3) ** 2)
add(fx, sea * env_lin([(0, .9), (28, .9), (29, .2), (40, .2), (41, .45), (64.5, .45), (65, .9), (74.5, .9), (75, .45), (DUR + 1, .45)]) * db(-23), 0, 1, -.15)
wind = norm(bp(noise(DUR + 1), 400, 1400))[:N] * (.5 + .5 * np.sin(2 * np.pi * tt / 7.1 + 1))
add(fx, wind * env_lin([(0, .3), (40, .3), (41, .7), (64, .7), (65, .3), (75, .7), (DUR + 1, .7)]) * db(-36), 0, 1, .3)
# the hit at frame 0, the label lifting
add(fx, thump(.8, 55), 0, db(-18), 0); add(fx, whoosh(1.2), H['lift'] - .1, db(-34), -.2)
for t in (H['off'], H['on'], H['off2'], H['on2'], H['off3'], H['on4']): add(fx, click(), t - .03, db(-22), .1)
# rowing
for t in np.arange(19.6, 28.4, 1.9): add(fx, splash(.7), t + .5, db(-28), .1); add(fx, creak(), t, db(-42), .1)
# the stairs: footsteps, two per harp note, echoing
for t in np.linspace(28.8, H['top'] - .3, 58): add(fx, step(.6), t, db(-35), rng.uniform(-.3, .3))
# the clock, then six o'clock
for t in np.arange(36.0, H['off2'] + 4, .5): add(fx, tick(.6 if int(t * 2) % 2 else .4), t, db(-38 if t < 40.5 else -32), -.4)
add(fx, chime(), H['off2'] - 1.1, db(-30), -.4)
add(fx, step(.7), H['off2'] - .8, db(-34), 0); add(fx, step(.7), H['off2'] - .4, db(-34), 0)
fx *= env_lin([(0, 1), (DUR - .6, 1), (DUR, 0), (DUR + 1, 0)])[:, None]

# ———————————————— voice ————————————————
vo = np.zeros(N)
for i, l in L.items():
    if not os.path.exists(os.path.join(HERE, 'voices', i + '.wav')): print('falta', i); continue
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
