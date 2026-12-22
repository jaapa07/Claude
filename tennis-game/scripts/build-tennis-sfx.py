#!/usr/bin/env python3
"""Authored tennis sound effects (physically inspired modal synthesis), rendered to mp3.

A racket hit is the felt squashed on the strings, an inharmonic string bed that relaxes
in pitch, the hollow ball, the frame, a push of air on big hits, and echoes off the stands. Bounces differ per surface: a dry slap on hard
courts, a muffled thud with grit on clay, a soft dull thump on grass.

Run: python3 scripts/build-tennis-sfx.py   (writes public/assets/audio/*.mp3 and updates manifest.json)
"""
import json, os, subprocess, tempfile, wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', 'audio')
rng = np.random.default_rng(7)


def t_axis(sec):
    return np.arange(int(SR * sec)) / SR


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def hp(x, fc):
    return x - onepole_lp(x, fc)


def band(x, lo, hi):
    return onepole_lp(hp(x, lo), hi)


def mode(t, f, decay, amp=1.0, glide=0.0, glide_t=0.01, phase=0.0):
    freq = f * (1 + glide * np.exp(-t / glide_t))
    ph = 2 * np.pi * np.cumsum(freq) / SR + phase
    return amp * np.sin(ph) * np.exp(-t / decay)


def reverb(x, length=0.45, decay=0.28, mix=0.12, predelay=0.018, lp=3500):
    t = t_axis(length)
    ir = rng.standard_normal(len(t)) * np.exp(-t / decay)
    ir = onepole_lp(ir, lp)
    ir[: int(predelay * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    n = len(x) + len(ir)
    wet = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[: n]
    y = np.zeros(n)
    y[: len(x)] += x
    return y + mix * wet * (np.max(np.abs(x)) / (np.max(np.abs(wet)) + 1e-9))


def finish(x, peak=0.89):
    # gentle fade-out and a soft limiter, then normalise
    fade = int(0.03 * SR)
    x[-fade:] *= np.linspace(1, 0, fade)
    return x / (np.max(np.abs(x)) + 1e-9) * peak


def court(x, wall=0.10, tail=0.05, decay=0.2):
    """Stadium: a few discrete echoes off the back walls and stands, then a short diffuse tail."""
    n = len(x) + int(0.16 * SR)
    y = np.zeros(n)
    y[: len(x)] = x
    dull = onepole_lp(onepole_lp(x, 2600), 2600)
    for ms, g in ((13, 1.0), (29, -0.7), (47, 0.55), (83, 0.35)):
        d = int(ms * (0.94 + 0.12 * rng.random()) * SR / 1000)
        y[d: d + len(x)] += dull * wall * g
    return reverb(y, length=0.3, mix=tail, decay=decay)


def level(x, loud=0.22):
    """Same loudness for every take (RMS of the first 60 ms), peaks rounded off by a soft limiter; silence trimmed."""
    head = x[: int(0.06 * SR)]
    x = np.tanh(x * loud / (np.sqrt(np.mean(head ** 2)) + 1e-9))
    end = np.nonzero(np.abs(x) > 0.002)[0][-1] + int(0.03 * SR)
    return finish(x[: min(len(x), end)].copy(), peak=0.80)


def jit(v, a=0.03):
    return v * (1 + a * (2 * rng.random() - 1))


def racket(power=0.7, brush=0.0, tone=430.0, ring=0.0, body=1.0, damp=1.0):
    """The game's own racket: a deep, round "tock".

    power  0..1 soft touch .. full swing (brighter felt bite, more frame and air)
    brush  0..1 strings sliding over the felt (top spin, slice)
    tone   pitch of the string bed; ring: how much it sings (sweet spot); body: frame and chest thump
    """
    t = t_axis(0.40)
    noise = lambda: rng.standard_normal(len(t))
    # 1. felt squashed on the strings: two very short bursts, 4-5 ms apart (ball lands, ball leaves)
    leave = jit(0.0046 - 0.0012 * power, 0.1)
    bite = band(noise(), 900, 3800 + 3200 * power)
    contact = bite * (np.exp(-t / 0.0024) + 0.7 * np.where(t > leave, np.exp(-(t - leave) / 0.0032), 0)) * (1.3 + 3.4 * power)
    # 2. string bed: inharmonic membrane, each mode a slightly detuned pair, pitch falling as the strings relax
    f0 = jit(tone)
    strings = np.zeros(len(t))
    for ratio, amp, dec in ((1.0, 1.0, 0.026), (1.59, 0.62, 0.019), (2.14, 0.42, 0.014), (2.92, 0.26, 0.010), (4.1, 0.15, 0.007)):
        f = jit(f0 * ratio, 0.012)
        d = dec * damp * (1 + 2.6 * ring)
        strings += mode(t, f, d, amp, glide=0.16 * power + 0.05, glide_t=0.006) + mode(t, f * 1.011, d * 0.8, amp * 0.5, glide=0.1, glide_t=0.006)
    # 3. hollow ball, 4. frame, 5. low push of air on the big hits
    ball = mode(t, jit(1080, 0.05), 0.010, 0.5 + 0.4 * power, glide=0.2, glide_t=0.003)
    frame = mode(t, jit(168), 0.030 + 0.012 * power, (0.4 + 0.3 * power) * body, glide=0.25, glide_t=0.010)
    push = mode(t, jit(78), 0.045, 0.4 * power ** 2 * body, glide=0.7, glide_t=0.016)
    # 6. brushed strings: a rising-falling zip that outlasts the hit
    env = (1 - np.exp(-t / 0.003)) * np.exp(-t / (0.012 + 0.034 * brush))
    zipp = band(noise(), 1300, 4200) * (0.65 + 0.35 * np.sin(2 * np.pi * (260 * t - 900 * t ** 2))) * env * 1.5 * brush
    x = contact + strings + ball + frame + push + zipp
    x = np.tanh(x * (0.5 + 0.25 * power))  # strings bottoming out: warm grit when hit hard
    x *= 1 - np.exp(-t / 0.00025)
    return level(court(x, wall=0.07 + 0.09 * power, tail=0.03 + 0.03 * power))


def sweet_spot():
    """Layer for a perfect hit: the string bed sings two notes a fifth apart over a tight punch."""
    t = t_axis(0.5)
    x = np.zeros(len(t))
    for f, a, d in ((660, 0.8, 0.10), (990, 0.6, 0.085), (1980, 0.18, 0.045)):
        x += mode(t, jit(f, 0.004), d, a, glide=0.05, glide_t=0.008) + mode(t, f * 1.006, d, a * 0.4)
    x += mode(t, 95, 0.05, 1.2, glide=0.8, glide_t=0.014)
    x *= 1 - np.exp(-t / 0.0012)
    return level(court(x, wall=0.12, tail=0.08), loud=0.22)


def swoosh(power):
    """Racket through the air: filtered noise that swells and drops in pitch."""
    n = int(SR * (0.26 - 0.08 * power))
    t = np.arange(n) / SR
    u = t / t[-1]
    src = rng.standard_normal(n)
    low, high = band(src, 250, 900), onepole_lp(band(src, 700, 1800 + 900 * power), 2600)
    env = np.sin(np.pi * u ** 0.75) ** 2.2
    x = (low * (0.5 + 0.5 * u) + high * (1 - 0.6 * u) * (0.5 + 0.6 * power)) * env
    return finish(x, peak=0.8)


def bounce(surface):
    t = t_axis(0.35)
    if surface == 'hard':
        x = (mode(t, 135 + 20 * rng.random(), 0.028, 1.0)
             + mode(t, 390 + 40 * rng.random(), 0.016, 0.55)
             + mode(t, 980, 0.006, 0.25)
             + band(rng.standard_normal(len(t)), 1200, 4000) * np.exp(-t / 0.0022) * 1.5)
        mix = 0.05
    elif surface == 'clay':
        grit = onepole_lp(onepole_lp(onepole_lp(hp(rng.standard_normal(len(t)), 120), 420), 500), 600) * np.exp(-t / 0.04) * 1.4
        grit *= 1 + 0.6 * np.sin(2 * np.pi * 37 * t)  # granular crunch
        x = (mode(t, 105 + 15 * rng.random(), 0.034, 1.0)
             + mode(t, 320, 0.012, 0.3)
             + grit
             + onepole_lp(band(rng.standard_normal(len(t)), 300, 700), 800) * np.exp(-t / 0.003) * 0.3)
        mix = 0.04
    elif surface == 'grass':
        x = (mode(t, 92 + 12 * rng.random(), 0.040, 1.0)
             + mode(t, 260, 0.014, 0.25)
             + onepole_lp(onepole_lp(rng.standard_normal(len(t)), 450), 600) * np.exp(-t / 0.02) * 0.35)
        mix = 0.03
    else:  # carpet, indoor: like hard but softer top and a bigger room
        x = (mode(t, 125 + 15 * rng.random(), 0.030, 1.0)
             + mode(t, 360, 0.014, 0.45)
             + band(rng.standard_normal(len(t)), 900, 2600) * np.exp(-t / 0.0025) * 0.5)
        mix = 0.1
    # the ball itself: a hollow rubber knock, clearer on firm courts
    knock = {'hard': 0.6, 'carpet': 0.45, 'clay': 0.3, 'grass': 0.2}[surface]
    x += knock * (mode(t, jit(560, 0.05), 0.012, 1.0, glide=0.22, glide_t=0.004) + mode(t, jit(1120, 0.05), 0.006, 0.4, glide=0.2, glide_t=0.003))
    x *= 1 - np.exp(-t / 0.0004)
    return level(reverb(x, length=0.3, mix=mix, decay=0.32 if surface == 'carpet' else 0.16), loud=0.22)


def write_mp3(name, x):
    x = np.concatenate([np.zeros(int(0.002 * SR)), x])  # a hair of silence: the encoder overshoots on a hard edge
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2')
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        tmp = f.name
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-codec:a', 'libmp3lame', '-b:a', '160k', os.path.join(OUT, name + '.mp3')], check=True)
    os.remove(tmp)


def main():
    made = {}
    for i in range(5):
        made[f'hit_flat{i}'] = racket(power=0.55 + 0.12 * rng.random(), brush=0.35, tone=430)
        made[f'hit_power{i}'] = racket(power=0.92, brush=0.22, tone=405, body=1.15)
    for i in range(3):
        made[f'hit_serve{i}'] = racket(power=1.0, brush=0.1, tone=455, body=1.3, damp=1.1)
        made[f'hit_smash{i}'] = racket(power=1.0, brush=0.0, tone=370, body=1.6, damp=1.15)
        made[f'hit_soft{i}'] = racket(power=0.12, brush=0.3, tone=385, body=0.8, damp=1.2)  # drop shot, lob
        made[f'hit_slice{i}'] = racket(power=0.32, brush=1.0, tone=400, body=0.7)
        made[f'hit_volley{i}'] = racket(power=0.42, brush=0.0, tone=500, body=0.9, damp=0.7)
        made[f'swing{i}'] = swoosh(0.25 + 0.35 * i)
        for s in ('hard', 'clay', 'grass', 'carpet'):
            made[f'bounce_{s}{i}'] = bounce(s)
    made['hit_sweet'] = sweet_spot()
    for name, x in made.items():
        write_mp3(name, x)
    mpath = os.path.join(OUT, 'manifest.json')
    manifest = json.load(open(mpath))
    for name in made:
        manifest[name] = f'assets/audio/{name}.mp3'
    json.dump(manifest, open(mpath, 'w'), indent=1)
    print('wrote', len(made), 'sounds')


if __name__ == '__main__':
    main()
