"""Ep. 8 — O Dia em que Trocaram de Lugar: score + SFX + voices → out/mix.wav (run with the library .venv; PYTHONPATH must include engine/audio)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'audio'))
from mixlib import *
M = Mix(HERE); H, SH, L, DUR = M.H, M.SH, M.L, M.DUR
# music: the motif upside down on koto (Tomi wakes on the wrong side), mystery while he is dizzy, cheeky Brazil for Tomo's
# "bom dia" walk, mystery again at the glass, tender while they count, a run-up + hit into the spin, comic banter, a worried close
M.motif_koto(0.15, g=.85)
M.misterio(SH['S1'], SH['S2'] + .2, g=.75)
M.brasil(SH['S2'], SH['S4'] - .2, g=.85)
M.misterio(SH['S4'], SH['S6'], g=.85)
M.ternura(SH['S6'], H['spin'] - .3, g=.7)
M.run_up(H['spin'] - .9); M.hit(H['land'], .8)
M.motif(H['land'] + .3, 'vibraphone', g=.75, B=.45)
M.brasil(SH['S8'], SH['S9'] + .5, g=.6, mel=False)
M.misterio(SH['S9'] + .3, DUR - 5.5, g=.6)
M.motif(DUR - 6.2, 'glockenspiel', g=.7, B=.5)
music = M.finish_music()
# ambience: morning street above, crickets on the night side while we are down there, dry wind at the end
M.bed(street(DUR + 1), [(0, .5), (SH['S1'], .5), (SH['S1'] + .5, .1), (SH['S2'], .1), (SH['S2'] + .5, .7), (SH['S9'], .6), (DUR + 1, .2)], -42)
M.bed(crickets(DUR + 1), [(0, .5), (SH['S1'], .5), (SH['S1'] + .5, 1), (SH['S2'], 1), (SH['S2'] + .5, .2), (SH['S4'], .2), (SH['S4'] + .4, 1), (SH['S5'], 1), (SH['S5'] + .5, .2), (DUR + 1, .1)], -41, .3)
M.bed(wind(DUR + 1), [(0, 0), (SH['S9'], 0), (SH['S9'] + 2, .8), (DUR + 1, .8)], -40)
# foley
M.sfx(blub(), H['wake'] - .1, -31); M.sfx(boing(300, 140, .4), H['wake'], -33)
M.sfx(swirl(1.6, .6), H['dizzy'], -36)
for k in range(14): M.sfx(footstep(.8), SH['S2'] + .4 + k * .5, -35, -.1)
for h in ('jun', 'val', 'poste'): M.sfx(pop(), H[h] - .1, -34, .2)
M.sfx(ding(), H['poste'] + .3, -38, .4)
for k in range(3): M.sfx(clank(.8), H['knock'] + k * .5, -29); M.sfx(drip(.6), H['knock'] + k * .5 + .05, -36)
M.sfx(heart(), H['notice'] + .6, -32); M.sfx(heart(), H['notice'] + 1.4, -34)
for k in range(3): M.sfx(chime(1320 + 220 * k, .7, .6), L['L12']['at'] + k * (L['L12']['end'] - L['L12']['at']) / 3, -36)
M.sfx(swirl(1.8, 1.), H['spin'], -26); M.sfx(shimmer(2.2, .9), H['spin'] + .3, -30); M.sfx(whoosh(.8), H['spin'] + .6, -28)
M.sfx(thump(.8), H['land'], -28); M.sfx(splash(.7), H['land'] + .05, -30)
M.sfx(crack(.5), H['dry'] + .2, -34); M.sfx(crack(.4), H['dry'] + 2.2, -36)
M.master(music)
