"""Ep. 5 — O Guarda-Chuva: score + SFX + voices → out/mix.wav (run with the library .venv; PYTHONPATH must include engine/audio)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'audio'))
from mixlib import *
M = Mix(HERE); H, SH, L, DUR = M.H, M.SH, M.L, M.DUR
# music: the motif opens on glockenspiel, koto for the rain that falls up, pizzicato for Juninho and the umbrella gag,
# everything stops with the rain (only a bowed mystery chord), harp tenderness for grandma's coin, a run-up to the machine
M.motif(0.2, 'glockenspiel', g=.85)
M.japao(SH['S1'] - .3, SH['S2'] + .6, g=.75, step_=.7)
M.brasil(SH['S2'] + .3, SH['S4'] - .2, g=.75)
M.japao(SH['S4'], SH['S5'], g=.7, step_=.55)
M.brasil(SH['S5'], H['splash'] - .2, g=.6, mel=False); M.hit(H['splash'], .5)
M.misterio(H['freeze'] - .3, SH['S8'], g=.85)
M.ternura(SH['S8'] - .2, SH['S9'] + .5, g=.75); M.motif_koto(L['L12']['at'] + .3, g=.7, B=.5)
M.run_up(H['go'] - .1); M.hit(H['lit'], .55); M.motif(H['lit'] + .3, 'vibraphone', g=.75, B=.45)
M.brasil(SH['S10'] + .4, DUR, g=.7); M.motif(DUR - 6.2, 'glockenspiel', g=.8, B=.45)
music = M.finish_music()
# ambience: rain everywhere until the freeze (then silence + a high ring), back when the drop shoots off; crickets below
fz = H['freeze']
M.bed(rain_bed(DUR + 1), [(0, .9), (fz, .9), (fz + 1.2, 0), (H['go'] + .3, 0), (H['go'] + 1.5, .85), (DUR + 1, .85)], -32)
M.bed(crickets(DUR + 1), [(0, .3), (SH['S1'], .3), (SH['S1'] + .5, .9), (SH['S2'], .3), (SH['S4'], .9), (SH['S5'], .3), (fz, .3), (fz + 1, 0), (H['go'], 0), (H['go'] + 1, .3), (DUR + 1, .3)], -42, .3)
M.bed(machine_hum(DUR + 1), [(0, 0), (H['lit'], 0), (H['lit'] + .5, .8), (DUR + 1, .8)], -40, .2)
# foley
M.sfx(drip(), 0.1, -30); M.sfx(drip(.7), 1.4, -32)
M.sfx(whoosh(.5), SH['S1'] + .1, -30); M.sfx(shimmer(1.2, .6), SH['S1'] + .2, -34)
for k in range(7): M.sfx(footstep(1.), H['jun'] + k * .28, -31, .3)
M.sfx(splash(.5), L['L3']['at'] + .2, -33, .3)
M.sfx(umbrella(), H['openA'], -27, -.1); M.sfx(umbrella(.8), H['openB'], -29, -.1); M.sfx(boing(220, 140, .4), H['openB'] + .2, -33)
for k in range(10): M.sfx(drip(.5), SH['S4'] + .3 + k * .37, -36, .1 * (k % 3 - 1))
M.sfx(splash(1.), H['splash'], -26); M.sfx(blub(), H['splash'] + .2, -30); M.sfx(blub(.7), H['splash'] + .9, -32)
M.sfx(drip(), fz - .25, -27); M.sfx(chime(2637, 3.), fz + .2, -33); M.sfx(shimmer(2.5, .6), fz + .5, -36)
M.sfx(whoosh(.4), H['flinch'] - .1, -31)
M.sfx(chime(1760, 2.), L['L11']['at'] + .4, -34); M.sfx(coin(.8), L['L11']['at'] + 1.2, -36)
for k in range(12): M.sfx(coin(.5), H['spin'] + k * (H['go'] - H['spin']) / 12, -38 + k * .4, .1)
M.sfx(whoosh(.8), H['go'], -27, .4); M.sfx(splash(.4), H['go'] + 1.1, -32, .5)
M.sfx(beep(660), H['lit'], -36, .4); M.sfx(beep(990), H['lit'] + .15, -36, .4)
for k in range(12): M.sfx(footstep(.8), H['run'] + .2 + k * .5, -35, .1)
M.master(music)
