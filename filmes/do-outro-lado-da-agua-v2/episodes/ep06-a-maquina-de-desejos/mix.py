"""Ep. 6 — A Máquina de Desejos: score + SFX + voices → out/mix.wav (run with the library .venv; PYTHONPATH must include engine/audio)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'audio'))
from mixlib import *
M = Mix(HERE); H, SH, L, DUR = M.H, M.SH, M.L, M.DUR
# music: mystery for the machine that wakes up, pizzicato for Juninho's chocolate, koto for the reflection's choice,
# a comic hit on the shudder, then the memory — harp + the motif on koto under the water, and a tender flight at the end
M.misterio(0, SH['S2'] + .5, g=.7)
M.motif(H['wake'] + .5, 'celesta', g=.7, B=.45)
M.brasil(SH['S2'], SH['S3'], g=.7, mel=False)
M.japao(SH['S4'] - .2, SH['S6'], g=.75, step_=.6)
M.hit(H['shake'], .55); M.hit(H['drop'], .4)
M.misterio(SH['S7'] - .3, H['light'] + .5, g=.7)
M.run_up(H['light'] - .1); M.ternura(H['light'] + .3, SH['S10'] + 1, g=.75)
M.motif_koto(SH['S8'] + .6, g=.85, B=.48)
M.flute_line(SH['S9'] + .4, [('F#5', 2), ('E5', 1), ('D5', 3), ('B4', 2), ('A4', 4)], g=.7, B=.55)
M.ternura(H['fly'] - .2, DUR, g=.7, B=.55); M.motif(H['fly'] + 1.2, 'vibraphone', g=.75, B=.5); M.motif(DUR - 6.2, 'glockenspiel', g=.8, B=.45)
music = M.finish_music()
# ambience: dusk street (wind + street), the machine hums once awake, the festival crowd + crickets in the memory
M.bed(street(DUR + 1), [(0, .6), (SH['S8'], .6), (SH['S8'] + 1, 0), (SH['S9'], 0), (SH['S9'] + 1, .5), (DUR + 1, .5)], -42)
M.bed(wind(DUR + 1), [(0, .4), (H['fly'], .4), (H['fly'] + 2, .9), (DUR + 1, .7)], -40)
M.bed(machine_hum(DUR + 1), [(0, .2), (H['wake'], .2), (H['wake'] + .4, 1), (SH['S8'], 1), (SH['S8'] + 1, 0), (SH['S9'], 0), (SH['S9'] + 1, .7), (DUR + 1, .5)], -38, .2)
x = crowd(SH['S9'] - SH['S8'] + 1); M.sfx(x, SH['S8'], -36, -.2); M.bed(crickets(DUR + 1), [(0, 0), (SH['S8'], 0), (SH['S8'] + 1, .8), (SH['S9'], .8), (SH['S9'] + 1, 0), (DUR + 1, 0)], -42, .3)
# foley
for k in range(4): M.sfx(beep(440 + 220 * k, .08), H['wake'] + k * .12, -36, .2)
M.sfx(clank(.5), H['wake'] + .6, -34, .2)
for k in range(5): M.sfx(footstep(.7), SH['S1'] + .3 + k * .45, -36, -.3 + .15 * k)
for k in range(4): M.sfx(thump(.4), H['press'] + .2 + k * .22, -33, .2)
M.sfx(coin(), H['coin'], -32, .1); M.sfx(clank(.7), H['clink'], -30, .2); M.sfx(coin(.8), H['clink'] + .05, -31, .2); M.sfx(shimmer(1.2, .6), H['clink'] + .2, -35)
M.sfx(clap(.6), SH['S4'] + .3, -34); M.sfx(clap(.5), SH['S4'] + .5, -35)
M.sfx(beep(1320), H['push'], -32, .2); M.sfx(chime(1760, 1.2), H['pick'], -36, .2)
M.sfx(rumble(H['drop'] - H['shake']), H['shake'], -29, .1)
for k in range(6): M.sfx(beep([880, 660, 990, 550, 1100, 770][k], .1), H['shake'] + .2 + k * .3, -33, .2)
M.sfx(clank(1.), H['drop'], -27, .1); M.sfx(thump(.7), H['drop'] + .05, -30)
M.sfx(creak(.6), H['grab'], -36)
M.sfx(shimmer(2.5, 1.), H['light'], -27); M.sfx(chime(1318, 2.4), H['light'] + .1, -31)
M.sfx(whoosh(1.), SH['S8'] - .3, -32); M.sfx(shimmer(2., .6), SH['S8'], -34)
M.sfx(whoosh(1.2), H['fly'], -30, .2); M.sfx(shimmer(3., .7), H['fly'] + .3, -33, .3)
M.master(music)
