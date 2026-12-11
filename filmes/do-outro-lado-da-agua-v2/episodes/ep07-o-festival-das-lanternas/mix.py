"""Ep. 7 — O Festival das Lanternas: score + SFX + voices → out/mix.wav (run with the library .venv; PYTHONPATH must include engine/audio)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine', 'audio'))
from mixlib import *
M = Mix(HERE); H, SH, L, DUR = M.H, M.SH, M.L, M.DUR
# music: the motif on celesta for the lantern that knows his name, forró-ish festa above and taiko matsuri below (they
# trade places with the camera), a sad koto for the dark lantern, harp for the memory, the motif in gold when it lights,
# and the mystery drone + swirl for the cliffhanger
M.motif(0.2, 'celesta', g=.8)
M.festa(SH['S1'], SH['S2'] + 3, g=.8)
M.matsuri(SH['S2'] + 3, SH['S3'] + .2, g=.7)
M.festa(SH['S3'], SH['S4'], g=.9)
M.matsuri(SH['S4'], SH['S5'], g=.45)
M.japao(SH['S5'], SH['S7'], g=.7, step_=.9)
M.ternura(SH['S7'] - .2, SH['S8'], g=.75)
M.brasil(SH['S8'], SH['S9'], g=.65, mel=False)
M.run_up(H['light'] - .1); M.motif(H['light'] + .3, 'vibraphone', g=.85, B=.5); M.ternura(H['light'] + .3, SH['S10'], g=.6)
M.misterio(SH['S10'], DUR, g=.95); M.hit(H['whirl'], .6); M.hit(H['spin'], .7)
music = M.finish_music()
# ambience: the fair crowd + bonfire crackle above, crickets + distant crowd below; the swirl takes over at the end
M.bed(crowd(DUR + 1), [(0, .5), (SH['S5'], .5), (SH['S5'] + 1, .2), (SH['S8'], .2), (SH['S8'] + .5, .45), (SH['S10'], .45), (H['spin'], .15), (DUR + 1, .1)], -38)
M.bed(crickets(DUR + 1), [(0, .3), (SH['S4'], .3), (SH['S4'] + .5, .8), (SH['S6'], .8), (SH['S6'] + .5, .3), (DUR + 1, .3)], -42, .3)
M.bed(wind(DUR + 1), [(0, .2), (H['whirl'], .2), (H['spin'] + 2, 1.), (DUR + 1, 1.)], -38)
M.sfx(swirl(DUR - H['whirl']), H['whirl'], -28)
# foley
M.sfx(shimmer(2., .6), 0.3, -34)
for k in range(5): M.sfx(footstep(.9), SH['S1'] + .1 + k * .25, -32, .3)
M.sfx(whoosh(.3), H['point'], -32, .3)
for k in range(6): M.sfx(firework(.5), SH['S2'] + 1 + k * 1.3, -40, -.4 + .16 * k)
for k in range(10): M.sfx(clap(.5), H['dance'] + k * .35, -36, -.2)
M.sfx(blub(.5), SH['S5'] + .2, -36)
for k in range(5): M.sfx(clank(.3), H['shake'] + k * .2, -40, .1)
for k in range(7): M.sfx(drip(.5), H['whisper'] + k * .7, -36, .1)
M.sfx(boing(300, 160, .5), H['turn'] + .1, -36, .3)
M.sfx(shimmer(3., 1.), H['light'], -27); M.sfx(chime(1318, 2.4), H['light'] + .1, -31); M.sfx(heart(.6), L['L13']['at'] + .2, -38)
M.sfx(rumble(3.), H['whirl'], -31); M.sfx(rumble(4.), H['spin'], -29)
M.master(music)
