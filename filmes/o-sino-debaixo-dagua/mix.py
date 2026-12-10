"""O Sino Debaixo d'Água — trilha + foley + narração sobre a linha do tempo inteira → out/mix.wav.
python mix.py    (com o python do .venv da biblioteca; LIB = pasta da biblioteca)"""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or '/home/user/lemomo-ai/lemo-opuscar'
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio import pluck as PL
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, env_exp, whoosh, thump, limit, creak
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json')))
H, L, DUR = TL['HIT'], TL['L'], TL['DUR']
N = int(DUR * SR) + SR
tt = np.arange(N) / SR
S.seed(5); rng = np.random.default_rng(4)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)

# ———————————————— score (D dorian) ————————————————
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
mus = np.zeros((N, 2))
def pl(t, preset, p, v=.5, pan=0., g=1., **k): add(mus, PL.pluck(preset, p, vel=v, **k), t, g, pan)
THEME = [('D4', 1), ('F4', 1), ('A4', 1.5), ('G4', .5), ('F4', 1), ('E4', 1), ('D4', 2), ('C4', 1), ('D4', 1), ('E4', 1), ('F4', 1), ('A4', 1), ('G4', 3)]
def theme(a, B, inst=None, preset=None, v=.4, oct=0, pan=.1, g=1.):
    t = a
    for p, d in THEME:
        if oct: p = p[:-1] + str(int(p[-1]) + oct)
        if preset: pl(t, preset, p, v, pan, g)
        else: n(t, inst, p, d * B * .95, v, pan, attack=.06, release=.4)
        t += d * B
    return t
Dm = ['D3', 'A3', 'D4', 'F4']; C = ['C3', 'G3', 'C4', 'E4']; G = ['G2', 'D3', 'G3', 'B3']; F = ['F2', 'C3', 'F3', 'A3']
# 0–12: a drone opens at once; a harp falls as the camera goes under; celesta drops in the drowned town
for p, v in [('D2', .26), ('A2', .2)]: n(0.0, 'cellos', p, 12.4, v, 0, attack=.4, release=2.0)
for k, p in enumerate(['A5', 'F5', 'D5', 'A4', 'F4', 'D4', 'A3']): pl(1.9 + k * .11, 'harp', p, .45, .3 - k * .08, .8)
for t, p in [(5.2, 'A5'), (6.9, 'F5'), (8.1, 'D6'), (9.6, 'E5'), (11.2, 'A5')]: n(t, 'celesta', p, 1.4, .3, rng.uniform(-.4, .4))
# 12–19.5: the fisherman: slow harp, the flute far away
for i, t in enumerate(np.arange(12.2, 19.4, 1.2)): pl(t, 'harp', [Dm, C, Dm, G, Dm, C][i % 6][[0, 2, 1, 3][i % 4]], .36, -.2 + .1 * (i % 4), .7)
n(13.0, 'flute', 'A4', 2.0, .22, .4, attack=.3, release=.6); n(15.2, 'flute', 'G4', 1.2, .2, .4, attack=.2, release=.5)
for p, v in [('D2', .18)]: n(12.0, 'cellos', p, 7.6, v, 0, attack=1.5, release=1.5)
# 19.5–34: dusk, the dry year: nylon guitar picking; cellos as the water goes down
PAT = [0, 2, 1, 3, 2, 1]
for i, t in enumerate(np.arange(19.8, 33.8, .42)):
    ch = [Dm, Dm, C, C, F, F, G, G][(i // 6) % 8]; pl(t, 'nylon_guitar', ch[PAT[i % 6]], .38 + .1 * (i % 6 == 0), -.2, .7)
for p, v in [('D2', .2), ('A2', .17), ('D3', .15)]: n(H['drop'][0], 'cellos' if p != 'D3' else 'violas', p, 9.0, v, 0, attack=2.5, release=2.0)
# 34–50: fog: a low pulse and harp harmonics; everything stops at the bell, then soft strings
for i, t in enumerate(np.arange(34.2, H['dong2'] - .2, 1.05)): n(t, 'cellos', 'D2', .8, .2 + .02 * i, 0, attack=.05, release=.4)
for t, p in [(35.0, 'A5'), (37.1, 'E5'), (39.2, 'A5'), (40.4, 'D6')]: pl(t, 'harp', p, .3, .3, .5)
for p, v in [('D3', .16), ('A3', .15), ('F4', .14)]: n(H['dong2'] + 2.2, 'violas' if p != 'D3' else 'cellos', p, 8.0, v, 0, attack=2.5, release=1.8)
# 50–66: the belfry: the theme on the music box, the guitar under it
theme(50.6, .7, preset='music_box', v=.45, g=.85)
for i, t in enumerate(np.arange(50.4, 65.6, .7)):
    ch = [Dm, C, F, G][(i // 4) % 4]; pl(t, 'nylon_guitar', ch[[0, 2, 3, 2][i % 4]], .32, -.25, .55)
for p, v in [('D2', .17), ('A2', .14)]: n(57.5, 'cellos', p, 8.2, v, 0, attack=2.0, release=1.5)
# 66–90: the feast: the theme on violins over strings; at the bell a full chord; celesta as the windows light; a last chord
theme(66.8, .62, inst='violins', v=.3, pan=.1)
for p, v, pan in [('D3', .2, -.3), ('A3', .18, -.1), ('D4', .16, .1), ('F4', .16, .25)]: n(66.4, 'cellos' if p in ('D3', 'A3') else 'violas', p, 8.0, v, pan, attack=2.5, release=1.0)
for p, v, pan in [('D2', .24, -.3), ('A2', .22, -.1), ('D3', .2, 0), ('F3', .2, .1), ('A3', .18, .2), ('D4', .18, .25), ('A4', .16, .3)]:
    n(H['dong4'][0] + .1, 'cellos' if p[-1] in '23' else 'violas' if p[-1] == '3' else 'violins', p, 14.0, v, pan, attack=1.2, release=3.5)
for k, p in enumerate(['D5', 'F5', 'A5', 'E5', 'D6', 'A5', 'F5', 'G5', 'A5', 'D6']):
    n(H['windows'][0] + (H['windows'][1] - H['windows'][0]) * k / 9, 'celesta', p, 1.6, .3, -.4 + .09 * k)
for k, p in enumerate(['D3', 'A3', 'D4', 'F4', 'A4', 'D5']): pl(86.4 + k * .09, 'harp', p, .45, -.2 + .08 * k, .75)

smp = S.render(ev, dur=DUR + 1); smp = np.pad(smp, ((0, max(0, N - len(smp))), (0, 0)))[:N]
music = mus + smp * db(-2)
music = S.room(music, size=.6, mix=.25); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# under the water (0–11.6 and the descent at the end) the music is a little muffled
under = env_lin([(0, 0), (2.6, 0), (3.4, 1), (11.6, 1), (12.0, 0), (H['down'][0] + 1, 0), (H['down'][0] + 3, .6), (DUR + 1, .6)])
mL = np.stack([lp(music[:, c], 1400) for c in (0, 1)], 1); music = music * (1 - under[:, None]) + mL * under[:, None]
# silence after the bell in the fog
music *= env_lin([(0, 1), (H['dong2'] - .25, 1), (H['dong2'] - .05, 0), (H['dong2'] + 2.0, 0), (H['dong2'] + 2.4, 1), (DUR + 1, 1)])[:, None]

# ———————————————— the bell ————————————————
PARTIALS = [(.5, 1., 9.), (1., .8, 7.), (1.19, .55, 5.), (1.5, .35, 4.), (2., .6, 4.), (2.51, .3, 2.5), (2.66, .25, 2.2), (3.01, .2, 1.8), (4.16, .15, 1.2), (5.43, .08, .8)]
def bell(f=262., d=7., wet=False):
    x = t_(d); s = np.zeros_like(x)
    for r, a, tau in PARTIALS: s += a * np.sin(2 * np.pi * f * r * x * (1 + .0007 * np.sin(2 * np.pi * .7 * x)) + r) * np.exp(-x / tau) * (1 + .15 * np.sin(2 * np.pi * (1.3 + r * .4) * x))
    s += hp(noise(d), 2500) * np.exp(-x / .015) * .6                                            # the strike
    if wet: s = lp(s, 650) * (1 + .25 * np.sin(2 * np.pi * 3.1 * x)) + bp(noise(d), 200, 900) * np.exp(-x / .5) * .05
    return norm(s)
bl = np.zeros((N, 2))
add(bl, bell(247, 6, True), 0.0, db(-18), 0)                         # t=0: a muffled bell from below, at once
for t in H['dong']: add(bl, bell(262, 8, True), t, db(-8), 0)
add(bl, bell(262, 7, True), H['dong1'], db(-17), -.2)
add(bl, bell(262, 8), H['dong2'], db(-7), .1)
for t in H['dong3']: add(bl, bell(262, 7), t, db(-10), .05)
add(bl, bell(262, 9), H['dong4'][0], db(-7), 0); add(bl, bell(262, 9), H['dong4'][1], db(-9), 0)
add(bl, bell(247, 6, True), 88.0, db(-17), 0)
bl = S.room(bl, size=.85, mix=.35); bl = np.pad(bl, ((0, max(0, N - len(bl))), (0, 0)))[:N]

# ———————————————— foley ————————————————
fx = np.zeros((N, 2))
def splash(v=1.): d = .7; x = t_(d); return norm(bp(noise(d), 500, 4000) * np.minimum(1, x / .04) * np.exp(-x / .22) + lp(noise(d), 500) * env_exp(d, .08) * .6) * v
def plunge(): d = 1.6; x = t_(d); return norm(bp(noise(d), 300, 5000) * np.minimum(1, x / .05) * np.exp(-x / .25) + lp(brown(d), 200) * np.sin(np.pi * x / d) * .8)
def bubbles(d, rate=6):
    out = np.zeros(int(d * SR))
    for _ in range(int(d * rate)):
        s0 = rng.integers(0, len(out) - SR // 4); f = rng.uniform(500, 1600); dd = .05 + rng.uniform(0, .05); x = t_(dd)
        b = np.sin(2 * np.pi * f * (1 + 1.5 * x / dd) * x) * np.exp(-x / (dd / 3)); out[s0:s0 + len(b)] += b * rng.uniform(.2, 1)
    return out
def crickets(d):
    x = t_(d); out = np.zeros_like(x)
    for f, rate, ph in [(4300, 2.3, 0), (4700, 1.7, .4), (3900, 2.9, .8)]:
        gate = (np.sin(2 * np.pi * rate * x + ph * 6) > .55) * (np.sin(2 * np.pi * 28 * x) > 0); out += np.sin(2 * np.pi * f * x) * uniform_filter1d(gate.astype(float), 60)
    return out / 3
def frog(): d = .35; x = t_(d); return norm(np.sign(np.sin(2 * np.pi * 190 * x)) * (np.sin(2 * np.pi * 22 * x) > 0) * np.sin(np.pi * x / d)) * .5
# beds: under water (low rumble + bubbles), above (lapping water, crickets, frogs), dusk wind, the crowd at the feast
uw = lp(brown(DUR + 1), 220)[:N] + lp(bubbles(DUR + 1, 3)[:N], 2500) * .25
UW = env_lin([(0, .25), (2.4, .25), (3.2, 1), (11.6, 1), (12.1, 0), (H['down'][0] + 1, 0), (H['down'][0] + 3, .8), (DUR + 1, .8)])
add(fx, uw * UW * db(-30), 0, 1, 0)
water = bp(brown(DUR + 1), 150, 1800)[:N] * (.55 + .45 * np.sin(2 * np.pi * tt / 3.7) ** 2)
add(fx, water * env_lin([(0, .8), (2.6, .6), (3.2, 0), (11.6, 0), (12.2, 1), (19.4, 1), (20, .3), (33.5, .4), (34.2, 1), (H['down'][0] + 1, 1), (H['down'][0] + 3, .15), (DUR + 1, .15)]) * db(-32), 0, 1, -.2)
cr = crickets(DUR + 1)[:N]
add(fx, cr * env_lin([(0, .4), (2.6, .3), (3.2, 0), (11.6, 0), (12.2, .5), (19.4, .5), (20, .1), (33, .3), (34.2, .4), (66, .4), (H['down'][0] + 1, .3), (H['down'][0] + 3, 0), (DUR + 1, 0)]) * db(-38), 0, 1, .3)
wind = bp(noise(DUR + 1), 200, 900)[:N] * (.5 + .5 * np.sin(2 * np.pi * tt / 5.3) ** 2)
add(fx, wind * env_lin([(0, 0), (19.2, 0), (20.2, 1), (33.4, 1), (34.2, 0), (DUR + 1, 0)]) * db(-37), 0, 1, .2)
crowd = bp(noise(DUR + 1), 250, 1400)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 2.3) * np.sin(2 * np.pi * tt / 3.1))
add(fx, crowd * env_lin([(0, 0), (66, 0), (68, .7), (74.4, .9), (74.7, .3), (H['down'][0] + 1, .3), (H['down'][0] + 3, 0), (DUR + 1, 0)]) * db(-40), 0, 1, -.1)
for t in [14.0, 23.5, 37.2, 45.3, 53.0, 62.2]: add(fx, frog(), t, db(-36), rng.uniform(-.5, .5))
# the dive at the start, and the descent at the end
add(fx, whoosh(1.2), 1.6, db(-26), 0); add(fx, plunge(), 2.55, db(-20), 0); add(fx, bubbles(2.5, 14), 2.7, db(-26), .1)
add(fx, whoosh(1.4), H['down'][0] + .4, db(-30), 0); add(fx, plunge(), H['down'][0] + 1.6, db(-28), 0); add(fx, bubbles(3, 10), H['down'][0] + 1.8, db(-30), -.1)
# oars: S1 one gentle splash; S3 one splash per stroke until the bell; S5 many boats arriving
add(fx, splash(.5), 14.8, db(-32), .3)
for t in np.arange(H['row'][0] + .55, H['dong2'] - .3, 2.1): add(fx, splash(.8), t, db(-27), -.1); add(fx, creak(), t - .5, db(-40), -.1)
for i in range(22): add(fx, splash(rng.uniform(.4, .9)), H['arrive'][0] + rng.uniform(0, 7.5), db(-31), rng.uniform(-.7, .7))
for t in [58.2, 59.8]: add(fx, creak(), t - .2, db(-36), .05)                                    # the bell rope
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
bl = bl * db(-3 * speak)[:, None]
mix = music + bl + fx + vo[:, None]
mix *= env_lin([(0, 1), (DUR - .5, 1), (DUR, 0), (DUR + 1, 0)])[:, None]
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR); print('full', DUR)
print('instruments', sorted({e['inst'] for e in ev}))
