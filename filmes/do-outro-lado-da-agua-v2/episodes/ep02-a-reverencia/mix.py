"""Ep. 2 — A Reverência: score + SFX + voices → out/mix.wav (run with the library .venv; PYTHONPATH must include engine/audio)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'audio'))
from mixlib import *
M = Mix(HERE); H, SH, L, DUR = M.H, M.SH, M.L, M.DUR
# music: the hook on glockenspiel, Tomo's lesson on koto (japao), the sneeze is a comic hit, the practice montage + Juninho
# on the Brazilian groove, the perfect bow gets the motif, Valdir's thank-you is tender, the laughing reflection is the groove
# again, and the impossible train is mystery → koto motif → tender close
M.motif(0.15, 'glockenspiel', g=.85)
M.japao(SH['S1'] - .3, SH['S4'], g=.7, step_=.8)
M.hit(H['snap'] + .05, .5); M.sad_trombone(L['L5']['end'] + .1)
M.brasil(SH['S4'], SH['S6'] + .2, g=.75)
M.run_up(H['bow'] - .3, g=.8); M.motif(H['bow'] + .3, 'vibraphone', g=.75, B=.45)
M.brasil(SH['S7'] + .2, SH['S8'], g=.55, mel=False)
M.ternura(SH['S8'], SH['S9'], g=.75)
M.brasil(SH['S9'], SH['S11'], g=.75)
M.misterio(SH['S11'], SH['S12'] + .5, g=.85)
M.motif_koto(SH['S12'] + .3, g=.85, B=.48)
M.ternura(L['L17']['end'] + .5, DUR, g=.7); M.motif(DUR - 6.2, 'glockenspiel', g=.75, B=.45)
music = M.finish_music()
# ambience: morning street + birds-ish (street bed), the bus engine while it's there, night crickets under the water
M.bed(street(DUR + 1), [(0, .6), (SH['S11'], .6), (SH['S12'], .2), (DUR + 1, .2)], -42)
M.bed(crickets(DUR + 1), [(0, .2), (SH['S9'], .2), (SH['S9'] + .5, .7), (SH['S10'], .2), (SH['S12'], .8), (DUR + 1, .8)], -42, .3)
eng = bus_engine(SH['S12'] - H['bus'] + 4)
M.bed(np.concatenate([np.zeros(int((H['bus'] - 3.5) * SR)), eng]), [(0, 0), (H['bus'] - 3.4, 0), (H['bus'] - 2, .8), (H['bus'] + .5, .45), (H['board'] + 1.5, .45), (H['board'] + 2.5, .85), (SH['S12'] - .3, .7), (SH['S12'] + .4, 0), (DUR + 1, 0)], -36)
x = train_run(10); M.sfx(x * np.minimum(1, np.minimum(t_(10) / 1.5, (10 - t_(10)) / 2.5))[:len(x)], H['train'] - 1.5, -31, -.2)
M.sfx(train_horn(1.2), SH['S12'] + 1, -32, .2)
# foley
M.sfx(drip(), .1, -32)
M.sfx(whoosh(.25), H['snap'], -27); M.sfx(boing(220, 600, .35), H['snap'] + .15, -30)
for k, dt in enumerate([.2, 3.1, 4.4, 4.8, 5.2, 5.6]): M.sfx(whoosh(.15), H['prac'] + dt, -36, -.1)
for k in range(8): M.sfx(footstep(.7), H['prac'] + 1.7 + k * .16, -36)
for k in range(6): M.sfx(thump(.35), H['jun'] + k * .35, -33, .3)
M.sfx(brakes(), H['bus'] - .6, -30, -.2); M.sfx(door_hiss(), H['bus'] + .4, -31, .1)
M.sfx(chime(1320, 1.8), H['bow'] + .9, -33)
for k in range(3): M.sfx(clap(.4), H['pockets'] + k * .6, -36, -.1)
M.sfx(chime(990, 1.4), H['vbow'] + .5, -34)
for k in range(4): M.sfx(footstep(.8), H['board'] + k * .25, -34)
M.sfx(door_hiss(), H['board'] + 1.2, -32, .1)
M.sfx(splash(.4), SH['S9'] - .1, -32); M.sfx(shimmer(1.2, .5), SH['S9'], -36)
M.sfx(shimmer(2.5, .8), H['train'] + .8, -32)
M.master(music)
