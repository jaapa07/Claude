"""Ep. 3 — O Último Trem: score + SFX + voices → out/mix.wav (run with the library .venv; PYTHONPATH must include engine/audio)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'audio'))
from mixlib import *
M = Mix(HERE); H, SH, L, DUR = M.H, M.SH, M.L, M.DUR
# music: the hook on vibraphone at dusk, the night platform on koto, the emptying station as mystery, the last call stops the music
# (hit), the ticket banter on the Brazilian groove (light), the door opening is a harp run + shimmer, Juninho's panic is comic,
# the ticket reveal is the koto motif, and the closing whistle opens into the motif on glockenspiel
M.motif(0.2, 'vibraphone', g=.85, B=.45)
M.japao(SH['S1'] - .2, SH['S2'] + 1, g=.8)
M.misterio(SH['S2'], SH['S3'] + .4, g=.85)
M.hit(H['arrive'], .55)
M.brasil(SH['S4'], SH['S6'] - .2, g=.55, mel=False)
M.run_up(H['door'] - .2, g=.9); M.ternura(H['door'] + .6, SH['S7'] + 2, g=.7)
M.brasil(H['jun'] - .5, SH['S8'], g=.65)
M.misterio(SH['S8'], SH['S10'], g=.7)
M.motif_koto(H['reveal'] - .1, g=.85, B=.45)
M.brasil(SH['S11'], SH['S12'], g=.6)
M.ternura(SH['S12'] + 1, DUR, g=.75); M.motif(DUR - 6.2, 'glockenspiel', g=.8, B=.45)
music = M.finish_music()
# ambience: dusk street wind, the station's night (crickets), a long hum while the train waits
M.bed(wind(DUR + 1), [(0, .5), (DUR + 1, .5)], -44)
M.bed(street(DUR + 1), [(0, .5), (SH['S2'] + 4, .5), (SH['S2'] + 7, .1), (SH['S12'], .1), (SH['S12'] + 2, .4), (DUR + 1, .4)], -44)
M.bed(crickets(DUR + 1), [(0, .3), (SH['S1'], .8), (SH['S2'], .5), (DUR + 1, .5)], -42, .3)
M.bed(machine_hum(DUR + 1), [(0, 0), (H['arrive'], 0), (H['arrive'] + 1, .5), (H['whistle'] + 1, .5), (H['whistle'] + 4, 0), (DUR + 1, 0)], -46)
x = train_run(6); M.sfx(x * np.minimum(1, np.minimum(t_(6) / 1., (6 - t_(6)) / 2.))[:len(x)], 0, -32, .2)
x = train_run(4); M.sfx(x * np.minimum(1, (4 - t_(4)) / 3.)[:len(x)], H['arrive'] - 3.5, -30, -.2)
M.sfx(brakes(.6), H['arrive'] - .5, -34)
M.sfx(train_horn(1.4), H['whistle'], -28); x = train_run(8); M.sfx(x * np.minimum(1, t_(8) / 3.)[:len(x)] * np.minimum(1, (8 - t_(8)) / 2.)[:len(x)], H['whistle'] + 1, -32)
# foley
for k in range(10): M.sfx(footstep(.5), H['leave'] + .2 + k * .45, -40, (-1) ** k * .3)
M.sfx(beep(660, .2), H['leave'] + 5, -40); M.sfx(beep(880, .25), H['leave'] + 5.3, -40)
M.sfx(pop(), H['ticket'], -32); M.sfx(chime(2400, .6), H['ticket'] + .1, -36)
M.sfx(boing(300, 180, .5), H['shrug'] + .4, -36)
M.sfx(door_hiss(), H['door'], -30); M.sfx(shimmer(2.4, .8), H['door'] + .2, -30)
for k in range(7): M.sfx(footstep(1.), H['jun'] + k * .2, -31, .3)
M.sfx(splash(.6), H['push'] + .3, -30); M.sfx(blub(), H['push'] + .5, -33); M.sfx(drip(), H['grab'] + .5, -32); M.sfx(drip(.7), H['grab'] + 1.1, -34)
M.sfx(shimmer(1.4, .6), H['reveal'], -33)
for k in range(9): M.sfx(chime(1500 + 120 * abs(k - 4), .9, .5), H['lights'] + abs(k - 4) * .25, -38, (k - 4) * .1)
M.master(music)
