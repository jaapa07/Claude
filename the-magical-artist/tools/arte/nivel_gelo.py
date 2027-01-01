"""O porto de gelo (capítulo 19): data/fases/gelo.json.   uso: python3 nivel_gelo.py   (antes: python3 gelo.py)
O mar parado, o porto que acena, a onda que se escala, a rua das redes, o quebra-mar e o farol.
"gelo" no arquivo liga o frio, a neve e a gente parada: scripts/world/cold.gd. As fogueiras são "lampadas" com "fogo": scripts/world/bonfire.gd."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(ge_onda_a=(6., 6.), ge_onda_b=(5., 5.), ge_onda_c=(7., 7.), ge_onda_mestra=(0, 0), ge_rede=(4.4, .4), ge_farol=(3.6, 3.6), ge_cristais=(1.6, 1.), ge_barco=(4., 2.), cs_mr_passarela=(0, 0), cs_mr_passarela_b=(0, 0))
FIM = 206.


def gelo():
    f = Fase('gelo', [(-18, 0), (22, 0), (26, .4), (70, .4), (70, 1.5), (72.6, 1.5), (72.6, 2.6), (77.4, 2.6), (77.4, 4.8), (82.4, 4.8), (82.4, 7.), (93, 7.), (106, .6), (172, .6), (176, 1.4), (FIM, 1.4)], -18, FIM); P = f.poe
    f.buracos = [[146., 148.3, 14., 'abismo'], [155., 160.5, 14., 'abismo']]
    cais = lambda x: suave(139, 142, x) * (1 - suave(171, 174, x)); escala = lambda x: suave(68.5, 70, x) * (1 - suave(103, 107, x)); terra = lambda x: suave(23, 27, x) * (1 - suave(137, 142, x)) * (1 - escala(x))
    def relevo(x, z):
        """Mar duro: ondinhas compridas e cristas quebradas; nas casas, neve amontoada atrás."""
        n = ruido2(x, z, 4., 3); mar = .55 * np.abs(np.sin(x * .33 + z * .21 + .6 * np.sin(z * .4))) * (1 - suave(-7.5, -4.6, z)) * (1 + 1.2 * (1 - suave(-30, -12, z))); neve = (.55 + .30 * n) * (1 - suave(-9.5, -4.4, z)) + 1.6 * (1 - suave(-40, -16, z))
        y = mar * (1 - terra(x)) + neve * terra(x); y = y - escala(x) * f.cam(x) * .92 * suave(3.3, 4.2, z) - escala(x) * f.cam_suave(x) * .55 * (1 - suave(-9., -5.4, z)); return y - 2.3 * cais(x) - .35 * suave(4.4, 9, z)
    f.relevo = relevo; X = lambda x: float(f.cam(x)); Y = lambda x, z: float(f.alt(x, z))
    # ---- 1. o mar parado: o barco deles preso, ondas no ar
    P('mr_nau', -11.0, -8.4, 10, .92, y=-.35, marca='nau'); P('ge_onda_a', 0.6, -9.2, 12, 1.0, y=-.5); P('ge_onda_c', 12.6, -15.0, -8, 1.05, y=-.6); P('ge_onda_b', 9.2, -6.2, -16, .8, y=-.3); P('ge_onda_b', 19.4, -9.0, 20, 1.1, y=-.4); P('ge_onda_c', -4., -22., 6, 1.2, y=-.6); P('ge_barco', 16.2, -4.6, -12, 1., y=-.1); P('mr_boia', 1.6, -3.9, 20, 1.1, y=.05); P('mr_barquinho', 7.2, -3.6, -24, .9, y=.05); P('ge_cristais', -6.6, -4.2, 0, 1.); P('ge_cristais', 20.6, -3.8, 60, .8); P('ge_cristais', 5.4, 4.4, 30, .6)
    # ---- 2. o porto que acena
    P('ds_torii_areia', 25.4, -5.6, -4, 1.05, y=Y(25.4, -5.6) - .6, marca='torii')
    for n, x, z, yw, e in (('casa_d', 31.0, -8.6, 6, 1.1), ('casa_a', 38.4, -8.8, -5, 1.1), ('casa_b', 47.0, -9.4, 4, 1.1), ('casa_c', 55.4, -8.6, -4, 1.1), ('casa_a', 62.6, -10.4, 8, 1.05)): P(n, x, z, yw, e, y=X(x) - .1)
    P('barraca_peixe', 43.0, -4.4, 3, 1., y=X(43.)); P('ge_rede', 34.6, -4.3, 2, .95); P('ge_barco', 59.6, -4.7, 16, .9); [P('ge_pingentes', x, z, yw, e, y=y) for x, z, yw, e, y in ((38.4, -5.35, -5, 1.05, 3.35), (55.4, -5.35, -4, 1.0, 3.5), (43.0, -3.05, 3, .8, 2.95))]
    for n, x, z, yw, e in (('barril', 28.4, -4.0, 0, 1.), ('caixote', 29.3, -4.3, 12, 1.), ('vaso', 50.8, -3.8, 0, 1.1), ('barril', 57.4, -3.9, 0, 1.05), ('poste', 27.0, -3.3, 0, 1.12), ('poste', 46.4, -3.5, 0, 1.12), ('poste', 64.2, -3.5, 180, 1.12), ('ge_cristais', 52.6, -4.6, 0, .7), ('lanterna_pedra', 66.8, -3.9, 0, 1.15), ('cerca', 40.6, 4.5, 2, 1.), ('cerca', 52.8, 4.5, -3, 1.)): P(n, x, z, yw, e)
    # ---- 3. a onda parada: degraus de gelo, a crista por trás, o mirante
    P('ge_onda_mestra', 84.6, -9.6, 0, .92, y=-.6, marca='onda'); P('ge_onda_c', 97.5, -10.5, 168, .9, y=-.4); P('ge_onda_a', 70.0, -8.6, 176, .9, y=-.3)
    for x, e in ((71.4, .55), (74.0, .7), (79.0, .75), (84.2, .6), (91.8, .8)): P('ge_cristais', x, -3.1, 30 * x, e, y=X(x))
    P('castelo', 101., -60., -8, .92, y=-3.2, marca='castelo_longe')
    # ---- 4. a rua das redes
    for n, x, z, yw, e in (('casa_b', 111.6, -9.2, 5, 1.1), ('casa_d', 119.8, -8.6, -6, 1.12), ('casa_a', 128.6, -9.2, 4, 1.1), ('casa_c', 136.4, -9.6, -8, 1.05)): P(n, x, z, yw, e, y=X(x) - .1)
    P('ge_rede', 108.0, -4.2, -3, 1.); P('ge_rede', 123.6, -4.1, 4, 1.); P('ge_rede', 133.2, -4.3, -2, .95); P('ge_barco', 115.6, -4.9, -18, .9); P('ge_pingentes', 128.6, -5.7, 4, 1.05, y=3.55)
    for n, x, z, yw, e in (('barril', 117.8, -4.1, 0, 1.), ('caixote', 126.6, -4.2, 20, 1.), ('caixote', 127.4, -3.9, -8, .9), ('poste', 113.2, -3.5, 0, 1.12), ('poste', 130.6, -3.5, 180, 1.12), ('ge_cristais', 121.2, -4.3, 40, .7), ('lanterna_pedra', 138.4, -3.8, 0, 1.15), ('cerca', 120.4, 4.5, 2, 1.)): P(n, x, z, yw, e)
    # ---- 5. o quebra-mar: passarelas por cima do gelo que rachou
    for i, x in enumerate((142., 164.5, 168.5)): P('cs_mr_passarela' + ('_b' if i % 2 else ''), x, 0, 0, 1., y=X(x) + .02)
    P('cs_mr_passarela_b', 151.6, 0, 0, .84, y=X(151.) + .02); P('ge_onda_a', 149.4, -9.6, -10, 1.1, y=-2.6); P('ge_onda_c', 159.0, -13.6, 8, 1.1, y=-2.8); P('ge_onda_b', 166.4, -8.6, 14, 1.15, y=-2.5); P('ge_barco', 144.6, -6.4, 24, 1.05, y=-1.6); P('mr_nau_b', 174., -24., -10, 1.1, y=-2.)
    # ---- 6. o farol
    P('ge_farol', 190.0, -6.4, 0, 1.1, y=X(190.) - .2, marca='farol_torre'); P('ge_onda_a', 180.2, -9.0, 8, 1., y=.2); P('ge_onda_c', 201.0, -11.5, -12, 1.1, y=.2); P('ge_rede', 197.4, -4.3, 3, .95); P('ge_cristais', 183.2, -4.2, 0, .9); P('ge_cristais', 203.4, -3.4, 60, 1.); P('lanterna_pedra', 179.0, -3.6, 0, 1.15); P('ge_barco', 205., -5.4, 10, 1.)
    f.lacunas = [dict(id='degrau_onda_1', que='degrau', x=76.0, y=1.1, z=-.1, esc=1., historia=True), dict(id='degrau_onda_2', que='degrau', x=81.0, y=1.1, z=-.1, esc=1., historia=True), dict(id='ponte_gelo', que='ponte', x=157.75, esc=1.12, de=155., ate=160.5)]
    F = lambda id, x, z=-2.2, **k: dict(dict(id=id, fogo=True, x=x, z=z), **k); f.lampadas = [F('fogo_mar', 4.), F('fogo_porto', 29.6), F('fogo_praca', 49.), F('fogo_onda', 66.), F('fogo_alto', 87.6), F('fogo_redes', 111.), F('fogo_vila', 131.), F('fogo_cais', 151.6), F('fogo_farol', 190., -2.3, raio=7.4, grande=1.5, torre=True)]
    for k, x in (('inicio', -8.), ('porto', 42.), ('praca', 49.), ('pe_da_onda', 67.), ('alto', 88.), ('redes', 120.), ('cais', 150.), ('farol', 190.), ('fim', 199.)): f.marcos[k] = [x, X(x), 0, 0]
    # ---- chão: gelo no mar, neve em terra
    f.mascaras = lambda x, z: (0 * x + .5, np.clip((1 - terra(x)) * (.52 + .16 * ruido2(x, z, 2.6, 11) + .25 * suave(4., 1., np.abs(z + 5)) * 0) + .9 * escala(x) * suave(.5, 1.3, f.cam(x)) + .10 * terra(x), 0, 1), 0 * x)
    f.semeia(24, 68, [(-7., -3.2), (3.3, 5.)], .07, [5], ['seco'], (.3, .6)); f.semeia(106, 138, [(-7., -3.2), (3.3, 5.)], .07, [5], ['seco'], (.3, .6))
    for x, z, h in ((34.6, -17., 9.), (42.6, -18.5, 9.6), (51., -17., 8.8), (59., -19., 10.), (67.5, -17., 9.), (115., -18., 9.6), (124., -17., 9.), (133., -19., 10.)): f.arvore('pinho', x, z, h, tom=.42)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_gelo', nevoa=[.74, .84, .95, .66], sombra=[.42, .52, .86], sol=[.96, .96, 1.], alcance=[-15, -62], bruma=.50, copas=0., cam=[12.8, 5.2, 2.6], vale=[-4., 6.], frio=1.), **k)
    f.zonas = [Z('O Mar Parado', -18, 23, cam=[13.4, 5.0, 2.7]), Z('O Porto que Acena', 23, 68), Z('A Onda Parada', 68, 105, cam=[14.6, 5.0, 2.9], frio=1.25), Z('A Rua das Redes', 105, 139), Z('O Quebra-mar', 139, 172, cam=[13.8, 5.2, 2.4], frio=1.5), Z('O Farol', 172, FIM, cam=[14.0, 4.8, 3.1])]
    f.chao(1.); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/gelo.json'); d = json.load(open(arq))
    # gente parada: [x, z, giro, corpo, roupa, pele, movimento, instante (0 a 1), rosto, tamanho]
    d['gelo'] = dict(gente=[[33.0, -3.1, -38, 'festeiro', 1, 0, 'parado', .30, 2, 1.], [36.9, -3.0, -30, 'festeira', 2, 3, 'ri', .28, 1, .96], [37.9, -2.9, -24, 'festeira', 5, 0, 'ri', .30, 3, .66], [41.4, -3.2, -34, 'festeiro', 3, 1, 'fala_a', .22, 0, 1.02], [45.0, -3.0, -20, 'festeira', 4, 0, 'ri', .40, 1, .94], [53.6, -3.2, -30, 'festeiro', 6, 2, 'ri', .27, 2, 1.], [54.6, -2.9, -36, 'festeira', 7, 1, 'parado', .55, 3, .64], [55.3, -3.1, -22, 'festeira', 0, 3, 'fala_a', .24, 3, .70], [61.4, -3.1, -40, 'festeira', 5, 2, 'ri', .30, 1, .95], [109.6, -3.1, -28, 'festeiro', 0, 0, 'ri', .3, 2, 1.], [118.8, -3.2, -32, 'festeira', 3, 3, 'ri', .26, 1, .96], [134.8, -3.0, -24, 'festeiro', 4, 1, 'parado', .3, 0, 1.], [185.6, -2.6, -36, 'festeiro', 1, 1, 'parado', .28, 0, 1.03, .72], [194.4, -3.0, -30, 'festeira', 6, 0, 'ri', .30, 1, .96]])
    B = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [B('bau_mar', 'pincel', 14.0, 6, selo='selo_onda'), B('bau_porto19', 'arco', 58.6, -4), B('bau_onda', 'escorpiao', 91.0, 5), B('bau_redes19', 'copia', 125.0, -4), B('bau_farol', 'ancora', 200.4, 5)]
    d['sem_mato'] = True; d['sem_sombra'] = ['ds_torii_areia', 'ge_onda_mestra', 'ge_pingentes', 'ge_rede']; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': gelo()
