#!/usr/bin/env python3
"""As músicas do jogo. Um tema só (a quarta que sobe, A–D, e a descida até o lá) aparece em todas:
calmo na exploração, quebrado no piano triste, rápido no combate e escurecido no chefe.

python3 tools/audio/musica.py [exploracao triste combate chefe]
"""
import sys
import numpy as np
from som import *

# o tema: oito compassos
TEMA = 'A4:1.5 D5:.5 F5:1 E5:1 | D5:1.5 C5:.5 A4:2 | G4:1.5 C5:.5 E5:1 D5:1 | C5:1.5 A4:.5 G4:2 | A4:1.5 D5:.5 F5:1 G5:1 | A5:2 G5:.5 F5:.5 E5:1 | F5:1 E5:.5 D5:.5 C5:1 D5:1 | D5:1.5 E5:.5 C#5:2'
# acordes do tema: baixo e abertura
ACORDES = [('D2', 'A2 D3 F3 C4 E4'), ('Bb1', 'F2 Bb2 D3 A3 D4'), ('F2', 'C3 F3 A3 C4 G4'), ('E2', 'C3 G3 C4 D4 G4'), ('G2', 'D3 G3 Bb3 D4 F4'), ('F2', 'D3 A3 D4 F4 A4'), ('Bb1', 'F2 D3 F3 A3 D4'), ('A1', 'E2 A2 D3 E3 A3')]
FIM_A = ('A1', 'E2 A2 C#3 E3 A3')
# as mesmas harmonias para notas longas, sem segundas menores contra a melodia
LONGOS = [('D2', 'A2 D3 F3 A3 D4'), ('Bb1', 'F2 D3 F3 A3 D4'), ('F2', 'C3 F3 A3 C4 G4'), ('E2', 'C3 G3 C4 E4 G4'), ('G2', 'D3 G3 Bb3 D4 F4'), ('F2', 'D3 A3 D4 F4 A4'), ('Bb1', 'F2 D3 F3 A3 D4'), ('A1', 'E2 A2 D3 E3 A3')]


def dedilha(p, canal, compasso, acorde, desenho, vel=52, cada=0.5):
    """Acorde quebrado: números escolhem as notas (0 = baixo)."""
    baixo, resto = acorde; l = [baixo] + resto.split()
    for i, k in enumerate(desenho):
        if k == '.': continue
        q = min(int(k), len(l) - 1); p.poe(canal, (compasso - 1) * 4 + i * cada, cada * 1.6, l[q], vel + (9 if i == 0 else 3 if i % 4 == 0 else 0))


def acorde(p, canal, compasso, ac, dur=4, vel=60, de=0, com_baixo=False, t=0.0): p.poe(canal, (compasso - 1) * 4 + t, dur, ([ac[0]] if com_baixo else []) + ac[1].split()[de:], vel, 0.98)


def tapete(p, canal, compasso, i, vel, de=1):
    """As cordas do compasso `i` do tema; no último, a quarta suspensa resolve no meio."""
    if i < 7: acorde(p, canal, compasso, LONGOS[i], 4, vel, de)
    else: acorde(p, canal, compasso, LONGOS[7], 2, vel, de); acorde(p, canal, compasso, FIM_A, 2, vel - 4, de, t=2)


def exploracao():
    p = Peca(80, 32, 3)
    p.canal('piano', 'piano', 104, 58, 55); p.canal('mao', 'piano', 88, 52, 55); p.canal('flauta', 'flauta', 96, 74, 70); p.canal('cordas', 'cordas', 74, 64, 70); p.canal('violino', 'cordas2', 78, 44, 70); p.canal('cello', 'violoncelo', 84, 82, 60)
    p.canal('harpa', 'harpa', 84, 90, 60); p.canal('koto', 'koto', 92, 40, 55); p.canal('shaku', 'shakuhachi', 88, 76, 80); p.canal('taiko', 'taiko', 74, 64, 60); p.canal('baixo', 'pizz', 86, 60, 40)
    # A: o piano sozinho, a vila em silêncio
    p.linha('piano', 1, TEMA, 74, acento=5)
    for i in range(8): dedilha(p, 'mao', 1 + i, ACORDES[i], '02132431' if i % 2 == 0 else ('02143241' if i < 7 else '0214....'), 44)
    dedilha(p, 'mao', 8, FIM_A, '....3241', 44)
    for i in range(4, 8): tapete(p, 'cordas', 1 + i, i, 46)
    p.onda('cordas', 11, [(16, 40), (24, 92), (31.8, 70)])
    # B: a flauta conta para onde ele vai
    B = [('Bb1', 'F2 D3 F3 Bb3 D4'), ('C2', 'G2 E3 G3 C4 E4'), ('D2', 'A2 F3 A3 C4 F4'), ('A1', 'E2 C3 G3 A3 E4'), ('Bb1', 'F2 D3 F3 D4 F4'), ('A1', 'F2 C3 F3 A3 C4'), ('G1', 'D2 Bb2 F3 G3 D4'), ('A1', 'E2 D3 E3 A3 D4')]
    p.linha('flauta', 9, 'F5:2 D5:1 F5:1 | G5:2 E5:1 G5:1 | A5:3 G5:.5 F5:.5 | E5:2 C5:1 E5:1 | D5:1 F5:1 Bb5:1.5 A5:.5 | A5:2 F5:1 C5:1 | D5:1 G5:1 F5:1 D5:1 | E5:2.5 D5:.5 C#5:1', 78, 0.99)
    p.onda('flauta', 11, [(32, 78), (42, 112), (48, 88), (53, 118), (64, 74)])
    for i in range(8):
        dedilha(p, 'mao', 9 + i, B[i], '02143234' if i < 7 else '021432..', 46); acorde(p, 'cordas', 9 + i, B[i], 4 if i < 7 else 3, 50, 1); p.poe('baixo', (8 + i) * 4, 1, B[i][0], 60); p.poe('baixo', (8 + i) * 4 + 2.5, 0.5, B[i][0], 46)
        if i % 2: p.poe('harpa', (8 + i) * 4 + 3, 1, [nota(B[i][1].split()[k]) + 12 for k in (2, 3, 4)] if i < 7 else ['E4', 'A4', 'C#5'], 46)
    p.poe('cordas', 63, 1, ['E2', 'C#3', 'E3', 'A3'], 46); p.poe('mao', 63, 1, ['C#3', 'E3'], 40)
    p.onda('cordas', 11, [(32, 70), (44, 100), (54, 108), (63.8, 66)])
    # C: koto e shakuhachi, a escala antiga da vila (D Eb G A Bb)
    p.linha('shaku', 17, 'A5:3 Bb5:.5 A5:.5 | G5:2 Eb5:1 G5:1 | A5:1.5 G5:.5 D5:2 | -:4 | G5:2 A5:1 Bb5:1 | A5:1.5 G5:.5 Eb5:2 | D5:4 | -:4', 74, 1.0)
    p.onda('shaku', 11, [(64, 60), (67, 112), (72, 80), (78, 104), (80, 50), (81, 70), (86, 116), (90, 78), (95, 30)])
    k1 = 'D4:.5 A4:.5 D5:.5 Eb5:.5 D5:.5 A4:.5 G4:.5 A4:.5'; k2 = 'D4:.5 G4:.5 Bb4:.5 Eb5:.5 D5:.5 Bb4:.5 A4:.5 G4:.5'; k3 = 'D4:.5 A4:.5 D5:1 A4:.25 Bb4:.25 D5:.5 Eb5:.5 G5:.5'; k4 = 'A5:1 G5:.5 Eb5:.5 D5:1 A4:1'
    p.linha('koto', 17, ' | '.join([k1, k2, k1, k3, k2, k2, k1, k4]), 70, 1.3, acento=10)
    CC = [('D2', 'A2 D3 A3 D4'), ('C2', 'G2 Eb3 G3 Bb3'), ('D2', 'A2 D3 A3 D4'), ('D2', 'A2 D3 A3 D4'), ('D2', 'G2 D3 G3 Bb3'), ('C2', 'G2 Eb3 G3 Bb3'), ('D2', 'A2 D3 A3 D4'), ('A1', 'E2 A2 D3 E3')]
    for i in range(8): acorde(p, 'cordas', 17 + i, CC[i], 4, 42, 0, True); p.poe('taiko', (16 + i) * 4, 1, 'D2', 50); p.poe('taiko', (16 + i) * 4 + 2.5, 0.5, 'A2', 34)
    p.onda('cordas', 11, [(64, 60), (76, 74), (88, 84), (95.8, 96)]); p.linha('harpa', 24, 'E3:.25 A3:.25 D4:.25 E4:.25 A4:.25 D5:.25 E5:.25 A5:.25 -:2', 52, 2.0); p.poe('piano', 94, 2, ['E5', 'A4'], 50)
    # A de novo: todo mundo junto
    p.linha('flauta', 25, TEMA, 84, 0.99, 1); p.linha('violino', 25, TEMA, 76, 0.99); p.linha('piano', 25, TEMA, 62, acento=4)
    p.linha('cello', 25, 'D3:2 A3:2 | D4:3 C4:1 | A3:2 C4:2 | G3:2 E3:2 | Bb3:2 D4:2 | A3:3 G3:1 | F3:2 D3:2 | E3:2 C#3:2', 78, 1.0)
    for i in range(8): dedilha(p, 'harpa', 25 + i, ACORDES[i] if i < 7 else FIM_A, '02143542', 54); tapete(p, 'cordas', 25 + i, i, 56, 0); p.poe('baixo', (24 + i) * 4, 1, ACORDES[i][0], 72); p.poe('baixo', (24 + i) * 4 + 2, 1, ACORDES[i][0], 56); p.poe('taiko', (24 + i) * 4, 1, 'D2', 56); p.poe('taiko', (24 + i) * 4 + 1.5, 0.5, 'A2', 34); p.poe('taiko', (24 + i) * 4 + 3, 0.5, 'D2', 42)
    p.onda('violino', 11, [(96, 66), (110, 104), (118, 122), (127.5, 58)]); p.onda('flauta', 11, [(96, 84), (116, 122), (127.5, 66)]); p.onda('cordas', 11, [(96, 88), (116, 112), (127.8, 40)]); p.onda('cello', 11, [(96, 90), (116, 118), (127.8, 60)])
    p.pedal('piano', 1, 32); p.pedal('mao', 1, 32); p.pedal('harpa', 1, 32)
    x = p.toca(sala=0.78, eco=0.62); return p.laco(prateleira(prateleira(filtra(x, 'highpass', 32), 6500, 2.0), 160, -1.0, False)), -18.5


def triste():
    p = Peca(58, 16, 11); p.canal('piano', 'piano', 110, 60, 70); p.canal('mao', 'piano', 92, 56, 70); p.canal('cordas', 'cordas2', 62, 64, 80); p.canal('cello', 'violoncelo', 74, 78, 70)
    H = [('D2', 'A2 F3 A3 E4'), ('C#2', 'A2 F3 A3 E4'), ('C2', 'A2 F3 A3 D4'), ('B1', 'G2 D3 G3 B3'), ('Bb1', 'F2 D3 A3 D4'), ('A1', 'F2 C3 F3 A3'), ('G1', 'D2 Bb2 F3 A3'), ('A1', 'E2 C#3 G3 A3')]
    p.linha('piano', 1, '-:.5 A4:1 D5:.5 E5:2 | F5:1.5 E5:.5 C#5:2 | A4:1.5 D5:.5 G5:1 F5:1 | E5:1.5 D5:.5 B4:2 | A4:1 D5:1 F5:2 | E5:1.5 C5:.5 A4:2 | Bb4:1 A4:1 G4:1 F4:1 | E4:1 G4:1 A4:1 C#5:1', 66, 1.02)
    p.linha('piano', 9, TEMA.replace('D5:1.5 E5:.5 C#5:2', 'E5:3 -:1'), 72, 1.02)
    for i in range(8): dedilha(p, 'mao', 1 + i, H[i], '0231.23.', 40); dedilha(p, 'mao', 9 + i, ACORDES[i], '02314232', 46); acorde(p, 'cordas', 9 + i, LONGOS[i], 4, 48, 1)
    p.linha('cello', 13, 'D3:2 Bb3:2 | A3:3 G3:1 | F3:2 D3:2 | E3:4', 62, 1.0); p.onda('cordas', 11, [(32, 30), (44, 82), (54, 104), (63.8, 24)]); p.onda('cello', 11, [(48, 50), (54, 110), (63.8, 30)]); p.pedal('piano', 1, 16); p.pedal('mao', 1, 16)
    x = p.toca(sala=0.86, eco=0.75); return p.laco(prateleira(filtra(x, 'highpass', 30), 7000, 1.0)), -21.0


# golpes de percussão: letra -> (nota, força)
TAIKO = {'X': (['D2', 'D1'], 1.0), 'o': ('A2', 0.62), 'x': ('E3', 0.46), 'K': (['G2', 'D2'], 0.9)}
BAT = {'C': (49, 0.95), 'c': (57, 0.62), 'B': (36, 1.0), 's': (38, 0.45), 'S': (38, 0.9), 'r': (40, 0.5)}


def combate():
    p = Peca(150, 32, 5)
    p.canal('taiko', 'taiko', 122, 64, 45); p.canal('taiko2', 'taiko', 100, 40, 45); p.canal('bat', 'bateria', 96, 64, 45); p.canal('baixo', 'contrabaixo', 104, 58, 25); p.canal('ost', 'cordas', 92, 48, 30); p.canal('sham', 'shamisen', 98, 84, 35)
    p.canal('trompa', 'trompa', 104, 74, 55); p.canal('metais', 'metais', 88, 54, 45); p.canal('viol', 'cordas2', 92, 40, 45); p.canal('coro', 'coro', 80, 64, 65); p.canal('shaku', 'shakuhachi', 100, 80, 70); p.canal('timp', 'timpano', 100, 64, 45); p.canal('tromp', 'trompete', 84, 60, 50)
    G1, G2, G3 = 'X..o..X.o.X.o.xx', 'X..o..X.X.o.Xoxo', 'X.xoX.xoXoxoXXoo'
    def ost(c, raiz, vel=78):                                                                 # a corrida das cordas graves
        r = nota(raiz)
        for i, d in enumerate([0, 0, 7, 0, 0, 10, 0, 8]): p.poe('ost', (c - 1) * 4 + i * 0.5, 0.42, [r + d + 12, r + d], vel + (14 if i in (0, 3, 6) else 0), 0.62); p.poe('baixo', (c - 1) * 4 + i * 0.5, 0.42, r + (d if i in (2, 5, 7) else 0), vel + (12 if i in (0, 3, 6) else -4), 0.7)
    RA, RB = 'D5:.5 D5:.25 Eb5:.25 D5:.5 Bb4:.5 A4:.5 G4:.5 A4:1', 'A4:.5 Bb4:.5 D5:.5 Eb5:.5 D5:.25 Bb4:.25 A4:.5 G4:1'; RC = 'D5:.25 Eb5:.25 D5:.5 G5:.5 Eb5:.5 D5:.5 Bb4:.5 A4:1'
    # 1 a 8: tambores, cordas graves e shamisen
    for i, r in enumerate(['D2', 'D2', 'D2', 'C2', 'D2', 'D2', 'Eb2', 'A1']): ost(1 + i, r)
    p.linha('sham', 1, ' | '.join([RA, RB, RA, RC, RA, RB, RC, 'A4:.5 A4:.5 Bb4:.5 A4:.5 G4:.5 E4:.5 A4:1']), 92, 0.9, acento=12); p.grade('taiko', 1, G1 + G2, TAIKO, 104, vezes=4); p.grade('bat', 1, 'C...............', BAT, 104)
    # 9 a 16: a trompa chama
    for i, r in enumerate(['D2', 'A1', 'Bb1', 'C2', 'D2', 'G1', 'Eb2', 'A1']): ost(9 + i, r, 82)
    M = 'A3:1.5 D4:.5 F4:2 | E4:1 D4:1 C4:1 A3:1 | Bb3:1.5 D4:.5 F4:2 | G4:1 F4:1 E4:1 C4:1 | D4:1.5 F4:.5 A4:2 | Bb4:1 A4:1 G4:1 F4:1 | Eb4:2 G4:1 Bb4:1 | A4:3 -:1'
    p.linha('trompa', 9, M, 100, 0.95, acento=8); p.linha('metais', 9, M, 70, 0.9, -1); p.grade('taiko', 9, G1 + G2, TAIKO, 108, vezes=4); p.grade('bat', 9, 'C...............' + '................' * 3, BAT, 108, vezes=2)
    for i, a in enumerate(['D4 F4 A4', 'C4 E4 A4', 'D4 F4 Bb4', 'E4 G4 C5', 'D4 F4 A4', 'D4 G4 Bb4', 'Eb4 G4 Bb4', 'C#4 E4 A4']): p.poe('coro', (8 + i) * 4, 4, a.split(), 62, 0.97)
    p.linha('sham', 9, ' | '.join(['-:4', '-:2 A4:.25 Bb4:.25 A4:.5 G4:.5 E4:.5', '-:4', '-:2 C5:.25 D5:.25 C5:.5 Bb4:.5 G4:.5', '-:4', '-:2 D5:.25 Eb5:.25 D5:.5 Bb4:.5 G4:.5', RC.replace('A4:1', 'G4:1'), 'A4:.5 A4:.5 Bb4:.5 A4:.5 G4:.5 E4:.5 A4:1']), 84, 0.9)
    # 17 a 24: o tema, correndo
    p.linha('tromp', 17, TEMA, 92, 0.94, acento=8); p.linha('viol', 17, TEMA, 98, 0.96, 1); p.linha('trompa', 17, 'F4:4 | D4:4 | C4:4 | E4:4 | D4:4 | F4:4 | D4:4 | E4:2 C#4:2', 88, 0.97)
    for i, r in enumerate(['D2', 'Bb1', 'F2', 'E2', 'G1', 'F2', 'Bb1', 'A1']): ost(17 + i, r, 84); p.poe('coro', (16 + i) * 4, 4 if i < 7 else 2, ['D4 F4 A4', 'D4 F4 A4', 'C4 F4 A4', 'C4 E4 G4', 'D4 F4 G4', 'D4 F4 A4', 'D4 F4 A4', 'D4 E4 A4'][i].split(), 66, 0.97)
    p.poe('coro', 94, 2, ['C#4', 'E4', 'A4'], 66, 0.97); p.grade('taiko', 17, G2 + G3, TAIKO, 112, vezes=4); p.grade('bat', 17, 'C.......s.......' + 'c.......s...s.ss', BAT, 108, vezes=4)
    # 25 a 28: só tambores e o grito da shakuhachi
    p.linha('shaku', 25, 'A5:2 Bb5:1 A5:1 | G5:1 Eb5:1 D5:2 | D5:.5 Eb5:.5 G5:.5 A5:.5 Bb5:1 A5:1 | D6:3.5 -:.5', 104, 1.0); p.grade('taiko', 25, 'X..x..o.X...o.o.' + 'X..x..o.XoxoXoxo' + 'X..x..o.X...o.o.' + 'XxoxXxoxXXooXXXX', TAIKO, 112); p.grade('taiko2', 25, '....x.x.....x.x.' * 3 + '................', TAIKO, 92); p.poe('ost', 96, 16, ['D2', 'D3', 'A2'], 58, 1.0); p.grade('bat', 25, 'C...............', BAT, 112)
    # 29 a 32: sobe até virar a volta
    for i, (r, a) in enumerate([('Bb1', 'D4 F4 Bb4'), ('C2', 'E4 G4 C5'), ('C#2', 'E4 G4 Bb4'), ('A1', 'E4 G4 C#5')]): ost(29 + i, r, 84 + i * 5); p.poe('metais', (28 + i) * 4, 3.4, a.split(), 74 + i * 9, 0.96); p.poe('viol', (28 + i) * 4, 4, [nota(k) + 12 for k in a.split()], 74 + i * 9, 0.98); p.poe('coro', (28 + i) * 4, 4, a.split(), 72 + i * 8, 0.98)
    p.grade('taiko', 29, G2 + G2 + G3 + 'XoxoXoxoXXooXXXX', TAIKO, 114); p.grade('timp', 31, 'aaaaaaaaaaaaaaaa' * 2, {'a': ('A2', 0.72)}, 84); p.onda('timp', 11, [(120, 40), (127.6, 127)]); p.grade('bat', 32, '........ssssSSSS', BAT, 96); p.onda('viol', 11, [(112, 84), (127.5, 127)])
    x = p.toca(sala=0.55, eco=0.42, ganho=0.34); x = prateleira(prateleira(filtra(x, 'highpass', 34), 5200, 2.5), 110, 1.5, False); return p.laco(aperta(x / np.abs(x).max(), 0.40, 2.6)), -15.0


def chefe():
    p = Peca(140, 36, 9)
    p.canal('taiko', 'taiko', 125, 64, 50); p.canal('bat', 'bateria', 98, 64, 50); p.canal('timp', 'timpano', 106, 64, 50); p.canal('baixo', 'contrabaixo', 108, 58, 25); p.canal('ost', 'cordas', 94, 46, 35); p.canal('tromb', 'trombone', 104, 78, 50); p.canal('orgao', 'orgao', 58, 64, 60); p.canal('coro', 'coro', 104, 60, 75)
    p.canal('vozes', 'vozes', 80, 70, 75); p.canal('tromp', 'trompete', 88, 56, 55); p.canal('trompa', 'trompa', 100, 72, 60); p.canal('viol', 'cordas2', 94, 40, 50); p.canal('piano', 'piano', 104, 56, 75); p.canal('shaku', 'shakuhachi', 94, 80, 80); p.canal('trem', 'tremolo', 76, 64, 50)
    P1, P2 = 'X..X..X.o.X.X.oo', 'X..X..X.XoxoXXoo'
    def riff(c, raiz, vel=88, alto=True):                                                      # três, três e dois: o passo do bicho
        r = nota(raiz)
        for i, d in enumerate([0, 0, 12, 0, 0, 13, 0, 0, 12, 0, 8, 0, 7, 0, 6, 5]):
            if i % 2 == 0 or i in (3, 11, 15): p.poe('ost', (c - 1) * 4 + i * 0.25, 0.23, [r + d + 12] + ([r + d] if alto else []), vel + (16 if i in (0, 6, 12) else 0), 0.7)
        for t, d, q in ((0, 1.4, 0), (1.5, 1.4, 0), (3, 0.45, 0), (3.5, 0.45, 1)): p.poe('baixo', (c - 1) * 4 + t, d, r + q, vel + 6, 0.92); p.poe('tromb', (c - 1) * 4 + t, d, [r + q + 12, r + q], vel - 4, 0.85)
    # 1 a 4: ele aparece
    for i in range(4): riff(1 + i, ['D2', 'D2', 'Eb2', 'D2'][i], 86)
    for i, a in enumerate(['D4 F4 A4', 'D4 F4 Ab4', 'Eb4 G4 Bb4', 'D4 F4 A4']):
        for t, d in ((0, 1.4), (1.5, 1.4), (3, 0.9)): p.poe('coro', i * 4 + t, d, a.split(), 96, 0.9)
    p.grade('taiko', 1, P1, TAIKO, 118, vezes=4); p.grade('bat', 1, 'C...............' * 2 + 'c...............' + 'C...........S.SS', BAT, 114)
    # 5 a 12: o coro
    L = [('D2', 'D4 F4 A4', 'D5:4'), ('D2', 'D4 F4 A4', 'F5:2 E5:1 D5:1'), ('Eb2', 'Eb4 G4 Bb4', 'Eb5:3 G5:1'), ('D2', 'D4 F4 A4', 'F5:2 D5:2'), ('Bb1', 'D4 F4 Bb4', 'D5:2 F5:2'), ('G1', 'D4 G4 Bb4', 'G5:2 F5:1 D5:1'), ('Eb2', 'Eb4 G4 Bb4', 'Eb5:2 G5:2'), ('A1', 'C#4 E4 A4', 'A5:2 E5:1 C#5:1')]
    for i, (r, a, m) in enumerate(L): riff(5 + i, r, 88); p.poe('coro', (4 + i) * 4, 4, a.split(), 80, 0.98); p.poe('orgao', (4 + i) * 4, 4, [nota(k) for k in a.split()] + [nota(r)], 70, 0.98); p.linha('vozes', 5 + i, m, 104, 0.98); p.linha('viol', 5 + i, m, 78, 0.98)
    p.grade('taiko', 5, P1 + P2, TAIKO, 118, vezes=4); p.grade('bat', 5, 'C...............' + '................' * 3, BAT, 112, vezes=2)
    # 13 a 20: o tema escurecido, nos metais
    T2 = 'A4:1.5 D5:.5 F5:1 E5:1 | D5:1.5 Bb4:.5 F4:2 | G4:1.5 Bb4:.5 D5:1 C5:1 | Bb4:1.5 A4:.5 E4:2 | A4:1.5 D5:.5 F5:1 G5:1 | Ab5:2 G5:.5 F5:.5 Eb5:1 | D5:1 Bb4:.5 G4:.5 D5:1 E5:1 | E5:2 C#5:2'
    D2 = [('D2', 'D4 F4 A4'), ('Bb1', 'D4 F4 Bb4'), ('G1', 'D4 G4 Bb4'), ('A1', 'C#4 E4 G4'), ('F2', 'D4 F4 A4'), ('Eb2', 'Eb4 Ab4 C5'), ('G1', 'D4 G4 Bb4'), ('A1', 'C#4 E4 A4')]
    def abre(canal, c, a, vel): p.poe(canal, (c - 1) * 4, 2 if 'Ab4' in a else 4, a.split(), vel, 0.98); p.poe(canal, (c - 1) * 4 + 2, 2, ['Eb4', 'G4', 'Bb4'], vel, 0.98) if 'Ab4' in a else None
    p.linha('tromp', 13, T2, 100, 0.95, acento=8); p.linha('trompa', 13, T2, 104, 0.95, -1, acento=8)
    for i, (r, a) in enumerate(D2):
        riff(13 + i, r, 90); abre('coro', 13 + i, a, 82); l = [nota(k) + 12 for k in a.split()]
        for k in range(16): p.poe('viol', (12 + i) * 4 + k * 0.25, 0.22, (l if k < 8 or 'Ab4' not in a else [nota(q) + 12 for q in ('Eb4', 'G4', 'Bb4')])[[0, 1, 2, 1][k % 4]], 74 + (10 if k % 4 == 0 else 0), 0.8)
    p.grade('taiko', 13, P2, TAIKO, 118, vezes=8); p.grade('bat', 13, 'C.......S.......' + 'c.......S...S.SS', BAT, 108, vezes=4)
    # 21 a 28: por baixo da fera ainda mora quem cuidava da vila
    p.linha('piano', 21, '-:1 A4:1.5 D5:.5 F5:1 | E5:2 D5:1 C5:1 | A4:3 -:1 | -:4 | -:1 A4:1.5 D5:.5 G5:1 | F5:2 E5:1 D5:1 | E5:4 | -:4', 82, 1.05); p.linha('shaku', 24, 'A5:1.5 Bb5:.5 A5:2', 84, 1.0); p.linha('shaku', 28, 'C#5:1 E5:1 G5:1 Bb5:1', 92, 1.0)
    for i, (r, a) in enumerate([('D2', 'A2 F3 A3 D4'), ('D2', 'A2 F3 A3 D4'), ('Bb1', 'F2 D3 F3 Bb3'), ('Bb1', 'F2 D3 F3 Bb3'), ('G1', 'D2 Bb2 G3 Bb3'), ('G1', 'D2 Bb2 G3 Bb3'), ('A1', 'E2 A2 D3 E3'), ('A1', 'E2 A2 C#3 E3')]):
        dedilha(p, 'piano', 21 + i, (r, a), '0.2.3.2.', 50); p.poe('trem', (20 + i) * 4, 4, [nota(r) + 12, nota(r) + 19], 56, 1.0); p.poe('vozes', (20 + i) * 4, 4, ['F4 A4 D5', 'F4 A4 D5', 'D4 F4', 'D4 F4', 'Bb3 D4 G4', 'Bb3 D4 G4', 'D4 E4', 'C#4 E4'][i].split(), 52, 0.99); p.grade('taiko', 21 + i, 'X..x........X..x' if i < 6 else ('X..x..X...X.X.X.' if i == 6 else 'XoxoXoxoXXooXXXX'), TAIKO, 86 + i * 4)
    p.pedal('piano', 21, 28); p.onda('trem', 11, [(80, 50), (100, 80), (111.6, 127)]); p.grade('timp', 28, 'aaaaaaaaaaaaaaaa', {'a': ('A2', 0.8)}, 90); p.onda('timp', 11, [(108, 40), (111.7, 127), (112, 127)])
    # 29 a 36: tudo de uma vez
    p.linha('tromp', 29, T2, 108, 0.95, acento=8); p.linha('viol', 29, T2, 104, 0.97, 1); p.linha('vozes', 29, T2, 108, 0.98); p.linha('trompa', 29, 'F4:4 | D4:4 | Bb3:4 | C#4:4 | F4:4 | Ab4:2 G4:2 | D4:4 | E4:2 C#4:2', 96, 0.98)
    for i, (r, a) in enumerate(D2): riff(29 + i, r, 94); abre('coro', 29 + i, a, 94); abre('orgao', 29 + i, a, 84); p.poe('orgao', (28 + i) * 4, 4, r, 84, 0.98)
    p.grade('taiko', 29, P2, TAIKO, 122, vezes=8); p.grade('bat', 29, 'C.......S.......' + 'c.......S.......' + 'c.......S.......' + 'c.......S...SSSS', BAT, 114, vezes=2)
    x = p.toca(sala=0.62, eco=0.5, ganho=0.30); x = prateleira(prateleira(filtra(x, 'highpass', 32), 5000, 2.5), 100, 1.5, False); return p.laco(aperta(x / np.abs(x).max(), 0.38, 2.8)), -14.5


def noite():
    """O tema bem devagar, em caixinha e vidro, com a flauta longe: a noite que ninguém via há sete anos."""
    p = Peca(66, 16, 21); p.canal('caixa', 'caixinha', 92, 60, 85); p.canal('harpa', 'harpa', 74, 84, 75); p.canal('pad', 'pad', 58, 64, 80); p.canal('cordas', 'cordas2', 56, 50, 80); p.canal('flauta', 'pan', 78, 76, 90); p.canal('cello', 'violoncelo', 66, 72, 70)
    p.linha('caixa', 1, TEMA, 58, 1.05, 1)
    for i in range(16): k = i % 8; dedilha(p, 'harpa', 1 + i, ACORDES[k] if k < 7 or i < 15 else FIM_A, '0.2.3.1.' if i < 8 else '02143.2.', 40); tapete(p, 'pad', 1 + i, k, 40, 1)
    p.linha('flauta', 9, 'A5:3 -:1 | D5:2 F5:2 | C5:3 -:1 | G5:1.5 E5:.5 D5:2 | D5:3 -:1 | A5:2 G5:1 F5:1 | F5:2 D5:2 | E5:2 C#5:2', 62, 1.0)
    for i in range(8, 16): tapete(p, 'cordas', 1 + i, i - 8, 44, 1)
    p.linha('cello', 9, 'D3:4 | Bb2:4 | F3:4 | E3:4 | G2:4 | A2:4 | Bb2:4 | A2:4', 54, 1.0); p.onda('cordas', 11, [(32, 40), (46, 88), (63.8, 40)]); p.pedal('harpa', 1, 16)
    x = p.toca(sala=0.88, eco=0.78); return p.laco(prateleira(filtra(x, 'highpass', 34), 6500, 1.0)), -21.5


def noite_luta():
    """A defesa das lanternas: tambor de guarda, koto que corre no escuro e o tema na trompa quando a luz segura."""
    p = Peca(132, 24, 23); p.canal('taiko', 'taiko', 118, 64, 50); p.canal('baixo', 'contrabaixo', 98, 58, 25); p.canal('ost', 'cordas', 82, 48, 40); p.canal('koto', 'koto', 96, 84, 50); p.canal('trem', 'tremolo', 66, 44, 60); p.canal('trompa', 'trompa', 98, 74, 60); p.canal('coro', 'coro', 70, 64, 75); p.canal('viol', 'cordas2', 84, 40, 50)
    R = ['D2', 'D2', 'Bb1', 'A1', 'D2', 'D2', 'Eb2', 'A1', 'D2', 'Bb1', 'F2', 'E2', 'G1', 'F2', 'Bb1', 'A1', 'G1', 'G1', 'Bb1', 'Bb1', 'C2', 'C2', 'Eb2', 'A1']
    for c, r0 in enumerate(R):
        r = nota(r0)
        for i, d in enumerate([0, 7, 0, 10, 0, 7, 8, 7]): p.poe('ost', c * 4 + i * .5, .40, [r + d + 12], 66 + (12 if i in (0, 3, 6) else 0), .6)
        p.poe('baixo', c * 4, 1.4, r, 84); p.poe('baixo', c * 4 + 2.5, 1.2, r, 70)
    k1, k2, k3 = 'D5:.25 A4:.25 D5:.25 Eb5:.25 D5:.5 A4:.5 G4:.5 A4:.5 D4:1', 'G4:.25 A4:.25 Bb4:.25 D5:.25 Eb5:.5 D5:.5 Bb4:.5 A4:.5 G4:1', '-:2 A4:.25 Bb4:.25 A4:.25 G4:.25 E4:1'
    p.linha('koto', 1, ' | '.join([k1, k3, k2, k3, k1, k3, k2, 'A4:.5 A4:.5 Bb4:.5 A4:.5 G4:.5 E4:.5 A4:1']), 86, .95, acento=10); p.grade('taiko', 1, 'X.....o.x.o.....' + 'X.....o.x.o.x.xx', TAIKO, 100, vezes=4)
    p.linha('trompa', 9, TEMA, 92, .96, -1, acento=8); p.linha('viol', 9, TEMA, 78, .97); p.linha('koto', 9, ' | '.join([k3] * 8), 72, .95); p.grade('taiko', 9, 'X..o..X.o.X...oo' + 'X..o..X.X.o.Xoxo', TAIKO, 106, vezes=4)
    for i, a in enumerate(['G3 Bb3 D4', 'G3 Bb3 D4', 'Bb3 D4 F4', 'Bb3 D4 F4', 'C4 E4 G4', 'C4 E4 G4', 'Bb3 Eb4 G4', 'A3 C#4 E4']): p.poe('coro', (16 + i) * 4, 4, a.split(), 56 + i * 2, .97); p.poe('trem', (16 + i) * 4, 4, [nota(q) + 12 for q in a.split()], 58 + i * 4, .98)
    p.linha('koto', 17, ' | '.join([k2, k2, k1, k1, k2, k2, k1, k3]), 88, .95, acento=8); p.grade('taiko', 17, 'X..x..o.X...o.o.' * 6 + 'X..x..o.XoxoXoxo' + 'XxoxXxoxXXooXXXX', TAIKO, 108); p.onda('trem', 11, [(64, 40), (90, 116), (95.8, 90)])
    x = p.toca(sala=0.62, eco=0.5, ganho=0.34); x = prateleira(prateleira(filtra(x, 'highpass', 34), 5200, 2.0), 110, 1.0, False); return p.laco(aperta(x / np.abs(x).max(), 0.42, 2.2)), -15.5


def mata():
    """A mata em branco: harpa que pinga, vidro longe e a quarta do tema na flauta, sem nunca terminar a frase."""
    p = Peca(72, 16, 31); p.canal('harpa', 'harpa', 84, 80, 80); p.canal('vidro', 'vidro', 40, 50, 90); p.canal('pad', 'pad', 56, 64, 85); p.canal('flauta', 'shakuhachi', 76, 72, 95); p.canal('cello', 'violoncelo', 68, 56, 70); p.canal('koto', 'koto', 70, 44, 80); p.canal('taiko', 'taiko', 74, 64, 80)
    H = [('D2', 'A2 E3 A3 D4'), ('D2', 'A2 F3 A3 E4'), ('C2', 'G2 E3 G3 D4'), ('Bb1', 'F2 D3 A3 C4'), ('D2', 'A2 E3 A3 D4'), ('G1', 'D2 Bb2 F3 A3'), ('Bb1', 'F2 D3 F3 C4'), ('A1', 'E2 A2 D3 E3')]
    for i in range(16): k = i % 8; dedilha(p, 'harpa', 1 + i, H[k], ('0..2.3..', '.4.3..2.')[i % 2] if i < 8 else '0.23.4.2', 46); acorde(p, 'pad', 1 + i, H[k], 4, 38, 1)
    p.linha('flauta', 3, 'A4:1.5 D5:2.5 | -:4 | -:2 E5:.5 D5:1.5 | C5:3 -:1 | -:4 | -:4', 60, 1.0); p.linha('flauta', 11, 'A4:1.5 D5:.5 F5:2 | E5:3 -:1 | -:1 D5:1 C5:1 A4:1 | G4:3 -:1 | -:4 | A4:2 D5:2', 62, 1.0)
    p.linha('cello', 9, 'D3:4 | F3:2 E3:2 | C3:4 | D3:4 | E3:4 | G2:4 | Bb2:4 | A2:4', 56, 1.0); p.linha('koto', 5, '-:3 D5:.5 E5:.5 | -:4 | -:3.5 A4:.5 | -:4', 54, .9); p.linha('koto', 13, '-:3 A5:.5 G5:.5 | -:4 | -:3 D5:.5 E5:.5 | A4:1 -:3', 54, .9)
    for i in (0, 4, 8, 12): p.poe('vidro', i * 4, 7.5, ['A4', 'E5'], 44, 1.0); p.poe('taiko', i * 4, .5, 'D2', 52); p.poe('taiko', i * 4 + .75, .5, 'D2', 38)
    p.pedal('harpa', 1, 16); x = p.toca(sala=0.92, eco=0.85); return p.laco(prateleira(filtra(x, 'highpass', 32), 6200, 1.5)), -21.5


def cacada():
    """A caçada: um galope só, sem maldade. O tema corre no shamisen e a trompa responde de longe."""
    p = Peca(144, 24, 33); p.canal('taiko', 'taiko', 112, 64, 45); p.canal('ost', 'cordas', 86, 48, 40); p.canal('baixo', 'contrabaixo', 96, 58, 25); p.canal('pizz', 'pizz', 88, 80, 50); p.canal('sham', 'shamisen', 96, 84, 40); p.canal('trompa', 'trompa', 92, 74, 70); p.canal('flauta', 'shakuhachi', 92, 60, 75); p.canal('viol', 'cordas2', 80, 40, 55)
    R = ['D2', 'D2', 'C2', 'C2', 'Bb1', 'Bb1', 'G1', 'A1'] + [a[0] for a in ACORDES] + ['Bb1', 'C2', 'D2', 'D2', 'Bb1', 'C2', 'A1', 'A1']
    for c, r0 in enumerate(R):
        r = nota(r0)
        for b in range(4):                                                                     # o galope: longa, curta, curta
            for t, d, v in ((0, 0, 12), (.5, 7, -4), (.75, 12, 0)): p.poe('ost', c * 4 + b + t, .22 if t else .42, r + 12 + d, 68 + v, .7)
        p.poe('baixo', c * 4, 1.6, r, 86); p.poe('baixo', c * 4 + 2, 1.4, r + 7 if c % 2 else r, 74)
    p.grade('taiko', 1, 'X.ox..o.X.ox..xx', TAIKO, 92, vezes=8); p.grade('taiko', 9, 'X.oxX.ox' + 'X.oxo.xx', TAIKO, 104, vezes=8); p.grade('taiko', 17, 'X.ox..o.X.oxX.xx' * 7 + 'XxoxXxoxXoXoXXXX', TAIKO, 106)
    p.linha('pizz', 1, ' | '.join(['D4:.5 A4:.5 -:1 D5:.5 A4:.5 -:1', 'F4:.5 A4:.5 -:3', 'C4:.5 G4:.5 -:1 E5:.5 C5:.5 -:1', '-:4', 'D4:.5 Bb4:.5 -:1 F5:.5 D5:.5 -:1', '-:4', 'G4:.5 Bb4:.5 D5:.5 G5:.5 -:2', 'E5:.5 D5:.5 C5:.5 A4:.5 A4:2']), 78, .8)
    p.linha('sham', 9, TEMA, 92, .92, acento=10); p.linha('viol', 9, TEMA, 74, .97); p.linha('trompa', 9, 'D4:4 | -:4 | F4:4 | -:4 | G4:4 | -:4 | D4:2 F4:2 | A4:4', 76, .97)
    p.linha('flauta', 17, 'F5:1.5 E5:.5 D5:2 | G5:1.5 E5:.5 C5:2 | A5:3 G5:.5 F5:.5 | D5:4 | F5:1.5 E5:.5 D5:2 | G5:2 E5:2 | A5:2 E5:2 | C#5:3 -:1', 92, 1.0)
    x = p.toca(sala=0.62, eco=0.5, ganho=0.34); x = prateleira(filtra(x, 'highpass', 34), 5200, 2.0); return p.laco(aperta(x / np.abs(x).max(), 0.44, 2.0)), -16.0


def toca():
    """A canção de dormir do lobo: o tema em três tempos, caixinha e violoncelo, como quem balança devagar."""
    p = Peca(76, 16, 35, 3); p.canal('caixa', 'caixinha', 88, 74, 80); p.canal('harpa', 'harpa', 78, 54, 75); p.canal('cello', 'violoncelo', 80, 68, 70); p.canal('pad', 'pad', 54, 64, 80); p.canal('cordas', 'cordas2', 54, 58, 80)
    H = [('D2', 'A2 F3 A3'), ('Bb1', 'F2 D3 A3'), ('F2', 'C3 A3 C4'), ('C2', 'G2 E3 G3'), ('G1', 'D2 Bb2 F3'), ('D2', 'A2 F3 A3'), ('Bb1', 'F2 D3 F3'), ('A1', 'E2 C#3 G3')]
    p.linha('caixa', 1, 'A4:1 D5:1 F5:1 | E5:1 D5:2 | C5:1 A4:2 | G4:1 C5:1 E5:1 | D5:3 | A4:1 D5:1 F5:1 | F5:1 E5:1 D5:1 | E5:3 | A5:1 F5:1 D5:1 | F5:1 D5:2 | A4:1 C5:1 F5:1 | E5:1 G4:2 | Bb4:1 D5:1 F5:1 | E5:1 D5:2 | D5:1 F5:1 D5:1 | C#5:3', 58, 1.05, 1)
    for i in range(16):
        b, r = H[i % 8]; r = r.split()
        for t, q, v in ((0, b, 50), (1, r[1], 38), (1.5, r[2], 34), (2, r[0], 36)): p.poe('harpa', i * 3 + t, 1.4, q, v)
        p.poe('pad', i * 3, 3, r, 36, 1.0)
        if i > 7: p.poe('cordas', i * 3, 3, r, 42, 1.0)
    p.linha('cello', 9, 'D3:3 | F3:2 D3:1 | C3:3 | E3:2 C3:1 | D3:3 | F3:2 A3:1 | Bb3:2 F3:1 | E3:3', 62, 1.0)
    x = p.toca(sala=0.86, eco=0.75); return p.laco(prateleira(filtra(x, 'highpass', 34), 6500, 1.0)), -21.0


def matilha():
    """O bando de um lado, os dois do outro: a caçada mais grave, com o tema em maior na trompa quando o lobo se levanta."""
    p = Peca(138, 24, 37); p.canal('taiko', 'taiko', 122, 64, 45); p.canal('bat', 'bateria', 88, 64, 45); p.canal('baixo', 'contrabaixo', 104, 58, 25); p.canal('ost', 'cordas', 90, 48, 35); p.canal('trompa', 'trompa', 108, 74, 60); p.canal('coro', 'coro', 80, 64, 75); p.canal('viol', 'cordas2', 90, 40, 50); p.canal('sham', 'shamisen', 88, 84, 40)
    R = ['D2', 'D2', 'Eb2', 'D2', 'D2', 'C2', 'Bb1', 'A1'] + [a[0] for a in ACORDES] + ['Bb1', 'C2', 'D2', 'D2', 'Bb1', 'C2', 'D2', 'A1']
    A = ['D4 F4 A4', 'D4 F4 Bb4', 'C4 F4 A4', 'C4 E4 G4', 'D4 G4 Bb4', 'D4 F4 A4', 'D4 F4 Bb4', 'C#4 E4 A4', 'D4 F4 Bb4', 'E4 G4 C5', 'D4 F#4 A4', 'D4 F#4 A4', 'D4 F4 Bb4', 'E4 G4 C5', 'D4 F#4 A4', 'C#4 E4 A4']
    for c, r0 in enumerate(R):
        r = nota(r0)
        for i, d in enumerate([0, 0, 12, 0, 7, 0, 10, 7]): p.poe('ost', c * 4 + i * .5, .4, [r + d + 12, r + d], 76 + (14 if i in (0, 3, 6) else 0), .62); p.poe('baixo', c * 4 + i * .5, .4, r, 84 + (12 if i in (0, 3, 6) else -6), .7)
        if c > 7: p.poe('coro', c * 4, 4, A[c - 8].split(), 62 + (8 if c > 15 else 0), .97)
    G = 'X..xo.X.x.X.o.xx'; p.grade('taiko', 1, G + 'X..xo.X.X.xoXoXo', TAIKO, 108, vezes=12); p.grade('bat', 1, 'C...............' + '................' * 3, BAT, 100, vezes=6)
    p.linha('sham', 1, 'D5:.5 D5:.25 F5:.25 D5:.5 A4:.5 G4:.5 A4:1.5 | -:4 | Eb5:.5 D5:.5 Bb4:.5 A4:.5 G4:2 | A4:4 | D5:.5 D5:.25 F5:.25 D5:.5 A4:.5 G4:.5 A4:1.5 | C5:.5 D5:.5 C5:.5 G4:.5 E4:2 | F4:.5 G4:.5 A4:.5 Bb4:.5 D5:2 | C#5:1 E5:1 A4:2', 90, .92)
    p.linha('trompa', 9, TEMA, 98, .96, -1, acento=8); p.linha('viol', 9, TEMA, 88, .97); p.linha('trompa', 17, 'F4:1.5 D4:.5 Bb3:2 | G4:1.5 E4:.5 C4:2 | A4:3 F#4:1 | D4:4 | F4:1.5 G4:.5 A4:2 | G4:2 C5:2 | A4:4 | E4:2 A4:2', 104, .97); p.linha('viol', 17, 'D5:4 | E5:4 | F#5:2 A5:2 | F#5:4 | F5:2 D5:2 | E5:2 G5:2 | A5:4 | E5:2 C#5:2', 92, .98)
    x = p.toca(sala=0.58, eco=0.44, ganho=0.34); x = prateleira(prateleira(filtra(x, 'highpass', 34), 5200, 2.2), 110, 1.2, False); return p.laco(aperta(x / np.abs(x).max(), 0.40, 2.4)), -15.0


def cerco():
    """O cerco da muralha: passo de guarda pesado, o sino da torre no primeiro tempo e o tema nos metais quando os portões seguram."""
    p = Peca(118, 24, 43); p.canal('taiko', 'taiko', 124, 64, 50); p.canal('timp', 'timpano', 96, 60, 55); p.canal('baixo', 'contrabaixo', 104, 58, 25); p.canal('ost', 'cordas', 86, 48, 40); p.canal('sino', 'sino', 62, 80, 85); p.canal('trompa', 'trompa', 106, 74, 60); p.canal('metal', 'trombone', 84, 54, 55); p.canal('coro', 'coro', 76, 64, 75); p.canal('viol', 'cordas2', 88, 40, 50); p.canal('sham', 'shamisen', 84, 86, 40)
    R = ['D2', 'D2', 'Bb1', 'C2', 'D2', 'D2', 'G1', 'A1'] + [a[0] for a in ACORDES] + ['Bb1', 'C2', 'D2', 'F2', 'G1', 'Bb1', 'C2', 'A1']; B = ['D3 F3 A3', 'D3 F3 A3', 'D3 F3 Bb3', 'E3 G3 C4', 'D3 F3 A3', 'D3 F3 A3', 'D3 G3 Bb3', 'E3 A3 C#4']
    A = ['D4 F4 A4', 'D4 F4 Bb4', 'C4 F4 A4', 'C4 E4 G4', 'D4 G4 Bb4', 'D4 F4 A4', 'D4 F4 Bb4', 'C#4 E4 A4', 'D4 F4 Bb4', 'E4 G4 C5', 'D4 F4 A4', 'C4 F4 A4', 'D4 G4 Bb4', 'D4 F4 Bb4', 'E4 G4 C5', 'C#4 E4 A4']
    for c, r0 in enumerate(R):
        r = nota(r0)
        for i, d in enumerate([0, None, 0, 0, 7, None, 0, 5]):                                    # o passo: um, dois-e, três, quatro-e
            if d is not None: p.poe('ost', c * 4 + i * .5, .42, [r + d + 12, r + d], 74 + (14 if i in (0, 4) else 0), .7)
        for b in range(4): p.poe('baixo', c * 4 + b, .8, r, 92 if b % 2 == 0 else 76, .8)
        p.poe('timp', c * 4, 1.0, r + 12 if r < 36 else r, 88)
        if c % 2 == 0: p.poe('sino', c * 4, 3.5, 'D5' if r0 != 'Bb1' else 'F5', 66 if c < 8 else 54)
        if c < 8: p.poe('metal', c * 4, 1.0, B[c].split(), 70 + c * 3, .8); p.poe('metal', c * 4 + 2.5, .5, B[c].split(), 62 + c * 3, .7)
        else: p.poe('coro', c * 4, 4, A[c - 8].split(), 60 + (8 if c > 15 else 0), .97)
    p.grade('taiko', 1, 'X...X.o.X...X.oo' + 'X...X.o.X.o.Xoxo', TAIKO, 108, vezes=8); p.grade('taiko', 17, 'X..oX.o.X..oX.oo' * 7 + 'X.o.X.o.XoXoXXXX', TAIKO, 114)
    p.linha('sham', 1, '-:4 | D5:.5 F5:.5 D5:.5 A4:.5 G4:.5 A4:1.5 | -:4 | E5:.5 G5:.5 E5:.5 D5:.5 C5:2 | -:4 | D5:.5 F5:.5 G5:.5 F5:.5 D5:2 | Bb4:.5 D5:.5 G5:1 F5:1 D5:1 | E5:1 C#5:1 A4:2', 90, .92)
    p.linha('trompa', 9, TEMA, 102, .96, -1, acento=8); p.linha('viol', 9, TEMA, 86, .97)
    p.linha('trompa', 17, 'F4:3 D4:1 | G4:3 E4:1 | A4:2 F4:2 | C5:3 A4:1 | Bb4:2 G4:2 | A4:1 Bb4:1 F4:2 | G4:2 C5:2 | A4:2 C#5:2', 108, .97); p.linha('viol', 17, 'D5:4 | E5:4 | F5:2 A5:2 | F5:4 | G5:2 D5:2 | F5:4 | G5:2 E5:2 | E5:2 C#5:2', 94, .98)
    x = p.toca(sala=0.64, eco=0.5, ganho=0.34); x = prateleira(prateleira(filtra(x, 'highpass', 34), 5200, 2.2), 110, 1.2, False); return p.laco(aperta(x / np.abs(x).max(), 0.40, 2.4)), -15.0


def festa_longe():
    """Uma festa atrás dos morros: flauta e tamborzinho alegres demais, abafados pela distância."""
    p = Peca(112, 8, 39); p.canal('flauta', 'pan', 100, 60, 80); p.canal('sham', 'shamisen', 78, 74, 70); p.canal('taiko', 'taiko', 96, 56, 70); p.canal('sino', 'sino', 46, 80, 80)
    p.linha('flauta', 1, 'D5:.5 E5:.5 G5:.5 A5:.5 B5:1 A5:1 | G5:.5 A5:.5 G5:.5 E5:.5 D5:2 | D5:.5 E5:.5 G5:.5 A5:.5 D6:1 B5:1 | A5:3 -:1 | B5:.5 D6:.5 B5:.5 A5:.5 G5:1 E5:1 | D5:.5 E5:.5 G5:.5 E5:.5 D5:2 | E5:.5 G5:.5 A5:.5 B5:.5 A5:.5 G5:.5 E5:1 | D5:3 -:1', 88, .9, acento=8)
    for c, r in enumerate(['G3', 'D3', 'G3', 'D3', 'E3', 'G3', 'A3', 'D3']):
        for b in range(4): p.poe('sham', c * 4 + b, .4, r, 72); p.poe('sham', c * 4 + b + .5, .3, nota(r) + 7, 60)
    p.grade('taiko', 1, 'X.x.o.x.X.xxo.x.', TAIKO, 88, vezes=8); p.grade('sino', 1, '....a.......a...', {'a': ('D6', .7)}, 60, vezes=8)
    x = p.toca(sala=0.95, eco=0.9); return p.laco(filtra(filtra(x, 'highpass', 220), 'lowpass', 1500)), -25.0


FESTA = 'D5:.5 E5:.5 G5:.5 A5:.5 B5:1 A5:1 | G5:.5 A5:.5 G5:.5 E5:.5 D5:2 | D5:.5 E5:.5 G5:.5 A5:.5 D6:1 B5:1 | A5:3 -:1 | B5:.5 D6:.5 B5:.5 A5:.5 G5:1 E5:1 | D5:.5 E5:.5 G5:.5 E5:.5 D5:2 | E5:.5 G5:.5 A5:.5 B5:.5 A5:.5 G5:.5 E5:1 | D5:3 -:1'


def festa():
    """A mesma festa, agora de perto. Na segunda volta uma nota escorrega: alegria demais para ser de verdade."""
    p = Peca(112, 16, 39); p.canal('flauta', 'pan', 100, 60, 70); p.canal('sham', 'shamisen', 84, 74, 50); p.canal('koto', 'koto', 70, 40, 60); p.canal('taiko', 'taiko', 104, 56, 50); p.canal('sino', 'sino', 46, 80, 70); p.canal('baixo', 'cordas', 60, 64, 60)
    p.linha('flauta', 1, FESTA, 90, .9, acento=8); p.linha('flauta', 9, FESTA.replace('A5:3 -:1', 'A5:2 Bb5:1 A5:1').replace('G5:1 E5:1 | D5', 'G5:1 Eb5:1 | D5'), 94, .9, acento=8)
    for c, r in enumerate(['G3', 'D3', 'G3', 'D3', 'E3', 'G3', 'A3', 'D3'] * 2):
        for b in range(4): p.poe('sham', c * 4 + b, .4, r, 74); p.poe('sham', c * 4 + b + .5, .3, nota(r) + 7, 60)
        p.poe('baixo', c * 4, 3.8, nota(r) - 12, 56)
        if c >= 8: [p.poe('koto', c * 4 + i * .5, .5, nota(r) + [12, 19, 24, 19, 12, 19, 24, 31][i], 56) for i in range(8)]
    p.grade('taiko', 1, 'X.x.o.x.X.xxo.x.', TAIKO, 92, vezes=16); p.grade('sino', 1, '....a.......a...', {'a': ('D6', .7)}, 60, vezes=16)
    return p.laco(filtra(p.toca(sala=0.6, eco=0.4), 'highpass', 40)), -20.0


def danca():
    """A roda dos Imitadores: a música da festa em tom menor, depressa, com o tambor grande mandando."""
    p = Peca(132, 16, 41); p.canal('sham', 'shamisen', 100, 60, 40); p.canal('flauta', 'shakuhachi', 92, 76, 60); p.canal('taiko', 'taiko', 118, 64, 45); p.canal('cor', 'cordas', 78, 50, 60); p.canal('bat', 'bateria', 70, 64, 40); m = FESTA
    for a, b in (('E5', 'Eb5'), ('B5', 'Bb5')): m = m.replace(a, b)
    p.linha('sham', 1, m, 98, .9); p.linha('flauta', 9, m, 96, .95); p.linha('sham', 9, m, 80, .9, -1)
    for c, r in enumerate(['G2', 'D2', 'G2', 'D2', 'Eb2', 'G2', 'A2', 'D2'] * 2): p.poe('cor', c * 4, 1.9, r, 84); p.poe('cor', c * 4 + 2, 1.9, nota(r) + (7 if c % 4 < 3 else 6), 80)
    p.grade('taiko', 1, 'X..xX.x.X.xxX.xx', TAIKO, 112, vezes=16)
    x = p.toca(sala=0.55, eco=0.35); return p.laco(filtra(x, 'highpass', 34)), -16.0


def castelo():
    """O teatro vazio: a festa do Mascareiro tocada devagar, por uma caixinha e um koto, para ninguém. O shakuhachi responde do andar de cima."""
    p = Peca(84, 24, 47); p.canal('koto', 'koto', 98, 44, 65); p.canal('harpa', 'harpa', 66, 88, 75); p.canal('shaku', 'shakuhachi', 84, 78, 88); p.canal('cor', 'cordas', 66, 60, 75); p.canal('baixo', 'pizz', 90, 60, 50); p.canal('sino', 'sino', 40, 84, 90); p.canal('sham', 'shamisen', 74, 36, 60); p.canal('taiko', 'taiko', 62, 64, 75)
    m = FESTA
    for a, b in (('E5', 'Eb5'), ('B5', 'Bb5')): m = m.replace(a, b)
    R = ['G2', 'D2', 'Eb2', 'D2', 'G2', 'Bb1', 'C2', 'D2']; A = ['Bb3 D4 G4', 'A3 D4 F4', 'Bb3 Eb4 G4', 'A3 D4 G4', 'Bb3 D4 G4', 'Bb3 D4 F4', 'C4 Eb4 G4', 'A3 D4 F#4']
    p.linha('koto', 1, m, 74, 1.2, acento=8); p.linha('shaku', 9, 'G5:3 Bb5:.5 A5:.5 | F5:2 D5:2 | Eb5:1.5 G5:.5 Bb5:2 | A5:4 | D6:3 C6:.5 Bb5:.5 | A5:1 G5:1 F5:1 D5:1 | Eb5:2 G5:1 Eb5:1 | D5:4', 84, 1.0); p.linha('koto', 17, m, 78, 1.2, acento=8); p.linha('harpa', 17, m, 52, 1.0, 1)
    for c in range(24):
        i = c % 8; r, a = R[i], A[i].split(); p.poe('baixo', c * 4, 1, r, 66); p.poe('baixo', c * 4 + 2, 1, nota(r) + 7, 50)
        if c >= 4: p.poe('cor', c * 4, 4, a, 46 if c < 16 else 54, .98)
        if c >= 8: [p.poe('harpa', c * 4 + k * .5, .8, nota(a[[0, 1, 2, 1, 0, 2, 1, 2][k]]) + 12, 44 + (8 if k == 0 else 0)) for k in range(8)]
        if c >= 16: [p.poe('sham', c * 4 + b + .5, .3, nota(r) + 24, 54) for b in range(4)]
    p.onda('shaku', 11, [(32, 50), (35, 108), (40, 74), (48, 112), (56, 84), (63.8, 30)]); p.grade('sino', 1, '............a...', {'a': ('D6', 1.4)}, 52, vezes=24); p.grade('taiko', 9, 'x.......x.o.....', TAIKO, 66, vezes=16)
    return p.laco(filtra(p.toca(sala=0.86, eco=0.62), 'highpass', 40)), -20.5


def palco():
    """Luta no tatame: shamisen de kabuki, taiko e as varetas da plateia. A festa em tom menor aparece na flauta, correndo."""
    p = Peca(138, 24, 53); p.canal('sham', 'shamisen', 108, 52, 35); p.canal('sham2', 'shamisen', 88, 84, 45); p.canal('flauta', 'shakuhachi', 98, 70, 60); p.canal('taiko', 'taiko', 120, 64, 45); p.canal('bat', 'bateria', 66, 72, 40); p.canal('ost', 'cordas', 90, 46, 40); p.canal('baixo', 'contrabaixo', 100, 60, 25); p.canal('koto', 'koto', 84, 34, 50)
    m = FESTA
    for a, b in (('E5', 'Eb5'), ('B5', 'Bb5')): m = m.replace(a, b)
    G = ['G2', 'G2', 'Eb2', 'D2', 'G2', 'Bb2', 'C3', 'D2']; F = [0, 0, 7, 0, 12, 0, 7, 8, 0, 0, 7, 0, 12, 14, 12, 8]
    for c in range(24):
        r = nota(G[c % 8]); [p.poe('sham', c * 4 + k * .25, .2, r + 12 + F[k], 92 + (18 if k % 4 == 0 else 0)) for k in range(16) if k not in (1, 9)]
        [p.poe('baixo', c * 4 + t, d, r, 88) for t, d in ((0, 1.4), (1.5, .45), (2, 1.4), (3.5, .45))]
        if c >= 4: [p.poe('ost', c * 4 + k * .5, .4, [r + 12, r + 19], 70 + (14 if k % 4 == 0 else 0)) for k in range(8)]
        if 8 <= c < 16: [p.poe('koto', c * 4 + k * .5, .5, r + [24, 27, 31, 36, 34, 31, 27, 31][k], 74) for k in range(8)]
    p.linha('flauta', 5, 'D5:4 | Eb5:2 D5:2 | G5:3 F5:1 | D5:4', 96, 1.0); p.linha('sham2', 9, m, 104, .9, acento=8); p.linha('flauta', 17, m, 108, .98, acento=8); p.linha('sham2', 17, m, 84, .9, -1)
    p.grade('taiko', 1, 'X..xX.x.X.xxX.xx' + 'X..xX.x.XxXxXXoo', TAIKO, 116, vezes=12); p.grade('bat', 1, '..s...s...s.s.ss', {'s': (76, .1)}, 82, vezes=24)
    x = p.toca(sala=0.5, eco=0.34); return p.laco(aperta(filtra(x, 'highpass', 36) / np.abs(x).max(), 0.45, 1.8)), -15.8


def mestre():
    """O Mestre das Máscaras: a festa dele em tom menor, quase caindo de tão rápida. O violoncelo canta por baixo o que ele não diz; o sino marca a troca de máscara a cada oito compassos."""
    p = Peca(152, 24, 61); p.canal('sham', 'shamisen', 104, 50, 38); p.canal('flauta', 'shakuhachi', 96, 78, 60); p.canal('cello', 'violoncelo', 96, 70, 60); p.canal('ost', 'cordas', 94, 44, 45); p.canal('baixo', 'contrabaixo', 106, 60, 25); p.canal('taiko', 'taiko', 122, 64, 45); p.canal('bat', 'bateria', 64, 76, 40); p.canal('sino', 'sino', 60, 84, 80)
    m = FESTA
    for a, b in (('E5', 'Eb5'), ('B5', 'Bb5')): m = m.replace(a, b)
    G = ['G2', 'Eb2', 'C3', 'D2', 'G2', 'Bb2', 'Eb2', 'D2']; F = [0, 12, 7, 12, 3, 12, 7, 12]
    for c in range(24):
        r = nota(G[c % 8]); [p.poe('ost', c * 4 + k * .5, .42, r + 12 + F[k], 84 + (16 if k % 4 == 0 else 0)) for k in range(8)]; [p.poe('baixo', c * 4 + t, d, r, 94) for t, d in ((0, .9), (1, .4), (1.5, .4), (2, .9), (3, .4), (3.5, .4))]
        if c >= 8: [p.poe('sham', c * 4 + k * .25, .2, r + 24 + F[k % 8], 76 + (18 if k % 4 == 0 else 0)) for k in range(16) if k % 8 not in (1, 5)]
        if c % 8 == 0: p.poe('sino', c * 4, 4, nota('G5'), 70)
    p.linha('flauta', 1, m, 104, .95, acento=8); p.linha('cello', 9, 'G3:3 Bb3:1 | A3:2 F#3:2 | Eb3:3 G3:1 | F#3:4 | D4:3 C4:1 | Bb3:2 A3:2 | G3:2 Eb3:2 | D3:4', 104, 1.0); p.linha('flauta', 17, m, 112, .95, acento=8); p.linha('cello', 17, 'G3:3 Bb3:1 | A3:2 F#3:2 | Eb3:3 G3:1 | F#3:4 | D4:3 C4:1 | Bb3:2 A3:2 | G3:2 Eb3:2 | D3:4', 96, 1.0)
    p.grade('taiko', 1, 'X.oxX.x.X.oxXxXx' + 'X.oxX.x.XXoxXXoo', TAIKO, 118, vezes=12); p.grade('bat', 1, 's.s.r.s.s.s.r.ss', BAT, 66, vezes=24)
    x = p.toca(sala=0.55, eco=0.36); return p.laco(aperta(filtra(x, 'highpass', 36) / np.abs(x).max(), 0.45, 1.8)), -15.8


def amanhecer():
    """A praça de manhã: a mesma música da festa, agora em maior e sem pressa. Quem toca erra um pouco, porque quer tocar."""
    p = Peca(92, 16, 67); p.canal('harpa', 'harpa', 92, 50, 70); p.canal('flauta', 'shakuhachi', 92, 76, 70); p.canal('koto', 'koto', 88, 40, 60); p.canal('cor', 'cordas', 74, 62, 78); p.canal('baixo', 'pizz', 96, 60, 45); p.canal('taiko', 'taiko', 58, 64, 60)
    R = ['G2', 'D2', 'C2', 'D2', 'E2', 'B1', 'C2', 'D2']; A = ['B3 D4 G4', 'A3 D4 F#4', 'C4 E4 G4', 'A3 D4 F#4', 'B3 E4 G4', 'B3 D4 F#4', 'C4 E4 G4', 'A3 D4 F#4']
    for c in range(16):
        i = c % 8; a = A[i].split(); p.poe('baixo', c * 4, 1, R[i], 76); p.poe('baixo', c * 4 + 2, 1, nota(R[i]) + 7, 60); p.poe('cor', c * 4, 4, a, 44 if c < 8 else 60, .98); [p.poe('harpa', c * 4 + k * .5, .9, nota(a[[0, 1, 2, 1, 2, 1, 0, 1][k]]) + 12, 52 + (10 if k == 0 else 0)) for k in range(8)]
    p.linha('koto', 1, FESTA, 74, 1.1, acento=8); p.linha('flauta', 9, FESTA, 88, 1.0, acento=8); p.linha('koto', 9, FESTA, 56, 1.1, -1); p.grade('taiko', 9, 'x...o...x..xo...', TAIKO, 62, vezes=8)
    return p.laco(filtra(p.toca(sala=0.8, eco=0.5), 'highpass', 40)), -19.5


def deserto():
    """O mar de areia: o tema devagar e aberto, na escala do vento (ré, mi bemol, sol, lá, si bemol). O koto pinga como gota que não chega ao chão, o shakuhachi chama de longe e, na segunda volta, as cordas são a maré que falta."""
    p = Peca(72, 24, 71); p.canal('koto', 'koto', 96, 44, 70); p.canal('shaku', 'shakuhachi', 90, 80, 90); p.canal('cello', 'violoncelo', 84, 60, 75); p.canal('cor', 'cordas', 68, 64, 82); p.canal('harpa', 'harpa', 70, 88, 78); p.canal('baixo', 'pizz', 92, 60, 45); p.canal('taiko', 'taiko', 64, 64, 65)
    R = ['D2', 'D2', 'Bb1', 'C2', 'D2', 'G2', 'Eb2', 'D2']; A = ['A3 D4 G4', 'A3 Eb4 G4', 'Bb3 D4 F4', 'G3 C4 Eb4', 'A3 D4 F4', 'Bb3 D4 G4', 'G3 Bb3 Eb4', 'A3 D4 A4']; k1 = 'D4:.5 A4:.5 D5:1 Eb5:.5 D5:1.5'; k2 = 'D4:.5 G4:.5 A4:1 Bb4:.5 A4:.5 G4:1'; k3 = 'Bb3:.5 F4:.5 Bb4:1 D5:.5 Bb4:1.5'; k4 = 'C4:.5 G4:.5 Eb5:1 D5:.5 C5:1.5'
    p.linha('koto', 1, ' | '.join([k1, k2, k3, k4] * 6), 68, 1.4, acento=9)
    p.linha('shaku', 5, 'A5:3 Bb5:.5 A5:.5 | G5:2.5 Eb5:1.5 | D5:4 | -:4 | A4:1.5 D5:.5 G5:2 | A5:3 G5:1 | Eb5:1.5 F5:.5 Eb5:2 | D5:4', 82, 1.0); p.linha('shaku', 17, 'D6:3 C6:.5 Bb5:.5 | A5:2 G5:2 | Bb5:3 A5:1 | G5:4 | A5:1.5 D5:.5 F5:2 | G5:2 Eb5:2 | D5:4 | -:4', 88, 1.0)
    p.linha('cello', 13, 'D3:4 | Eb3:3 D3:1 | Bb2:4 | C3:3 D3:1 | A3:3 G3:1 | F3:2 Eb3:2 | D3:3 F3:1 | Eb3:4 | D3:4 | G3:3 F3:1 | Eb3:4 | D3:4', 78, 1.0)
    for c in range(24):
        i = c % 8; a = A[i].split(); p.poe('baixo', c * 4, 1.4, R[i], 70)
        if c % 2: p.poe('baixo', c * 4 + 2.5, .8, nota(R[i]) + 7, 52)
        if c >= 4: p.poe('cor', c * 4, 4, a, 40 if c < 12 else 54, .99)
        if c >= 12: [p.poe('harpa', c * 4 + k * .5, .9, nota(a[[0, 1, 2, 1, 2, 1, 0, 2][k]]) + 12, 40 + (8 if k == 0 else 0)) for k in range(8)]
    p.onda('cor', 11, [(16, 36), (32, 74), (47, 52), (56, 98), (72, 84), (80, 104), (95.6, 40)]); p.onda('shaku', 11, [(16, 40), (19, 104), (28, 60), (36, 108), (47, 40), (64, 70), (68, 116), (76, 84), (90, 60), (95, 26)]); p.grade('taiko', 9, 'x.........o.....', TAIKO, 54, vezes=16)
    return p.laco(filtra(p.toca(sala=0.9, eco=0.64), 'highpass', 38)), -20.0


if __name__ == '__main__':
    todas = {'deserto': (deserto, 2.6), 'exploracao': (exploracao, 3.2), 'triste': (triste, 2.6), 'combate': (combate, 3.0), 'chefe': (chefe, 3.0), 'noite': (noite, 2.6), 'noite_luta': (noite_luta, 3.0), 'mata': (mata, 2.6), 'cacada': (cacada, 3.0), 'toca': (toca, 2.6), 'matilha': (matilha, 3.0), 'cerco': (cerco, 3.0), 'festa_longe': (festa_longe, 1.6), 'festa': (festa, 2.2), 'danca': (danca, 2.4), 'castelo': (castelo, 2.6), 'mestre': (mestre, 3.0), 'amanhecer': (amanhecer, 2.6), 'palco': (palco, 3.0)}; total = 0
    for n in sys.argv[1:] or todas:
        x, alvo = todas[n][0](); x = x * 10 ** ((alvo - volume(x)) / 20); pico = np.abs(x).max(); x = teto(x); passo = np.abs(np.diff(x[:400], axis=0)).max(); t = grava('musica/' + n, x, todas[n][1]); total += t
        print('%-11s %5.1f s  %4.0f KB  %5.1f LUFS  pico %.2f  emenda %.4f (passo normal ali: %.4f)' % (n, len(x) / TAXA, t / 1024, volume(x), pico, np.abs(x[0] - x[-1]).max(), passo), flush=True)
    print('total %.2f MB' % (total / 1048576))
