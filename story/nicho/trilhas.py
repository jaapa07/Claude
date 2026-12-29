"""trilhas.py ID [ID...] : música original, efeitos e vozes de cada piloto -> nicho/ID/trilha.wav"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from som import *
TECO = 'x.x.xx.x.x.x.xx.'                                # teleco-teco do tamborim
def samba(M, t0, t1, q=.15, v=1., bus='mus'):           # batucada em semicolcheias de q segundos
    p = lambda x, t, a, l=0.: M.put(x, t, a * v, l, bus)
    for i in range(int(round((t1 - t0) / q))):
        t = t0 + i * q; k = i % 8
        if k == 0: p(surdo(84, .3, 9), t, .3)
        if k == 4: p(surdo(58, .5), t, .75); bus == 'mus' and M.pulso(t, .2, .25)
        if k == 7: p(surdo(72, .2, 12), t, .22)
        p(ganza(), t, .11 if i % 4 else .2, .25); p(tamborim(), t, .2, -.3) if TECO[i % 16] == 'x' else p(tamborim(.8), t, .045, -.3)
        if i % 16 in (0, 3, 6, 10, 12): p(agogo(82 if i % 16 in (0, 6, 12) else 77), t, .13, .45)
ELISE = [76, 75, 76, 75, 76, 71, 74, 72, 69, 0, 0, 60, 64, 69, 71, 0, 0, 64, 68, 71, 72, 0, 0, 64]; EBX = {8: 45, 9: 52, 10: 57, 14: 40, 15: 52, 16: 56, 20: 45, 21: 52, 22: 57}
corneta = lambda m, s: bor(filt(qua(hz(m) * (1 + .006 * np.sin(tau * 6 * T(s))), T(s), .32), 480, 3600) * np.exp(-T(s) * 2.2), .004, .03)   # alto-falante do caminhão
def n01_gp():
    M = Mesa('n01_gp', sala=.7); q = .15; CA, CB = 1.72, 2.75
    for i in range(int(CB / q) + 1):                      # largada: batida de corrida
        t = i * q; t < CB - .05 and (M.mus(bumbo(), t, .62) if i % 2 == 0 else M.mus(prato(60), t, .16, .2), i % 2 == 0 and M.pulso(t, .15), M.mus(baixo(33 if i < 11 else 36, q * .95), t, .4), i % 8 == 4 and M.mus(caixa(), t, .5)); M.mus(pulsar([69, 72, 76, 81][i % 4], .14), t, .13, .4 * (-1) ** i)
    s = CB; t = T(s); vol = np.where(t < CA, .55 + .2 * np.sin(tau * .8 * t), .35); f = np.where(t < CA, 262 + 16 * np.sin(tau * 1.1 * t) + 40 * np.clip(t / CA, 0, 1), 250); M.put(motor(f, s) * vol, 0, .26, -.15); M.put(motor(f * 1.12 + 9, s) * vol, 0, .16, .4)
    for tt, l in ((2.10, -.2), (2.40, .3)): t = T(.75); g = 330 * (1 - .16 * np.tanh((t - .53) * 9)); M.put(motor(g, .75) * np.exp(-((t - .5) / .24) ** 2), tt, .5, l); M.put(vento(.6, 300, 2400, .8), tt, .5, l)
    M.put(baque(70, .4), 2.51, 1.0, 0, rev=.2); M.put(filt(ru(.4 * SR), 3500) * np.exp(-T(.4) * 12), 2.51, .3); M.put(sobe(.9), CA - .2, .3)
    t = T(1.1); M.put(filt(sum(saw(k * (1 - .12 * t), t, .1 * j) for j, k in enumerate((880, 1120, 1390, 1655))), 700, 5200) * np.exp(-((t - .25) / .42) ** 2) * .3, CB, .55, .1, rev=.2); t = T(1.3); M.put(motor(330 * (.22 ** (t / 1.3)), 1.3) * (1 - t / 1.35), CB, .22)
    for k in (0, .18): M.put(bip(83, .1), CB + .08 + k, .16)
    for i in range(int((10 - CB) / q)):                   # Für Elise no alto-falante; vira samba quando o cachorro entra
        t = CB + i * q; m = ELISE[i % 24]; c = i % 24; g = .30 if t < 4.65 else .21
        if m: M.mus(corneta(m, .3), t, g, .12, .12); M.mus(corneta(m + 12, .22), t, g * .22, -.2)
        if t >= 4.65: (c in EBX) and M.mus(baixo(EBX[c] - 0, .3), t, .5); c in (9, 12, 15, 18, 21) and M.mus(acorde([57, 60, 64] if c in (9, 21, 12) else [56, 59, 64], .22, .97, 5000), t, .28, -.35)
        elif c in EBX: M.mus(corneta(EBX[c], .3), t, .12)
    samba(M, CB + 13 * q, 10, q, 1.); M.mus(tom(150), 4.40, .4, -.2); M.mus(tom(120), 4.55, .5, .2)
    for i, tt in enumerate((5.52, 6.12, 6.72)): M.put(plim((79 + 3 * i, 84 + 3 * i), .06, .35), tt, .3); M.put(vento(.35, 500, 1800), tt - .12, .3, .3)
    for i in range(int(5.2 / .131)): t = 4.75 + i * .131; t < 9.9 and M.put(pedra(620 + 80 * (i % 2), .05, .8), t, .10 if t < 7.1 else .07, .2)
    M.put(torcida(2.6, 'e'), 7.0, .42, rev=.2); M.put(baque(60, .5), 7.25, .9); M.put(metal([57, 64, 69, 72], .9), 7.25, .34, rev=.3); [M.put(latido(1.0 + .06 * i), a, .85, 0, rev=.15) for i, a in enumerate((8.55, 8.95))]; M.put(estalo(700), 8.72, .3); M.put(estalo(900), 8.84, .3)
    M.voz(0, .08, max=2.5); M.voz(1, 2.86, max=2.3); M.voz(2, 5.3, max=2.75); M.fecha()
def bossa(M, t0, t1, ac, b=.46, v=1.):
    q = b / 4; n = int(round((t1 - t0) / q))
    for i in range(n):
        t = t0 + i * q; c = (i // 16) % len(ac); r, vs = ac[c]
        if i % 16 in (0, 3, 6, 10, 13): M.mus(acorde(vs, .4, .985, 2600, .004), t, .34 * v, -.2)
        if i % 8 in (0, 6): M.mus(baixao(r if i % 16 < 8 else r + 7 - 12 * (r > 42), .5), t, .5 * v)
        M.mus(ganza(), t, (.1 if i % 2 else .05) * v, .3); i % 16 in (0, 3, 6, 10, 12) and M.mus(pedra(1650, .06, .2), t, .11 * v, .35)
def n02_iago():
    M = Mesa('n02_iago', sala=.8); A, B, D = 2.75, 5.05, 7.75; q = .1
    for i in range(19):                                    # escritório acelerado
        t = i * q; M.mus(pulsar([60, 67, 72, 67, 63, 67, 72, 75][i % 8], .12, .3, 9), t, .2 + .008 * i, .3 * (-1) ** i); i % 4 == 0 and (M.mus(bumbo(), t, .6), M.pulso(t)); i % 4 == 2 and M.mus(palma(), t, .28); M.mus(prato(), t, .1); i % 2 == 0 and M.mus(baixo(36 if i < 10 else 39, .16), t, .42)
    for i in range(44): M.put(tecla(), .03 + i * .0425 + rng.random() * .02, .28 + .2 * rng.random(), rng.random() - .5)
    for i in range(9): M.put(sino(84 + i % 3, .15, 18), .25 + i * .18, .08)
    for t in (1.45, 1.6, 1.75): M.put(bip(93, .07), t, .14)
    M.put(pifa(.8), 1.9, .34, rev=.1); M.put(baque(80, .3), 2.12, .6); M.put(foto() * .5, 1.92, .35); M.put(errado(.2), 2.62, .1)
    M.put(estalo(600), A, .4); M.put(estalo(600), B, .4); bossa(M, A, B - .02, [(38, [62, 65, 69, 72]), (43, [59, 65, 69, 76]), (36, [60, 64, 67, 71])], .46, 1.05); M.put(burburinho(2.3, 14), A, .10); t = T(2.2); M.put(filt(ru(len(t)), 3000, 9000) * .5 * np.exp(-((t - .5) / .5) ** 2), A, .12, .2)
    for i, m in enumerate((74, 0, 77, 76, 72, 0, 69, 0, 72, 71, 0, 0)): m and M.mus(assobio(m + 12, .2), A + .46 * .5 * i * .8, .09, .2, .2)
    for i in range(5): M.put(plim((79, 84), .05, .25), A + .35 + i * .42, .16, .3)
    for i in range(3): M.mus(corda(43 + 5 * i, .5), B + .46 * i / 2, .25)   # corredor do banheiro
    M.put(filt(ru(.5 * SR), 200, 1600) * np.sin(np.pi * np.linspace(0, 1, int(.5 * SR))) * .4, 6.03, .2); M.put(escorrega(420, 640, .28) * .5, 6.05, .18); M.put(coro([60, 64, 67, 72], 2.1, 'a', .15), 6.2, .34, rev=.5); M.put(sino(96, 1.2), 6.22, .13, rev=.4); [M.put(caixinha(m, .6), 6.25 + i * .06, .12, .4 * (-1) ** i, rev=.3) for i, m in enumerate((72, 76, 79, 84, 88, 91, 96))]
    for i in range(8): M.put(plim((84, 88, 91), .035, .22), 6.35 + i * .2, .15, .4 * (-1) ** i)
    M.put(vento(.7, 300, 2200, .6), D - .2, .45); q = .125                       # treinamento concluído
    for i in range(18):
        t = D + i * q; r = [36, 41, 43][min(2, i // 8)]; i % 4 == 0 and (M.mus(bumbo(), t, .75), M.pulso(t)); i % 4 == 2 and M.mus(palma(), t, .4); M.mus(prato(), t, .13); M.mus(baixo(r, .11), t, .4); M.mus(pulsar([72, 76, 79, 84, 79, 76, 72, 79][i % 8] + (5 if 8 <= i < 16 else 0), .14, .3, 8), t, .2, .4 * (-1) ** i)
    M.mus(metal([60, 64, 67], .8), D, .3, 0, .2); M.mus(metal([65, 69, 72], .9), D + 1.0, .3, 0, .2); M.put(metal([67, 71, 74, 79], .7), 8.35, .2, rev=.3); M.put(baque(66, .35), 8.36, .7)
    r2 = np.random.default_rng(6)
    for i in range(24): M.put(plim((84 + i % 5, 91 + i % 5), .03, .16), D + .5 + i * .07, .09, r2.random() * 1.4 - .7)
    M.put(descarga(1.5), 8.95, .42, rev=.1); M.voz(0, .04, max=2.62); M.voz(1, 2.82, max=2.3); M.voz(2, 5.25, max=2.45); M.voz(3, 8.12); M.fecha()
def n03_jogo():
    M = Mesa('n03_jogo', sala=.6); TG = [16.4 / 7, 33.2 / 7, 42.4 / 7]; PA, TP = 7.0, 8.72; b = 60 / 128; q = b / 4
    for i in range(int(PA / q)):
        t = i * q; k = i % 16; r = [36, 43, 45, 41][(i // 16) % 4]; ch = [[72, 76, 79], [71, 74, 79], [72, 76, 81], [72, 77, 81]][(i // 16) % 4]; mudo = any(0 <= t - g < .3 for g in TG)
        if mudo: continue
        k % 4 == 0 and (M.mus(bumbo(), t, .66), M.pulso(t)); k in (4, 12) and M.mus(palma(), t, .42); k % 2 and M.mus(ganza(), t, .13, .3); k in (0, 3, 6, 8, 11, 14) and M.mus(baixo(r, q * 1.6), t, .42); k in (0, 2, 3, 6, 8, 10, 11, 14) and M.mus(marimba(ch[(k * 5) % 3] + (12 if k in (6, 14) else 0), .3), t, .3, .3 * (-1) ** k, .1)
    for i in range(int(PA / .21)): M.put(pedra(900, .04, .6), i * .21, .05)
    for g, qt in zip(TG, (4, 12, 4)):
        M.put(errado(.42), g, .3); M.put(escorrega(900, 240, .4), g + .02, .2); M.put(vento(.5, 700, 3000, .4), g, .4)
        for k in range(qt): M.put(filt(ru(.09 * SR), 2500, 9000) * np.exp(-T(.09) * 45), g + .02 + k * .035, .22, rng.random() * 1.2 - .6)
    M.put(caixareg(), TG[2], .22); M.put(arranhao(.28), PA - .28, .35)
    for i in range(int((TP - PA) / .17) + 1): t = PA + i * .17; M.mus(metal([[33, 33, 34, 33, 36, 33, 34, 31][i % 8] + 12], .19, 1500), t, .5, 0, .1); i % 2 == 0 and M.mus(tom(78, .4), t, .75, .3 * (-1) ** (i // 2)); i % 4 == 0 and M.mus(baque(55, .4), t, .8)
    M.put(bum(1.2), PA, .7); [M.put(baque(48, .4), PA - 1.35 + i * .34, .45 + .1 * i) for i in range(4)]; M.put(vento(.4, 250, 1700, .8), TP - .34, .7); M.put(baque(110, .3), TP, 1.0); M.put(palma(), TP, .6); M.put(escorrega(500, 1500, .2), TP, .25); M.put(splat(), TP + .19, 1.0, rev=.1); M.put(baque(70, .4), TP + .19, .8); t = T(.9); M.put(filt(saw(1100 + 500 * t + 60 * np.sin(tau * 23 * t), t), 900, 4200) * np.clip(np.sin(tau * 5 * t), 0, 1) * .3, TP + .42, .12)
    M.mus(trombone([58, 57, 56, 55], .17), TP + .42, .42, 0, .15); M.put(estalo(700), TP + .74, .35); M.voz(0, .05, max=2.15); M.voz(1, 2.62, max=2.05); M.voz(2, 5.62, max=1.5); M.voz(3, 7.2, max=1.6); M.fecha(mus=-21.5, abaixa=.72)
def n04_domino():
    import json; M = Mesa('n04_domino', sala=1.1); E = json.load(open(f'{AQ}/n04_domino/tempos.json')); BUM = 8.62; I = E['ini']; n = len(I)
    for i, t in enumerate(I[1:], 1): k = i / (n - 1); f = 1500 * (.12 ** k); M.put(pedra(f, .1 + .3 * k, .5), t, .55 + .35 * k, .5 - k, rev=.12 + .2 * k); k > .35 and M.put(baque(150 - 95 * k, .2 + .25 * k), t, .25 + .9 * k, rev=.15); k > .5 and M.put(bum(.9, 34, 60, 5), t, .35 * k)
    M.put(plim((79, 86), .07, .4), .92, .25); [M.put(tecla(), .02 + i * .062, .3) for i in range(10)]; M.put(vento(.5, 300, 1500), .95, .25)
    b = .31                                                # marcha de caixinha que engrossa a cada peça
    for i in range(int(6.9 / b)):
        t = 1.12 + i * b; k = i / 22; c = (i // 4) % 4; r = [45, 41, 38, 40][c]; ch = [[69, 72, 76], [69, 72, 77], [69, 74, 77], [68, 71, 76]][c]
        if t > 8.2: break
        M.mus(corda(ch[i % 3] + 12 * (i % 4 == 3), .5, .985, 4200), t, .3, .3 * (-1) ** i, .15); i % 2 == 0 and M.mus(baixao(r - 12 * (k > .5), .6), t, .4 + .3 * k); i % 4 == 2 and M.mus(tamborim(.7), t, .12); k > .3 and M.mus(tapete([r + 12, r + 19, r + 24], b * 1.1, 500 + 2200 * k, .04), t, .06 + .16 * k); k > .55 and M.mus(tom(95), t, .5 * k)
    M.put(sobe(1.6), BUM - 1.6, .5); [M.put(coracao(), 7.05 + i * .42, .7) for i in range(4)]; t = T(1.2); M.put(filt(saw(46 + 26 * t, t) + ru(len(t)) * .3, hi=420) * (t / 1.2) ** 2, BUM - 1.2, .4)
    M.put(bum(1.4, 30, 150, 3), BUM, 1.35, rev=.35); M.put(baque(60, .6), BUM, 1.2, rev=.3); M.put(filt(ru(1.2 * SR), hi=2200) * np.exp(-T(1.2) * 6), BUM, .5); [M.put(pedra(300 + 500 * rng.random(), .15), BUM + .1 + .5 * rng.random(), .15, rng.random() * 1.6 - .8) for _ in range(9)]
    for i, (m, d) in enumerate(((76, 0), (76, .13), (79, .26), (76, .56), (76, .69), (79, .82))): M.put(caixinha(m + 12, .9), BUM + .52 + d, .34, .2 * (-1) ** i, rev=.35)   # Berceuse de Brahms (domínio público)
    M.voz(0, .12, max=1.0); M.voz(1, 1.98, max=.95); M.voz(2, 2.92, max=1.2); M.voz(3, 4.18, max=1.2); M.voz(4, 5.42, max=1.5); M.voz(5, 7.0, max=1.35, rev=.12); M.fecha()
def n05_cabe():
    M = Mesa('n05_cabe', sala=.7); TQ = [.18, .5, .8, 1.1, 1.4, 1.7, 2.0, 2.3, 2.98, 3.62, 4.26]; CH = [t + .62 for t in TQ]; b = .5; VEM, SE = 7.28, 8.35
    AC = [[60, 64, 67, 72], [57, 60, 64, 69], [65, 69, 72, 77], [67, 71, 74, 79]]; RZ = [36, 33, 41, 43]
    def uke(t0, t1, v=1.):
        for i in range(int(round((t1 - t0) / (b / 4)))):
            t = t0 + i * b / 4; c = int((t + .001) // (b * 4)) % 4; k = i % 8; k in (0, 2, 3, 5, 6, 7) and M.mus(acorde(AC[c] if k in (0, 3, 6) else AC[c][::-1], .28, .978, 6500, .006), t, .34 * v * (1.2 if k in (0, 3, 6) else .7), -.25); k in (0, 6) and M.mus(baixao(RZ[c] + (7 if k else 0), .4), t, .5 * v); M.mus(ganza(), t, .1 * v * (1.6 if k % 4 == 2 else 1), .3); k == 4 and M.mus(palma(), t, .28 * v); k in (0, 6) and M.mus(surdo(70, .25, 12), t, .4 * v)
    uke(0, 5.0); t = T(10); M.put(filt(ru(len(t)), 300, 1500) * (.5 + .5 * np.sin(tau * .22 * t)) ** 2, 0, .05)
    for i, m in enumerate((76, 0, 79, 81, 79, 0, 76, 0, 72, 0, 74, 76, 0, 0, 0, 0)): m and M.mus(assobio(m + 12, .2), i * b / 2, .1, .3, .15)
    for i, (a, c) in enumerate(zip(TQ, CH)): M.put(escorrega(1500 + 60 * i, 520, .6), a, .13, -.3 + .06 * i); M.put(baque(95 - 3 * i, .25), c, .8); M.put(mola(170 + 14 * i, .35), c + .02, .26, .2); M.put(palma(), c, .15); M.put(sino(72 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17][i], .3, 12), c, .16)
    M.put(arranhao(.3), 4.98, .4); M.put(coro([60, 64, 67, 72, 76], 2.9, 'a', .3), 5.15, .42, rev=.6); M.put(sino(91, 1.6, 2.5), 5.25, .16, rev=.5); [M.put(caixinha([72, 76, 79, 84, 88, 91, 96, 100][i % 8] + 0, .7), 7.25 + i * .06, .13, .5 * (-1) ** i, rev=.4) for i in range(16)]
    M.put(coro([65, 69, 72, 77, 81], 1.4, 'a', .15), 7.35, .36, rev=.6); M.put(baque(80, .3), SE, .8); M.put(mola(150, .5), SE + .02, .35); M.put(plim((84, 88, 91, 96), .05, .6), SE + .05, .3, rev=.3); uke(SE + .05, 10, 1.); M.put(torcida(1.3, 'e', 24, p=(200, 460)), SE + .1, .3); M.put(estalo(700), SE + .36, .35); t = T(.32); [M.put(filt(qua(392, t) + qua(494, t), 300, 3500) * np.clip(np.minimum(t / .02, (.32 - t) / .03), 0, 1), 9.25 + a, .12) for a in (0, .22)]
    M.voz(0, .08, max=2.3); M.partes(1, [3.52, 4.16, 4.8]); M.voz(2, 5.34, max=2.15); M.voz(3, 7.62, max=1.5); M.fecha()
def n06_assunto():
    M = Mesa('n06_assunto', sala=1.4); A, C1, C2, C3, B, D = 3.25, 4.25, 4.85, 5.45, 6.18, 7.8; b = .52
    t = T(A + .3); [M.put(filt(ru(len(t)), 900 + 500 * k, 7000) * np.minimum(1, (A + .3 - t) / .3), 0, .055, -.5 + k) for k in (0, 1)]; [M.put(estalo(900 + 900 * rng.random(), .03), rng.random() * A, .07 * rng.random(), rng.random() * 2 - 1) for _ in range(60)]
    W_ = [38, 41, 45, 48, 46, 45, 43, 40, 38, 45, 50, 49, 48, 45]                      # contrabaixo andando em ré menor
    for i in range(int(B / b)):
        t = i * b; M.mus(baixao(W_[i % 14], .55), t, .62); M.mus(filt(ru(.3 * SR), 2500, 9000) * np.sin(np.pi * np.linspace(0, 1, int(.3 * SR))) ** 2, t, .06, .2); M.mus(prato(30, .12), t, .09, .3); i % 2 and (M.mus(prato(22, .16), t + b * .66, .07, .3), M.mus(palma(), t, .05))
        i % 4 == 0 and M.mus(tapete([[50, 53, 57, 60], [46, 53, 58, 62], [43, 50, 58, 65]][i // 4 % 3], b * 3.6, 1100, .2), t, .13, 0, .3)
    for t, m, d, g in ((.30, 69, .42, 67), (.78, 74, .30, None), (1.12, 77, .95, 76), (2.12, 76, .28, None), (2.44, 74, .28, None), (2.74, 69, .7, 70), (3.75, 65, .30, None), (4.08, 67, .28, None), (4.38, 69, .85, 68)): M.mus(saxo(m, d, g), t, .26, -.12, .35)
    for f in (0, .32, 2.75): M.put(foto(), f, .55, rev=.2)
    for i, ch in enumerate('HORA DA MORTE: 22:47'): ch != ' ' and M.put(tecla(), .6 + i / 26, .5, .1)
    M.put(baque(55, .4), A, .8, rev=.4); M.put(sino(50, .7, 6), A, .25, rev=.4); M.put(foto() * .6, A + .35, .3)
    [M.put(cuica(330 + 60 * (i % 2), 420, .1), C1 + .05 + i * .1, .3) for i in range(5)]; M.put(escorrega(330, 190, .45) * .6, C2 + .06, .22); M.put(plim((79, 84, 91), .06, .4), C3 + .05, .25, rev=.2)
    for c in (C1, C2, C3): M.put(baque(120, .15), c, .35)
    for k, ms in ((0, [38, 44, 50, 53]), (.26, [37, 43, 49, 55])): M.put(metal(ms, .5 if k else .24, 3200), B + k, .75, 0, rev=.5); M.put(tom(60, .5), B + k, .9, rev=.3)
    M.put(bum(1.3), B, .9); t = T(D - B - .1); si = np.where(np.sin(tau * 2.55 * t) > 0, 640, 860); M.put(filt(saw(lfilter([.004], [1, -.996], si.astype(float) - 640) + 640, t), 400, 3000), B + .2, .085, .1, rev=.3); M.mus(tapete([26, 38, 44], D - B, 420, .3), B, .4)
    M.put(filt(sum(saw(f, T(.9)) for f in (213, 341, 557, 811)), 200, 5200) * np.exp(-T(.9) * 9) * .3, D, .9, 0, rev=.6); M.put(baque(48, .5), D, 1.2, rev=.3)
    for i, m in enumerate((38, 45, 50)): M.mus(baixao(m, .8), D + .28 + i * b * .5, .6)
    M.mus(tapete([50, 53, 57, 64], 2.0, 1300, .2), D + .28, .2, 0, .3); [M.mus(sino(m, 1.5, 2.6), D + .3 + i * .1, .12, .3 * (-1) ** i, .4) for i, m in enumerate((74, 77, 81, 88))]; M.mus(saxo(81, .5, 79), D + 1.05, .2, 0, .4); M.mus(saxo(74, .9, 76), D + 1.5, .22, 0, .4)
    M.put(baque(75, .35), 8.8, 1.3, rev=.15); M.put(palma(), 8.8, .35); M.voz(0, .33, max=2.7); M.voz(1, 3.3, max=2.3); M.voz(2, 6.32, rev=.14); M.voz(3, 8.02); M.fecha(mus=-19, fx=-21)
def n07_tatica():
    M = Mesa('n07_tatica', sala=.8); q = .125; ES, CO, JA = 5.72, 6.28, 7.3; samba(M, 0, ES, q, .95)
    for i in range(int(ES / q)):
        t = i * q; k = i % 16; c = (i // 16) % 3; r = [45, 50, 40][c]; ac = [[57, 60, 64, 67], [57, 62, 65, 69], [56, 59, 62, 68]][c]; k in (0, 3, 6, 8, 11, 14) and M.mus(acorde([m + 12 for m in ac], .16, .955, 7000, .005), t, .34, -.35); k in (0, 6, 8, 14) and M.mus(baixo(r if k in (0, 8) else r - 5, .2), t, .42)
    for i, m in enumerate((81, 0, 0, 84, 0, 83, 0, 81, 0, 0, 76, 0, 77, 0, 76, 0, 74, 0, 0, 77, 0, 76, 0, 74, 0, 0, 69, 0, 72, 0, 74, 0, 76, 0, 0, 80, 0, 83, 0, 86, 0, 84, 83)): m and i * q < ES and M.mus(assobio(m, .16), i * q, .09, .25, .15)
    M.put(torcida(6.1, 'o', 30, 1.25, (110, 260)) * np.interp(np.arange(int(6.1 * SR)) / SR, [0, 3.4, 5.2, 6.1], [.35, .4, 1, 1]), -.2, .30); M.put(apito(.34), .02, .28, rev=.2)
    for t, l in ((1.0, .2), (1.75, .5), (2.1, 0), (2.8, -.5), (3.35, -.6), (3.8, -.4), (4.4, -.2)): M.put(vento(.42, 500, 2100), t, .5, l); M.put(filt(ru(.3 * SR), 1500, 5000) * np.sin(np.pi * np.linspace(0, 1, int(.3 * SR))), t, .06, l)
    M.put(cuica(300, 620, .3), 4.2, .4, -.1); M.put(cuica(560, 330, .32), 4.52, .4, .2); M.put(sobe(1.3), ES - 1.3, .4)
    M.put(arranhao(.34), ES, .7); M.put(torcida(1.5, 'u', 34, .78, (150, 330)), ES + .02, .55, rev=.2); M.put(bum(1.0), ES, .7); [M.put(bip(92, .07), CO + .02 + i * .14, .2, .3) for i in range(6)]; [M.put(filt(qua(98, T(.16)), hi=900), CO + .02 + i * .3, .25) for i in range(3)]
    t = T(1.0); M.mus(tapete([45, 51, 57], 1.4, 800, .1), ES + .1, .35); [M.mus(tom(70, .3), ES + .3 + i * .2, .5) for i in range(5)]
    for i in range(5): M.put(cuica(260 + 50 * i, 520 + 40 * i, .28), JA + i * .11, .42, [-.6, .3, .6, -.2, 0][i]); M.put(estalo(500 + 90 * i), JA + i * .11, .4)
    M.put(metal([57, 63, 69, 75], .7), JA - .13, .4, rev=.3); [M.put(apito(d), a, .26, rev=.25) for a, d in ((7.95, .16), (8.18, .16), (8.41, .5))]; M.put(torcida(1.8, 'a', 28, .9, (150, 360)), JA, .26); samba(M, 8.75, 10, q, .95); M.mus(trombone([64, 63, 62, 57], .15), JA + .15, .3, 0, .2)
    M.voz(0, .32, max=3.2); M.voz(1, 3.62, max=2.0); M.partes(2, [5.76, 6.32]); M.fecha()
def n08_bolsa():
    M = Mesa('n08_bolsa', sala=.8); VE = [.25, .75, 1.3, 2.1, 2.62]; CAI, BAT, DO, CP = 3.35, 4.5, 5.55, 7.35; q = .115
    for i in range(int(2.6 / q)):
        t = i * q; k = i % 8; sb = [0, 0, 2, 4, 5, 7][min(5, int(t / .45))]; M.mus(pulsar([60, 64, 67, 72, 67, 64, 67, 71][k] + sb, .11, .3, 9), t, .22, .4 * (-1) ** i, .1); i % 4 == 0 and (M.mus(bumbo(), t, .7), M.pulso(t, .16)); i % 4 == 2 and M.mus(prato(28, .12), t, .2); k == 4 and M.mus(palma(), t, .38); i % 2 == 0 and M.mus(baixo(36 + sb, .18), t, .42)
    M.put(burburinho(3.3, 20), 0, .10); [M.put(plim((84 + 2 * i, 88 + 2 * i, 91 + 2 * i), .045, .35), t, .26, 0, rev=.1) for i, t in enumerate(VE[:4])]; M.put(sino(88, .8, 5), .02, .22); M.put(plim((86, 93), .08, .4), 1.27, .3)
    M.put(plim((79, 74), .1, .4), 2.64, .28); M.mus(tapete([57, 58, 64], .9, 900, .2), 2.62, .35); M.put(coracao(), 2.75, .6); M.put(errado(.3), 2.66, .16)
    M.put(escorrega(1500, 150, 1.15), CAI, .22, rev=.1); M.put(vento(1.15, 300, 1900, .9), CAI, .36); t = T(1.15); M.put(filt(qua(880, t) * (np.sin(tau * 7 * t) > 0), hi=3000), CAI, .05); [M.put(baque(120 - 6 * i, .15), CAI + i * .14, .3) for i in range(8)]
    M.put(bum(1.4), BAT, 1.3, rev=.3); M.put(baque(60, .5), BAT, 1.2); M.put(splat() * .6, BAT, .6); [M.put(pedra(1500 + 1800 * rng.random(), .2, .3), BAT + rng.random() * .4, .12, rng.random() * 2 - 1, rev=.2) for _ in range(12)]
    for i, m in enumerate((69, 0, 64, 0, 60)): m and M.mus(corda(m, .9, .994, 2200), 4.82 + i * .13, .5, 0, .4)
    M.put(plim((88, 95), .09, .5), DO, .4, rev=.15); [M.put(coracao(), DO + .35 + i * .42, .5 + .1 * i) for i in range(4)]; M.mus(tapete([60, 64, 67, 71], 1.6, 1500, 1.0), DO + .2, .32, 0, .3); M.put(estalo(620), 6.62, .4); M.put(sobe(1.0), CP - 1.0, .55); M.put(tecla(), 7.22, 1.0); M.put(baque(140, .12), 7.22, .7)
    M.put(caixareg(), CP, .42, rev=.1); M.put(bum(.8), CP, .5); M.put(torcida(1.3, 'e', 26), 8.8, .24); [M.put(plim((84, 88, 91, 96), .03, .2), 8.9 + i * .16, .12, .5 * (-1) ** i) for i in range(6)]
    for i in range(int((10 - CP) / q)):
        t = CP + i * q; k = i % 8; c = (i // 8) % 3; r = [36, 41, 43][c]; ac = [[72, 76, 79], [72, 77, 81], [71, 74, 79]][c]; k % 4 == 0 and (M.mus(bumbo(), t, .8), M.pulso(t, .18, .6)); k % 4 == 2 and M.mus(prato(24, .13), t, .24); k == 4 and M.mus(palma(), t, .5); k in (0, 3, 6) and M.mus(metal(ac, .3, 4200), t, .36, 0, .15); k % 2 and M.mus(baixo(r, .1), t, .5); M.mus(pulsar(ac[i % 3] + 12, .1, .3, 10), t, .16, .5 * (-1) ** i)
    M.voz(0, .1, max=2.05); M.pedacos(1, [1.92], [2.24, 3.76], vel=[1.2, 1], v=1.12); M.partes(2, [4.78, 5.62, 7.66], mn=.1, v=1.12); M.fecha(mus=-23, fx=-21, abaixa=.75)
def n09_solar():
    M = Mesa('n09_solar', sala=2.2); A, B, D = 2.42, 4.72, 7.5; q = .15
    ac = [(0, A, [48, 55, 60, 64, 67], 72), (A, B, [45, 52, 57, 60, 64], 69), (B, D, [41, 53, 57, 60, 65], 77), (D, 10.1, [38, 45, 50, 53, 56], 62)]
    for t0, t1, a, m in ac: M.mus(tapete(a, t1 - t0 + .3, 1500 if t0 < D else 520, .25), t0, .5, 0, .3)
    ARP = [0, 2, 4, 2, 3, 4, 3, 1]
    for i in range(int(10 / q)):
        t = i * q; a = next(a for t0, t1, a, m in ac if t0 <= t + 1e-6 < t1 or t1 > 10); t < D and M.mus(caixinha(a[1 + ARP[i % 8] % 4] + 24, .9), t, .30, .45 * (-1) ** i, .35)
        t < D and i % 8 == 0 and (M.mus(bumbo(), t, .5), M.pulso(t, .2, .5)); t < D and i % 4 == 2 and M.mus(ganza(.05), t, .10, .3); t < D and i % 8 == 4 and M.mus(palma(), t, .22, 0, .2)
        t < D and i % 4 == 0 and M.mus(baixo(a[0] - 12 if a[0] > 47 else a[0], .5), t, .5)
    for i, (t, m) in enumerate(((0, 79), (.45, 76), (.9, 81), (1.35, 79), (1.8, 84))): M.mus(assobio(m, .4), t, .11, .2, .35)
    M.put(plim((84, 88, 91, 96), .05, .6), .03, .28, rev=.3)
    for i in range(4): M.put(escorrega(300 + 60 * i, 900 + 90 * i, .16), .42 + i * .2, .2, [.5, -.5, -.4, .5][i]); M.put(estalo(700 + 80 * i), .5 + i * .2, .5, [.5, -.5, -.4, .5][i])
    for t in (A, D): M.put(vento(.6, 500, 3200), t - .28, .42, rev=.2)
    for i, m in enumerate((72, 76, 79, 84)): M.put(sino(m, 1.6, 3), A + .12 + i * .13, .22, .4 * (-1) ** i, rev=.4)
    M.put(plim((91, 96, 100), .06, .7), 3.05, .34, rev=.4); M.put(sobe(.8), 3.9, .22); M.put(vento(.75, 300, 2600), 4.0, .55, .3)
    M.put(vento(.5, 700, 4200, .5), B - .22, .4, .5); t = T(2.4); M.put(filt(ru(len(t)), 1200, 6000) * (.5 + .5 * np.sin(tau * 11 * t)) * np.exp(-((t - 1.6) / .7) ** 2), B, .06); M.put(estalo(600), 6.2, .5); M.put(plim((79, 86), .07, .3), 6.22, .28); M.put(vento(.55, 600, 5200, .95), 7.0, .75, -.5)
    M.put(bum(2.0), D, 1.1, rev=.4); t = T(2.5); g = np.cumsum(38 + 5 * np.sin(tau * .7 * t)) / SR; M.put(np.tanh(2.2 * np.sin(tau * g)) * np.minimum(1, t * 5) * .5, D, .36); M.put(filt(ru(len(t)), 90, 420) * (.6 + .4 * np.sin(tau * 1.3 * t)), D, .12, 0, rev=.2)
    for i in range(8): M.put(estalo(420 + 60 * (i % 3)), D + .25 + i * .27, .16, .7 * (-1) ** i); M.put(escorrega(900, 160, .26), D + .25 + i * .27, .07, .5 * (-1) ** i, rev=.2)
    [M.mus(corda(m, 1.2, .996, 1500), D + .3 + i * .3, .4, 0, .4) for i, m in enumerate((50, 53, 56, 59, 62, 59))]; M.put(caixareg(), 8.22, .28, rev=.1); M.put(estalo(700), 8.98, .5); M.put(plim((74, 78, 81), .06, .4), 8.98, .3, rev=.2)
    M.voz(0, .08, max=2.3); M.voz(1, 2.5, max=2.15); M.voz(2, 4.84, max=2.72, v=1.1); M.voz(3, 7.66, max=2.25, v=1.12); M.fecha(mus=-21.5, fx=-21, abaixa=.7)
def n10_raiox():
    M = Mesa('n10_raiox', sala=.9); I1, I2, I3, Q, RV, CO = 2.3, 3.25, 4.1, 5.35, 7.0, 8.35; b = .275
    t = T(7.1); M.put(filt(saw(55, t) * .3 + ru(len(t)) * .5, 70, 420) * (.8 + .2 * np.sin(tau * 9 * t)) * np.minimum(1, (7.1 - t) * 6), 0, .16); [M.put(baque(180, .05), i * .31, .10, -.4) for i in range(22)]
    M.put(burburinho(10, 14), 0, .05); M.put(vento(.8, 300, 1400), 0, .4, .4)
    LB = [45, 0, 45, 52, 0, 45, 50, 51]                                             # baixo de "investigação", seco e na ponta do pé
    for i in range(int(Q / b * 2)):
        t = i * b / 2; k = i % 16; k % 2 == 0 and LB[k // 2] and M.mus(baixo(LB[k // 2], .16), t, .5); k % 4 == 0 and (M.mus(bumbo(), t, .55), M.pulso(t, .15, .4)); k % 8 == 4 and M.mus(estalo(1500, .05), t, .45, 0, .15); k % 2 and M.mus(prato(24, .1), t, .13, .3); k in (3, 6, 11, 14) and M.mus(marimba([69, 72, 76, 75][i // 4 % 4], .3), t, .30, -.3, .15)
    for i, (a, m) in enumerate(((I1, 84), (I2, 86), (I3, 88))): M.put(vento(.3, 700, 2800), a, .42); M.put(bip(m, .08), a + .14, .32, .2); M.put(bip(m + 7, .13), a + .24, .34, .2); M.put(baque(110, .16), a + .26, .5)
    for i in range(3): M.put(tom(50 - 3 * i, .4), Q + i * .55, .9, rev=.3); M.put(bip(76 + (5 if i == 2 else 0), .1), Q + i * .55, .34); M.mus(tapete([45, 46 + i, 52], .5, 900, .05), Q + i * .55, .3); [M.put(tecla(), Q + i * .55 + j * .1375, .35, .3 * (-1) ** j) for j in range(4)]
    M.put(sobe(1.5), RV - 1.5, .5); M.put(vento(.45, 900, 5000), RV - .05, .8); M.put(plim((79, 84, 88), .05, .5), RV + .02, .36, rev=.3); M.put(bum(.9), RV, .6)
    M.mus(trombone([65, 64, 63, 62], .24), RV + .28, .34, 0, .2); M.mus(tapete([50, 53, 57], 1.4, 900, .1), RV + .1, .25)
    for k in (0, .06, .13): M.put(estalo(300 + 900 * k, .05), CO - .06 + k, .9, rev=.15)
    M.put(caixa(), CO, .5); M.put(vento(.35, 400, 2600), CO - .2, .5, .6); M.put(errado(.45), CO + .02, .26); [M.put(coracao(), CO + .2 + i * .46, .4) for i in range(3)]
    for i in range(12):
        t = CO + .15 + i * b / 2; k = i % 8; M.mus(baixo([45, 45, 52, 45][i // 2 % 4], .14), t, .4) if i % 2 == 0 else M.mus(prato(24, .1), t, .13, .3); k in (1, 4, 6) and M.mus(marimba([76, 75, 72, 69][i % 4], .3), t, .3, -.3, .15); k == 4 and M.mus(estalo(1500, .05), t, .45, 0, .15)
    M.put(estalo(700), 9.05, .5); M.put(plim((81, 86), .07, .35), 9.07, .3, rev=.2); M.voz(0, .12, max=2.05); M.pedacos(1, [.52, 1.245], [2.46, 3.41 - .05, 4.26]); M.voz(2, 7.2, max=1.2); M.voz(3, 8.42, max=1.4); M.fecha(mus=-20, fx=-19.5)
def n17_placa():
    M = Mesa('n17_placa', sala=.6); T1, T2, T3, T4 = 2.12, 3.42, 5.45, 7.52
    for k in range(3): t = .33 + k * .62; M.put(escorrega(1500, 420, .13), t, .3, .1); M.put(baque(82, .26), t + .1, .9); M.put(splat(), t + .12, .3, .2); M.put(caixa(), t + .1, .2)
    for k in (.0, .12, .2): M.put(pedra(420, .05, .7), .02 + k, .16)
    M.put(arranhao(.28), T1 - .02, .4); [M.put(estalo(620 + 60 * i), T1 + .14 + i * .1, .22, -.3) for i in range(3)]; M.put(vento(.4, 260, 900, .5), T1 + .42, .32)
    bossa(M, 2.86, T4, [(48, (64, 67, 71, 74)), (45, (60, 64, 67, 71)), (50, (62, 65, 69, 72)), (43, (62, 65, 71, 74))], .5, .9)
    for i, m in enumerate((79, 76, 74, 76, 79, 83, 81, 79, 76, 74, 71, 74, 76, 79, 76, 74, 72, 74)): t = 2.86 + i * .25; t < T4 and M.mus(marimba(m, .4), t, .3, .25 * (-1) ** i, .12)
    M.put(plim((84, 88), .06, .3), T2 + .06, .3); M.put(estalo(420, .12), T2 + .02, .4)
    for i in range(8): t = T2 + .36 + i * .222; t < T3 + .1 and M.put(pedra(300 + 40 * (i % 2), .07, .9), t, .5, -.2 + .06 * i)
    for i in range(12): M.put(pedra(520, .04, .9), 4.05 + i * .11, .13, .5 - .08 * i)
    M.put(vento(.4, 500, 2400, .5), 4.3, .25, .3); M.put(estalo(800), T2 + .52, .4, .3)
    for i, m in enumerate((88, 91, 95, 100)): M.put(caixinha(m, 1.), T3 + .5 + i * .16, .2, .3 * (-1) ** i, rev=.3)
    M.put(plim((79, 84, 88), .05, .4), T3 + 1.0, .3)
    M.put(escorrega(500, 2200, .16), T4 - .05, .3); M.put(baque(64, .5), T4 + .13, 1.1, rev=.15); M.put(bum(.8, 44, 90, 6), T4 + .13, .5); M.put(prato(9, .6), T4 + .14, .2); M.put(splat(), T4 + .15, .5); M.put(mola(240, .5), T4 + .22, .3, .3)
    M.put(estalo(300, .12), T4 + .56, .6); M.put(baque(120, .15), T4 + .6, .5)
    for i in range(3): [M.mus(acorde(a, .5, .99, 3000, .02), 8.2 + i * .5, .5, -.2) for a in ((60, 64, 67, 71),)]; M.mus(baixao(48, .5), 8.2 + i * .5, .5)
    for i, m in enumerate((84, 83, 79, 76, 79, 84)): M.mus(marimba(m, .4), 8.2 + i * .25, .32, .2 * (-1) ** i, .15)
    M.put(plim((84, 88, 91), .05, .5), 8.52, .35); M.voz(0, .1, max=1.95, v=1.1); M.voz(1, 2.3, max=1.5, v=1.1); M.voz(2, 4.62, max=2.4, v=1.1); M.voz(3, 7.78, max=1.3, v=1.1); M.fecha(mus=-21.5, fx=-20.5, abaixa=.72)
def impr(s, v=1.):                                       # cabeça térmica imprimindo
    t = T(s); return bor(filt(ru(len(t)), 900, 5200) * (.35 + .65 * (np.sin(tau * 62 * t) > -.2)) * .8 + .35 * filt(qua(np.full(len(t), 124.), t), hi=1500), .004, .02) * v
def n12_nota():
    M = Mesa('n12_nota', sala=.5); H_ = [46, 128, 92, 62, 36, 76, 76, 52, 76, 52, 76, 104, 36, 96, 70, 136, 104, 56, 30]; Q = [0, 0, 0, .1, .22, .62, 1.72, 2.36, 3.02, 4.02, 4.72, 5.42, 6.9, 7.0, 7.32, 7.95, 8.42, 8.6, 8.7]
    for h, t in zip(H_, Q): t > 0 and (M.put(impr(.09 + h / 900), t, .42, -.1), M.put(tecla(), t + .09 + h / 900, .3))
    M.put(burburinho(10.), 0, .16); samba(M, 0, 10, .15, .85)
    for i in range(9):                                    # cavaquinho
        for j, k in enumerate((0, 3, 6, 10, 12)): t = i * 1.2 + k * .15; t < 9.9 and M.mus(acorde([(62, 66, 69, 74), (59, 63, 66, 69), (64, 67, 71, 74), (57, 61, 64, 67)][i % 4], .22, .975, 5200, .005), t, .42, .35)
        M.mus(baixao([38, 35, 40, 45][i % 4], .6), i * 1.2, .5); M.mus(baixao([45, 42, 47, 40][i % 4], .5), i * 1.2 + .6, .42)
    M.put(estalo(700, .12), 3.64, .5, .2); M.put(plim((88, 93), .07, .3), 3.68, .25, .2); M.put(plim((81, 76), .09, .35), 4.26, .4, .2)
    M.put(baque(84, .3), 6.12, 1.15, .3, rev=.15); M.put(caixa(), 6.12, .4, .3)
    M.put(caixareg(), 7.12, .4); M.put(sobe(.5), 7.6, .12); M.put(estalo(500), 8.52, .4)
    M.pedacos(0, [1.17], [.5, 1.78], v=1.1); M.voz(1, 3.06, max=1.25, v=1.12); M.voz(2, 5.3, max=1.1, v=1.12); M.voz(3, 7.3, max=1.1, v=1.12); M.fecha(mus=-22, fx=-21.5, abaixa=.72)
def n14_metro():
    M = Mesa('n14_metro', sala=.55); q = 60 / 116 / 4; AC = [(45, (69, 72, 76, 79)), (41, (69, 72, 77, 81)), (48, (67, 72, 76, 79)), (43, (67, 71, 74, 79))]
    for i in range(int(10 / q)):
        t = i * q; k = i % 16; r, v = AC[(i // 16) % 4]
        if k % 4 == 0: M.mus(bumbo(.3), t, .75); M.pulso(t, .2, .45)
        if k % 4 == 2: M.mus(prato(34, .09), t, .22, .2)
        if k in (4, 12): M.mus(palma(), t, .34, -.1, .15)
        if k in (0, 3, 6, 10, 13): M.mus(filt(sum(saw(hz(m - 12), T(.16)) for m in v), hi=2200) * np.exp(-T(.16) * 14), t, .12, .25 * (-1) ** i, .15)
        if k in (0, 3, 8, 11, 14): M.mus(baixo(r - 12 * (r > 44) + (12 if k == 14 else 0), .16), t, .5)
        if k % 2 == 0: M.mus(marimba(v[(i // 2 * 3) % 4] + 12, .22), t, .13, -.35, .1)
    def dim(t0, ms=(79, 76, 72), v=.5): [M.put(sino(m, 1.1, 3.4), t0 + i * .2, v, -.1 + .1 * i, rev=.25) for i, m in enumerate(ms)]
    dim(.0, (76, 79, 84), .32); t = T(1.5); M.put(filt(ru(len(t)), 60, 420) * np.minimum(1, t * 6) * np.where(t > 1.1, np.maximum(0, 1 - (t - 1.1) / .4), 1), 0, .5); [M.put(pedra(160, .07, .8), .1 + i * .19 + (i % 2) * -.07, .32, -.2) for i in range(7)]
    t = T(.42); M.put(filt(sum(saw(2300 * k * (1 - .25 * t), t) for k in (1, 1.31)), 1500, 7000) * np.sin(np.pi * t / .42) ** 2, 1.08, .07, .2); M.put(baque(70, .3), 1.46, .8); M.put(vento(.35, 900, 300, .3), 1.5, .3)
    for i in range(6): M.put(estalo(500 + 70 * i, .1), 1.56 + i * .1, .42, .4 * (-1) ** i)
    for i in range(18): M.put(vento(.16, 900, 2600, .7), 2.02 + i * .055, .1, .5 * (-1) ** i); M.put(pedra(900 + 40 * i, .05, .9), 2.42 + i * .055, .16, .3 * (-1) ** i)
    M.put(caixareg(), 3.36, .32); t = T(2.6); M.put(filt(ru(len(t)), 60, 460) * np.minimum(1, t * 3) * np.minimum(1, (2.6 - t) * 3), 3.3, .5); [M.put(pedra(170, .07, .8), 3.4 + i * .17, .3, -.2) for i in range(14)]
    for i in range(3): M.put(pedra(240, .1, 1.), 3.9 + i * .32, .45, -.5); M.put(filt(ru(int(.2 * SR)), 300, 2400) * np.exp(-T(.2) * 14), 3.9 + i * .32, .25, -.5)
    M.put(errado(.3), 4.42, .16)
    for a, b in ((5.95, 6.45), (6.85, 7.35), (7.7, 8.3)):
        M.put(mola(300, .3), a - .06, .4, .1); [M.put(tom(300 + 60 * (i % 2), .07), a + i * .062, .5, .1) for i in range(int((b - a) / .062))]; M.put(vento(b - a, 400, 2000, .6), a, .3); M.put(estalo(900), b + .02, .35)
    dim(8.45, (79, 84, 88), .4); M.put(estalo(420, .12), 8.46, .5)
    M.voz(0, .22, max=2.65, v=1.12); M.voz(1, 3.98, max=1.2, v=1.12); M.voz(2, 5.92, max=2.35, v=1.12); M.fecha(mus=-22.5, fx=-22, abaixa=.72)
def n15_busca():
    M = Mesa('n15_busca', sala=.6); Q = [(0, 15), (1.18, 24), (2.42, 29), (3.66, 17), (4.72, 18), (5.86, 26), (7.12, 18), (8.28, 24)]; b = .5
    for t0, n in Q:
        for i in range(n): (i % 5 != 3) and M.put(tecla(), t0 + i / 30, .34 + .12 * (i % 3), .1)
    pz = lambda m, s=.24: bor((sen(hz(m), T(s)) + .5 * sen(hz(m) * 2, T(s)) * np.exp(-T(s) * 18) + .2 * saw(hz(m), T(s)) * np.exp(-T(s) * 30)) * np.exp(-T(s) * 14), .001, .02)   # pizzicato
    MEL = [72, 0, 76, 79, 77, 0, 74, 0, 71, 0, 74, 77, 76, 0, 72, 0]
    def alegre(a, z, v=1., cheio=0):
        n = int(round((z - a) / (b / 4)))
        for i in range(n):
            t = a + i * b / 4; k = i % 16; c = (i // 8) % 2; m = MEL[k]
            m and M.mus(pz(m), t, .5 * v, .25, .12); (k % 4 == 0) and M.mus(pz([48, 43][c] + (7 if k % 8 == 4 else 0), .3), t, .62 * v, -.1); (k % 4 == 2) and M.mus(acorde([(64, 67, 72), (62, 65, 71)][c], .2, .96, 5000, .004), t, .3 * v, -.3)
            (k % 4 == 2) and M.mus(ganza(), t, .16 * v, .3); cheio and k % 8 == 4 and M.mus(palma(), t, .4, 0, .15); cheio and k % 4 == 0 and M.mus(bumbo(.25), t, .4)
    alegre(0, 2.42); [M.put(arranhao(.12), .08 + i * .24, .1, -.4) for i in range(5)]; M.put(estalo(620, .1), 1.2, .25)
    M.put(ganza(.3), 1.78, .7, .1); M.put(ganza(.3), 2.02, .7, .1); M.put(estalo(300, .12), 2.14, .4, .3)
    M.put(cuica(150, 420, .95), 2.5, .22, .3); M.put(sobe(1.05), 2.46, .3); M.put(mola(130, .6), 3.46, .55, .3); M.put(baque(70, .4), 3.44, .8, .2)
    for i in range(10): t = 2.46 + i * .12; M.mus(pz(60 + i, .14), t, .35 + .02 * i, .1)
    for i in range(12): t = 3.66 + i * .177; M.mus(pz([45, 46, 45, 44][i % 4], .16), t, .7); M.mus(tom(90, .16), t, .45 if i % 2 == 0 else .22)
    for i in range(6): M.put(bip(97, .09), 3.72 + i * .16, .2, .4)
    t = T(2.0); M.put(filt(ru(len(t)) * (ru(len(t)) > 1.4), 700, 7000) * 1.4 + .35 * filt(ru(len(t)), 80, 600), 3.68, .3, .3)
    t = T(1.35); f = 620 + 270 * np.sin(tau * 1.5 * t - 1.2); M.put(filt(saw(f, t) + .4 * qua(f, t), 300, 3600) * np.minimum(1, t * 5) * np.minimum(1, (1.35 - t) * 4), 4.62, .2, -.3)
    t = T(.95); M.put(filt(ru(len(t)), 1200, 9000) * np.minimum(1, t * 20) * np.minimum(1, (.95 - t) * 5), 5.0, .4, .25)
    for i, (m, a, s) in enumerate(((69, 0, .2), (72, .2, .2), (76, .4, .55), (74, .98, .16), (72, 1.1, .16))): M.mus(saxo(m, s, m - 2), 5.9 + a, .5, 0, .35)
    M.mus(acorde((53, 57, 60, 64), 1.2, .996, 3000, .05), 5.88, .55, -.2, .2); M.mus(baixao(41, 1.1), 5.88, .6); [M.put(caixinha(84 + [0, 3, 7, 12, 15, 19][i], .9), 5.98 + i * .07, .16, .5 - .15 * i, rev=.3) for i in range(6)]
    for k in range(3): t = T(.22); M.put(sen(4300, t) * (np.sin(tau * 38 * t) > .1) * np.sin(np.pi * t / .22), 7.24 + k * .32, .09, .5 * (-1) ** k, rev=.2)
    M.put(plim((74,), .05, .3), 7.36, .25, -.2); M.put(baque(200, .1), 7.86, .3)
    alegre(8.28, 9.98, 1.05, 1); M.put(plim((84, 88, 91, 96), .05, .5), 8.34, .35, rev=.2); [M.put(estalo(700 + 90 * i), 8.5 + i * .2, .22, .3 * (-1) ** i) for i in range(6)]; [M.put(bip(97, .08), 9.4 + i * .17, .16, .4) for i in range(3)]
    M.fecha(mus=-18.5, fx=-19.5)
def n18_joao():
    M = Mesa('n18_joao', sala=.8); T1, T2, T3, T4 = 2.02, 3.62, 6.42, 8.02; b = .25
    MEL = [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 84, 83, 79, 77, 74]
    def ciranda(a, z, v=1., tr=0, len_=b):                # caixinha de aula
        for i in range(int(round((z - a) / len_))):
            t = a + i * len_; M.mus(caixinha(MEL[i % 16] + tr, .9), t, .34 * v, .2, .15); i % 2 == 0 and M.mus(marimba(MEL[i % 16] - 24 + tr, .5), t, .4 * v, -.2); i % 4 == 0 and M.mus(baixao(48 - 5 * ((i // 4) % 2) + tr, .6), t, .4 * v); i % 2 == 1 and M.mus(ganza(), t, .1 * v, .3)
    ciranda(0, T1)
    for i in range(60): t = .42 + i * .024; M.put(tom(150 + 40 * ((i * 7) % 5), .12), t, .22 + .1 * (i % 3 == 0), .6 * np.sin(i * 1.3)); i % 5 == 0 and M.put(baque(110, .16), t, .3)
    M.put(plim((84, 88, 91), .05, .3), 1.88, .3); M.put(estalo(420, .1), .02, .2); [M.put(tecla(), .02 + i * .05, .25) for i in range(11)]
    t = T(1.62); M.mus(filt(sum(saw(hz(m) * (1 + .003 * np.sin(tau * (3 + m % 3) * t)), t, m * .1) for m in (38, 44, 45, 51)), 60, 900) * np.minimum(1, t * 3), T1, .3, 0, .5); M.put(bum(1.6, 32, 60, 2.4), T1, .8); M.put(arranhao(.22), T1 - .02, .25)
    for i, m in enumerate((72, 75, 78, 75)): M.mus(caixinha(m, 1.4), T1 + .1 + i * .38, .34, .3 * (-1) ** i, .6)
    M.put(ruido(2600, .5, 300) * np.sin(np.pi * T(.5) / .5) * .3, T1 + .9, .2, .5)
    ciranda(T2, T3, .85, 0); [M.put(baque(170, .1), T2 + .02 + i * .11, .55, -.2) for i in range(2)]; t = T(.35); M.put(filt(saw(300 + 240 * t / .35 + 40 * np.sin(tau * 17 * t), t), 500, 2600) * np.sin(np.pi * t / .35), T2 + .16, .12, -.2)
    for i in range(14): M.put(tom(130 + 30 * (i % 4), .16), T2 + .72 + i * .06, .42, .3 * np.sin(i)); M.put(baque(100, .16), T2 + .72 + i * .06, .3)
    M.put(escorrega(300, 900, .28), T2 + 1.32, .2, -.6); M.put(plim((79, 84), .06, .3), T2 + 1.12, .25, .4)
    ciranda(T3, T4 - .12, .55, 5, .2); [M.put(tecla(), T3 + .1 + i * .045, .22) for i in range(16)]; M.put(filt(ru(int(.5 * SR)), 1800, 6500) * (.4 + .6 * abs(np.sin(tau * 5 * T(.5)))) * np.sin(np.pi * T(.5) / .5) ** .5, T3 + .75, .4, .1)
    M.put(bum(2., 30, 90, 2.), T4, 1.1); M.mus(coro([38, 45, 50, 53], 1.95, 'o', .06), T4, .55, 0, .4); [M.mus(sino(m, 1.8, 2.), T4 + .02 + i * .5, .3, .2 * (-1) ** i, .4) for i, m in enumerate((62, 61, 62, 57))]
    M.put(estalo(300, .12), T4 + .12, .5); M.put(coracao(), 9.0, .5); M.put(coracao(), 9.5, .5)
    M.voz(0, .08, max=1.7, v=1.12); M.voz(1, 2.2, max=1.4, v=1.12, rev=.2); M.voz(2, T2 + .1, max=2.6, v=1.12); M.pedacos(3, [.8], [T3 + .06], v=1.12); M.fecha(mus=-21.5, fx=-21, abaixa=.72)
def triang(aberto=0): t = T(.5 if aberto else .07); return bor(sum(a * sen(f, t) for f, a in ((3950, 1), (5630, .7), (7480, .5), (10200, .3))) * np.exp(-t * (7 if aberto else 60)) * .4, .0005)
def baiao(M, t0, t1, q=.134, v=1., tr=0):               # zabumba, triângulo e viola
    RIF = [50, 0, 57, 62, 0, 60, 57, 0, 55, 0, 57, 60, 0, 62, 64, 0]; n = int(round((t1 - t0) / q))
    for i in range(n):
        t = t0 + i * q; k = i % 8
        if k in (0, 3): M.mus(surdo(66 if k else 58, .4, 7), t, .95 * v); M.pulso(t, .14, .2)
        if k in (2, 6): M.mus(filt(ru(int(.06 * SR)), 1800, 7000) * np.exp(-T(.06) * 70), t, .4 * v, .1); M.mus(tom(210, .09), t, .22 * v, .1)
        if k == 4 and i % 16 == 12: M.mus(surdo(70, .25, 9), t, .4 * v)
        M.mus(triang(k % 2 == 0 and k % 4 == 2), t, (.3 if k % 4 == 2 else .16) * v, .35)
        m = RIF[i % 16]; m and M.mus(corda(m + 12 + tr, .5, .992, 5200), t, .42 * v, -.3, .06); m and i % 4 == 0 and M.mus(corda(m + tr, .7, .994, 2200), t, .4 * v, -.15)
def n11_cordel():
    M = Mesa('n11_cordel', sala=.6); T1, T2, T3 = 2.95, 6.02, 8.16; q = .134
    baiao(M, 0, 9.95, q); pif = [(74, 0, 2), (76, 2, 1), (77, 3, 3), (76, 6, 1), (74, 7, 1), (72, 8, 2), (74, 10, 4)]
    for a, v in ((0, .3), (16 * q, .26), (T2, .3), (T2 + 16 * q, .3)):
        for m, i, d in pif: a + i * q < 9.6 and M.mus(assobio(m, d * q * .95, m - 1), a + i * q, v, .2, .2)
    for i in range(9): M.put(filt(ru(int(.05 * SR)), 300, 2500) * np.exp(-T(.05) * 60), .1 + i * .32, .3, -.2 + .1 * (i % 2))
    for t in (T1, T2, T3): M.put(filt(ru(int(.12 * SR)), 500, 5000) * np.exp(-T(.12) * 30), t, .7); M.put(baque(130, .12), t, .6)
    for i, t in enumerate((3.24, 3.98, 4.66, 5.5)): M.put(escorrega(260 + 90 * i, 700 + 120 * i, .16), t - .02, .22, .2); M.put(baque(74 + 8 * i, .3), t + .16, 1.05); M.put(caixa(.12), t + .16, .25)
    t = T(.5); M.put(filt(saw(330 + 260 * np.where(t < .2, np.sin(np.pi * t / .2), -.4), t), 400, 3000) * np.sin(np.pi * t / .5) ** .5, 3.36, .13, -.3)
    M.put(cuica(520, 980, .16), 4.12, .25, .3); M.put(cuica(700, 1180, .34), 4.3, .28, .3)
    [M.put(tom(340 - 40 * i, .1), 4.86 + i * .07, .4, .3) for i in range(3)]; M.put(mola(210, .5), 5.62, .45, .2)
    for i in range(3): M.put(bip(88 + 3 * i, .1), T2 + .58 + i * .11, .3, .3)
    M.put(plim((84, 88, 91), .06, .5), T2 + .92, .3, .2, rev=.2); M.put(pulsar(60, .3), T2 + 1.6, .2)
    M.put(plim((79, 84, 88, 91), .05, .6), T3 + .02, .5, rev=.3); [M.put(sino(m, 1.6, 2.4), T3 + .1 + i * .22, .2, .3 * (-1) ** i, rev=.3) for i, m in enumerate((84, 88, 91, 96, 91, 96))]
    for i in range(7): t = T(.12); M.put(sen(3200 + 900 * np.sin(tau * (9 + i) * t), t) * np.sin(np.pi * t / .12), 8.7 + i * .17, .09, .6 * (-1) ** i)
    M.put(baque(120, .2), T3 + .6, .8); M.voz(0, .06, max=2.8, v=1.12); M.voz(1, 2.99, max=3.05, v=1.12); M.voz(2, T2 + .04, max=2.05, v=1.12); M.voz(3, T3 + .1, max=.95, v=1.15, rev=.12); M.fecha(mus=-22, fx=-21.5, abaixa=.72)
def chuta(): t = T(.16); return bor(np.tanh(1.7 * sen(70 + 160 * np.exp(-t * 60), t) * np.exp(-t * 22)) + .5 * filt(ru(len(t)), 700, 5200) * np.exp(-t * 70), .0005)
def clangue(f=610, s=.8): t = T(s); return bor(sum(a * sen(f * k, t) * np.exp(-t * d) for k, a, d in ((1, 1, 5), (1.48, .7, 7), (2.21, .55, 9), (3.07, .4, 13), (4.6, .25, 20))) * .5 + .4 * filt(ru(len(t)), 1500) * np.exp(-t * 90), .0005)
def n13_eletro():
    M = Mesa('n13_eletro', sala=.8); TC1, TB, TC2, TG, TP, TF = 2.36, 2.80, 4.34, 4.72, 6.62, 6.95
    def bat(t, v=1., f=1.): M.mus(tom(62 * f, .16), t, .9 * v); M.mus(tom(50 * f, .2), t + .13, .7 * v); M.put(bip(83, .06), t, .15 * v, .1); M.pulso(t, .12, .3)
    t, bpm = .04, 104.
    while t < TB - .05: bat(t, .7 + .4 * t / TB); t += 60 / bpm; bpm = min(230, bpm + 13)
    for i in range(int(TB / .5)):                          # cordas de suspense subindo
        for m in (45, 52, 57): M.mus(filt(saw(hz(m) * (1 + .003 * np.sin(tau * 6 * T(.5))), T(.5)), 120, 900) * bor(np.ones(int(.5 * SR)), .05) * .2, i * .5, .5 + .12 * i, .2 * (m - 51) / 6)
    M.put(burburinho(TB), 0, .32); M.mus(sobe(1.1), TB - 1.12, .22)
    M.put(chuta(), TC1, 1.0); M.put(clangue(), TB, .95, .3, rev=.3); M.put(baque(90, .3), TB, .9, .2)
    n = int((TC2 - .42 - TB) * SR); M.put(sen(np.full(n, 880.), np.arange(n) / SR) * bor(np.ones(n), .01) * .3, TB + .05, .42)   # linha reta: biiiip
    for i, x in enumerate((TC2 - .34, TC2 - .14)): bat(x, 1.1)
    M.put(chuta(), TC2, 1.1); M.put(vento(.3), TC2 + .05, .3)
    M.put(torcida(2.5), TG, .85); M.put(bum(.9), TG, .8); q = .115
    for i in range(int((TP - TG) / q)):                    # batucada do gol
        t = TG + i * q; k = i % 8
        if k in (0, 4): M.mus(surdo(58 if k else 70, .3, 7), t, .95); M.pulso(t, .1, .3)
        M.mus(tamborim(k in (0, 3, 6)), t, .3 if k in (0, 3, 6, 7) else .14, .3); k in (2, 5, 7) and M.mus(agogo(k == 5), t, .22, -.3)
    for i, m in enumerate((67, 72, 76, 79, 84)): M.mus(metal([m - 12, m - 5], .3 if i < 4 else .8), TG + .05 + i * .23, .34, -.1)
    M.put(escorrega(900, 160, .4), TP - .02, .3); t = TF + .2
    while t < 9.8: M.mus(tom(58, .16), t, .5); M.mus(tom(48, .2), t + .15, .38); M.put(bip(79, .06), t, .14, .1); t += .98
    M.put(baque(110, .2), 8.38, .9); M.put(plim((67, 71), .08, .4), 8.4, .22)
    M.voz(0, .05, max=2.2, v=1.15); M.voz(1, TB + .06, max=.75, v=1.2, rev=.1); M.voz(2, 3.6, max=1.6, v=1.2, rev=.08); M.voz(3, TF + .22, max=1.1, v=1.12)
    M.fecha(mus=-22, fx=-21, abaixa=.7)
def n20_gambi():
    M = Mesa('n20_gambi', sala=.7); T1, T2, T3, T4 = 2.62, 5.3, 7.18, 8.3; q = .16
    LIN = [45, 0, 52, 0, 57, 52, 0, 55, 43, 0, 50, 0, 55, 50, 0, 47]
    for i in range(int(T3 / q)):                           # baixo de espionagem com pratinho
        t = i * q; m = LIN[i % 16]; m and M.mus(baixo(m, .3), t, .75); i % 2 == 0 and M.mus(ganza(.05), t, .16 if i % 4 else .26, .3)
        i % 8 == 4 and M.mus(estalo(), t, .5, -.2); i % 16 in (10, 12, 13) and M.mus(marimba((69, 72, 76)[i % 3], .5), t, .22, .2)
    for i in range(14): M.put(filt(ru(int(.05 * SR)), 1800, 9000) * bor(np.ones(int(.05 * SR)), .008) * (.5 + .5 * rng.random()), .02 + i * .062, .2, -.4 + .06 * i)   # lápis
    M.put(bip(88, .07), .82, .3); M.put(bip(95, .09), .9, .3); M.put(sobe(.5), .95, .12); M.put(bip(91, .06), 1.5, .28)
    M.put(vento(.4), T1 - .05, .5); [M.put(estalo(), T1 + .1 + i * .06, .4, -.3 + .2 * i) for i in range(4)]
    for t0 in (T1 + .84, T1 + 1.38): M.put(caixinha(84, .5), t0, .3); M.put(estalo(), t0, .4)
    M.put(plim((79, 83, 86, 91), .05, .7), T1 + 2.06, .4, rev=.35); M.put(coro((67, 71, 74), 1.0), T1 + 2.02, .22, rev=.4)
    M.put(vento(.35), T2 - .42, .45); M.put(baque(120, .2), T2 - .02, .8); M.put(estalo(), T2, .6)
    for i in range(5): M.put(tecla(), T2 + .25 + i * .34, .25, .3)
    s = int(.62 * SR); M.put(filt(ru(s), 400, 3800) * np.sin(np.linspace(0, np.pi, s)) ** .8 * .8, T3 - .02, .5, .5)   # respiração
    M.put(escorrega(700, 180, .3), T3 + .26, .35); M.put(errado(.45), T3 + .34, .55); M.put(baque(90, .3), T3 + .34, .7)
    M.put(baque(150, .22), T4 + .02, 1.1); M.put(caixa(.12), T4 + .02, .35); M.mus(trombone((57, 56, 55), .24), T4 + .1, .4)
    for i in range(6): M.mus(baixo((45, 45, 52, 45, 43, 45)[i], .22), T4 + .1 + i * .24, .7); M.mus(estalo(), T4 + .22 + i * .24, .35)
    M.pedacos(0, [], [.05], v=1.12); M.voz(1, T1 + .42, max=2.4, v=1.12); M.voz(2, T2 + .12, max=1.7, v=1.12); M.fecha(mus=-22, fx=-21.5, abaixa=.72)
def n30_farma():
    M = Mesa('n30_farma', sala=.5); D = ((.1, 1.16, 1.42), (2.3, 2.86, 3.08), (4.2, 4.72, 4.94)); TE, TZ, TF = 5.62, 6.78, 8.2; q = .15
    AC = ((60, 64, 67, 71), (57, 60, 64, 67), (62, 65, 69, 72), (55, 59, 65, 69))
    def loja(t0, t1, v=1.):                                # musiquinha de jogo de cidade: marimba, baixo e pandeiro
        for i in range(int((t1 - t0) / q)):
            t = t0 + i * q; a = AC[i // 8 % 4]; k = i % 8
            if k in (0, 3, 6): M.mus(baixo(a[0] - 24 + (7 if k == 3 else 0), .28), t, .7 * v)
            if k in (0, 2, 3, 5, 6): M.mus(marimba(a[(0, 0, 2, 1, 0, 3, 2, 0)[k]] + 12, .4), t, .4 * v, -.2)
            if k in (1, 4, 7): [M.mus(marimba(m, .3), t, .12 * v, .3) for m in a[1:]]
            M.mus(ganza(.05), t, (.2 if k % 2 else .1) * v, .4); k == 4 and M.mus(estalo(), t, .4 * v, -.3); k in (0, 5) and M.mus(bumbo(.25), t, .42 * v)
    loja(0, TZ); loja(TZ, 10, 1.1)
    for j, (tp, ts, tb) in enumerate(D):
        M.put(tecla(), tp, .5); M.put(bip(84, .05), tp + .02, .25); M.put(estalo(), ts, .8); M.put(plim((76, 83), .05, .3), ts + .02, .3)
        M.put(escorrega(1500, 260, .2), tb - .2, .32); M.put(bum(.8), tb, .75); M.put(baque(70, .4), tb, 1.0); M.put(filt(ru(int(.3 * SR)), 500, 6000) * np.exp(-T(.3) * 14), tb, .4, .2); M.put(caixareg(), tb + .16, .22, .3)
    M.put(baque(100, .25), TE + .06, .8); M.put(vento(.3), TE - .1, .4)
    for i in range(3): M.put(tecla(), TE + .3 + i * .09, .3, -.3)
    M.put(sobe(.9), TZ - .1, .3); ts = np.sort(TZ + .2 + 1.35 * rng.random(26) ** .8)
    for i, t in enumerate(ts): M.put(baque(60 + 60 * rng.random(), .22), t, .45 + .2 * rng.random(), rng.random() * 1.2 - .6); i % 3 == 0 and M.put(caixareg(), t + .05, .1, rng.random() - .5)
    for i in range(18): M.put(bip(72 + i, .04), TZ + .25 + i * .062, .1, .5)
    M.put(errado(.5), TF - .5, .55); M.put(baque(130, .2), TF + .3, .9); M.put(plim((79, 84, 88), .06, .5), TF + .32, .35)
    M.voz(0, .04, max=1.3, v=1.12); M.voz(1, 1.5, max=.76, v=1.15); M.voz(2, 2.32, max=.7, v=1.12); M.voz(3, 3.14, max=1.0, v=1.15); M.voz(4, 4.2, max=.7, v=1.12); M.voz(5, 5.0, max=1.72, v=1.15); M.fecha(mus=-22.5, fx=-21.5, abaixa=.7)
def n21_poder():
    M = Mesa('n21_poder', sala=.7); T1, T2, T3, T4, T5 = .86, 2.62, 3.52, 4.52, 7.1; q = .125
    def fanf(t, v=1.): [M.mus(metal(ms, d), t + a, .5 * v, .1) for a, d, ms in ((0, .16, (55, 62, 67)), (.18, .1, (55, 62, 67)), (.3, .62, (60, 67, 72, 76)))]; M.mus(bumbo(.4), t, .8 * v); M.mus(prato(1.2), t + .3, .3 * v); M.mus(bumbo(.4), t + .3, .8 * v)
    fanf(0); RIF = (48, 48, 51, 48, 53, 48, 51, 46)
    for t0, t1, v, tr in ((T1, T4 + 1.1, .8, 0), (T5 + .9, 9.95, 1., 0)):          # surf de super-herói atrapalhado
        for i in range(int((t1 - t0) / q)):
            t = t0 + i * q; k = i % 8; M.mus(baixo(RIF[k] - 12, .13), t, .75 * v); k % 2 == 0 and M.mus(bumbo(.2) if k in (0, 6) else caixa(.12), t, (.6 if k in (0, 6) else .45) * v); M.mus(ganza(.04), t, .16 * v, .3); k in (0, 3, 6) and M.mus(corda(RIF[k] + 12, .25, .985, 5200), t, .4 * v, -.3)
    for t in (T1, T2, T3, T4, T5): M.put(vento(.3, 400, 5000), t - .17, .55); M.put(baque(140, .16), t + .1, .55)
    for i in range(12): M.put(vento(.14, 900, 4000), T1 + .1 + i * .14, .22, .7 * (-1) ** i)
    M.put(plim((76,), 0, .2), T1 + .5, .2); M.put(errado(.4), T1 + .97, .5); M.put(baque(90, .25), T1 + .97, .7)
    n = int(.62 * SR); M.put(sen(np.full(n, 2350.), np.arange(n) / SR) * bor(np.ones(n), .004, .03) * .3, T2 + .13, .33); M.put(filt(ru(int(.22 * SR)), 1500, 8000) * bor(np.ones(int(.22 * SR)), .02), T2 + .02, .22)
    M.put(escorrega(880, 90, .5), T3 + .16, .4); M.put(bum(.7), T3 + .2, .6); M.put(estalo(), T3 + .16, .6)
    for i in range(9): M.put(bip(79 if i % 2 else 84, .03), T4 + .1 + i * .11, .13, .5)
    M.put(coro((55, 58, 61), 1.0, 'a'), T4 + .05, .2, rev=.3); t = T(.7); M.put(ruido(2600, .7, 1800) * (.4 + .6 * rng.random(len(t)) ** 3) * .5, T4 + .3, .16, .6)
    for i in range(16): M.put(tecla(), T4 + 1.18 + i * .045, .3, .5 * np.sin(i))
    M.put(escorrega(300, 1500, .5), T4 + 1.15, .18); M.put(bum(1.0), T4 + 1.27, .9); M.put(bum(1.2, 30), T4 + 1.45, 1.0); M.put(coro((48, 55, 60, 63), 1.0, 'o'), T4 + 1.45, .34, rev=.4)
    M.put(filt(ru(int(.3 * SR)), 300, 1500) * np.exp(-T(.3) * 12), T4 + 2.2, .35, .5)
    fanf(T5 + .06, 1.); M.put(torcida(1.8), T5 + .05, .35); M.put(baque(120, .25), T5 + .58, 1.0); M.put(plim((79, 83, 86), .05, .4), T5 + .6, .3)
    M.pedacos(0, [.88], [.05, T1 + .06], v=1.2, vel=[1., 1.06]); M.pedacos(1, [1.08], [T2 + .02, T3 + .04], v=1.2); M.pedacos(2, [1.28], [T4 + .04, T4 + 1.28], v=1.2, vel=[1., 1.]); M.fecha(mus=-21.5, fx=-21, abaixa=.72)
def piezo(m, s=.09, v=1.): t = T(s); return bor(filt(qua(hz(m), t), 500, 7500) * .35 * v, .001, .012)
def n19_virtual():
    M = Mesa('n19_virtual', sala=.35); TC, TB, AP, TM, TQ, TF = (1.78, 2.20, 2.64), 3.42, (4.72, 5.02, 5.3, 5.56, 5.78), 6.2, 6.95, 8.42
    def mel(ns, t, q, v=.5): [m and M.mus(piezo(m, q * .82), t + i * q, v) for i, m in enumerate(ns)]
    mel((79, 0, 76, 0, 72, 0, 76, 0, 74, 0, 71, 0, 67, 0, 0, 0), .05, .1, .32)             # canção de ninar em bip
    for i in range(3): t = T(.4); M.put(filt(saw(70 + 14 * np.sin(np.pi * t / .4), t), 90, 900) * np.sin(np.pi * t / .4) * .4, .3 + i * .55, .1)
    for i, t0 in enumerate(TC): M.put(tecla(), t0, .8); M.put(baque(190, .08), t0, .5); mel((84 + 3 * i, 88 + 3 * i, 91 + 3 * i), t0 + .05, .055, .5); M.put(ruido(900, .16, 700) * .5, t0 + .16, .25)
    for i in range(6): M.mus(piezo((96, 91)[i % 2], .05), 2.95 + i * .07, .34); M.pulso(2.95 + i * .07, .05, .1)
    for i in range(4): M.put(piezo(100, .06), TB + i * .125, .62); M.put(piezo(93, .05), TB + .062 + i * .125, .5)
    M.put(vento(.25), TB + .46, .35); M.put(baque(90, .2), TB + .74, .6); mel((64, 63, 62, 61), 4.3, .1, .4)
    for i, t0 in enumerate(AP): M.put(tecla(), t0, .8); M.put(baque(190, .08), t0, .5); mel((58 - i, 52 - i), t0 + .04, .08, .6); M.put(caixa(.08), t0 + .1, .3)
    for i in range(7): M.mus(piezo(72 + i * 2, .05), 5.86 + i * .05, .4)
    M.put(escorrega(1200, 110, .5), TM, .35); mel((60, 60, 60, 63, 62, 60), TM + .16, .11, .5)
    for i, m in enumerate((84, 88, 91, 96)): M.mus(piezo(m, .2), TM + .3 + i * .1, .12)
    for t0 in (7.62, 8.0): M.put(tecla(), t0, .8); M.put(piezo(91, .06), t0 + .02, .5)
    q = .118; L = (72, 76, 79, 84, 79, 76, 77, 81, 84, 81, 79, 0)
    for i in range(12): L[i] and M.mus(piezo(L[i], .09), TF + .04 + i * q, .55); i % 2 == 0 and M.mus(bumbo(.14), TF + .04 + i * q, .5); i % 4 == 2 and M.mus(caixa(.08), TF + .04 + i * q, .35)
    M.put(baque(130, .2), TF + .02, .9)
    M.voz(0, .08, max=1.6, v=1.12, rev=.02); M.partes(1, [t + .02 for t in TC], v=1.15, rev=.02); M.voz(2, TB + .12, max=1.1, v=1.12, rev=.02); M.pedacos(3, [.56], [TM + .08, TQ + .04], v=1.12, rev=.02); M.fecha(mus=-22, fx=-21.5, abaixa=.72)
def taiko(p=62, s=.6): t = T(s); return bor(np.tanh(2.2 * sen(p * (1 + .5 * np.exp(-t * 30)), t) * np.exp(-t * 7)) + .3 * filt(ru(len(t)), 200, 2400) * np.exp(-t * 40), .0005)
def guita(m, s, v=1.): t = T(s); f = hz(m); return bor(filt(np.tanh(5 * (saw(f, t) + saw(f * 1.4983, t, .3) + .7 * saw(f * 2, t, .6))), 110, 3600) * np.exp(-t * 1.6) * .5 * v, .003, .03)
def n22_duelo():
    M = Mesa('n22_duelo', sala=.8); T1, T2, T3, T4, T5, T6, T7 = .56, 1.30, 2.12, 4.66, 6.3, 7.36, 8.36; G = (T3 + .62, T3 + 1.18, T3 + 1.72)
    M.mus(taiko(), 0, 1.); M.mus(taiko(78), .28, .7); M.mus(taiko(78), .42, .7); M.put(baque(120, .3), .16, .8); [M.put(filt(ru(int(.2 * SR)), 1500, 9000) * (rng.random(int(.2 * SR)) > .9) * np.exp(-T(.2) * 12), .05 + i * .13, .6, .5 * (-1) ** i) for i in range(4)]
    for t0, m in ((T1, 40), (T2, 43)): M.mus(guita(m, .7), t0, .9); M.mus(taiko(58), t0, 1.1); M.mus(prato(.9), t0, .4); M.put(vento(.5, 300, 4000), t0, .5); M.put(sobe(.28), t0 - .28, .2)
    q = .1; RIF = (40, 40, 52, 40, 43, 40, 50, 47)
    for i in range(int((T4 - T3 - .02) / q)): t = T3 + i * q; k = i % 8; M.mus(guita(RIF[k] + (2 if i >= 16 else 0), .11, .9), t, .6); M.mus(bumbo(.16), t, .5 if k % 2 == 0 else .22); k in (2, 6) and M.mus(caixa(.14), t, .6); M.mus(ganza(.03), t, .12, .4)
    for j, t0 in enumerate(G):
        M.put(bum(1.0), t0, 1.0); M.put(clangue(900 + 260 * j, .6), t0, .5, .3 * (-1) ** j, rev=.3); M.put(filt(ru(int(.4 * SR)), 400, 9000) * np.exp(-T(.4) * 11), t0, .7); M.mus(prato(1.0), t0, .35); M.pulso(t0, .2, .6); M.put(vento(.22, 600, 6000), t0 - .2, .5, .5 * (-1) ** j)
        for i in range(3): M.put(sino(96 - 3 * i, .25, 10), t0 + .1 + i * .07, .16, .6)
    M.mus(metal((64, 67, 71, 76), .9), G[2], .5); M.put(filt(ru(int(.09 * SR)), 300, 3000), T4 - .09, .5)
    M.put(baque(300, .06), T4 + .02, .4); [M.put(sen(4300 + 200 * np.sin(tau * 38 * T(.3)), T(.3)) * (np.sin(tau * 19 * T(.3)) > 0) * .25, T4 + .15 + i * .42, .1, .5) for i in range(2)]
    M.put(escorrega(500, 120, .5), T4 + 1.0, .35); M.put(coro((50, 53, 56), .7, 'o'), T4 + .98, .3, rev=.4); M.mus(taiko(50), T4 + .98, .9)
    M.put(escorrega(190, 320, .55) * (.5 + .5 * np.sin(tau * 22 * T(.55))), T5 + .04, .18, -.3); M.put(coro((62, 66, 69, 74), 1.3, 'a'), T5 + .3, .3, rev=.5); M.put(vento(1.0, 200, 1200), T5 + .1, .3)
    for a, d, m in ((0, .32, 74), (.32, .16, 79), (.48, .5, 81), (1.0, .2, 79), (1.2, .55, 74), (1.85, .7, 76)): M.mus(assobio(m, d, m - 2), T6 + .02 + a, .5, .1, .5)
    for i in range(9): M.mus(corda((45, 52, 57, 60, 57, 52, 43, 50, 55)[i], .5, .994, 3200), T6 + i * .29, .55, -.3 + .07 * i); i % 2 == 0 and M.mus(taiko(60, .4), T6 + i * .29, .4)
    M.put(sino(100, 1.0, 4), T6 + .22, .4, .3, rev=.4); M.put(sino(107, 1.0, 5), T6 + .26, .25, .3, rev=.4); M.put(vento(.3, 500, 5000), T6 + .06, .5); M.put(baque(110, .25), T6 + .24, .8); M.mus(taiko(58), T7, 1.0); M.put(baque(120, .25), T7 + .02, .9)
    M.voz(0, T1 + .05, max=.66, v=1.25, rev=.16); M.voz(1, T2 + .05, max=.66, v=1.25, rev=.16); M.voz(2, T4 + .12, max=.95, v=1.05); M.voz(3, T5 + .08, max=1.75, v=1.12); M.fecha(mus=-21, fx=-20.5, abaixa=.62)
def n16_audio():
    M = Mesa('n16_audio', sala=.35); q = .13; T1, T2, TN = 2.42, 6.2, 7.62
    M.voz(0, .1, max=2.25, v=1.15, rev=.02, pausa=.24); M.voz(1, T1, max=3.62, v=1.15, rev=.02, pausa=.2); M.voz(2, T2, max=1.25, v=1.15, rev=.02, pausa=.2)
    e = np.abs(M.b['voz']).sum(0)[:M.N]; n = SR // 12; a = np.array([np.sqrt((e[i * n:(i + 1) * n] ** 2).mean()) for i in range(120)]); a = np.where(a < .035, 0, np.clip(a / np.percentile(a[a > .035], 92), .16, 1)); open(f'{AQ}/n16_audio/env.js', 'w').write('// volume da fala, 12 colunas por segundo (zero = pausa = buraco)\nexport default ' + str([round(float(x), 2) for x in a]) + ';\n')
    AC = ((57, 60, 64), (55, 59, 62), (53, 57, 60), (55, 59, 62)); MEL = (76, 0, 74, 72, 0, 72, 74, 76, 0, 79, 0, 76, 74, 0, 71, 0)
    for i in range(int(TN / q)):
        t = i * q; k = i % 8; ac = AC[i // 8 % 4]; k in (0, 3, 6) and M.mus(baixo(ac[0] - 12, .22), t, .75); k % 4 == 0 and M.mus(bumbo(.2), t, .55); k % 4 == 2 and M.mus(caixa(.1), t, .4); M.mus(ganza(.04), t, .18, .3); m = MEL[i % 16]; m and M.mus(piezo(m, .1), t, .22, -.2); k in (2, 5) and [M.mus(piezo(x + 12, .06), t, .07, .4) for x in ac]
    ant = 1
    for i, x in enumerate(a[:int(TN * 12)]):               # pulo em cada pausa, moedinha no pico
        t = i / 12; x == 0 and ant > 0 and i > 2 and M.put(escorrega(420, 980, .16), t, .3, .1); x > .93 and i % 2 == 0 and M.put(plim((88, 95), .04, .16), t, .16, .3); ant = x
    for i, t0 in enumerate((T1 + .9, T1 + 1.9, T1 + 2.7, T1 + 3.3)): M.put(bip(79 + 2 * i, .1), t0, .3, -.4 + .25 * i); M.put(errado(.18), t0 + .1, .16)
    M.put(escorrega(700, 180, .5), T2 + 1.1, .3); mel = (72, 71, 70, 69)
    for i, m in enumerate(mel): M.mus(metal([m - 12], .24 if i < 3 else .6, 1500), T2 + .55 + i * .2, .3)
    M.put(plim((91, 98), .07, .4), TN - .16, .6); M.put(vento(.2, 400, 4000), TN - .1, .4); M.put(bum(1.0), TN + .1, 1.0); M.put(baque(70, .4), TN + .1, 1.0); M.mus(prato(.8), TN + .1, .25)
    for i in range(6): t = TN + .72 + i * .26; M.mus(baixo((45, 45, 48, 50, 48, 43)[i], .2), t, .75); M.mus(estalo(), t + .13, .4); M.mus(bumbo(.2), t, .6)
    M.put(baque(130, .2), 8.42, .9); M.put(plim((79, 83, 86), .05, .4), 8.44, .3); M.fecha(mus=-22.5, fx=-21.5, abaixa=.72)
def ding(a=81, b=76, s=.5): t = T(s); return bor((sen(hz(a), t) + .4 * sen(hz(a) * 2.01, t) + .8 * sen(hz(b), t) + .3 * sen(hz(b) * 3.0, t)) * np.exp(-t * 7) * .4, .001)
def n27_cerebro():
    M = Mesa('n27_cerebro', sala=.4); T1, T2, TC, TB, TF = 1.32, 3.98, 4.78, 7.52, 8.42; SP = [TC + x for x in (.02, .95, 1.2, 1.42, 1.62, 1.8)]
    for i, m in enumerate((55, 62, 67, 71, 74)): t = T(1.3); M.mus(bor(filt(saw(hz(m), t) + saw(hz(m) * 1.004, t, .4), 200, 2600) * np.minimum(1, t / .1) * np.exp(-t * 1.8), .02, .1) * .3, .02 + i * .05, .5, .2 * (i - 2), rev=.4)
    zum = lambda s: bor(sum(a * sen(60 * k, T(s)) for k, a in ((1, .6), (2, 1), (3, .4), (5, .2))) * .12, .05, .05)
    M.put(zum(TB), 0, .16)
    for i in range(46): M.put(tecla(), .05 + 7.2 * rng.random(), .12 + .1 * rng.random(), rng.random() - .5)
    NIN = (76, 79, 83, 79, 76, 74, 71, 74, 76, 79, 83, 84, 83, 79, 76, 0)
    for i, m in enumerate(NIN): m and M.mus(caixinha(m, .9), 1.35 + i * .22, .4, .1, .2)
    M.put(ding(), T1 + .02, .9, rev=.15); [M.put(vento(.12, 700, 4000), T1 + x, .4, p) for x, p in ((.75, -.4), (1.2, .4), (1.7, -.5))]; [M.put(estalo(), T1 + x, .4) for x in (.72, 1.17, 1.67)]
    M.put(ding(74, 69), T2 - .08, .6); [M.put(tecla(), TC - .2 + i * .1, .8) for i in range(2)]
    q = .125
    for i in range(int((TB - TC) / q)): t = TC + i * q; k = i % 8; M.mus(baixo((40, 40, 43, 40, 46, 40, 45, 43)[k] + (i // 8), .11), t, .55 + .02 * i); M.mus(ganza(.03), t, .2, .3); k % 4 == 0 and M.mus(bumbo(.18), t, .6); k % 4 == 2 and M.mus(caixa(.1), t, .4)
    M.put(escorrega(300, 900, .3), TC + .15, .12); M.put(metal([50, 51], .6, 1200), TC + .9, .3)
    for i, t0 in enumerate(SP[1:]): M.put(ding(81 + i, 76 + i, .35), t0, .7, .5 * (-1) ** i)
    for i in range(16): M.put(ding(84 + i % 12, 79 + i % 12, .14), TC + 1.98 + i * .047, .38, rng.random() - .5)
    s = .7; t = T(s); M.put(bor(filt(qua(1200 + 900 * np.sign(np.sin(tau * 23 * t)) * (np.sin(tau * 7 * t) > 0), t) + 1.4 * ru(len(t)), 700, 3600) * .3, .02, .02) * np.linspace(.2, 1, len(t)), TB - s, .2)
    M.put(bum(.7), TB, .8)
    for i in range(3): [M.put(piezo(m, .06), TB + .02 + i * .28 + j * .07, .4) for j, m in enumerate((88, 88, 88))]
    M.put(ding(76, 84), TF + .02, .7); [M.put(tecla(), TF + .28 + i * .046, .35, .2) for i in range(12)]; [M.mus(caixinha(m, 1.), TF + .1 + i * .22, .45, 0, .2) for i, m in enumerate((72, 76, 79, 83, 84, 88))]; M.mus(baixo(48, .5), TF + .1, .5); M.mus(baixo(43, .5), TF + .76, .5)
    M.voz(0, .16, max=1.05, v=1.12); M.voz(1, T1 + .06, max=2.5, v=1.12); M.voz(2, T2 - .04, max=.86, v=1.12); M.voz(3, TB + .14, max=.62, v=1.15); M.fecha(mus=-22, fx=-21.5, abaixa=.72)
def n26_chao():
    M = Mesa('n26_chao', sala=.6); TV, TP, TF = 7.02, 8.42, 8.62; t = T(8.5); d = sum(sen(hz(m) * (1 + .002 * i), t) for i, m in enumerate((33, 40, 45, 45.1))) * (.7 + .3 * np.sin(tau * .23 * t)); M.mus(bor(d * .13, .5, .06), 0, .8)
    M.put(vento(8.5, 200, 900), 0, .12)
    for i, x in enumerate((.35, 1.25, 2.05, 2.6)): M.put(plim((96 + i % 3,), .05, .5), x, .12, .5 - .3 * i, rev=.6)
    for i, m in enumerate((69, 72, 76, 75, 69, 72, 77, 76)): M.mus(caixinha(m, 1.4), .15 + i * .62, .24, .3 * (-1) ** i, .6)
    x = 2.8
    while x < 6.4: M.mus(bumbo(.2), x, .5); M.mus(bumbo(.16), x + .15, .3); x += .52
    for a in (2.78, 3.28, 3.8, 4.56, 5.42, 6.0): M.put(vento(.2, 500, 2400), a, .3)
    for a, f in ((3.16, 150), (3.66, 190), (4.2, 90), (5.82, 210), (6.42, 170)): M.put(baque(f, .16), a, .7)
    M.put(clangue(520, .5), 3.68, .3); M.put(escorrega(420, 300, .4), 4.95, .1); [M.put(vento(.4, 700, 3600), a, .4, p) for a, p in ((3.35, .4), (4.0, -.3), (5.05, .4), (5.8, -.3))]
    for i in range(14): M.put(baque(260 + 40 * (i % 2), .05), 6.55 + i * .13, .22, .5 - .05 * i)
    [M.mus(caixinha(m, .8), TV + .05 + i * .16, .5, 0, .4) for i, m in enumerate((84, 88, 91, 96, 91, 96, 100))]
    M.put(plim((60,), .05, .7), TP, 1., rev=.5); M.put(ruido(1600, .16, 1.2), TP, .5); M.put(sobe(.18, .5), TP, .4); M.put(estalo(), TF, 1.4); M.put(bum(.9), TF, 1.1); M.mus(metal([38, 44], 1., 1600), TF + .16, .6); M.mus(baixo(33, 1.2), TF + .16, .7); M.put(baque(120, .2), TF + .5, .7)
    M.voz(0, .1, max=1.3, v=1.12); M.voz(1, 1.46, max=1.25, v=1.15); M.voz(2, TV + .02, max=1.3, v=1.12); M.fecha(mus=-22, fx=-21, abaixa=.68)
def n25_bolsa():
    M = Mesa('n25_bolsa', sala=.6); TC = 8.62; t = T(9.7)
    M.mus(bor(sum(sen(hz(m) * (1 + .0015 * i), t) for i, m in enumerate((38, 45, 50, 53))) * .11 * (.75 + .25 * np.sin(tau * .3 * t)), .6, .3), .6, .8); M.put(filt(ru(int(9 * SR)), 60, 420) * .18, .8, .5)
    for i, m in enumerate((74, 77, 81, 79, 77, 74, 72, 70, 74, 77, 82, 81, 77, 74, 69, 74)): M.mus(caixinha(m, 1.4), .2 + i * .52, .3, .35 * (-1) ** i, .6)
    M.put(ruido(5200, .35, 1.4), .3, .35); M.put(vento(.4, 300, 2600), .45, .6); M.put(baque(70, .35), .74, 1.); M.put(filt(ru(int(.8 * SR)), 300, 3000) * np.exp(-T(int(.8 * SR) / SR)[:int(.8 * SR)] * 5), .74, .5)
    for a in (1.3, 2.7, 4.95, 6.3): M.put(sino(86, 1.6, 3), a, .28, rev=.7)
    for i in range(34): a = .9 + 8.6 * rng.random(); M.put(escorrega(260 + 300 * rng.random(), 700 + 500 * rng.random(), .07), a, .13, rng.random() - .5)
    M.put(plim((76, 79, 83), .06, .6), 3.02, .5); M.put(vento(.8, 200, 1500), 5.0, .5); M.mus(trombone([44], .5), 5.2, .35)
    for i, m in enumerate((62, 66, 69, 74, 78, 81)): M.mus(coro([m], 1.8, 'a'), 6.6 + i * .05, .25, .1 * (i - 3), .6)
    M.put(plim((86, 90, 93, 98), .07, .8), 6.72, .5, rev=.5); M.put(bum(.6), TC, .6); [M.mus(caixinha(m, 1.2), TC + .02 + i * .12, .5, 0, .4) for i, m in enumerate((74, 78, 81, 86, 90))]
    M.voz(0, .1, max=2.2, v=1.12); M.voz(1, 2.4, max=2.55, v=1.12); M.voz(2, 5.5, max=3.05, v=1.12); M.fecha(mus=-22, fx=-21.5, abaixa=.7)
def n28_radio():
    M = Mesa('n28_radio', sala=.3); T1, T2, TF, TM, TR, TC = 2.12, 2.92, 5.72, 6.0, 7.86, 8.5; q = .115
    def bipe(t): M.put(bip(88, .06), t, .4); M.put(bip(88, .06), t + .09, .4)
    x = 0.; i = 0
    while x < TR - .02:
        if not (TF < x < TM + .1):
            calmo = x > TM; k = i % 16; r = (38, 38, 41, 36)[(i // 16) % 4]
            if not calmo:
                if k % 4 == 0: M.mus(bumbo(.2), x, .9)
                if k % 8 == 4: M.mus(caixa(.14), x, .55)
                M.mus(ganza(.03), x, .18, .3); M.mus(baixo(r + (12 if k % 4 == 2 else 0), .1), x, .6)
                if k in (0, 3, 6, 10, 13): M.mus(metal([r + 24, r + 31, r + 36], .16, 3200), x, .3)
            elif k % 4 == 0: M.mus(marimba((72, 76, 79, 84)[(i // 4) % 4], .5), x, .5); M.mus(baixo(48 if (i // 4) % 2 == 0 else 43, .25), x, .35)
        x += q; i += 1
    bipe(.02); bipe(T2 - .06); s = 2.2; t = T(s); f = 90 + 190 * (t / s) ** .7 + 14 * np.sin(tau * 9 * t); M.put(bor(filt(saw(f, t) + .6 * saw(f * 1.5, t), 90, 2200) * .22, .1, .2), T2, .35); M.put(bor(filt(ru(int(.5 * SR)), 900, 5000) * .2, .02, .2), T2, .5)
    for a in (.75, 1.45): M.put(sino(84, .5, 5), a, .35)
    M.put(vento(.2, 400, 3000), T1 - .1, .5)
    for i in range(34): M.put(vento(.16, 700, 3800), T2 + .12 + i * .072, .14, rng.random() - .5); M.put(clangue(700 + 900 * rng.random(), .22), T2 + .5 + i * .072, .22, .4)
    M.put(baque(90, .3), TF, 1.1); M.put(clangue(420, .7), TF + .02, .5); M.put(ruido(3000, .2, 1.4), TF, .5)
    for i, m in enumerate((79, 84, 83, 79)): M.put(assobio(m, .16, m - 1), TF + .12 + i * .15 if i < 2 else TF + .5 + (i - 2) * .12, .25)
    M.put(clangue(900, .3), 7.72, .35); s = .64; t = T(s); M.put(filt(qua(620 + 260 * np.sign(np.sin(tau * 6 * t)), t), 300, 3200) * .22, TR, .4); M.put(bum(.6), TR, .9); M.mus(metal([38, 44, 50], .6, 1800), TR, .6)
    [M.mus(metal(a, .22, 3200), TC + b, .45) for a, b in (([62, 66, 69], 0), ([62, 66, 69], .18), ([67, 71, 74], .36), ([69, 73, 76], .54), ([74, 78, 81], .8))]; [M.mus(bumbo(.2), TC + b, .8) for b in (0, .36, .8)]
    M.voz(0, .14, max=1.95, v=1.1); M.voz(1, T1 + .06, max=.7, v=1.15); M.voz(2, T2 + .06, max=2.7, v=1.12); M.voz(3, 6.36, max=1.42, v=1.15); M.fecha(mus=-21.5, fx=-21.5, abaixa=.7)
# ---------- episódios completos: tempos vindos de tempos.json (os mesmos da cena)
def tempos(ID): import json; j = json.load(open(f'{AQ}/{ID}/tempos.json')); return j['S'], j['E'], j['DUR']
def joguinho(M, t0, t1, tr=0, v=1., mudo=(), nivel=2):   # laço de fliperama a 128 BPM; nível 0 só marimba, 1 com baixo, 2 completo
    q = 60 / 128 / 4
    for i in range(int((t1 - t0) / q)):
        t = t0 + i * q; k = i % 16; c = (i // 16) % 8; r = [36, 43, 45, 41, 36, 43, 41, 43][c] + tr; ch = [[72, 76, 79], [71, 74, 79], [72, 76, 81], [72, 77, 81], [72, 76, 79], [74, 79, 83], [72, 77, 81], [71, 74, 79]][c]
        if any(0 <= t - g < .3 for g in mudo): continue
        if nivel > 1: k % 4 == 0 and (M.mus(bumbo(), t, .66 * v), M.pulso(t)); k in (4, 12) and M.mus(palma(), t, .42 * v)
        if nivel: k % 2 and M.mus(ganza(), t, .13 * v, .3); k in (0, 3, 6, 8, 11, 14) and M.mus(baixo(r, q * 1.6), t, .42 * v)
        k in (0, 2, 3, 6, 8, 10, 11, 14) and M.mus(marimba(ch[(k * 5 + c) % 3] + tr + (12 if k in (6, 14) else 0), .3), t, .3 * v, .3 * (-1) ** k, .1)
def dinheiro(M, t, n): [M.put(filt(ru(.09 * SR), 2500, 9000) * np.exp(-T(.09) * 45), t + .02 + k * .03, .22, rng.random() * 1.2 - .6) for k in range(n)]
def fanfarra(M, t, v=.45): [M.mus(metal(a, .22, 3200), t + b, v) for a, b in (([60, 64, 67], 0), ([60, 64, 67], .16), ([65, 69, 72], .32), ([67, 71, 74], .48), ([72, 76, 79], .72))]; [M.mus(bumbo(.2), t + b, .8) for b in (0, .32, .72)]
def e01_mes():
    S, E, D = tempos('e01_mes'); M = Mesa('e01_mes', D, sala=.6); CH, PA0 = S[1] + .75, E[1] - .5; G1, G2, G3, G4 = S[3] - .06, S[9] - .06, E[11] - .75, S[16] + .5; M1, M2, M3 = S[5] + .3, S[5] + .95, S[5] + 1.75; PM, NO, PA, GO, SA, TA = E[6] - .15, S[10] + .8, S[12] - .05, E[13] - .1, E[14] - .75, S[17] - .3; C2 = E[18] + .1; CG = S[20] + .1; C3 = S[21] - .12; MU = [G1, G2, G3]
    joguinho(M, 0, 2.9, 0, 1.05); M.put(baque(48, .4), .02, .6); [M.put(baque(48, .4), i * .55, .45) for i in range(1, 6)]; M.put(estalo(700), 2.42, .5); M.put(plim((79, 84, 91)), 2.44, .5); M.put(vento(.4, 500, 3000), 2.75, .5)
    joguinho(M, 3.0, PA0, 0, .85, nivel=0); [M.put(tom(300 + 14 * i, .09), CH + i * .065, .3, .3 * (-1) ** i) for i in range(20)]; M.put(caixareg(), CH - .1, .35)
    joguinho(M, PA0, S[4] - .1, 0, 1., MU); joguinho(M, S[4] - .1, S[8] - .1, 0, 1., MU); joguinho(M, S[8] - .1, NO, 2, 1., MU); joguinho(M, NO, G3, 5, 1.1, MU); joguinho(M, G3 + .35, PA - .3, 0, .9)
    for g, n in ((G1, 4), (G2, 12), (G3, 3)): M.put(errado(.42), g, .32); M.put(escorrega(900, 240, .4), g + .02, .22); M.put(vento(.5, 700, 3000, .4), g, .4); dinheiro(M, g, n); M.put(caixareg(), g + .1, .16)
    for i, g in enumerate((M1, M2, M3)): M.put(vento(.5, 250, 1500, .8), g - .4, .6, .4 * (-1) ** i); M.put(baque(95 - 8 * i, .3), g, 1.0); M.put(mola(210 + 40 * i, .35), g + .03, .3); dinheiro(M, g, 4)
    M.put(assobio(76, .12), S[6] - .3, .3, .4); M.put(assobio(83, .22, 78), S[6] - .14, .3, .4); M.put(vento(.3, 900, 3200), PM, .5, .3); M.put(estalo(900), PM + .28, .4); [M.put(tom(190, .08), E[6] + .2 + i * .1, .3 - .02 * i, .4) for i in range(10)]
    [M.put(baque(70, .15), G2 + .25 + i * .24, .4, .2 * (-1) ** i) for i in range(int((NO - G2 - .4) / .24))]
    M.put(plim((84, 88, 91, 96), .06, .7), NO, .7, rev=.1); M.put(plim((79, 84, 88, 91, 96), .09, .6), E[10] - 1.2, .45)
    for i in range(int((SA - PA + .2) / .17)):   # chefão
        t = PA - .2 + i * .17
        if S[13] - .15 < t < GO + .15: continue
        z = t > GO; M.mus(metal([[33, 33, 34, 33, 36, 33, 34, 31][i % 8] + (12 if not z else 8)], .19, 1500), t, .5 if not z else .25, 0, .1); i % 2 == 0 and M.mus(tom(78, .4), t, .75, .3 * (-1) ** (i // 2)); i % 4 == 0 and M.mus(baque(55, .4), t, .8)
    [M.put(baque(48, .4), PA - 1.5 + i * .34, .4 + .1 * i) for i in range(4)]; M.put(bum(1.2), PA, .8); M.put(arranhao(.28), S[13] - .25, .4)
    [M.mus(corda(m, .5, .99), S[13] + i * .2, .22, .2) for i, m in enumerate((64, 63, 62, 61, 60, 59))]; M.put(sobe(.5), GO - .35, .4); M.put(bum(1.1), GO + .15, .9); M.put(clangue(520, .7), GO + .16, .4); [M.put(cuica(520 - 60 * i, 380 - 40 * i, .25), GO + .55 + i * .28, .3) for i in range(4)]
    M.put(escorrega(1300, 200, 1.0), E[14] - .95, .3); M.put(bum(1.), E[14] + .1, .5); joguinho(M, SA + .3, G4, 2, 1.05); [M.put(tecla(), S[15] + .1 + i * .06, .3) for i in range(8)]; M.put(sino(84, 1.), S[15] + .6, .3)
    M.put(arranhao(.34), G4, .6); M.put(errado(.6), G4, .4); M.put(escorrega(900, 180, .6), G4 + .05, .3); dinheiro(M, G4, 12); [M.put(coracao(), G4 + .75 + i * .55, .7) for i in range(max(1, int((TA - G4 - .8) / .55)))]
    M.put(vento(.4, 250, 1700, .8), TA - .34, .8); M.put(baque(110, .3), TA, 1.); M.put(palma(), TA, .6); M.put(escorrega(500, 1500, .2), TA, .25); M.put(splat(), TA + .19, 1., rev=.1); M.put(baque(70, .4), TA + .19, .8); M.mus(trombone([58, 57, 56, 55], .2), E[17] + .05, .5, 0, .15); M.put(estalo(700), TA + .74, .3)
    [M.mus(tom(80, .35), S[18] + i * .3, .5) for i in range(int((E[18] - S[18]) / .3) + 1)]; M.put(sobe(.8), C2 - .8, .35)
    M.put(plim((84, 88, 91, 96), .06, .8), C2, .6, rev=.15); M.mus(coro([60, 64, 67, 72], 1.1, 'a', .08), C2, .5, 0, .3); q = .19
    for i in range(int((CG - C2) / q)): t = C2 + i * q; M.mus(caixinha([72, 76, 79, 76, 74, 77, 81, 77][i % 8], .5), t, .3, .2); i % 2 == 0 and M.mus(baixao([48, 43][(i // 4) % 2], .3), t, .4); i % 2 and M.mus(ganza(), t, .16)
    fanfarra(M, CG, .5); M.put(torcida(2.6, 'e', 30, 1.1, (120, 320)), CG, .4, rev=.2); M.put(bum(.8), CG, .6); [M.put(plim((88, 91, 96)), CG + .3 + i * .35, .22) for i in range(3)]; M.put(caixareg(), E[20] - .4, .35)
    joguinho(M, C3 + .1, D - .55, 0, .95); M.put(estalo(700), E[21] - .85, .4); M.mus(metal([60, 64, 67, 72], .5, 3000), D - .55, .5); M.mus(bumbo(), D - .55, .8)
    [M.voz(i, S[i], pausa=.12) for i in range(22)]; M.fecha(mus=-21.5, abaixa=.72)
def e02_role():
    S, E, D = tempos('e02_role'); M = Mesa('e02_role', D, sala=.8); q = .125; JG, BE, PO, CO = S[6] + .1, S[7], S[8] - .12, S[8] + .85; OL, ST, PE, AB, FA, VA = E[9] - .15, S[10] - .1, S[11] + .1, S[12] - .45, S[13] - .06, S[14] + 1.05; UL, GR, CR, GO, FO = S[16] - .15, S[17] - .1, S[18] - .05, E[18] - .32, S[19] - .5
    AC = [[57, 60, 64, 67], [57, 62, 65, 69], [56, 59, 62, 68], [57, 60, 64, 69]]; MEL = (81, 0, 0, 84, 0, 83, 0, 81, 0, 0, 76, 0, 77, 0, 76, 0, 74, 0, 0, 77, 0, 76, 0, 74, 0, 0, 69, 0, 72, 0, 74, 0, 76, 0, 0, 80, 0, 83, 0, 86, 0, 84, 83, 0, 81, 0, 0, 0)
    def roda(a, b, v=1., mel=1, bat=1):   # samba com cavaquinho
        n = int((b - a) / q); bat and samba(M, a, a + n * q, q, .95 * v)
        for i in range(n): t = a + i * q; k = i % 16; c = (i // 16) % 4; r = [45, 50, 40, 45][c]; k in (0, 3, 6, 8, 11, 14) and M.mus(acorde([m + 12 for m in AC[c]], .16, .955, 7000, .005), t, .34 * v, -.35); k in (0, 6, 8, 14) and M.mus(baixo(r if k in (0, 8) else r - 5, .2), t, .42 * v); m = MEL[i % 48]; mel and m and M.mus(assobio(m, .16), t, .09 * v, .25, .15)
    roda(0, 2.9, 1.05); M.put(torcida(3., 'e', 30, 1.1, (120, 300)), 0, .35); M.put(apito(.34), .02, .28, rev=.2); M.put(vento(.4, 500, 3000), 2.72, .5)
    for i, m in enumerate((69, 72, 76, 74, 72, 71, 69, 68)): M.mus(corda(m, .9, .993, 3000), 3.1 + i * .38, .3, .15, .2)
    M.put(escorrega(340, 210, .9), S[1] + .4, .12); M.put(burburinho(S[2] - 3.1, 22), 3.1, .22); roda(S[2] - .2, JG - .6, .7, 0)
    for i in (3, 4, 5): M.put(vento(.3, 500, 2600), S[i] - .3, .5); M.put(baque(80, .3), S[i] - .1, .9); M.put(clangue(560, .4), S[i] - .1, .22); [M.put(tecla(), S[i] + .1 + k * .07, .22) for k in range(8)]
    [M.mus(corda(m, .3, .99), S[4] + .3 + i * .16, .3, -.3) for i, m in enumerate((64, 67, 69, 67, 64, 62, 64, 69))]; M.put(cuica(300, 420, .4), S[5] + .2, .3)
    M.put(apito(.5), JG - .5, .32, rev=.25); roda(JG, PO, 1.05); u = PO - JG + .2; M.put(torcida(u, 'o', 30, 1.25, (110, 260)) * np.interp(np.arange(int(u * SR)) / SR, [0, u * .5, u], [.35, .5, 1]), JG, .32); [M.put(vento(.42, 500, 2100), JG + .3 + i * .7, .45, .5 - .3 * i) for i in range(int(u / .7))]; M.put(cuica(300, 620, .3), BE + .15, .4); M.put(cuica(560, 330, .4), BE + .5, .4, .2); M.put(sobe(1.2), PO - 1.2, .35)
    M.put(arranhao(.34), PO, .7); M.put(torcida(1.5, 'u', 34, .78, (150, 330)), PO + .02, .5, rev=.2); M.put(bum(1.), PO, .7); [M.put(bip(92, .07), CO + .02 + i * .14, .2, .3) for i in range(8)]; [M.mus(tom(70, .3), S[9] + i * .35, .45) for i in range(int((E[9] - S[9]) / .35))]; M.mus(tapete([45, 51, 57], max(.8, OL - S[9]), 800, .1), S[9], .3)
    for i in range(5): M.put(cuica(260 + 50 * i, 520 + 40 * i, .24), OL + .1 + i * .09, .32, [-.6, .3, .6, -.2, 0][i]); M.put(estalo(500 + 90 * i), OL + .2 + i * .11, .35)
    M.put(metal([57, 63, 69, 75], .7), OL, .45, rev=.3); M.pedacos(21, [.55], [OL + .25], v=.95, rev=.12); M.voz(22, OL + .9, v=.95, rev=.12, max=1.15)
    M.put(apito(.4), ST, .28, rev=.25)
    for i in range(int((PE - ST) / .22)): t = ST + .1 + i * .22; M.mus(baixao([45, 0, 48, 45, 0, 51, 50, 0][i % 8] or 33, .25), t, .5); i % 2 and M.mus(prato(60), t, .16); i % 4 == 2 and M.mus(estalo(1200), t, .4); M.put(filt(ru(.16 * SR), 900, 3500) * np.hanning(int(.16 * SR)), t, .08, .3 * (-1) ** i)   # pé ante pé
    M.put(plim((79, 84, 88)), PE + .1, .5); [M.put(bip(80, .1), E[11] - .7 + i * .22, .25) for i in range(3)]; M.put(vento(.4, 300, 1800, .8), AB + .1, .6, -.4); M.put(baque(70, .35), AB + .5, 1.); M.put(mola(170, .5), AB + .52, .35); [M.mus(corda(m, .9, .994, 2600), S[12] - .1 + i * .2, .3) for i, m in enumerate((60, 64, 67, 72, 76, 72, 67))]
    [M.put(apito(d), a, .26, rev=.25) for a, d in ((FA - .05, .14), (FA + .13, .14), (FA + .3, .45))]; M.put(torcida(1.8, 'u', 28, .9, (150, 360)), FA, .3); [M.mus(tom(82, .35), FA + .5 + i * .45, .5) for i in range(int((VA - FA - .5) / .45))]
    M.put(ruido(2400, .3, 1500), VA, .3); M.put(tecla(), VA, .5); [M.put(tecla(), VA + .3 + i * .16, .12) for i in range(int((UL - VA - .3) / .16))]; [M.put(estalo(1500 if i % 2 else 1100), S[15] + i * .06, .22) for i in range(int((E[15] - S[15]) / .06))]; M.mus(tapete([50, 57, 62], UL - VA, 700, .1), VA, .22); M.put(torcida(1.5, 'a', 26, .85, (130, 320)), E[15] - .5, .3)
    [M.mus(surdo(60, .4), UL + i * .42 * (1 - i * .02), .5 + .05 * i) for i in range(int((GR - UL) / .4))]; M.mus(tapete([45, 52, 57, 60], GR - UL, 900, .5), UL, .35); M.put(sobe(1.1), GR - 1.1, .35); [M.put(coracao(), UL + .3 + i * .8, .6) for i in range(int((GR - UL) / .8))]
    M.put(bip(88, .12), GR + .02, .25); M.put(filt(qua(415, T(.14)) + qua(523, T(.14)), hi=2600) * .5, E[17] - .1, .4, .5); M.put(filt(qua(415, T(.25)) + qua(523, T(.25)), hi=2600) * .5, E[17] + .1, .4, .5)
    samba(M, CR, GO, .1, 1.15); u = GO - CR; M.put(torcida(u, 'o', 32, 1.4, (120, 300)), CR, .38); [M.mus(tom(90 + 8 * i, .25), CR + i * .1, .4) for i in range(int(u / .1))]
    M.put(bum(1.1), GO, .9); M.put(torcida(2.2, 'e', 40, 1.1, (130, 360)), GO, .75, rev=.3); fanfarra(M, GO + .05, .5); M.put(apito(.7), GO + .1, .2, rev=.25)
    M.put(arranhao(.4), S[19] + .85, .5); [M.put(prato(90), FO + .3 + i * .21, .05) for i in range(6)]; M.mus(trombone([64, 63, 62, 57], .2), E[19] - .1, .5, 0, .2); M.put(torcida(1.3, 'a', 30, .8, (150, 380)), E[19], .35)
    roda(S[20] - .1, D - .3, .95); M.put(cuica(300, 620, .3), S[20] + 1., .35)
    [M.voz(i, S[i], pausa=.12) for i in range(21)]; M.fecha(mus=-20.5, abaixa=.68)
if __name__ == '__main__':
    for i in sys.argv[1:]: globals()[i]()
