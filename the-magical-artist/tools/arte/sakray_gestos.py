"""Movimentos do Sakray que ficam fora do modelo dele: parado vivo, corrida mais alta, freada e três manias de quem espera.
O GLB não muda. Tudo vai para data/sakray_gestos.json e entra no corpo quando ele nasce (scripts/player/hero_body.gd).
uso: python3 sakray_gestos.py"""
import json, os
import numpy as np
import animar as A
from animar import Mov, FPS, SOLTA, ABERTA, PUNHO, base_parada, bracos_soltos, ciclo, eul
import sakray
from montaria import sai

SR, SL = (-.262, .872, .085), (.262, .872, .062)                     # onde os punhos descansam
FR, PR, FL, PL = (.10, -1, .22), (.92, 0, -.38), (-.10, -1, .22), (-.92, 0, -.38)

def parado(E):
    """Respira fundo, passa o peso de uma perna para a outra e acompanha com o olhar. Oito segundos, sem dois compassos iguais."""
    m = Mov(E, 8.0, True); k = m.k; r = m.onda(1, .0, 3); r2 = m.onda(1, -.07, 3); p = k((0, -.030), (2.3, -.034), (3.3, .026), (6.2, .030), (7.2, -.022))
    m.quadril(x=p, y=-.020 + .005 * r - .10 * abs(p), z=.012, incl=.5, giro=k((0, -6), (2.2, -9), (3.5, 2), (6.0, 3), (7.3, -5)), tomba=-70 * p)
    m.tronco(incl=.5 - 2.6 * r, giro=k((0, 3), (2.0, 8), (3.6, -5), (5.4, -7), (7.2, 2)), tomba=62 * p, atraso=3)
    m.olha(incl=1 + 1.2 * r2 + k((0, 0), (1.6, -3), (3.0, 3), (4.8, -4), (7.0, 1)), giro=k((0, 0), (1.0, 4), (1.7, 20), (2.9, 18), (3.7, -6), (4.6, -20), (5.9, -16), (6.8, 2)), tomba=k((0, 0), (2.2, 4), (4.8, -4), (7.0, 0)))
    o = np.stack([-.008 * r2, .017 * r2, .010 * m.onda(1, .3)], 1); q = np.stack([p * .75, 0 * p, 0 * p], 1)
    bracos_soltos(m, ar=o + q + k((0, (0, 0, 0)), (2.4, (.004, .004, .030)), (4.6, (-.010, 0, -.014)), (6.4, (0, 0, .010))), al=o * [-1, 1, 1] + q + k((0, (0, 0, 0)), (2.0, (0, 0, -.016)), (4.4, (0, .004, .030)), (6.6, (0, 0, 0))))
    m.dedos('R', (0, SOLTA), (2.6, (26, 34, 36, 44, 14, 8, 14)), (4.4, (4, 8, 10, 16, 2, 0, 4)), (6.2, SOLTA)); m.dedos('L', (0, SOLTA), (1.8, (4, 8, 10, 16, 2, 0, 4)), (4.8, (26, 34, 36, 44, 14, 8, 14)), (6.6, SOLTA))
    base_parada(m); return m

def correr(E):
    """Mais alto e mais solto que o do modelo: o quadril não afunda, o tronco abre e os braços cruzam menos o corpo."""
    F = dict(z=[(.12, -.055, 1), (.30, .015, 1), (.55, .37, 1), (.80, .045, 0), (.93, .030, 0)], alt=[(.06, .085), (.20, .27), (.38, .40), (.56, .34), (.78, .16), (.92, .045)], calc_ap=[(0, -8), (.22, 0), (.55, 12), (1, 58)], calc_ar=[(.10, 80), (.28, 94), (.48, 70), (.70, 20), (.88, -16)], larg=.066, ponta=4)
    m, f, pes = ciclo(E, 18 / FPS, 5.0, .26, .335, F); w = 2 * np.pi; c = np.cos
    # a onda sobe pelo corpo: o quadril puxa, a cintura torce, o peito responde ao contrário um instante depois e os ombros chegam por último
    q = f - .90; m.quadril(x=.016 * c(w * (f - .13)), y=-.054 + .050 * c(2 * w * (f - .40)), z=.012, incl=11 + 3 * c(2 * w * (f - .02)), giro=-18 * c(w * q), tomba=-7 * c(w * (f - .13)))
    m.r['spine'] = eul(6 + 5 * c(2 * w * (f - .10)), 26 * c(w * (q - .03)), 7 * c(w * (f - .15))); m.r['chest'] = eul(5 + 10 * c(2 * w * (f - .17)), 36 * c(w * (q - .075)), 10 * c(w * (f - .19)))
    m.olha(incl=2 + 3.5 * c(2 * w * (f - .20)), giro=5 * c(w * (q - .06)), tomba=2.5 * c(w * (f - .22)))
    for L, d in (('R', .5), ('L', 0.)):
        l = 1 if L == 'L' else -1; a = w * (f - .97 - d); s = c(a); s2 = c(a - .75); s3 = c(a - 1.2)
        m.r[f'clav_{L}'] = eul(0, -l * (13 * s + 2), l * (4 + 6 * c(2 * w * (f - .20)))); m.r[f'arm_{L}'] = eul(-(58 * s - 20), -l * (6 + 12 * s2), l * (17 - 8 * s)); m.r[f'fore_{L}'] = eul(-(80 + 26 * s2), -l * 8, 0); m.r[f'hand_{L}'] = eul(-4 - 18 * s3, l * 8, -l * 6); m.dedos(L, (28, 42, 34, 48, 20, 14, 18))
    pes(); return m

def frear(E):
    """Crava o pé da frente, o corpo ainda quer ir, os braços seguram; volta à postura de descanso."""
    m = Mov(E, .62); k = m.k
    m.quadril(y=k((0, -.09), (.10, -.150), (.24, -.120), (.44, -.03), (.62, -.018)), z=k((0, .02), (.10, -.085), (.26, -.060), (.62, .012)), incl=k((0, 6), (.09, -7), (.26, -2), (.62, .5)), giro=k((0, 0), (.12, -16), (.62, -6)))
    m.tronco(incl=k((0, 6), (.10, -4), (.22, 14), (.42, 3), (.62, .5)), giro=k((0, 0), (.14, 12), (.62, 3)), tomba=k((0, 0), (.62, 0)), atraso=1); m.olha(incl=k((0, 3), (.12, 6), (.62, 1)))
    m.pe('R', k((0, -.09), (.12, -.150), (.62, -.128)), k((0, -.16), (.14, -.150), (.30, -.12), (.44, -.03), (.62, -.005)), giro=k((0, -6), (.14, -34), (.62, -24)), calc=k((0, 40), (.12, 22), (.30, 26), (.48, 4), (.62, 0)), alt=k((0, .03), (.10, 0), (.30, .0), (.40, .03), (.52, 0), (.62, 0)))
    m.pe('L', k((0, .08), (.10, .125), (.62, .118)), k((0, .22), (.08, .300), (.34, .270), (.50, .17), (.62, .150)), giro=13, calc=k((0, -16), (.09, -10), (.17, 0), (.62, 0)), alt=k((0, .05), (.08, 0), (.62, 0)))
    m.braco('R', k((0, (-.27, .98, .16)), (.13, (-.40, 1.02, .24)), (.32, (-.32, .90, .14)), (.62, SR)), k((0, (0, -.3, 1)), (.14, (-.45, -.2, .8)), (.36, (0, -.9, .4)), (.62, FR)), k((0, (.9, -.3, 0)), (.14, (.2, -.95, .1)), (.62, PR)), polo=(-.7, -.4, -.8))
    m.braco('L', k((0, (.27, .95, -.08)), (.13, (.40, .98, .06)), (.32, (.32, .89, .08)), (.62, SL)), k((0, (0, -.8, -.4)), (.14, (.5, -.4, .6)), (.36, (0, -.9, .3)), (.62, FL)), k((0, (-.9, -.2, 0)), (.14, (-.2, -.95, .1)), (.62, PL)), polo=(.7, -.4, -.8))
    m.dedos('R', (0, PUNHO), (.14, ABERTA), (.45, SOLTA)); m.dedos('L', (0, PUNHO), (.14, ABERTA), (.45, SOLTA)); return m

def _espera(E, dur, peso=-.03):
    """O corpo de quem espera: respira e apoia numa perna só, saindo e voltando à postura de descanso."""
    m = Mov(E, dur); r = m.onda(1, 0, max(1, round(dur / 2.7))); p = m.k((0, -.02), (dur * .25, peso), (dur * .8, peso), (dur, -.02)); m.quadril(x=p, y=-.020 + .004 * r - .08 * abs(p), z=.012, incl=.5, giro=-6, tomba=-65 * p); base_parada(m); return m, r, p

def mania_capa(E):
    """Puxa o lenço para o lugar e solta o pescoço."""
    m, r, p = _espera(E, 2.9); k = m.k; m.tronco(incl=.5 - 2 * r, giro=k((0, 3), (.7, 9), (1.6, 7), (2.9, 3)), tomba=60 * p, atraso=2); m.olha(incl=k((0, 1), (.6, 9), (1.1, 7), (1.6, -9), (2.1, -3), (2.9, 1)), giro=k((0, 0), (.6, 10), (1.3, -8), (1.9, -16), (2.9, 0)), tomba=k((0, 0), (1.2, -7), (1.8, 7), (2.4, 1), (2.9, 0)))
    m.braco('R', k((0, SR), (.35, (-.27, 1.08, .26)), (.66, (-.055, 1.255, .215)), (1.0, (-.035, 1.225, .230)), (1.22, (-.075, 1.270, .225)), (1.75, (-.24, 1.08, .24)), (2.3, SR), (2.9, SR)), k((0, FR), (.38, (.3, .3, 1)), (.68, (.75, .62, -.1)), (1.22, (.70, .66, 0)), (1.75, (.2, -.4, .9)), (2.3, FR), (2.9, FR)), k((0, PR), (.38, (.8, -.2, -.4)), (.68, (.1, -.25, -1)), (1.22, (.1, -.25, -1)), (1.75, (.8, -.3, -.2)), (2.3, PR), (2.9, PR)), polo=(-.9, -.7, -.1))
    m.braco('L', np.array(SL) + np.stack([p * .7, .006 * r, 0 * r], 1), FL, PL, polo=(.55, -.1, -1), clav=.5); m.dedos('R', (0, SOLTA), (.6, ABERTA), (.85, (44, 54, 50, 60, 34, 22, 24)), (1.25, (44, 54, 50, 60, 34, 22, 24)), (1.6, ABERTA), (2.3, SOLTA)); m.dedos('L', SOLTA); return m

def mania_mao(E):
    """Olha a mão que pinta: abre, fecha, vira."""
    m, r, p = _espera(E, 3.5, .028); k = m.k; m.tronco(incl=1.5 - 1.8 * r, giro=k((0, 3), (.8, -5), (2.6, -5), (3.5, 3)), tomba=60 * p, atraso=2); m.olha(incl=k((0, 1), (.7, 19), (2.4, 18), (2.9, 2), (3.5, 1)), giro=k((0, 0), (.7, -15), (2.3, -13), (2.9, 6), (3.5, 0)), tomba=k((0, 0), (1.4, -5), (3.5, 0)))
    m.braco('R', k((0, SR), (.75, (-.175, 1.085, .335)), (1.5, (-.165, 1.110, .345)), (2.3, (-.18, 1.09, .335)), (2.95, SR), (3.5, SR)), k((0, FR), (.75, (.12, .85, .55)), (1.6, (.16, .80, .55)), (2.3, (.05, .70, .70)), (2.95, FR), (3.5, FR)), k((0, PR), (.75, (.35, .35, -.9)), (1.5, (.35, .30, -.9)), (1.9, (.55, -.55, .6)), (2.3, (.5, -.6, .6)), (2.95, PR), (3.5, PR)), polo=(-.7, -1, -.4))
    m.braco('L', np.array(SL) + np.stack([p * .7, .006 * r, 0 * r], 1), FL, PL, polo=(.55, -.1, -1), clav=.5); m.dedos('R', (0, SOLTA), (.7, ABERTA), (1.15, PUNHO), (1.6, ABERTA), (2.3, (10, 14, 16, 22, 8, 4, 8)), (2.9, SOLTA)); m.dedos('L', SOLTA); return m

def mania_longe(E):
    """Faz sombra nos olhos e procura alguma coisa lá na frente."""
    m, r, p = _espera(E, 3.3); k = m.k; m.tronco(incl=k((0, .5), (.7, 6), (2.3, 6), (3.3, .5)), giro=k((0, 3), (.7, -3), (1.7, 12), (2.3, 10), (3.3, 3)), tomba=60 * p, atraso=2); m.olha(incl=k((0, 1), (.7, 1), (2.3, -3), (3.3, 1)), giro=k((0, 0), (.6, -10), (1.1, -12), (1.8, 20), (2.3, 18), (3.3, 0)))
    m.braco('L', k((0, SL), (.40, (.30, 1.18, .27)), (.72, (.120, 1.580, .150)), (1.7, (.128, 1.576, .148)), (2.2, (.120, 1.580, .150)), (2.6, (.31, 1.12, .24)), (2.95, SL), (3.3, SL)), k((0, FL), (.42, (-.4, .5, .8)), (.74, (-1, .16, .10)), (2.2, (-1, .16, .10)), (2.6, (-.2, -.5, .8)), (2.95, FL), (3.3, FL)), k((0, PL), (.42, (-.6, -.7, 0)), (.74, (.05, -.95, -.30)), (2.2, (.05, -.95, -.30)), (2.6, (-.8, -.4, 0)), (2.95, PL), (3.3, PL)), polo=(1, -.6, .1))
    m.braco('R', np.array(SR) + np.stack([p * .7, .006 * r, 0 * r], 1), FR, PR, polo=(-.55, -.1, -1), clav=.5); m.dedos('L', (0, SOLTA), (.6, (-14, -4, -14, -4, 4, 0, 6)), (2.3, (-14, -4, -14, -4, 4, 0, 6)), (2.9, SOLTA)); m.dedos('R', SOLTA); return m

if __name__ == '__main__':
    E = A.esqueleto(sakray.OSSOS, sakray.MAO); d = {}
    for f in (parado, correr, frear, mania_capa, mania_mao, mania_longe): print(f.__name__); d[f.__name__] = sai(f(E))
    s = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'sakray_gestos.json'); json.dump(d, open(s, 'w'), separators=(',', ':')); print(os.path.getsize(s) // 1024, 'KB')
