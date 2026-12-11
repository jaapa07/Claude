"""Ep. 9 — A Água Está Desaparecendo: score + SFX + voices → out/mix.wav (run with the library .venv; PYTHONPATH must include engine/audio)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'audio'))
from mixlib import *
M = Mix(HERE); H, SH, L, DUR = M.H, M.SH, M.L, M.DUR
# music: the motif thin and slow on koto (drought), mystery under the cramped reflection, a driving run to the square,
# tenderness for Haru, the moon-through-the-hand on bowed vibraphone, the motif lighting the lantern, mystery at the passage,
# and a held, unresolved close (cliffhanger)
M.motif_koto(0.15, g=.7, B=.55)
M.misterio(SH['S1'], SH['S3'], g=.65)
M.brasil(SH['S3'], SH['S4'] + .3, g=.7, mel=False)
M.ternura(SH['S4'], SH['S6'] + .5, g=.75)
M.misterio(SH['S6'], SH['S7'], g=.7)
M.run_up(H['drop'] - .3, g=.7); M.motif(H['lit'] + .2, 'vibraphone', g=.75, B=.5)
M.misterio(SH['S8'], SH['S12'], g=.8)
M.hit(H['open'], .6)
M.ternura(SH['S12'], DUR, g=.6, B=.6)
music = M.finish_music()
# ambience: hot dry wind all day, cicada-like crickets thin out, the square quiet; dusk crickets from the lantern on
M.bed(wind(DUR + 1), [(0, .8), (SH['S7'], .8), (SH['S7'] + 2, .4), (DUR + 1, .3)], -38)
M.bed(street(DUR + 1), [(0, .3), (SH['S3'], .3), (SH['S4'], .15), (DUR + 1, .1)], -44)
M.bed(crickets(DUR + 1), [(0, .1), (SH['S7'], .1), (SH['S7'] + 2, .6), (DUR + 1, .7)], -42, .3)
# foley
M.sfx(crack(.4), H['shrink'] + .5, -36); M.sfx(drip(.5), 2.5, -36)
for k in range(10): M.sfx(footstep(.6), SH['S1'] + .3 + k * .55, -37, -.1)
for k in range(12): M.sfx(footstep(1.), H['run'] + .2 + k * .3, -32, -.15)
x = rain_bed(4, .5); M.sfx(lp(x, 2500) * np.minimum(1, t_(4) / .3)[:len(x)], H['pour'], -38, .2)
for k in range(4): M.sfx(drip(.5), H['pour'] + .4 + k * .8, -38, .1)
M.sfx(chime(1760, 1.6, .5), H['wave'], -38)
M.sfx(shimmer(1.8, .5), H['hand'], -36)
M.sfx(drip(), H['drop'], -28); M.sfx(chime(2200, 1.2), H['drop'] + .2, -34); M.sfx(shimmer(2.5, .9), H['lit'], -30)
M.sfx(crack(.6), H['drop'] + 1.2, -34)
M.sfx(swirl(2.5, .7), H['open'], -30); M.sfx(shimmer(3., .7), H['open'] + .2, -34)
M.sfx(heart(), H['choice'] + .5, -32); M.sfx(heart(), H['choice'] + 1.3, -33); M.sfx(heart(), H['choice'] + 2.1, -35)
M.master(music)
