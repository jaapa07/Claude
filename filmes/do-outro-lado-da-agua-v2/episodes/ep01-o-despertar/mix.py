"""Ep. 1 — O Despertar: score + SFX + voices → out/mix.wav (run with the library .venv; PYTHONPATH must include engine/audio)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'audio'))
from mixlib import *
M = Mix(HERE); H, SH, L, DUR = M.H, M.SH, M.L, M.DUR
# music: the leitmotif opens on glockenspiel (the hook), lonely koto for the walk in the rain, mystery when the reflection talks,
# comic pizzicato for Juninho, night koto in the other world, the gold moment on harp + motif, tender close
M.motif(0.15, 'glockenspiel', g=.9)
M.japao(SH['S1'], SH['S3'] - .3, g=.55, step_=.9)
M.misterio(SH['S3'] - .2, SH['S5'], g=.8)
M.hit(H['jump'], .7)
M.brasil(SH['S5'], SH['S6'] + .3, g=.8)
M.japao(SH['S6'], SH['S7'] + .4, g=.9)
M.brasil(SH['S7'] + .3, SH['S8'], g=.7, mel=False)
M.ternura(SH['S8'] + .2, SH['S9'] + 1, g=.75)
M.run_up(H['gold'] - .1); M.motif(H['gold'] + .4, 'vibraphone', g=.8, B=.5)
M.motif_koto(H['write'] - .2, g=.8, B=.5)
M.brasil(SH['S10'] + .5, DUR, g=.75); M.motif(DUR - 6.2, 'glockenspiel', g=.8, B=.45)
music = M.finish_music()
# ambience: rain on the street until the gold moment, night crickets under the water, birds/street when it clears
M.bed(rain_bed(DUR + 1), [(0, .9), (H['crouch'], .9), (H['crouch'] + 3, 0), (DUR + 1, 0)], -33)
M.bed(crickets(DUR + 1), [(0, .3), (SH['S6'], .3), (SH['S6'] + .5, 1), (SH['S7'], 1), (SH['S7'] + .5, .3), (DUR + 1, .2)], -41, .3)
M.bed(street(DUR + 1), [(0, 0), (SH['S10'], 0), (SH['S10'] + 2, .7), (DUR + 1, .7)], -42)
x = train_run(10); M.sfx(x * np.minimum(1, np.minimum(t_(10) / 1.5, (10 - t_(10)) / 2.5))[:len(x)], H['train'] - 1, -30, .2)
M.sfx(train_horn(1.2), H['train'] + 2, -31, .3)
# foley
M.sfx(drip(), 0.05, -30); M.sfx(drip(.7), 1.2, -32)
for k in range(10): M.sfx(footstep(.8), SH['S1'] + .2 + k * .55, -34, -.1)
M.sfx(splash(.6), H['stop'], -30); M.sfx(blub(), H['stop'] + .25, -32)
M.sfx(whoosh(.4), H['jump'] - .1, -28); M.sfx(thump(.6), H['jump'] + .35, -30)
for k in range(6): M.sfx(footstep(1.), H['jun'] + k * .3, -31, .3)
M.sfx(boing(160, 420), L['L7']['at'] - .2, -31)
M.sfx(splash(.8), SH['S6'] - .1, -27); M.sfx(shimmer(1.6, .7), SH['S6'], -32)
M.sfx(splash(.7), SH['S7'] - .1, -28)
for k in range(8): M.sfx(clap(.5), H['dance'] + k * .37, -36, -.2)
M.sfx(drip(), H['gold'] - .2, -28); M.sfx(shimmer(3., 1.), H['gold'], -26); M.sfx(chime(880, 2.4), H['gold'], -30)
M.sfx(whoosh(.6), H['out'], -32)
for k in range(6): M.sfx(chime(2200 + 300 * k, .8, .5), H['write'] + k * .43, -35, .1)
M.master(music)
