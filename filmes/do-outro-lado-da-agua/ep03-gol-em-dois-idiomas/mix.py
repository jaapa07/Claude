"""Do Outro Lado da Água — music + comedy foley + voices for the whole timeline → out/mix.wav.
Run with the library's .venv python (LIB = library folder)."""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or '/home/user/lemomo-ai/lemo-opuscar'
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio import pluck as PL
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, env_exp, whoosh, thump, limit, pop, ding, step
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json')))
H, L, DUR = TL['HIT'], TL['L'], TL['DUR']
SH = {s[0]: s[1] for s in TL['SHOTS']}
N = int(DUR * SR) + SR
tt = np.arange(N) / SR
S.seed(11); rng = np.random.default_rng(5)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)

ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
mus = np.zeros((N, 2))
def pl(t, preset, p, v=.5, pan=0., g=1., **k): add(mus, PL.pluck(preset, p, vel=v, **k), t, g, pan)
def up(p, o): return p[:-1] + str(int(p[-1]) + o)

# —— the two musics ——
# Brazil (day): a bouncy F-major pizzicato tune, glockenspiel on top, nylon guitar on the off-beats
B = .5
TUNE = [('C5', .5), ('F5', .5), ('A5', .5), ('F5', .5), ('G5', 1), ('E5', 1), ('F5', .5), ('E5', .5), ('D5', .5), ('C5', .5), ('A4', 1), ('C5', 1)]
CHB = [['F2', 'C4', 'F4', 'A4'], ['C2', 'C4', 'E4', 'G4'], ['D2', 'D4', 'F4', 'A4'], ['C2', 'Bb3', 'E4', 'G4']]
def brasil(a, b, glock=True, g=1.):
    t, bar = a, 0
    while t < b - .1:
        ch = CHB[bar % 4]
        n(t, 'cellos_pizz', ch[0], .4, .55 * g, -.15); n(t + 2 * B, 'cellos_pizz', up(ch[0], 1), .4, .45 * g, -.15)
        for k in (1, 3): [pl(t + k * B + j * .01, 'nylon_guitar', p, .35, .25, .45 * g) for j, p in enumerate(ch[1:])]
        t += 4 * B; bar += 1
    if glock:
        t = a + 4 * B
        while t + 8 * B < b:
            for p, d in TUNE: n(t, 'violins_pizz', p, .3, .5 * g, .1); t += d * B
            t2 = t - 8 * B
            for p, d in TUNE[::2]: n(t2, 'glockenspiel', up(p, 1), .5, .28 * g, .3); t2 += 2 * d * B
            t += 4 * B
# Japan (night): koto pentatonic, a harp under it, slow
PENT = ['D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5']
def japao(a, b, g=1.):
    t, i = a, 0
    while t < b - .3:
        pl(t, 'koto', PENT[[0, 2, 4, 3, 5, 4, 2, 1][i % 8]], .5, .2, .75 * g)
        if i % 4 == 0: pl(t, 'harp', ['D3', 'A2', 'C3', 'G2'][(i // 4) % 4], .45, -.2, .6 * g)
        t += .75; i += 1
def run_up(t, g=1., inst='harp'):
    for k, p in enumerate(['F4', 'A4', 'C5', 'F5', 'A5', 'C6']): pl(t + k * .06, inst, p, .45, -.2 + k * .08, .8 * g) if inst == 'harp' else n(t + k * .06, inst, p, .4, .4 * g, -.2 + k * .08)
def finish_music():
    global music
    smp = S.render(ev, dur=DUR + 1); smp = np.pad(smp, ((0, max(0, N - len(smp))), (0, 0)))[:N]
    music = mus + smp * db(-2)
    music = S.room(music, size=.4, mix=.15); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
    return music

# —— comedy foley ——
fx = np.zeros((N, 2))
def splash(v=1.): d = .7; x = t_(d); return norm(bp(noise(d), 500, 4000) * np.minimum(1, x / .04) * np.exp(-x / .22) + lp(noise(d), 500) * env_exp(d, .08) * .6) * v
def boing(f0=180, f1=520, d=.45): x = t_(d); f = f0 + (f1 - f0) * (x / d) ** .5; return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + .06 * np.sin(2 * np.pi * 22 * x))) / SR) * np.exp(-x / .2))
def blub(v=1.): d = .12; x = t_(d); f = 300 + 900 * x / d; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d)) * v
def kick(): d = .14; x = t_(d); return norm(np.sin(2 * np.pi * 110 * x) * env_exp(d, .03) + lp(noise(d), 1500) * env_exp(d, .008))
def whistle(d=.6): x = t_(d); return norm(np.sin(2 * np.pi * 2900 * x + 6 * np.sin(2 * np.pi * 40 * x)) * np.minimum(1, x / .02) * np.minimum(1, (d - x) / .05))
def crowd(d=3.): x = t_(d); return norm(bp(noise(d), 400, 2500) * (.7 + .3 * np.sin(2 * np.pi * 3.1 * x)) * np.minimum(1, x / .3) * np.minimum(1, (d - x) / 1.2))
def clap(v=1.): d = .06; return norm(bp(noise(d), 900, 5000) * env_exp(d, .01)) * v
def slurp(d=1.2): x = t_(d); return norm(bp(noise(d), 600, 3000) * (.5 + .5 * np.sin(2 * np.pi * (6 + 10 * x / d) * x)) ** 2 * np.sin(np.pi * x / d))
def clink(v=1.): d = .25; x = t_(d); return norm((np.sin(2 * np.pi * 3100 * x) + .5 * np.sin(2 * np.pi * 4700 * x)) * env_exp(d, .05)) * v
def smack(v=1.): d = .05; return norm(bp(noise(d), 1200, 6000) * env_exp(d, .006)) * v
def street(): return bp(noise(DUR + 1), 300, 2000)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 2.3))
def crickets(d):
    x = t_(d); out = np.zeros_like(x)
    for f, rate, ph in [(4300, 2.3, 0), (4700, 1.7, .4)]:
        gate = (np.sin(2 * np.pi * rate * x + ph * 6) > .55) * (np.sin(2 * np.pi * 28 * x) > 0); out += np.sin(2 * np.pi * f * x) * uniform_filter1d(gate.astype(float), 60)
    return out / 2

# —— voices (Tomo: underwater — muffled, short echo, a few bubbles) ——
def voices():
    vo = np.zeros(N)
    for i, l in L.items():
        w, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav'), dtype='float32')
        if w.ndim > 1: w = w.mean(1)
        w = soxr.resample(w, sr, SR)
        if l['who'] == 'tomo':
            w = lp(w, 2300, 4); d1, d2 = int(.085 * SR), int(.19 * SR)
            w = np.concatenate([w, np.zeros(d2)]); w = w + np.concatenate([np.zeros(d1), w[:-d1]]) * db(-9) + np.concatenate([np.zeros(d2), w[:-d2]]) * db(-15)
            w = w * 1.25
            for k in range(3): add(fx, blub(.6), l['at'] + rng.uniform(0, l['dur']), db(-34), rng.uniform(-.4, .4))
        s = int(l['at'] * SR); vo[s:s + len(w)] += w[:N - s]
    return hp(vo, 80)
def comp(x, thr_db=-24, ratio=3.):
    e = np.sqrt(uniform_filter1d(x ** 2, int(.02 * SR)) + 1e-12); ed = 20 * np.log10(e)
    gdb = np.where(ed > thr_db, (thr_db - ed) * (1 - 1 / ratio), 0); gdb = uniform_filter1d(gdb, int(.01 * SR)); return x * db(gdb)
def master(music, vo):
    vo = comp(vo); act = np.abs(vo) > 1e-4; vo *= db(-18) / rms(vo[act])
    mact = np.abs(music).max(1) > 1e-4; music *= db(-25) / rms(music[mact])
    speak = uniform_filter1d(maximum_filter1d((np.abs(vo) > 1e-3).astype(float), int(.25 * SR)), int(.25 * SR))
    music = music * db(-6 * speak)[:, None]
    mix = music + fx + vo[:, None]
    mix *= env_lin([(0, 1), (DUR - .5, 1), (DUR, 0), (DUR + 1, 0)])[:, None]
    mix *= db(-.9); mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR); print('full', DUR)
    print('instruments', sorted({e['inst'] for e in ev}))
def sad_trombone(t):
    for k, p in enumerate(['C3', 'B2', 'Bb2']): n(t + k * .42, 'trombone', p, .38, .45, 0)
    n(t + 1.26, 'trombone', 'A2', 1.1, .42, 0)

# ════════ Ep. 3 — Gol em Dois Idiomas ════════
run_up(.1, inst='glockenspiel'); pl(.6, 'harp', 'F5', .5, 0, .8)
brasil(SH['S1'], SH['S2'] + .5)
japao(SH['S2'] + .3, SH['S3'])
brasil(SH['S3'], H['splash'], glock=False, g=.85); japao(H['splash'] + .3, H['back']); brasil(H['back'], SH['S4'], glock=False, g=.85)
brasil(SH['S4'], H['shout'] - .3, glock=False, g=.75)
run_up(H['shout'], inst='glockenspiel'); [n(H['shout'] + .05, 'accordion', p, 2.4, .45, 0, attack=.05, release=.5) for p in ('F3', 'A3', 'C4', 'F4')]
brasil(H['shout'] + 2, SH['S6'])
for t in np.arange(SH['S5'] + 1, SH['S6'] - 1, 4 * B): n(t, 'accordion', 'C5', .3, .25, .3); n(t + 2 * B, 'accordion', 'A4', .3, .22, .3)
run_up(SH['S6'] + .2); pl(SH['S6'] + 1.2, 'harp', 'F5', .45, 0, .8); n(SH['S6'] + 1.2, 'glockenspiel', 'C6', 1.2, .3, .2)
music = finish_music()
music *= env_lin([(0, 1), (H['shout'] - .5, 1), (H['shout'] - .3, .15), (H['shout'], 1), (DUR + 1, 1)])[:, None]   # a breath before the shout

add(fx, street() * env_lin([(0, .6), (SH['S2'], .6), (SH['S2'] + 2, .15), (SH['S3'], .15), (SH['S3'] + 1, .6), (DUR, .6), (DUR + 1, 0)]) * db(-42), 0, 1, -.1)
add(fx, crickets(DUR + 1)[:N] * env_lin([(0, .1), (SH['S2'], .1), (SH['S2'] + 2, .8), (SH['S3'], .8), (SH['S3'] + 1, .25), (DUR + 1, .25)]) * db(-40), 0, 1, .3)
# juggling: a soft kick every time the ball bottoms out
for k in range(int(SH['S1'] * 6.5 / np.pi) + 1, int(H['walk'][0] * 6.5 / np.pi)): add(fx, kick(), k * np.pi / 6.5, db(-30), .15)
add(fx, whoosh(.4), H['invite'], db(-34), .1)
for k in range(6): add(fx, step(.6), H['walk'][0] + k * (H['walk'][1] - H['walk'][0]) / 6, db(-36), -.1)
for t in (H['pass'], H['kick'], H['cross'], H['volley']): add(fx, kick(), t, db(-22), 0)
add(fx, kick(), H['heel'], db(-28), .1); add(fx, kick(), H['goalJ'] - .1, db(-28), .1)
for t in (H['splash'], H['cross'] + 1, H['heel']): add(fx, splash(), t, db(-24), 0); add(fx, blub(), t + .15, db(-30), 0)
add(fx, whoosh(.6), H['kick'] + .05, db(-30), -.1); add(fx, whoosh(.5), H['volley'] + .05, db(-28), -.2)
add(fx, whistle(.25), H['goalJ'] + .3, db(-32), .2); add(fx, whistle(.25), H['goalJ'] + .6, db(-32), .2)
add(fx, splash(.8), H['back'], db(-26), 0); add(fx, boing(), H['back'] + .1, db(-26), 0); add(fx, pop(), H['back'] + 1.1, db(-30), -.1)
add(fx, whistle(.7), H['shout'] - .1, db(-30), .2)
add(fx, crowd(4.), H['shout'] + 1.5, db(-28), 0); add(fx, crowd(3.), SH['S5'] + .2, db(-32), 0)
fx *= env_lin([(0, 1), (DUR - .6, 1), (DUR, 0), (DUR + 1, 0)])[:, None]
master(music, voices())
