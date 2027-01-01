"""A vila dos telhados de neve (capítulo 20): data/fases/telhados.json.   uso: python3 nivel_telhados.py   (antes: python3 telhados.py)
A saída do farol, os telhados, a rua das coisas, os telhados da raposa e a toca. "gelo" liga o frio e a neve, como no porto (nivel_gelo.py)."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(tl_boneco=(.9, .8), tl_chamine=(1., .9), tl_toca=(7., 3.), ge_rede=(4.4, .4), ge_cristais=(1.6, 1.), cs_beiral_b=(0, 0), cs_beiral=(0, 0), cs_quina=(0, 0))
FIM = 264.4; A, B_, T = 3.3, 4.2, 1.0                                                        # alturas: telhado baixo, telhado alto, pátio da toca
# cada telhado: [começo, fim, altura]
TELHADOS = [(21.8, 34., A), (36.2, 48.2, A), (48.2, 60.2, B_), (65.7, 77.7, B_), (126.8, 139., A), (141.2, 153.2, A), (153.2, 165.2, B_), (167.4, 179.4, A), (181.6, 193.6, B_), (193.6, 205.6, A), (207.8, 220., B_)]


def telhados():
    perfil = [(-18, 0), (17, 0), (17, 1.1), (19.4, 1.1), (19.4, 2.2), (21.8, 2.2), (21.8, A), (48.2, A), (48.2, B_), (78, B_), (89, 0), (122, 0), (122, 1.1), (124.4, 1.1), (124.4, 2.2), (126.8, 2.2), (126.8, A), (153.2, A), (153.2, B_), (166.3, B_), (166.3, A), (180.5, A), (180.5, B_), (193.6, B_), (193.6, A), (206.7, A), (206.7, B_), (220.4, B_), (230.4, T), (FIM, T)]
    f = Fase('telhados', perfil, -18, FIM); P = f.poe; f.buracos = [[34., 36.2, 3.2, 'abismo'], [60.2, 65.7, 4., 'abismo'], [139., 141.2, 3.2, 'abismo'], [165.2, 167.4, 3.2, 'abismo'], [179.4, 181.6, 3.2, 'abismo'], [205.6, 207.8, 3.2, 'abismo']]
    faixa = lambda x, a, b, t=.5: suave(a - t, a + t, x) * (1 - suave(b - t, b + t, x)); alto = lambda x: faixa(x, 22.4, 77.6) + faixa(x, 127.4, 219.8); morro = lambda x: faixa(x, 14, 90, 3.) + faixa(x, 119, 231.4, 3.)
    def relevo(x, z):
        """No chão, neve amontoada atrás. Debaixo dos telhados o chão desce para a rua."""
        n = ruido2(x, z, 4., 5); y = (.45 + .30 * n) * (1 - suave(-9.5, -4.4, z)) + 1.4 * (1 - suave(-40, -16, z)) - .35 * suave(4.4, 9, z); longe = suave(3.6, 6.4, np.abs(z))
        return y - alto(x) * f.cam(x) * (1 - longe) * .96 - morro(x) * f.cam_suave(x) * .92 * longe - .15 * alto(x)
    f.relevo = relevo; X = lambda x: float(f.cam(x)); casa = lambda n, x, z, yw=0, e=1.1, dy=-.1: P(n, x, z, yw, e, y=float(f.alt(x, z)) + dy)
    # ---- os telhados: doze metros cada
    for i, (a, b, y) in enumerate(TELHADOS): P('cs_beiral_b', (a + b) / 2, 0, 0, 1., y=y + .01)
    # ---- 1. a saída do farol
    P('ge_onda_b', -14.5, -9.5, 14, 1.1, y=-.4); P('ge_barco', -9.6, -4.9, -16, .9); casa('casa_a', -2.2, -9.0, 5); casa('casa_c', 6.4, -8.6, -6); casa('casa_d', 13.6, -9.4, 4, 1.15); P('ge_pingentes', -2.2, -5.5, 5, 1., y=3.4); P('ge_rede', 10.2, -4.3, -3, .9)
    for n, x, z, yw, e in (('poste', -6.0, -3.4, 0, 1.12), ('poste', 9.0, -3.5, 180, 1.12), ('barril', 2.2, -4.0, 0, 1.), ('caixote', 3.1, -4.3, 14, 1.), ('cerca', 4.6, 4.5, 2, 1.), ('ge_cristais', -11.8, -3.8, 30, .8), ('caixote', 15.9, -2.9, 8, 1.1), ('caixote', 16.0, 2.9, -10, 1.1)): P(n, x, z, yw, e)
    # ---- 2. telhados de neve: a vila toda embaixo
    for n, x, z, yw, e in (('casa_b', 24.0, -14.0, 5, 1.2), ('casa_a', 33.4, -15.4, -5, 1.2), ('casa_c', 42.2, -14.2, 7, 1.2), ('torre', 51.6, -17.5, 6, 1.15), ('casa_d', 60.4, -15.0, -6, 1.25), ('casa_b', 70.4, -14.6, 4, 1.2), ('casa_a', 79.6, -13.4, -8, 1.15)): casa(n, x, z, yw, e)
    for x, z, yw, e in ((28.0, -3.0, 0, 1.), (44.6, -3.0, 0, 1.), (57.0, -3.0, 4, 1.05), (73.4, -3.0, -4, 1.)): P('tl_chamine', x, z, yw, e, y=X(x) - .05)
    P('sino_vento', 24.6, -3.2, 0, 1., y=A); P('bandeira', 39.4, -3.2, 0, 1., y=A); P('varal', 52.6, -3.4, 2, .95, y=B_); P('tl_boneco', 69.6, -2.9, -14, .9, y=B_ - .04)
    P('castelo', 96., -62., -6, .95, y=-2.4, marca='castelo_longe')
    # ---- 3. a rua das coisas
    for n, x, z, yw, e in (('casa_c', 91.0, -9.2, 6, 1.1), ('casa_a', 99.2, -8.8, -4, 1.12), ('casa_d', 107.2, -9.2, 5, 1.1), ('casa_b', 115.6, -9.4, -5, 1.1), ('casa_a', 123.6, -11.4, 6, 1.1)): casa(n, x, z, yw, e)
    P('ge_pingentes', 99.2, -5.4, -4, 1.05, y=3.5); P('barraca_peixe', 111.4, -5.0, 2, .95); P('cerca', 96.6, 4.5, -2, 1.); P('cerca', 112.0, 4.5, 2, 1.)
    # ---- 4. os telhados da raposa
    for n, x, z, yw, e in (('casa_d', 131.4, -14.2, 5, 1.2), ('casa_b', 140.6, -15.4, -6, 1.2), ('pagode', 151.6, -19., 8, .8), ('casa_a', 161.4, -14.4, 4, 1.2), ('casa_d', 171.6, -15.2, -5, 1.2), ('torre', 182.0, -18., 6, 1.1), ('casa_b', 190.6, -14.6, -4, 1.2), ('casa_a', 201.0, -14.8, 6, 1.2), ('casa_c', 211.4, -14.8, -6, 1.2), ('casa_b', 221.8, -13.6, 5, 1.2)): casa(n, x, z, yw, e)
    [P('tl_chamine', x, -3.0, yw, e, y=X(x) - .05) for x, yw, e in ((172.4, 3, 1.), (187.0, 0, 1.05), (203.4, -3, .95))]; P('bandeira', 177.0, -3.2, 0, 1., y=A); P('varal', 190.8, -3.4, 2, .9, y=B_)
    P('sino_vento', 128.8, -3.3, 0, 1., y=A); P('varal', 156.4, -3.5, -2, .9, y=B_)
    # ---- 5. a toca: um pátio fechado de casas de costas
    casa('casa_d', 230, -10.2, 8, 1.15); casa('casa_a', 237.2, -11.4, -5, 1.2); P('tl_toca', 246, -4.5, 0, 1.1, y=T - .02, marca='toca'); casa('casa_b', 245.4, -12.6, 3, 1.2); casa('casa_c', 254.4, -10.4, -7, 1.15); casa('casa_d', 261.8, -9.6, 10, 1.1)
    for n, x, z, yw, e in (('muro_alto', 233.4, -5.2, 0, 1.), ('poste', 251.8, -3.4, 180, 1.12), ('lanterna_pedra', 239.4, -3.9, 0, 1.15), ('cerca', 236.4, 4.5, 0, 1.), ('cerca', 249.4, 4.5, -3, 1.), ('ge_cristais', 258, -3.9, 20, .8)): P(n, x, z, yw, e)
    f.lacunas = [dict(id='ponte_telhado', que='ponte', x=62.95, esc=1.12, de=60.2, ate=65.7)]
    F = lambda id, x, z=-2.2, **k: dict(dict(id=id, fogo=True, x=x, z=z), **k); f.lampadas = [F('fogo_saida', .4), F('fogo_telha_1', 31.6), F('fogo_telha_2', 54.4), F('fogo_telha_3', 76.0), F('fogo_rua', 104.2), F('fogo_rua_2', 120.7), F('fogo_alto_1', 136.6), F('fogo_alto_2', 199.0), F('fogo_alto_3', 217.6), F('fogo_toca', 235), F('fogo_falso', 245.6, -2.0, falso=True), F('fogo_fundo', 255)]
    for k, x in (('inicio', -8.), ('telhados', 30.), ('rua', 96.), ('alto', 132.), ('toca', 240.4), ('fim', 258.4)): f.marcos[k] = [x, X(x), 0, 0]
    f.mascaras = lambda x, z: (0 * x + .5, np.clip(.12 + .16 * ruido2(x, z, 2.6, 11), 0, 1), 0 * x)
    f.semeia(-8, 16, [(-7., -3.2), (3.3, 5.)], .07, [5], ['seco'], (.3, .6)); f.semeia(90, 121, [(-7., -3.2), (3.3, 5.)], .07, [5], ['seco'], (.3, .6)); f.semeia(232.4, 260.4, [(3.3, 5.)], .07, [5], ['seco'], (.3, .6))
    for x, z, h in ((2., -17., 9.), (18., -19., 9.6), (38., -22., 9.), (66., -21., 10.), (86., -18., 9.), (103., -18., 9.6), (119., -19., 9.), (146., -22., 10.), (166., -20., 9.), (196., -22., 10.), (216.4, -21., 9.4), (240.4, -20., 9.6), (251.4, -18.5, 9.)): f.arvore('pinho', x, z, h, tom=.42)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_gelo', nevoa=[.74, .82, .95, .66], sombra=[.42, .50, .86], sol=[.97, .95, 1.], alcance=[-15, -62], bruma=.50, copas=0., cam=[12.8, 5.2, 2.6], vale=[-4., 6.], frio=1.), **k)
    f.zonas = [Z('A Rua do Farol', -18, 17), Z('Telhados de Neve', 17, 84, cam=[14.0, 5.0, 2.2], frio=1.15), Z('A Rua das Coisas', 84, 122), Z('Os Telhados da Raposa', 122, 226.4, cam=[14.0, 5.0, 2.2], frio=1.15), Z('A Toca', 226.4, FIM, cam=[13.0, 5.0, 2.7])]
    f.chao(1.); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/telhados.json'); d = json.load(open(arq))
    d['gelo'] = dict(gente=[[7.0, -3.1, -30, 'festeiro', 3, 0, 'parado', .30, 2, 1.], [41.6, -2.8, -24, 'festeiro', 6, 1, 'ri', .28, 0, .98], [93.6, -3.1, -34, 'festeira', 2, 2, 'ri', .30, 1, .96], [109.0, -3.2, -26, 'festeira', 5, 0, 'fala_a', .24, 3, .66], [110.0, -3.1, -30, 'festeiro', 1, 3, 'ri', .27, 2, .68], [150.6, -2.9, -28, 'festeira', 7, 1, 'parado', .5, 1, .95]])
    b = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [b('bau_rua_farol', 'pincel', 12.2, 6, selo='selo_onda'), b('bau_telha', 'lanterna', 48.9, 0), b('bau_coisas', 'lobo', 89.6, -4), b('bau_alto', 'arco', 147.4, 0), b('bau_toca', 'muralha', 259.4, -6)]
    d['sem_mato'] = True; d['sem_sombra'] = ['ge_pingentes', 'ge_rede', 'varal']; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': telhados()
