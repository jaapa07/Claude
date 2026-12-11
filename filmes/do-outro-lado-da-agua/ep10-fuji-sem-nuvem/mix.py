"""Do Outro Lado da Água — trilha leve + efeitos de comédia + vozes → out/mix.wav (−16 LUFS aprox.).
python mix.py   (com o python da .venv da biblioteca). O mesmo arquivo serve os ep. 9 e 10: as deixas mudam pelo número do episódio."""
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

def rainbed(d): x = t_(d); return bp(noise(d), 1200, 9000) * .6 + lp(noise(d), 700) * .4
def thunder(v=1.): d = 3.2; x = t_(d); return norm(lp(brown(d), 120) * (np.exp(-x / .9) + .6 * np.exp(-((x - .5) / .3) ** 2)) + hp(noise(d), 2000) * env_exp(d, .05) * .4) * v
def laugh(v=1., f0=420):
    out = np.zeros(int(1.3 * SR))
    for k in range(6): d = .11; x = t_(d); s = int(k * .17 * SR); c = bp(noise(d), f0 * (1 - .05 * k), f0 * 4) * np.sin(np.pi * x / d) ** 2; out[s:s + len(c)] += c * (1 - .1 * k)
    return norm(out) * v
def fadeout_harp(a, b):   # descending, sadder: A minor going down
    for i, t in enumerate(np.arange(a, b - .3, B * .9)): pl(t, 'harp', ['E5', 'C5', 'A4', 'E4', 'D5', 'B4', 'G4', 'E4'][i % 8], .3, .1 - .05 * (i % 4), .6)
if EPN == 9:
    for k, p in enumerate(['C5', 'E5', 'G5', 'C6', 'E6']): pl(.1 + k * .07, 'harp', p, .45, -.2 + .1 * k, .8)
    heat = bp(noise(DUR + 1), 3000, 7000)[:N] * (.5 + .5 * np.sin(2 * np.pi * tt * 11) ** 2)          # cicadas in the heat
    add(fx, heat * env_lin([(0, 0), (1.3, .8), (54, .8), (60, .3), (72, .3), (78, 0), (DUR + 1, 0)]) * db(-44), 0, 1, .35)
    magic(1.4, 19.4, .7)
    n(9.6, 'cellos', 'A2', 9.5, .18, 0, attack=2, release=1.5)
    add(fx, shimmer(1.6, 1300), H['clear'], db(-34), -.1)                                           # "ficando transparente"
    walk(19.6, 37.8, 'flute_stac', guitar=True, v=.9); steps(20.3, 23.8, -34, .3, .22)
    add(fx, slide(True, .3), H['hose'][0] - .2, db(-34), .2)
    hose = (hp(noise(DUR + 1), 1500)[:N] * .7 + bp(noise(DUR + 1), 400, 1500)[:N] * .4) * env_lin([(0, 0), (H['hose'][0], 0), (H['hose'][0] + .3, 1), (H['hose'][1] - .4, 1), (H['hose'][1], 0), (DUR + 1, 0)])
    add(fx, hose * db(-34), 0, 1, .15)
    add(fx, horn(520, .18), H['cida'] + 1.6, db(-34), .3); sting(H['cida'] + 1.7, False)
    walk(38.1, H['trip'] - .1, 'glockenspiel', v=.85); steps(38.6, H['trip'], -34, .25, .3)
    add(fx, slide(True, .3), H['trip'], db(-30), 0); add(fx, thump(1, 80), H['trip'] + .35, db(-22), 0); add(fx, boing(1, 150, .6), H['trip'] + .45, db(-28), .1)
    add(fx, splash(1), H['trip'] + .6, db(-18), 0); add(fx, splash(.6), H['trip'] + .9, db(-26), .2); bigsting(H['trip'] + .7)
    walk(H['trip'] + 1.4, 54, guitar=True, acc=True, v=.8)
    for k2, t in enumerate(H['laughs']):
        add(fx, laugh(1, 380), t, db(-30), .2); add(fx, laugh(.9, 520), t + .05, db(-31), -.15)
        add(fx, slide(False, .8, 300, 900), t + .3, db(-38), 0)                                   # the reflection dims a notch
    fadeout_harp(54.5, 72)
    for p, v in [('A2', .2), ('E3', .16)]: n(62, 'cellos', p, 10, v, 0, attack=2, release=2)
    n(72.2, 'cellos', 'F2', 12, .18, 0, attack=3, release=2); n(72.2, 'violas', 'C4', 12, .14, 0, attack=3, release=2)
    add(fx, thunder(.7), H['thunder'] - 2.2, db(-30), -.3); add(fx, thunder(1), H['thunder'], db(-18), .1)
    add(fx, plip(1, 700), H['drop'], db(-24), 0); add(fx, plip(.8, 820), H['drop'] + .7, db(-28), .2)
    rb = rainbed(DUR + 1)[:N] * env_lin([(0, 0), (H['drop'] + .5, 0), (DUR - 1, .6), (DUR + 1, .6)]); add(fx, rb * db(-36), 0, 1, 0)
    for k2, p in enumerate(['A4', 'C5', 'E5', 'A5']): n(84.3 + k2 * .09, 'glockenspiel', p, .8, .35, .1 * k2 - .1)
elif EPN == 10:
    for k, p in enumerate(['C5', 'E5', 'G5', 'C6', 'E6']): pl(.1 + k * .07, 'harp', p, .45, -.2 + .1 * k, .8)
    rb = rainbed(DUR + 1)[:N] * env_lin([(0, 0), (1.2, 0), (1.4, 1), (H['dry'] - 2, 1), (H['dry'], 0), (DUR + 1, 0)]); add(fx, rb * db(-26), 0, 1, 0)
    add(fx, thunder(.6), 3.5, db(-30), -.3)
    n(1.4, 'cellos', 'A2', 8.5, .17, 0, attack=1.5, release=1.5); magic(5, 11)
    walk(11.2, 25, 'flute_stac', guitar=True); steps(11.3, 13.4, -32, .3, .2)
    add(fx, splash(1), H['land'], db(-20), .1); add(fx, splash(.7), H['land'] + .5, db(-24), -.1); add(fx, boing(1, 200), H['land'] + .1, db(-30), .1)
    add(fx, shimmer(2.2, 1400), H['arrive'], db(-28), -.1); sting(H['arrive'] + .2)
    for k2 in range(4): add(fx, pop(.8), 20.6 + k2 * .6, db(-32), -.3 + .2 * k2)
    walk(25.2, 46, guitar=True, acc=True, v=.9)
    add(fx, horn(), H['horn'], db(-24), .2); add(fx, horn(), H['horn'] + .45, db(-24), .2)
    add(fx, slide(False, 1.0, 250, 900), H['bow'], db(-30), .1); add(fx, slide(False, 1.0, 230, 850), H['bow'] + .6, db(-32), -.1)
    add(fx, ding(.8), H['pres'], db(-30), -.2); add(fx, ding(.8), H['pres'] + 1.6, db(-30), .2); sting(H['pres'] + 1.9)
    magic(46.2, 62, .8)
    for p, v, pan in [('C3', .2, -.3), ('G3', .18, -.1), ('E4', .17, .1), ('G4', .16, .25), ('C5', .15, .3)]:
        n(H['open'][0], 'cellos' if p in ('C3', 'G3') else 'violas' if p == 'E4' else 'violins', p, 13, v, pan, attack=4, release=2.5)
    add(fx, whoosh(3.5), H['open'][0] + .5, db(-30), 0); add(fx, shimmer(3, 1200), H['open'][1] - 1.5, db(-28), 0)
    for k2, p in enumerate(['C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6']): pl(H['open'][1] - 1 + k2 * .12, 'harp', p, .45, -.3 + .1 * k2, .8)
    magic(62.2, H['sync'], .6)
    add(fx, shimmer(1.6, 2000), H['sync'], db(-28), 0); add(fx, pop(1), H['sync'] + .1, db(-28), 0)
    walk(H['sync'] + .2, 78, 'glockenspiel', v=.75)
    add(fx, boing(1, 260), H['hop'], db(-30), 0)
    walk(78.2, 88.5, guitar=True, acc=True)
    add(fx, claps(5.5), 79.2, db(-22), 0); bigsting(83.5)
    for p, v in [('C3', .18), ('G3', .16), ('E4', .15)]: n(83.6, 'cellos' if p != 'E4' else 'violas', p, 5.5, v, 0, attack=.4, release=1.5)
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
