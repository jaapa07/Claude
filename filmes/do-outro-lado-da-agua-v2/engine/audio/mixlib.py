"""Audio engine of the season: score (themes per world + the season leitmotif), foley/SFX, voice processing per character,
dialogue-aware ducking, loudness mastering (−14 LUFS-ish via RMS targets + true-peak limiter). Deterministic (fixed seeds).
Use from an episode's mix.py:   from mixlib import *;  M = Mix(HERE)  …  M.master()
Runs with the lemo-opuscar library .venv (sampler + plucked strings + sfx)."""
import sys, os, json
import numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB') or '/home/user/lemomo-ai/lemo-opuscar'
sys.path.insert(0, LIB)
from core.audio import sampler as SM
from core.audio import pluck as PL
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, env_exp, whoosh, thump, limit, pop, ding, step, creak, rumble, heartbeat
from scipy.ndimage import uniform_filter1d, maximum_filter1d

def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def up(p, o): return p[:-1] + str(int(p[-1]) + o)

# ———— foley / SFX (all synthesized) ————
def splash(v=1.): d = .7; x = t_(d); return norm(bp(noise(d), 500, 4000) * np.minimum(1, x / .04) * np.exp(-x / .22) + lp(noise(d), 500) * env_exp(d, .08) * .6) * v
def drip(v=1.): d = .09; x = t_(d); f = 1400 - 700 * x / d; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / .02)) * v
def blub(v=1.): d = .12; x = t_(d); f = 300 + 900 * x / d; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d)) * v
def boing(f0=180, f1=520, d=.45): x = t_(d); f = f0 + (f1 - f0) * (x / d) ** .5; return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + .06 * np.sin(2 * np.pi * 22 * x))) / SR) * np.exp(-x / .2))
def chime(f=1760, d=1.6, v=1.): x = t_(d); return norm(sum(np.sin(2 * np.pi * f * m * x) * np.exp(-x / (d * .35 / m)) / m for m in (1, 2.76, 5.4))) * v
def shimmer(d=2.5, v=1.):   # magic: a cloud of soft high chimes
    out = np.zeros(int(d * SR)); r = np.random.default_rng(3)
    for k in range(int(d * 14)): c = chime(r.uniform(1800, 4200), .9, .4); s = int(r.uniform(0, d - .9) * SR); out[s:s + len(c)] += c[:len(out) - s] * np.sin(np.pi * s / len(out))
    return norm(out) * v
def rain_bed(d, v=1.): x = t_(d); return norm(bp(noise(d), 800, 7000) * (.8 + .2 * np.sin(2 * np.pi * .3 * x)) + bp(noise(d), 200, 900) * .3) * v
def wind(d, v=1.): x = t_(d); return norm(bp(brown(d), 150, 900) * (.6 + .4 * np.sin(2 * np.pi * .13 * x + 1))) * v
def crickets(d):
    x = t_(d); out = np.zeros_like(x)
    for f, rate, ph in [(4300, 2.3, 0), (4700, 1.7, .4)]:
        gate = (np.sin(2 * np.pi * rate * x + ph * 6) > .55) * (np.sin(2 * np.pi * 28 * x) > 0); out += np.sin(2 * np.pi * f * x) * uniform_filter1d(gate.astype(float), 60)
    return out / 2
def street(d): x = t_(d); return bp(noise(d), 300, 2000) * (.6 + .4 * np.sin(2 * np.pi * x / 2.3))
def crowd(d=3., v=1.): x = t_(d); return norm(bp(noise(d), 400, 2500) * (.7 + .3 * np.sin(2 * np.pi * 3.1 * x)) * np.minimum(1, x / .3) * np.minimum(1, (d - x) / 1.2)) * v
def bus_engine(d, v=1.): x = t_(d); return norm(lp(brown(d), 260) * (1 + .3 * np.sin(2 * np.pi * 31 * x)) + np.sin(2 * np.pi * 48 * x) * .3) * v
def brakes(v=1.): d = 1.1; x = t_(d); return norm(np.sin(2 * np.pi * (2400 + 300 * np.sin(2 * np.pi * 7 * x)) * x) * np.exp(-x / .4) * .5 + bp(noise(d), 1500, 5000) * np.exp(-x / .3)) * v
def door_hiss(v=1.): d = .8; x = t_(d); return norm(bp(noise(d), 2000, 8000) * np.exp(-x / .25)) * v
def train_horn(d=1.4, v=1.): x = t_(d); e = np.minimum(1, x / .08) * np.minimum(1, (d - x) / .25); return norm(sum(np.sin(2 * np.pi * f * x) for f in (311, 392, 466)) * e) * v
def train_run(d, v=1.):
    x = t_(d); out = lp(brown(d), 400) * .5
    for k in np.arange(0, d, .42): c = norm(lp(noise(.08), 900) * env_exp(.08, .015)); s = int(k * SR); out[s:s + len(c)] += c[:len(out) - s] * .8; s2 = int((k + .12) * SR); out[s2:s2 + len(c)] += c[:len(out) - s2] * .6
    return norm(out) * v
def coin(v=1.): return norm(chime(3200, .5) + chime(4100, .5) * .6) * v
def machine_hum(d, v=1.): x = t_(d); return norm(np.sin(2 * np.pi * 60 * x) * .4 + np.sin(2 * np.pi * 120 * x) * .2 + bp(noise(d), 300, 600) * .1) * v
def beep(f=880, d=.12, v=1.): x = t_(d); return norm(np.sign(np.sin(2 * np.pi * f * x)) * .3 * np.minimum(1, (d - x) / .01)) * v
def clank(v=1.): d = .5; x = t_(d); return norm(sum(np.sin(2 * np.pi * f * x) * np.exp(-x / .08) for f in (420, 1130, 2210)) + bp(noise(d), 800, 3000) * np.exp(-x / .02)) * v
def umbrella(v=1.): d = .35; x = t_(d); return norm(bp(noise(d), 600, 3000) * np.exp(-x / .07) + np.sin(2 * np.pi * 180 * x) * np.exp(-x / .05)) * v
def swirl(d=3., v=1.): x = t_(d); f = 200 + 600 * (x / d) ** 2; return norm(bp(noise(d), 300, 1500) * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(f / 60) / SR)) * np.sin(np.pi * x / d)) * v
def crack(v=1.): d = .6; x = t_(d); return norm(bp(noise(d), 1500, 6000) * np.exp(-x / .05) * (np.sin(2 * np.pi * 40 * x) > 0)) * v
def firework(v=1.): d = 1.5; x = t_(d); return norm(lp(noise(d), 800) * np.exp(-x / .2) + bp(noise(d), 3000, 9000) * np.exp(-x / .6) * (np.random.default_rng(2).random(len(x)) > .97)) * v
def footstep(v=1.): return step(v)
def clap(v=1.): d = .06; return norm(bp(noise(d), 900, 5000) * env_exp(d, .01)) * v
def heart(v=1.): return heartbeat(v)

class Mix:
    def __init__(self, here):
        self.HERE = here
        self.TL = json.load(open(os.path.join(here, 'timeline.json')))
        self.H, self.L, self.DUR = self.TL['HIT'], self.TL['L'], self.TL['DUR']
        self.SH = {s[0]: s[1] for s in self.TL['SHOTS']}
        self.N = int(self.DUR * SR) + SR; self.tt = np.arange(self.N) / SR
        SM.seed(11); self.rng = np.random.default_rng(5)
        self.ev = []; self.mus = np.zeros((self.N, 2)); self.fx = np.zeros((self.N, 2))
    def env(self, pts): xs, ys = zip(*pts); return np.interp(self.tt, xs, ys)
    def n(self, t, inst, p, d, v, pan=0., **k): self.ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
    def pl(self, t, preset, p, v=.5, pan=0., g=1., **k): add(self.mus, PL.pluck(preset, p, vel=v, **k), t, g, pan)
    def sfx(self, x, t, gdb=-28, pan=0.):
        if x.ndim == 1: add(self.fx, x, t, db(gdb), pan)
        else: s = int(t * SR); m = min(len(x), self.N - s); self.fx[s:s + m] += x[:m] * db(gdb)
    def bed(self, x, pts, gdb=-40, pan=0.):   # a long ambience with a gain envelope pts=[(t, k)…]
        x = np.asarray(x)[:self.N]; x = np.pad(x, (0, self.N - len(x))) * self.env(pts); add(self.fx, x, 0, db(gdb), pan)

    # ———— the season's music ————
    # Leitmotif "dois lados": a rising sixth that answers itself a step lower (the reflection)
    MOTIF = [('D5', .5), ('B5', 1), ('A5', .5), ('G5', .5), ('E5', 1.5), ('E5', .5), ('C#6', 1), ('B5', .5), ('A5', .5), ('F#5', 1.5)]
    def motif(self, t, inst='glockenspiel', g=1., B=.42, oct=0, pan=.1):
        for p, d in self.MOTIF: self.n(t, inst, up(p, oct) if oct else p, max(.25, d * B * 1.1), .42 * g, pan); t += d * B
        return t
    def motif_koto(self, t, g=1., B=.42):   # the reflection plays it on koto, mirrored down an octave
        for p, d in self.MOTIF: self.pl(t, 'koto', up(p, -1), .5, -.2, .8 * g); t += d * B
        return t
    # Brazil (day): bouncy pizzicato + nylon guitar off-beats (D major / B minor)
    CHB = [['D2', 'D4', 'F#4', 'A4'], ['A1', 'C#4', 'E4', 'A4'], ['B1', 'B3', 'D4', 'F#4'], ['G1', 'B3', 'D4', 'G4']]
    def brasil(self, a, b, g=1., B=.45, mel=True):
        t, bar = a, 0
        while t < b - .1:
            ch = self.CHB[bar % 4]
            self.n(t, 'cellos_pizz', up(ch[0], 1), .4, .55 * g, -.15); self.n(t + 2 * B, 'cellos_pizz', up(ch[0], 1), .4, .42 * g, -.15)
            for k in (1, 3): [self.pl(t + k * B + j * .012, 'nylon_guitar', p, .35, .25, .42 * g) for j, p in enumerate(ch[1:])]
            if mel and bar % 2 == 0 and t + 8 * B < b:
                for j, p in enumerate([ch[3], up(ch[1], 1), ch[3], up(ch[2], 1)]): self.n(t + j * B * 2 + B, 'violins_pizz', up(p, 1) if j % 2 else p, .3, .38 * g, .12)
            t += 4 * B; bar += 1
    # Japan (night): koto pentatonic + harp bass, slow
    PENT = ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5']
    def japao(self, a, b, g=1., step_=.75):
        t, i = a, 0
        while t < b - .3:
            self.pl(t, 'koto', self.PENT[[0, 2, 4, 3, 5, 4, 2, 1][i % 8]], .5, .2, .75 * g)
            if i % 4 == 0: self.pl(t, 'harp', ['D3', 'A2', 'B2', 'G2'][(i // 4) % 4], .45, -.2, .6 * g)
            t += step_; i += 1
    # suspense / mystery: bowed vibraphone + low strings
    def misterio(self, a, b, g=1.):
        t, k = a, 0
        while t < b - .5:
            ch = [['D3', 'A3', 'F4'], ['C3', 'G3', 'E4'], ['Bb2', 'F3', 'D4'], ['A2', 'E3', 'C#4']][k % 4]
            d = min(3.2, b - t)
            for p in ch: self.n(t, 'cellos' if p[-1] in '23' else 'violas', p, d, .32 * g, -.1)
            self.n(t + .4, 'vibraphone_bowed', up(ch[-1], 1), d * .8, .25 * g, .2); t += 3.2; k += 1
    # tender: harp arpeggios + flute melody (for memories, the ending)
    def ternura(self, a, b, g=1., B=.5):
        t, k = a, 0
        while t < b - .3:
            ch = [['D3', 'A3', 'D4', 'F#4'], ['B2', 'F#3', 'B3', 'D4'], ['G2', 'D3', 'G3', 'B3'], ['A2', 'E3', 'A3', 'C#4']][k % 4]
            for j, p in enumerate(ch + ch[2:][::-1]): self.pl(t + j * B * .5, 'harp', p, .4, -.15, .7 * g)
            t += 3 * B; k += 1
    def flute_line(self, t, notes, g=1., B=.5):
        for p, d in notes: self.n(t, 'flute', p, d * B * .95, .35 * g, .15); t += d * B
        return t
    # comic stingers
    def sad_trombone(self, t):
        for k, p in enumerate(['C3', 'B2', 'Bb2']): self.n(t + k * .42, 'trombone', p, .38, .45, 0)
        self.n(t + 1.26, 'trombone', 'A2', 1.1, .42, 0)
    def run_up(self, t, g=1., inst='harp'):
        for k, p in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5']):
            if inst == 'harp': self.pl(t + k * .06, 'harp', p, .45, -.2 + k * .08, .8 * g)
            else: self.n(t + k * .06, inst, p, .4, .4 * g, -.2 + k * .08)
    def hit(self, t, g=1.): self.n(t, 'timpani', 'D2', 1.5, .6 * g, 0); self.n(t, 'cellos_spic', 'D2', .3, .5 * g, -.1)
    def festa(self, a, b, g=1., B=.36):   # festa junina: accordion + triangle-ish glock + zabumba-like timpani
        t, k = a, 0
        while t < b - .2:
            ch = [['D4', 'F#4', 'A4'], ['A3', 'C#4', 'E4']][(k // 2) % 2]
            self.n(t, 'timpani', 'D2' if k % 2 == 0 else 'A1', .3, .4 * g, 0)
            for j in (1, 3): [self.n(t + j * B, 'accordion', p, B * .8, .25 * g, .2) for p in ch]
            self.n(t + 2 * B, 'glockenspiel', up(ch[2], 1), .2, .15 * g, -.3); t += 4 * B; k += 1
    def matsuri(self, a, b, g=1., B=.36):   # festival: taiko (timpani) + shamisen + flute
        t, k = a, 0
        while t < b - .2:
            self.n(t, 'timpani', 'A1', .4, .5 * g, 0); self.n(t + 1.5 * B, 'timpani', 'A1', .3, .3 * g, 0)
            for j, p in enumerate(['A4', 'D5', 'E5', 'D5']): self.pl(t + j * B, 'shamisen', p, .45, .3, .45 * g)
            if k % 2 == 0: self.n(t, 'flute', ['E5', 'F#5', 'A5', 'B5'][(k // 2) % 4], 3 * B, .25 * g, -.2)
            t += 4 * B; k += 1

    def finish_music(self, room=.15):
        smp = SM.render(self.ev, dur=self.DUR + 1); smp = np.pad(smp, ((0, max(0, self.N - len(smp))), (0, 0)))[:self.N]
        music = self.mus + smp * db(-2)
        music = SM.room(music, size=.45, mix=room); return np.pad(music, ((0, max(0, self.N - len(music))), (0, 0)))[:self.N]

    # ———— voices, per character treatment ————
    def voices(self):
        vo = np.zeros(self.N)
        for i, l in self.L.items():
            f = os.path.join(self.HERE, 'voices', i + '.wav')
            if not os.path.exists(f): print('RASCUNHO: sem voz', i); continue   # draft mix before the voices exist
            w, sr = sf.read(f, dtype='float32')
            if w.ndim > 1: w = w.mean(1)
            w = soxr.resample(w, sr, SR); who = l['who']
            if who == 'tomo':   # the reflection: under water — muffled top, two short echoes, a few bubbles
                w = lp(w, 2600, 4); d1, d2 = int(.085 * SR), int(.19 * SR)
                w = np.concatenate([w, np.zeros(d2)]); w = w + np.concatenate([np.zeros(d1), w[:-d1]]) * db(-9) + np.concatenate([np.zeros(d2), w[:-d2]]) * db(-15)
                w = w * 1.25
                for k in range(3): add(self.fx, blub(.6), l['at'] + self.rng.uniform(0, l['dur']), db(-34), self.rng.uniform(-.4, .4))
            elif who == 'maquina':   # ring-modulated, band-limited
                x = np.arange(len(w)) / SR; w = bp(w * (.6 + .4 * np.sin(2 * np.pi * 55 * x)), 300, 3800) * 1.6
            elif who == 'sombra':   # dark, close, a long tail
                w = lp(w, 1800, 4); d = int(.3 * SR); w = np.concatenate([w, np.zeros(d)]); w = w + np.concatenate([np.zeros(d), w[:-d]]) * db(-12)
            elif who == 'vo':   # a memory: warm and distant
                w = bp(w, 180, 3500); d = int(.12 * SR); w = np.concatenate([w, np.zeros(d)]); w = w + np.concatenate([np.zeros(d), w[:-d]]) * db(-10)
            s = int(l['at'] * SR); vo[s:s + len(w)] += w[:self.N - s]
        return hp(vo, 80)

    def comp(self, x, thr_db=-24, ratio=3.):
        e = np.sqrt(uniform_filter1d(x ** 2, int(.02 * SR)) + 1e-12); ed = 20 * np.log10(e)
        gdb = np.where(ed > thr_db, (thr_db - ed) * (1 - 1 / ratio), 0); gdb = uniform_filter1d(gdb, int(.01 * SR)); return x * db(gdb)

    def master(self, music, fade_in=0.):
        vo = self.comp(self.voices()); act = np.abs(vo) > 1e-4
        if act.any(): vo *= db(-18) / rms(vo[act])
        mact = np.abs(music).max(1) > 1e-4; music = music * (db(-25) / rms(music[mact]))
        speak = uniform_filter1d(maximum_filter1d((np.abs(vo) > 1e-3).astype(float), int(.25 * SR)), int(.25 * SR))
        music = music * db(-6 * speak)[:, None]
        fx = self.fx * self.env([(0, 1), (self.DUR - .6, 1), (self.DUR, 0), (self.DUR + 1, 0)])[:, None]
        mix = music + fx + vo[:, None]
        mix *= self.env([(0, 0 if fade_in else 1), (max(fade_in, 1e-3), 1), (self.DUR - .5, 1), (self.DUR, 0), (self.DUR + 1, 0)])[:, None]
        mix *= db(-.9); mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
        os.makedirs(os.path.join(self.HERE, 'out'), exist_ok=True)
        sf.write(os.path.join(self.HERE, 'out', 'mix.wav'), mix[:int(self.DUR * SR)].astype(np.float32), SR)
        print('mix ok', self.DUR, 's · instruments', sorted({e['inst'] for e in self.ev}))
