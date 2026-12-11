"""Do Outro Lado da Água — trilha leve + efeitos de comédia + vozes → out/mix.wav (−16 LUFS aprox.).
python mix.py   (com o python da .venv da biblioteca). O mesmo arquivo serve os ep. 1 e 2: as deixas mudam pelo número do episódio."""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or '/home/user/lemomo-ai/lemo-opuscar'
sys.path.insert(0, LIB)
from core.audio import sampler as SM
from core.audio import pluck as PL
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, env_exp, whoosh, thump, limit, step, pop, ding, clack
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json')))
H, L, DUR, EPN = TL['HIT'], TL['L'], TL['DUR'], TL['EP']['num']
N = int(DUR * SR) + SR; tt = np.arange(N) / SR
SM.seed(11); rng = np.random.default_rng(5)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)

# ———————— music ————————
ev = []; mus = np.zeros((N, 2))
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
def pl(t, preset, p, v=.5, pan=0., g=1.): add(mus, PL.pluck(preset, p, vel=v), t, g, pan)
B = 60 / 112                                         # a light walking tempo
THEME = [('E5', .5), ('G5', .5), ('C6', 1), ('B5', .5), ('G5', .5), ('A5', 1), ('G5', .5), ('E5', .5), ('F5', .5), ('D5', .5), ('C5', 2)]
CH = [('C3', 'G3', 'E4'), ('A2', 'E3', 'C4'), ('F2', 'C3', 'A3'), ('G2', 'D3', 'B3')]
def walk(a, b, lead='glockenspiel', guitar=False, acc=False, v=1.):
    """pizzicato bass + off-beat pizz chords; the theme on top every 8 beats"""
    t, k = a, 0
    while t < b - .2:
        ch = CH[(k // 4) % 4]
        n(t, 'cellos_pizz', ch[0], B * .6, .55 * v, -.1); n(t + B * .5, 'violins_pizz', ch[2], B * .4, .32 * v, .2)
        if guitar and k % 2 == 0: [pl(t + B + j * .015, 'nylon_guitar', p, .42, -.25, .5 * v) for j, p in enumerate(ch)]
        if k % 16 == 0 and t + 8 * B < b:
            tm = t
            for p, d in THEME:
                if acc: n(tm, 'accordion', p[:-1] + str(int(p[-1]) - 1), d * B * .92, .3 * v, .15, attack=.03, release=.15)
                else: n(tm, lead, p, d * B, .3 * v, .25)
                tm += d * B
        t += B; k += 1
def magic(a, b, v=1.):
    """the water side: slow harp arpeggio + a koto note now and then"""
    for i, t in enumerate(np.arange(a, b - .3, B * .75)):
        pl(t, 'harp', ['A3', 'E4', 'A4', 'C5', 'E5', 'C5', 'A4', 'E4'][i % 8], .35 * v, -.25 + .07 * (i % 8), .7)
        if i % 8 == 4: pl(t, 'koto', 'E5', .3 * v, .3, .5)
def sting(t, up=True):
    ps = ['C5', 'E5', 'G5', 'C6'] if up else ['C6', 'G5', 'E5', 'C5']
    for k, p in enumerate(ps): n(t + k * .07, 'glockenspiel', p, .4, .38, .1 * k - .1)
def bigsting(t): [n(t + j * .015, i, p, 1.0, .4, 0) for j, (i, p) in enumerate([('violins_pizz', 'C5'), ('cellos_pizz', 'C3'), ('glockenspiel', 'C6'), ('accordion', 'C4')])]

# ———————— comedy fx ————————
fx = np.zeros((N, 2))
def boing(v=1., f0=180, d=.5): x = t_(d); f = f0 * (1 + .6 * np.sin(2 * np.pi * 9 * x) * np.exp(-x / .25)); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .18)) * v
def slide(up=True, d=.45, a=500, b=1400): x = t_(d); f = np.geomspace(a, b, len(x)) if up else np.geomspace(b, a, len(x)); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) ** .5 * (1 + .1 * np.sin(2 * np.pi * 6 * x)))
def plip(v=1., f=900): d = .25; x = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(f * np.exp(-x / .05) + f * .4) / SR) * env_exp(d, .05) + bp(noise(d), 1500, 5000) * env_exp(d, .01) * .2) * v
def splash(v=1.): d = .8; x = t_(d); return norm(bp(noise(d), 400, 5000) * np.minimum(1, x / .02) * np.exp(-x / .2) + lp(noise(d), 500) * env_exp(d, .07) * .7) * v
def shimmer(d=1.2, f0=1900): x = t_(d); return norm(sum(np.sin(2 * np.pi * f0 * m * (1 + .25 * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2)
def horn(f=330, d=.32): x = t_(d); s = sum(np.sign(np.sin(2 * np.pi * ff * x)) * .5 + np.sin(2 * np.pi * ff * x) for ff in (f, f * 1.26)); return norm(lp(s, 2500) * np.minimum(1, x / .01) * np.minimum(1, (d - x) / .03))
def screech(d=1.1): x = t_(d); f = 1800 + 300 * np.sin(2 * np.pi * 7 * x); return norm((np.sin(2 * np.pi * np.cumsum(f) / SR) * .6 + bp(noise(d), 2000, 6000)) * np.minimum(1, x / .03) * np.minimum(1, (d - x) / .3))
def pssh(d=.9): x = t_(d); return norm(hp(noise(d), 2500) * np.minimum(1, x / .01) * np.exp(-x / .35))
def engine(d, v=1.): x = t_(d); return norm(lp(brown(d), 160) * (1 + .3 * np.sin(2 * np.pi * 21 * x)) + np.sin(2 * np.pi * 42 * x) * .3) * v
def claps(d=3.):
    out = np.zeros(int(d * SR))
    for _ in range(int(d * 26)):
        s = int(rng.uniform(0, d - .05) * SR); c = bp(noise(.05), 900, 4000) * env_exp(.05, .008); out[s:s + len(c)] += c * rng.uniform(.4, 1)
    return norm(out) * np.minimum(1, t_(d) / .3) * np.minimum(1, (d - t_(d)) / .8)
def steps(a, b, gain=-34, pan=-.2, every=.36): [add(fx, step(.7), t, db(gain), pan) for t in np.arange(a, b, every)]
amb = bp(noise(DUR + 1), 300, 2500)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 3.3)); add(fx, amb * db(-48), 0, 1, .1)   # the street
birds = np.zeros(N)
for t0 in np.arange(2, DUR - 3, 4.7):
    c = slide(True, .09, 2600, 3800) if rng.random() < .5 else slide(False, .12, 2400, 3400); s = int(t0 * SR); birds[s:s + len(c)] += c
add(fx, birds * db(-46), 0, 1, .4)

if EPN == 1:
    for k, p in enumerate(['C5', 'E5', 'G5', 'C6', 'E6']): pl(.1 + k * .07, 'harp', p, .45, -.2 + .1 * k, .8)
    magic(.6, 1.6, .7)
    walk(1.5, H['shout'] - .3, 'glockenspiel', guitar=True)
    steps(H['walk'][0], H['walk'][1])
    add(fx, pop(1), H['shout'], db(-26), .3)
    add(fx, thump(1, 90), H['kick'], db(-20), -.1); add(fx, whoosh(.6), H['kick'] + .05, db(-28), 0)
    add(fx, slide(True, .35), H['kick'] + .05, db(-34), 0); add(fx, slide(False, .45), H['kick'] + .45, db(-34), .1)
    add(fx, splash(1), H['land'], db(-20), .1); add(fx, boing(1, 160), H['land'] + .1, db(-30), .1)
    sting(H['land'] + .3, False)
    magic(H['reach'] - .3, H['junIn'] - .2)
    add(fx, shimmer(1.6), H['reach'] - .2, db(-30), 0); add(fx, pop(1), H['reach'] + .5, db(-28), 0)
    add(fx, ding(.8), H['lie'][0] + .1, db(-36), -.2)          # "mentira!"
    add(fx, slide(True, .5), H['pick'], db(-36), .1)
    walk(H['junIn'], H['laugh'] - .3, 'flute_stac', v=.85); steps(H['junIn'], H['junIn'] + 1.6, -36, .3)
    add(fx, boing(1, 220), H['imitate'][0] + .1, db(-28), -.1)
    sting(H['laugh'] - .2); walk(H['laugh'], 88.5, guitar=True, acc=True)
    add(fx, slide(True, .5, 400, 1100), H['give'], db(-34), .2)
    add(fx, pop(1), H['deNada'], db(-28), 0); add(fx, shimmer(1.2, 2200), H['deNada'] + .1, db(-34), 0)
    for h in (H['land'], H['reach'] + .4, H['give'], H['deNada']): add(fx, plip(.8), h + .02, db(-32), 0)
    bigsting(84.2)
elif EPN == 2:
    for k, p in enumerate(['C5', 'E5', 'G5', 'C6', 'E6']): pl(.1 + k * .07, 'harp', p, .45, -.2 + .1 * k, .8)
    walk(1.5, H['demo'] - .4, 'glockenspiel', guitar=True); steps(H['walk'][0], H['walk'][1])
    magic(H['demo'] - .4, H['arrive'] - 2.4)
    add(fx, slide(False, .9, 300, 1000), H['demo'] + .2, db(-34), 0)            # Tomo's deep bow
    add(fx, engine(3.2), H['arrive'] - 2.6, db(-26), -.3); add(fx, pssh(), H['arrive'], db(-28), .1)
    steps(H['board'], H['board'] + 1, -36, .2)
    eng = engine(DUR + 1)[:N] * env_lin([(0, 0), (H['bow'] - 2, 0), (H['bow'] - 1.5, 1), (H['brake'], 1), (H['brake'] + .8, 0), (DUR + 1, 0)]); add(fx, eng * db(-32), 0, 1, 0)
    walk(H['arrive'] - 2.4, H['bow'] - .2, 'flute_stac', v=.8)
    add(fx, slide(False, 1.0, 250, 900), H['bow'], db(-30), .1); sting(H['bow'] + .3, False)
    add(fx, horn(300, .25), H['panic'] + .1, db(-30), .2)
    add(fx, screech(), H['brake'] - .1, db(-22), .1); add(fx, thump(1, 70), H['brake'] + .5, db(-20), 0); add(fx, boing(1, 140, .7), H['brake'] + .65, db(-28), .1)
    add(fx, claps(3.6), H['clap'], db(-22), 0); bigsting(H['clap'])
    walk(H['clap'] + .4, H['genio'] - .3, guitar=True, acc=True)
    magic(H['genio'] - .3, H['horn'] - 4)
    add(fx, pop(1), H['genio'] + .1, db(-26), 0); sting(H['genio'] + .3)
    add(fx, engine(3.2), H['horn'] - 3.6, db(-28), -.3); add(fx, pssh(), H['horn'] - .5, db(-30), .1)
    add(fx, horn(), H['horn'], db(-20), .15); add(fx, horn(), H['horn'] + .45, db(-20), .15)
    walk(H['horn'] + 1, 88.5, guitar=True, acc=True, v=.9)
    add(fx, slide(False, .45, 500, 900), H['smallBow'], db(-34), 0)
    add(fx, engine(2.5), H['smallBow'] + 1.5, db(-30), .3)
    for h in (H['walk'][1] - .2, H['demo'] + 1.1, H['genio'] + .2, H['smallBow'] + .6): add(fx, plip(.8), h, db(-32), 0)
    bigsting(84.2)

smp = SM.render(ev, dur=DUR + 1); smp = np.pad(smp, ((0, max(0, N - len(smp))), (0, 0)))[:N]
music = mus + smp * db(-2); music = SM.room(music, size=.45, mix=.18); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
fx *= env_lin([(0, 1), (DUR - .6, 1), (DUR, 0), (DUR + 1, 0)])[:, None]

# ———————— voices (Tomo: from under the water — low-passed, short echo) ————————
vo = np.zeros(N)
for i, l in L.items():
    w, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav'), dtype='float32')
    if w.ndim > 1: w = w.mean(1)
    w = soxr.resample(w, sr, SR)
    if l['who'] == 'tomo':
        w = lp(w, 3200) * 1.2; e = np.zeros(len(w) + int(.3 * SR)); e[:len(w)] += w
        for dl, g in [(.085, .35), (.17, .18), (.26, .08)]: s = int(dl * SR); e[s:s + len(w)] += lp(w, 1800) * g
        w = e
    s = int(l['at'] * SR); w = w[:N - s]; vo[s:s + len(w)] += w
vo = hp(vo, 80)
def comp(x, thr_db=-24, ratio=3.):
    e = np.sqrt(uniform_filter1d(x ** 2, int(.02 * SR)) + 1e-12); ed = 20 * np.log10(e)
    gdb = np.where(ed > thr_db, (thr_db - ed) * (1 - 1 / ratio), 0); gdb = uniform_filter1d(gdb, int(.01 * SR)); return x * db(gdb)
vo = comp(vo); vo *= db(-18) / rms(vo[np.abs(vo) > 1e-4])
music *= db(-26) / rms(music[np.abs(music).max(1) > 1e-4])
speak = uniform_filter1d(maximum_filter1d((np.abs(vo) > 1e-3).astype(float), int(.25 * SR)), int(.25 * SR))
music = music * db(-6 * speak)[:, None]
mix = music + fx + vo[:, None]
mix *= env_lin([(0, 1), (DUR - .5, 1), (DUR, 0), (DUR + 1, 0)])[:, None]
# loudness: K-weighting approximation (high shelf + 60 Hz high-pass), 400 ms blocks, −70 / −10 LU gates
def lufs(x):
    k = hp(x + .58 * hp(x, 1500), 60); b = int(.4 * SR); hop = b // 4
    ms = np.array([np.mean(k[i:i + b] ** 2, 0).sum() for i in range(0, len(k) - b, hop)]) + 1e-12; l = -.691 + 10 * np.log10(ms)
    ms = ms[l > -70]; g = -.691 + 10 * np.log10(ms.mean()) - 10; ms = ms[-.691 + 10 * np.log10(ms) > g]; return -.691 + 10 * np.log10(ms.mean())
mix *= db(-16 - lufs(mix))
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
print('mix ok', DUR, 's  ~', round(lufs(mix), 1), 'LUFS  instr', sorted({e['inst'] for e in ev}))
