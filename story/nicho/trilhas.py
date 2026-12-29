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
if __name__ == '__main__':
    for i in sys.argv[1:]: globals()[i]()
