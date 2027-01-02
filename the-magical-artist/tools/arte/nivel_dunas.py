"""As Dunas que Cantam (capítulos 11 a 13): data/fases/dunas.json.   uso: python3 nivel_dunas.py   (antes: python3 dunas.py)
Pegadas, a ossada onde mora o Dylan, três braços do mar de baixo (deserto.canais: scripts/world/sand_dive.gd), a vila do porto, o acampamento, a duna do duelo e o cemitério dos ferrões."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave
import nivel_deserto                                                                       # as pegadas das peças do deserto
N.PE.update(ds_ossada=(0, 0), ds_sino=(3.4, 2.6), ds_tenda=(4.8, 3.6), ds_tenda_b=(4.8, 3.6), ds_fogueira=(1.5, 1.5), ds_ferrao=(1., 1.))
FIM = 226.
CANAIS = [dict(id='braco_1', a=30., b=50., fundo=7.), dict(id='braco_2', a=84., b=112., fundo=9.), dict(id='braco_3', a=186., b=200., fundo=6.5)]


def dunas():
    f = Fase('dunas', [(-16, .4), (0, 0), (10, .5), (24, .2), (30, 0), (36, .9), (44, .9), (50, .2), (66, .6), (80, .3), (90, .8), (104, .8), (112, .2), (124, .5), (140, .4), (150, 1.6), (160, 2.4), (174, 2.4), (182, .8), (200, .4), (226, .4)], -16, FIM); P = f.poe
    def relevo(x, z):
        def duna(per, alt, fase, vai): u = np.mod((x + vai * z + 1.5 * np.sin(z * .23 + fase)) / per + fase, 1.); return alt * np.where(u < .72, suave(0, .72, u), 1 - suave(.72, 1., u))
        lon = 1 - suave(-13, -4.6, z); y = lon * (.6 + duna(27., 2.4, .4, .5)) + (1 - suave(-26, -10, z)) * duna(41., 3.8, .2, -.4) + 2.6 * (1 - suave(-46, -22, z)) + .10 * suave(2.6, 4.5, z) * np.sin(x * .9 + z)
        for a, b, k in ((62, 82, .6), (122, 142, .7), (204, 224, .5)): m = suave(a - 3, a, x) * (1 - suave(b, b + 3, x)); y = y * (1 - m * k * suave(-16, -6, z))
        return y - .5 * suave(4.6, 10, z)
    f.relevo = relevo; X = lambda x: float(f.cam(x)); Y = lambda x, z: float(f.alt(x, z))
    # ---- 1. pegadas e a ossada
    P('ds_nau_de_pe', -8.0, -12.0, 14, 1.1); P('ds_barco', 3.0, -4.4, 18, 1.); P('ds_ancora', 7.0, -3.4, -20, 1.); P('ds_ossada', 17.0, -1.6, 0, 1.12, y=X(17.) - .1, marca='ossada'); P('ds_mastro_vela_c', 25.6, -2.75, 0, 1.)
    # ---- 2. o primeiro braço: por cima, uma parede de navio fecha o caminho
    P('ds_nau_castelo', 40.4, -7.4, 8, 1.0, y=Y(40.4, -7.4) - 2.4); P('ds_proa', 43.6, -.4, 4, 1.25, y=X(43.) - .5, marca='parede_1'); P('rocha_b', 39.0, -.8, 20, 1.6, y=X(39.) - .3); P('ds_mastro_vela_b', 53.0, -2.75, 4, 1.)
    # ---- 3. a vila do porto, com areia até o beiral
    for n, x, z, yw, e, afunda in (('casa_b', 62.0, -8.2, 6, 1.1, 2.0), ('casa_a', 69.4, -7.6, -7, 1.12, 1.6), ('torre_canto', 77.0, -10.0, 10, 1.05, 2.8), ('casa_d', 82.4, -7.6, -4, 1.1, 1.8)): P(n, x, z, yw, e, y=X(x) - afunda)
    P('ds_sino', 73.4, -3.6, 0, 1., marca='sino'); P('ds_postes_toldo', 66.0, 0, 0, 1., y=X(66.)); P('ds_mastro_vela', 78.6, -2.75, -4, 1.)
    # ---- 4. o segundo braço: a muralha do porto caiu em cima do caminho
    P('muro_alto', 95.4, -.6, 14, 1.1, y=X(96.) - 1.2, marca='parede_2'); P('muro_alto', 100.4, -1.6, -20, 1.15, y=X(99.6) - 1.3); P('rocha_b', 92.6, -1.2, 60, 1.6, y=X(92.6) - .4); P('torre_canto', 101.0, -11., -8, 1.2, y=Y(101., -11.) - 1.5); P('ds_nau_de_pe', 88.0, -13.0, -18, 1.2)
    # ---- 5. o acampamento
    P('ds_tenda', 124.6, -4.4, 8, 1.05, marca='tenda'); P('ds_tenda_b', 134.4, -4.6, -10, 1.05); P('ds_fogueira', 129.6, -1.7, 0, 1.15, marca='fogueira'); P('ds_nau_castelo', 140.0, -14.0, -16, 1.1, y=Y(140., -14.) - 1.8); P('ds_mastro_vela_b', 119.0, -2.75, 0, 1.); P('ds_mastro_vela_c', 139.4, -2.75, 0, 1.)
    # ---- 6. a duna do duelo: alta, lisa e vazia
    P('ds_torii_areia', 167.0, -7.4, 0, 1.35, y=Y(167., -7.4) - .6, marca='torii'); P('lanterna_pedra', 156.4, -3.5, 0, 1.15); P('lanterna_pedra', 177.4, -3.5, 0, 1.15); P('ds_nau_de_pe', 152.0, -15.0, 24, 1.1)
    # ---- 7. o terceiro braço e o cemitério dos ferrões
    P('rocha_b', 192.6, -.5, 30, 1.7, y=X(192.6) - .3, marca='parede_3'); P('muro_alto', 194.8, -1., 10, .9, y=X(194.6) - 1.3); P('ds_ossada', 214.0, -9.0, -12, 1.25, y=Y(214., -9.) - .8)
    for x, z, yw, e in ((203.4, -4.0, 0, 1.), (207.0, -5.4, 40, 1.25), (211.4, -4.2, 200, .9), (218.6, -4.4, 160, 1.15), (222.6, -5.2, 20, 1.3), (180.6, -4.0, 30, .8)): P('ds_ferrao', x, z, yw, e)
    for n, x, z, yw, e in (('rocha_a', -13., -4.6, 20, .9), ('rocha_c', 12.2, -4.6, 0, 1.1), ('vaso', 21.8, -3.4, 0, 1.1), ('rolos', 57.4, -3.4, 10, 1.), ('barril', 59.6, -3.6, 0, 1.), ('caixote', 64.0, -3.7, 14, 1.), ('vaso', 80.6, -3.5, 0, 1.2), ('lanterna_pedra', 115.0, -3.4, 0, 1.15), ('barril', 131.8, -3.7, 0, 1.), ('caixote', 127.4, -4.0, 18, .95), ('rolos', 137.0, -3.6, -8, 1.), ('rocha_a', 146.4, -4.6, 60, .9), ('rocha_c', 184.0, -3.8, 30, 1.2), ('rocha_a', 224.0, -5.6, 0, 1.1)): P(n, x, z, yw, e)
    for k, x in (('inicio', -6.), ('dylan', 18.6), ('vila', 72.), ('duelo', 167.), ('ferroes', 212.)): f.marcos[k] = [x, X(x), 0, 0]
    # as paredes: por cima não se passa
    for x, w in ((41.0, 11.), (97.9, 14.4), (193.6, 7.2)): f.caixa(x, X(x) + 3.4, 0, w, 7.4, 6.4)
    f.mascaras = lambda x, z: (0 * x + .5, 0 * x, 0 * x); fora = lambda x, z: abs(z) > 2.7 and not any(c['a'] - 14 < x < c['b'] + 14 and z > 2 for c in CANAIS)
    f.semeia(-16, FIM, [(-7.5, -2.8), (2.8, 5.)], .13, [5, 11, 11], ['seco', 'seco', 'moita'], (.35, .75), fora)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_deserto', nevoa=[.98, .88, .72, .74], sombra=[.40, .42, .80], sol=[1., .955, .86], alcance=[-15, -58], bruma=.42, copas=0., cam=[12.6, 5.4, 2.55], vale=[-4., 6.]), **k)
    tarde = dict(fundo='bg_deserto_tarde', nevoa=[.98, .62, .42, .74], sombra=[.56, .38, .66], sol=[1., .76, .52], seca=.35)
    f.zonas = [Z('As Pegadas', -16, 9), Z('A Ossada', 9, 28, cam=[12.4, 5.0, 2.5]), Z('O Primeiro Braço', 28, 56, cam=[13.2, 5.2, 2.7]), Z('A Vila do Porto', 56, 86, cam=[12.9, 5.2, 2.65]), Z('A Muralha do Porto', 86, 116, cam=[13.6, 5.2, 2.8]), Z('O Acampamento', 116, 146, cam=[12.4, 5.0, 2.4], **tarde), Z('A Duna do Duelo', 146, 180, cam=[13.4, 4.2, 2.6], **tarde), Z('O Cemitério dos Ferrões', 180, FIM, cam=[13.8, 5.2, 2.9], nevoa=[.90, .74, .70, .74], sombra=[.44, .34, .70], sol=[1., .90, .80])]
    f.chao(1.); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/dunas.json'); d = json.load(open(arq))
    d['deserto'] = dict(sombras=[[9.0, 25.0, -2.6, 2.0], [23., 28.2, -2.6, 1.7], [50.4, 55.6, -2.6, 1.7], [76.0, 81.2, -2.6, 1.7], [116.4, 121.6, -2.6, 1.7], [122.0, 142.0, -2.6, 2.2]], toldos=[dict(id='toldo_5', x=66.)], canais=CANAIS, tarde=[112, 122, 179, 188])
    B = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [B('bau_ossada', 'pincel', 15.9, 6, selo='selo_onda'), B('bau_vila', 'lobo', 60.6, 4), B('bau_acampamento', 'olho', 143.6, -5), B('bau_ferroes', 'golem', 203.0, 4)]
    d['sem_sombra'] = ['ds_mastro_vela', 'ds_mastro_vela_b', 'ds_mastro_vela_c', 'ds_postes_toldo', 'ds_ossada']
    json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__': dunas()
