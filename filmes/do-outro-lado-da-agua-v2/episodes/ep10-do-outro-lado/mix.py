"""Ep. 10 — Do Outro Lado (finale): score + SFX + voices → out/mix.wav (run with the library .venv; PYTHONPATH must include engine/audio)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'audio'))
from mixlib import *
M = Mix(HERE); H, SH, L, DUR = M.H, M.SH, M.L, M.DUR
# music: picks up the cliffhanger (mystery), the motif on koto as Tomo says goodbye, tender resolve as Tomi refuses the choice,
# a run-up + hit into the split, the motif in full on vibraphone, then festa: Brazil and Japan at once in the double rain,
# a quiet tender goodbye, and the leitmotif one last time with a comic sting on "Às vezes".
M.misterio(0, SH['S1'] + .2, g=.65)
M.motif_koto(SH['S1'] + .3, g=.75, B=.55)
M.ternura(SH['S2'], H['split'] - 1, g=.75)
M.run_up(H['split'] - .8); M.hit(H['split'], .9)
M.motif(H['split'] + .5, 'vibraphone', g=.85, B=.45)
M.brasil(SH['S7'], SH['S10'], g=.85)
M.matsuri(SH['S7'] + 2, SH['S10'], g=.45)
M.ternura(SH['S10'], SH['S12'] + .5, g=.75)
M.brasil(SH['S12'] + .3, DUR, g=.6, mel=False)
M.motif(H['wave1'] - .2, 'glockenspiel', g=.8, B=.42)
M.motif_koto(DUR - 6.4, g=.8, B=.5)
music = M.finish_music()
# ambience: dusk crickets, then rain on both sides (doubled, panned) with a happy crowd, then a sunny street at the end
M.bed(crickets(DUR + 1), [(0, .6), (H['rain'], .6), (H['rain'] + 2, .2), (SH['S12'], .1), (DUR + 1, .1)], -42, .3)
M.bed(rain_bed(DUR + 1), [(0, 0), (H['rain'] - .5, 0), (H['rain'] + 1.5, 1), (SH['S12'], 1), (SH['S12'] + 1.5, 0), (DUR + 1, 0)], -32, -.4)
M.bed(rain_bed(DUR + 1, .8)[::-1].copy(), [(0, 0), (H['rain'] - .5, 0), (H['rain'] + 1.5, .8), (SH['S12'], .8), (SH['S12'] + 1.5, 0), (DUR + 1, 0)], -35, .4)
M.bed(street(DUR + 1), [(0, 0), (SH['S12'], 0), (SH['S12'] + 1.5, .7), (DUR + 1, .7)], -42)
M.sfx(crowd(4., .8), SH['S8'] + .2, -38, .2); M.sfx(crowd(4., .8), SH['S9'] + .2, -38, -.2)
# foley
M.sfx(shimmer(2., .4), 0.2, -38)
M.sfx(thump(.4), H['place'], -34); M.sfx(chime(1320, 1.8, .7), H['place'] + .05, -32)
for k in range(6): M.sfx(footstep(1.), H['jun'] + k * .28, -32, .3)
M.sfx(heart(), H['reach'] + .4, -34); M.sfx(heart(), H['reach'] + 1.2, -34)
M.sfx(chime(1760, 2.), H['touch'], -30)
M.sfx(whoosh(1.), H['split'] - .1, -26); M.sfx(shimmer(4., 1.), H['split'], -26); M.sfx(splash(1.), H['split'] + .2, -28)
M.sfx(thump(1.), H['split'] + .05, -26)
for k in range(10): M.sfx(clap(.5), SH['S9'] + .3 + k * .37, -37, .1)
M.sfx(chime(1760, 1.4, .6), H['wave1'] + .1, -36); M.sfx(boing(420, 180, .5), H['gag'] + .1, -32)
M.master(music)
