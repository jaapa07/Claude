"""O Mar de Areia (capítulo 10): data/fases/deserto.json.   uso: python3 nivel_deserto.py   (antes: python3 deserto.py)
A porta de papiro, os navios de pé, o porão da nau, o relógio de sol e o rolo gigante, a rua enterrada e a crista onde a noite cai.
"deserto" no arquivo diz onde há sombra (x0, x1, z0, z1) e onde ele pinta toldos: scripts/world/desert.gd."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2, VARIAS
N.PE.update(ds_nau_castelo=(9., 4.), ds_nau_de_pe=(4., 3.6), ds_proa=(5., 3.6), ds_ancora=(1.2, .8), ds_barco=(3.8, 1.3), ds_mastro_vela=(.8, .6), ds_mastro_vela_b=(.8, .6), ds_mastro_vela_c=(.8, .6), ds_postes_toldo=(0, 0), ds_torii_areia=(8.4, 1.2), ds_rolo_gigante=(5.2, 0), ds_porta_papiro=(3.2, .5), cs_porao=(0, 0), muro_alto=(8, 2.0))
PORAO, FIM = 46., 142.


def deserto():
    f = Fase('deserto', [(-18, 0), (4, 0), (12, .7), (22, .2), (32, .9), (37, .6), (55, .6), (62, 0), (72, 1.1), (84, .5), (112, .5), (124, 2.6), (134, 3.4), (142, 3.4)], -18, FIM); g = f.g; P, A = f.poe, f.arvore
    def relevo(x, z):
        """Dunas: a encosta do vento é longa e mansa, a outra cai de uma vez, e a crista serpenteia."""
        def duna(per, alt, fase, vai): u = np.mod((x + vai * z + 1.5 * np.sin(z * .23 + fase)) / per + fase, 1.); return alt * np.where(u < .72, suave(0, .72, u), 1 - suave(.72, 1., u))
        lon = 1 - suave(-13, -4.6, z); y = lon * (.5 + duna(23., 2.7, .15, .55)) + (1 - suave(-26, -10, z)) * duna(37., 3.6, .6, -.4) + 2.4 * (1 - suave(-46, -22, z)) + .10 * suave(2.6, 4.5, z) * np.sin(x * .9 + z)
        casa = suave(PORAO - 11, PORAO - 8, x) * (1 - suave(PORAO + 8, PORAO + 11, x)); y = y * (1 - casa * suave(-14, -10, z)) + casa * 2.6 * (1 - suave(-17, -11.5, z)) - casa * 1.0 * suave(3.3, 3.9, z) - casa * .12 * (1 - suave(3., 3.6, np.abs(z)))
        r = np.exp(-((x - 78.) / 4.2)**4); y = y * (1 - r) + r * np.minimum(5.5 * np.clip(1 - (z + 9.5) / 6.6, 0, 1)**1.35 - .45, 4.6); rua = suave(88, 91, x) * (1 - suave(110, 113, x)); y = y * (1 - rua * .55 * suave(-16, -6, z)); return y - .5 * suave(4.6, 10, z)
    f.relevo = relevo; X = lambda x: float(f.cam(x)); Y = lambda x, z: float(f.alt(x, z))
    # ---- 1. a porta de papiro, de pé no meio do nada
    P('ds_porta_papiro', -10.6, -1.9, 24, 1., marca='porta'); P('ds_barco', -4.6, -4.2, 16, 1.); P('ds_ancora', -14.4, -3.4, 0, 1.); P('ds_nau_de_pe', -1.0, -13.5, 20, 1.05); P('ds_mastro_vela', 3.6, -2.75, -4, 1., marca='vela_1')
    # ---- 2. os navios de pé
    P('ds_nau_de_pe', 13.4, -6.9, -14, 1.12, y=Y(13.4, -6.9) - .5); P('ds_nau_de_pe', 25.6, -12.4, 160, 1.25); P('ds_proa', 20.8, -6.4, 10, 1.05, y=Y(20.8, -6.4) - .9); P('ds_mastro_vela_b', 28.4, -2.75, 5, 1.0, marca='vela_2'); P('ds_barco', 9.0, 3.9, -30, .9); P('ds_ancora', 23.6, -3.2, 40, 1.)
    P('ds_postes_toldo', 18.0, 0, 0, 1., y=X(18.)); P('ds_postes_toldo', 34.0, 0, 0, 1., y=X(34.))
    # ---- 3. o porão da nau
    P('cs_porao', PORAO, 0, 0, 1., y=X(PORAO), marca='porao')
    # ---- 4. o relógio de sol: torii, rolo gigante e a nau-castelo encalhada
    P('ds_torii_areia', 66.4, -4.9, 6, 1.1, y=Y(66.4, -4.9) - .5, marca='torii'); P('ds_rolo_gigante', 78., -3.1, 0, 1., y=X(78.) + .02, marca='rolo'); P('ds_nau_castelo', 87.6, -12.6, -12, 1.05, y=Y(87.6, -12.6) - 1.7, marca='nau'); P('ds_mastro_vela_c', 72.0, -2.75, 0, 1.); P('ds_ancora', 61.0, -3.3, -20, 1.1); P('ds_postes_toldo', 84.0, 0, 0, 1., y=X(84.))
    # ---- 5. a rua enterrada: só os telhados e os andares de cima ficaram de fora
    for n, x, z, yw, e, afunda in (('casa_a', 92.4, -6.6, 6, 1.1, 1.5), ('casa_d', 98.6, -8.6, -8, 1.15, 2.2), ('torre_canto', 105.4, -9.6, 10, 1.05, 3.0), ('casa_b', 111.8, -8.8, -6, 1.1, 2.4), ('muro_alto', 100.6, -4.9, 2, 1., 3.3), ('casa_c', 119.0, -10.5, 12, 1.1, 1.7)): P(n, x, z, yw, e, y=X(x) - afunda)
    P('ds_mastro_vela_b', 95.0, -2.75, 3, 1.); P('ds_mastro_vela', 108.4, -2.75, -4, 1.); P('ds_postes_toldo', 101.8, 0, 0, 1., y=X(101.8))
    # ---- 6. a crista
    P('ds_torii_areia', 132.0, -6.8, -8, 1.2, y=Y(132., -6.8) - 1.2); P('ds_barco', 127.4, -3.6, -14, 1.); P('ds_nau_de_pe', 138.6, -11.0, 24, 1.2); P('lanterna_pedra', 122.0, -3.3, 0, 1.15); P('lanterna_pedra', 136.0, -3.4, 0, 1.15)
    for n, x, z, yw, e in (('rocha_a', -16.4, -5.2, 20, .9), ('rocha_c', 7.2, -3.6, 0, 1.1), ('rocha_c', 57.6, -3.4, 30, 1.2), ('rocha_a', 63., 4.6, 160, .7), ('vaso', 93.8, -3.6, 0, 1.2), ('vaso', 94.6, -3.4, 0, 1.), ('barril', 104.6, -3.5, 0, 1.05), ('caixote', 106.0, -3.6, 12, 1.), ('rolos', 81.6, -3.3, -10, 1.1), ('rolos', 99.0, -3.2, 10, 1.), ('lanterna_pedra', 58.4, -3.4, 0, 1.15), ('barril', 31.0, -3.6, 0, 1.05), ('caixote', 30.0, -3.8, 20, 1.)): P(n, x, z, yw, e)
    for k, x in (('inicio', -8.4), ('navios', 12.), ('porao_p', PORAO), ('relogio', 70.), ('rua', 100.), ('crista', 132.)): f.marcos[k] = [x, X(x), 0, 0]
    # ---- chão e o pouco que nasce ali
    f.mascaras = lambda x, z: (0 * x + .5, 0 * x, 0 * x); fora = lambda x, z: abs(z) > 2.7 and not (PORAO - 10 < x < PORAO + 10)
    f.semeia(-18, FIM, [(-7.5, -2.8), (2.8, 5.)], .16, [5, 11, 11], ['seco', 'seco', 'moita'], (.35, .75), fora)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_deserto', nevoa=[.98, .88, .72, .74], sombra=[.40, .42, .80], sol=[1., .955, .86], alcance=[-15, -58], bruma=.42, copas=0., cam=[12.6, 5.4, 2.55], vale=[-4., 6.]), **k)
    f.zonas = [Z('A Porta de Papiro', -18, 8), Z('Os Navios de Pé', 8, PORAO - 9), Z('O Porão da Nau', PORAO - 9, PORAO + 8.6, cam=[12.0, 4.2, 2.35], dentro=True, nevoa=[.62, .46, .40, .30], sombra=[.44, .38, .62], sol=[1., .90, .74], bruma=0.), Z('O Relógio de Sol', PORAO + 8.6, 89, cam=[13.6, 5.2, 2.9]), Z('A Rua Enterrada', 89, 116, cam=[12.9, 5.2, 2.65]), Z('A Crista', 116, FIM, cam=[13.4, 4.6, 2.8], fundo='bg_deserto_tarde', nevoa=[.98, .62, .42, .74], sombra=[.56, .38, .66], sol=[1., .76, .52], seca=.35)]
    f.chao(1.); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/deserto.json'); d = json.load(open(arq))
    d['deserto'] = dict(sombras=[[1.0, 6.2, -2.6, 1.7], [10.4, 15.6, -2.6, 2.4], [25.8, 31.0, -2.6, 1.7], [PORAO - 8.4, PORAO + 8.4, -9., 3.6], [69.4, 74.6, -2.6, 1.7], [92.4, 97.6, -2.6, 1.7], [105.8, 111.0, -2.6, 1.7]], toldos=[dict(id='toldo_1', x=18.), dict(id='toldo_2', x=34.), dict(id='toldo_3', x=84.), dict(id='toldo_4', x=101.8)])
    # baús: um no selo do pincel, os outros com páginas que ele já tem
    B = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [B('selo_duna', 'pincel', 9.4, 6, selo='selo_onda'), B('rabisco_porao', 'olho', 40.2, 4), B('laje_torii', 'golem', 63.2), B('selo_telhado', 'lanterna', 90.8, 5), B('cipo_crista', 'onca', 119.4, -5)]
    d['sem_sombra'] = ['ds_mastro_vela', 'ds_mastro_vela_b', 'ds_mastro_vela_c', 'ds_postes_toldo', 'ds_rolo_gigante']                      # a sombra deles é a do jogo, no caminho
    json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__': deserto()
