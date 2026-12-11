"""Ep. 4 — O Restaurante do Silêncio: score + SFX + voices → out/mix.wav (run with the library .venv; PYTHONPATH must include engine/audio)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'audio'))
from mixlib import *
M = Mix(HERE); H, SH, L, DUR = M.H, M.SH, M.L, M.DUR
# music: a hushed restaurant — the hook on vibraphone (soft), koto for the gossiping reflections, a tip-toe pizzicato groove for the
# waiter and the ordering, a comic hit when Tomi jumps up, near-silence around the empty bowl, the rain memory on harp + tender
# strings with the koto motif, and a dark mystery cue for the Shadow; the motif closes on glockenspiel
M.motif(0.2, 'vibraphone', g=.7, B=.48)
M.japao(SH['S1'] - .3, SH['S2'] + .5, g=.6)
M.brasil(SH['S2'], SH['S4'], g=.45, mel=False)
M.japao(SH['S4'] - .1, SH['S5'], g=.7, step_=.5)
M.hit(H['stand'], .45)
M.brasil(SH['S5'] + 1.5, SH['S6'] + 1, g=.4, mel=False)
M.run_up(H['rain'] - .2, g=.7); M.ternura(H['rain'] + .5, SH['S10'] + .5, g=.7)
M.motif_koto(H['steam'] + .2, g=.75, B=.5)
M.misterio(SH['S10'] + .5, SH['S12'] + 4, g=.85)
M.motif(H['take'] + .3, 'vibraphone', g=.6, B=.5)
M.ternura(DUR - 9, DUR, g=.55); M.motif(DUR - 6.2, 'glockenspiel', g=.7, B=.45)
music = M.finish_music()
# ambience: the restaurant's hush (soft room tone) up top; underneath, the reflections' chatter (crowd, filtered low); the night
# street outside; a soft rain bed only inside the bowl memory
M.bed(lp(crowd(SH['S10'] + 1, 1.), 1800), [(0, 0), (.6, .6), (SH['S5'] + 1, .6), (SH['S6'], .35), (SH['S7'], .1), (SH['S9'], .35), (SH['S10'], 0)], -40, .2)
M.bed(rain_bed(DUR + 1), [(0, 0), (H['rain'], 0), (H['rain'] + 2, .8), (SH['S8'] + .5, .5), (SH['S9'] + 1, 0), (DUR + 1, 0)], -36)
M.bed(wind(DUR + 1), [(0, 0), (SH['S10'], 0), (SH['S10'] + 1.5, .6), (DUR + 1, .6)], -42)
M.bed(crickets(DUR + 1), [(0, 0), (SH['S10'], 0), (SH['S10'] + 2, .6), (DUR + 1, .6)], -44, .3)
# foley
M.sfx(clank(.3), 1.0, -42, -.3); M.sfx(clank(.3), 2.7, -44, .3)
for k in range(6): M.sfx(footstep(.5), SH['S2'] + k * .45, -38, -.2)
M.sfx(bp(noise(.5), 2500, 7000) * np.exp(-t_(.5) / .15), H['psiu'] + .1, -34)   # "psst"
for k in range(8): M.sfx(footstep(.5), H['seat'] + .3 + k * .42, -38)
M.sfx(pop(), H['point'] + .3, -36)
M.sfx(thump(.6), H['stand'], -30); M.sfx(whoosh(.3), H['stand'] - .05, -32)
M.sfx(bp(noise(.7), 2500, 7000) * np.exp(-t_(.7) / .2), H['stand'] + 1.0, -36, .4)   # a diner hushes
for k in range(5): M.sfx(footstep(.5), SH['S6'] + .3 + k * .42, -38, .3)
M.sfx(clank(.6), H['down'] + .2, -32)
for k in range(10): M.sfx(drip(.5), H['rain'] + .8 + k * .37, -38, .05 * (k % 3 - 1))
M.sfx(shimmer(1.6, .5), H['steam'], -36)
M.sfx(bp(noise(1.), 200, 900) * np.minimum(1, t_(1.) / .3) * np.exp(-t_(1.) / .5), H['sip'] + .6, -38)
M.sfx(door_hiss(.6), H['out'], -36); M.sfx(creak(), H['out'] - .2, -36)
M.sfx(heart(), at := L['L14']['at'] + 1.4, -34); M.sfx(heart(), at + .9, -36)
M.sfx(whoosh(.4), H['offer'], -34); M.sfx(umbrella(.8), H['take'], -32)
M.sfx(swirl(2.5, .6), H['take'] + 1.6, -38)
M.master(music)
