"""A Última Sessão — score + foley + narration for the whole timeline → out/mix.wav.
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
S.seed(5); rng = np.random.default_rng(13)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)

# ———————————————— score: a small waltz for Celeste (A minor, the turn in C major) ————————————————
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
mus = np.zeros((N, 2))
def pl(t, preset, p, v=.5, pan=0., g=1., **k): add(mus, PL.pluck(preset, p, vel=v, **k), t, g, pan)
THEME = [('E5', 2), ('A4', 1), ('C5', 1.5), ('B4', .5), ('A4', 1), ('G4', 2), ('E4', 1), ('F4', 1), ('A4', 1), ('D5', 1), ('C5', 2), ('B4', 1), ('A4', 3)]
MAJOR = [('E5', 2), ('G4', 1), ('C5', 1.5), ('D5', .5), ('E5', 1), ('F5', 2), ('A4', 1), ('D5', 1.5), ('C5', .5), ('B4', 1), ('C5', 3), ('G5', 1), ('E5', 2), ('C5', 3)]
def melody(a, B, inst, notes, v=.4, oct=0, pan=.1, pluck=False):
    t = a
    for p, d in notes:
        if oct: p = p[:-1] + str(int(p[-1]) + oct)
        if pluck: pl(t, inst, p, v, pan)
        else: n(t, inst, p, d * B * .97, v, pan, attack=.06, release=.35)
        t += d * B
    return t
MINOR = [['A2', 'E3', 'A3', 'C4'], ['F2', 'C3', 'F3', 'A3'], ['C3', 'G3', 'C4', 'E4'], ['E2', 'B2', 'E3', 'G#3']]
MAJ = [['C3', 'G3', 'C4', 'E4'], ['F2', 'C3', 'F3', 'A3'], ['A2', 'E3', 'A3', 'C4'], ['G2', 'D3', 'G3', 'B3']]
def waltz(a, b, B, chords, v=.32, pan=-.15):   # piano: bass on one, chord on two and three
    t, k = a, 0
    while t < b - .1:
        ch = chords[(k // 3 // 2) % len(chords)]; beat = k % 3
        if beat == 0: n(t, 'piano', ch[0], B * 1.6, v + .06, pan)
        else: [n(t, 'piano', p, B * .8, v * .7, pan) for p in ch[1:]]
        t += B; k += 1
B = .82
# 0: the cover — a harp run into one piano note; the beam: a low strike
for k, p in enumerate(['A3', 'C4', 'E4', 'A4', 'C5', 'E5']): pl(.05 + k * .06, 'harp', p, .45, -.2 + k * .08, .8)
n(.4, 'piano', 'A2', 3.0, .5, 0); n(H['beam'], 'piano', 'A1', 4.0, .55, 0); n(H['beam'], 'cellos', 'A2', 6.0, .25, 0, attack=.4, release=2.0)
# the hall, the booth: the waltz on piano, the theme on top
waltz(3.4, 24.0, B, MINOR, .26); melody(5.0, B, 'piano', THEME, .36, pan=.15); melody(15.2, B, 'violins', THEME, .22, pan=.2)
for p, v in [('A2', .18), ('E3', .14)]: n(10.4, 'cellos', p, 13.6, v, 0, attack=2.0, release=1.6)
# the façade: the cinema is sold — strings in minor, a held tension; the letters: harp plucks
for p, v, ins in [('D3', .22, 'cellos'), ('F3', .18, 'violas'), ('A3', .17, 'violas'), ('C4', .14, 'violins')]: n(24.4, ins, p, 6.4, v, 0, attack=1.2, release=1.4)
for p, v, ins in [('E2', .22, 'cellos'), ('B2', .18, 'cellos'), ('G#3', .16, 'violas'), ('D4', .13, 'violins')]: n(30.6, ins, p, 6.2, v, 0, attack=1.0, release=1.6)
LET = ['E4', 'A4', 'C5', 'E5', 'A5', 'C6']
for w in range(2):
    for i in range(6): pl(H['letters'][w] + (H['letters'][w + 1] - H['letters'][w]) * (i + .5) / 6, 'harp', LET[i], .35, -.3 + .1 * i + .2 * w, .6)
# the eve in the booth: almost nothing; the glint: a music-box note. The can: the theme on the music box
n(37.4, 'cellos', 'A2', 7.0, .14, 0, attack=2.0, release=1.4)
pl(H['reach'] - .9, 'music_box', 'E6', .4, .2, .8)
melody(H['label'] - .3, .72, 'music_box', THEME, .48, pan=.15, pluck=True)
# the last session: the waltz again, and when the old reel starts, strings take the theme
waltz(52.0, 66.0, B, MINOR, .24)
melody(H['oldFilm'] + .3, B, 'violins', THEME, .3, pan=.2)
for p, v in [('A2', .2), ('E3', .16), ('C4', .13)]: n(H['oldFilm'], 'cellos' if p != 'C4' else 'violas', p, 9.6, v, 0, attack=2.5, release=2.0)
# the turn: C major — the waltz grows as the seats fill; the wave: harp + music box; a last chord
waltz(66.4, 84.0, B, MAJ, .3)
melody(67.2, B, 'violins', MAJOR, .32, pan=.15)
for p, v, ins in [('C3', .22, 'cellos'), ('G3', .2, 'cellos'), ('E4', .18, 'violas'), ('C5', .15, 'violins')]: n(66.4, ins, p, 18.0, v, 0, attack=5.0, release=2.0)
for k, p in enumerate(['C5', 'E5', 'G5', 'C6']): pl(H['wave'][0] + k * .1, 'harp', p, .42, .2 + k * .05, .8)
for k, p in enumerate(['G4', 'C5', 'E5', 'G5', 'C6']): pl(H['wave'][1] + k * .12, 'harp', p, .45, -.2 + k * .08, .85)
pl(H['wave'][1] + .9, 'music_box', 'E6', .45, 0, .8)
for p, v, ins in [('C2', .3, 'piano'), ('G2', .25, 'piano'), ('E3', .22, 'piano'), ('C4', .2, 'piano'), ('G4', .18, 'piano')]: n(84.6, ins, p, 5.0, v, 0)
for p, v, ins in [('C3', .2, 'cellos'), ('G3', .18, 'violas'), ('E4', .16, 'violins'), ('C5', .13, 'violins')]: n(84.6, ins, p, 5.0, v, 0, attack=.8, release=1.6)
pl(87.4, 'music_box', 'C6', .45, .1, .8); pl(88.0, 'music_box', 'G5', .4, -.1, .7)

smp = S.render(ev, dur=DUR + 1); smp = np.pad(smp, ((0, max(0, N - len(smp))), (0, 0)))[:N]
music = mus + smp * db(-2)
music = S.room(music, size=.6, mix=.25); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]

# ———————————————— foley ————————————————
fx = np.zeros((N, 2))
def tick(v=1.): d = .03; x = t_(d); return norm(hp(noise(d), 3000) * env_exp(d, .002) + np.sin(2 * np.pi * 2600 * x) * env_exp(d, .004) * .4) * v
def clack(v=1.): d = .08; x = t_(d); return norm(bp(noise(d), 800, 4000) * env_exp(d, .008) + np.sin(2 * np.pi * 700 * x) * env_exp(d, .01) * .4) * v
def shimmer(d=1.2, f0=1800): x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + .2 * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def paper(d=.8): x = t_(d); return norm(bp(noise(d), 1500, 7000) * np.sin(np.pi * x / d) ** 1.5 * (.6 + .4 * np.abs(np.sin(2 * np.pi * 13 * x))))
def slap(): d = .25; x = t_(d); return norm(bp(noise(d), 600, 5000) * env_exp(d, .03) + lp(noise(d), 300) * env_exp(d, .05))
def scrape(d=.6): x = t_(d); return norm(bp(noise(d), 1800, 6000) * np.sin(np.pi * x / d) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 21 * x))))
def lampon(): d = 1.0; x = t_(d); return norm(lp(noise(d), 200) * env_exp(d, .04) * 1.2 + np.sin(2 * np.pi * 100 * x) * np.minimum(1, x / .1) * np.exp(-x / .6) * .3 + hp(noise(d), 2500) * env_exp(d, .01) * .5)
def projector(d):   # the running projector: the shutter's clatter (24 per second), a motor hum, a sprocket hiss
    x = t_(d); clat = (np.sin(2 * np.pi * 24 * x) > .55).astype(float); clat = uniform_filter1d(clat, 40)
    return norm(bp(noise(d), 1200, 5000) * clat * .9 + np.sin(2 * np.pi * 100 * x) * .25 + np.sin(2 * np.pi * 50 * x) * .2 + hp(noise(d), 5000) * .12)
def crackle(d): x = np.zeros(int(d * SR)); idx = rng.integers(0, len(x), int(d * 30)); x[idx] = rng.uniform(-1, 1, len(idx)); return lp(hp(x, 1200), 6000) + lp(brown(d), 200) * .2
def crickets(d):
    x = t_(d); out = np.zeros_like(x)
    for f, rate, ph in [(4300, 2.3, 0), (4700, 1.7, .4), (3900, 2.9, .8)]:
        gate = (np.sin(2 * np.pi * rate * x + ph * 6) > .55) * (np.sin(2 * np.pi * 28 * x) > 0); out += np.sin(2 * np.pi * f * x) * uniform_filter1d(gate.astype(float), 60)
    return out / 3
def murmur(d):   # a crowd settling: many low voices, nothing intelligible
    x = t_(d); out = np.zeros_like(x)
    for k in range(9): f = 180 + 60 * k; out += bp(noise(d), f, f * 2.2) * (.5 + .5 * np.sin(2 * np.pi * (.7 + .23 * k) * x + k) ** 2)
    return norm(out)
roomt = lp(brown(DUR + 1), 160)[:N]; add(fx, roomt * db(-44), 0, 1, 0)
pj = projector(DUR + 1)[:N]
add(fx, pj * env_lin([(0, 0), (H['beam'], 0), (H['beam'] + .3, .55), (10.2, .55), (10.6, 1), (23.6, 1), (24.2, 0), (51.4, 0), (52.0, .55), (66, .55), (75, .35), (89, .3), (90, 0), (DUR + 1, 0)]) * db(-32), 0, 1, .2)
cr = crickets(DUR + 1)[:N]; add(fx, cr * env_lin([(0, .7), (1.3, .7), (1.35, 0), (23.8, 0), (24.4, .8), (37, .8), (37.6, 0), (DUR + 1, 0)]) * db(-36), 0, 1, .3)
ck = crackle(DUR + 1)[:N]; add(fx, ck * env_lin([(0, 0), (H['oldFilm'], 0), (H['oldFilm'] + .5, 1), (88, 1), (90, 0), (DUR + 1, 0)]) * db(-33), 0, 1, -.1)
mm = murmur(DUR + 1)[:N]; add(fx, mm * env_lin([(0, 0), (H['fill'][0], 0), (H['fill'][1], .9), (H['fill'][1] + 2, .35), (H['wave'][0], .2), (H['wave'][1] + .5, .5), (H['wave'][1] + 2.5, .15), (89, .1), (90, 0), (DUR + 1, 0)]) * db(-36), 0, 1, 0)
# hook: the marquee bulbs click on the cover; the lamp of the projector catches
for k in range(8): add(fx, tick(.5), .02 + k * .166, db(-40), -.3 + .08 * k)
add(fx, lampon(), H['beam'] - .05, db(-21), .1); add(fx, clack(), H['beam'] + .2, db(-30), .2); add(fx, clack(.7), H['beam'] + .42, db(-32), .2)
# the booth: the reels; the photo — a soft shimmer
add(fx, shimmer(1.6, 1500), H['photo'][1] - .8, db(-38), .3)
# the façade: the paper SOLD slapped on; the letters going up one by one; the ladder
add(fx, slap(), H['sold'], db(-26), -.3)
for k in range(5): add(fx, step(.6), H['letters'][0] - 2.6 + k * .45, db(-34), .3); add(fx, creak(), H['letters'][0] - 2.4 + k * .45, db(-42), .3)
for w in range(2):
    for i in range(6): add(fx, clack(.8), H['letters'][w] + (H['letters'][w + 1] - H['letters'][w]) * (i + .5) / 6, db(-30), -.2 + .1 * i)
# the eve: steps, the can scraping off the shelf, the glint
for k in range(6): add(fx, step(.7), 37.6 + k * .4, db(-33), -.2 + k * .08)
add(fx, shimmer(1.4), H['reach'] - 1.0, db(-34), .3); add(fx, scrape(.6), H['take'], db(-30), .3)
add(fx, paper(1.2), H['label'], db(-34), 0)
# the last session: the projector starts, the reel threaded
add(fx, clack(), 51.6, db(-30), .2); add(fx, clack(), 51.8, db(-31), .2); add(fx, lampon(), H['oldFilm'] - .2, db(-30), .2)
# the town arriving: seats folding down, one per head
for k in range(60): ft = H['fill'][0] + (H['fill'][1] - H['fill'][0]) * (k / 60) ** .85 + rng.uniform(0, .15); add(fx, creak(), ft, db(-47), rng.uniform(-.6, .6)); add(fx, clack(.3), H['fill'][0] + (H['fill'][1] - H['fill'][0]) * (k / 60) ** .85 + rng.uniform(0, .15), db(-41), rng.uniform(-.6, .6))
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
