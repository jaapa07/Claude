"""A biblioteca de areia (capítulos 15 e 17): data/fases/biblioteca.json.   uso: python3 nivel_biblioteca.py   (antes: python3 biblioteca.py)
O portão enterrado, a rua das estantes, o salão, o poço dos rolos (scripts/world/scroll_road.gd), a sala das margens, a varanda sobre o deserto e o pátio do Guardião."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave
import nivel_deserto
N.PE.update(bb_torre=(6.4, 6.4), bb_estante=(11.6, 1.8), bb_estante_b=(11.6, 1.8), bb_pilha=(3.4, 2.), bb_portao=(0, 0))
A2, A3, A4, FIM = 2.2, 6.4, 3.2, 252.
ROLOS = [dict(id='rolo_1', x0=89., x1=97., aberto=4.6), dict(id='rolo_2', x0=102., x1=111., aberto=4.4, fase=3.), dict(id='rolo_3', que='sobe', x0=116., x1=120.4), dict(id='rolo_4', que='corre', x0=125.4, x1=135.4), dict(id='rolo_5', x0=164.4, x1=173.4, aberto=4.2, fase=2.), dict(id='rolo_6', x0=183.4, x1=192.4, aberto=3.8, fase=5.)]
SALAS = [('cs_nv_ponta', 56., 0), ('cs_bb_sala', 63., 0), ('cs_bb_sala_b', 77., 0), ('cs_nv_ponta', 84., 0), ('cs_bb_piso', 86.5, 0), ('cs_bb_piso', 99.5, 0), ('cs_bb_piso', 113.5, A2), ('cs_bb_piso', 122.9, A3), ('cs_bb_piso', 137.9, A3), ('cs_nv_ponta', 140.4, A3), ('cs_bb_leitura', 147.4, A3), ('cs_nv_ponta', 154.4, A3), ('cs_bb_varanda', 159.4, A3), ('cs_bb_varanda', 178.4, A4), ('cs_bb_piso', 194.9, 0)]

def biblioteca():
    f = Fase('biblioteca', [(-16, 0), (-4, .3), (10, .5), (24, .2), (40, .4), (54, 0), (102, 0), (111, A2), (116, A2), (120.4, A3), (164.4, A3), (173.4, A4), (183.4, A4), (192.4, 0), (FIM, 0)], -16, FIM); P = f.poe
    f.buracos = [[r['x0'], r['x1'], 14., 'abismo'] for r in ROLOS]
    def relevo(x, z):
        def duna(per, alt, fase, vai): u = np.mod((x + vai * z + 1.5 * np.sin(z * .23 + fase)) / per + fase, 1.); return alt * np.where(u < .72, suave(0, .72, u), 1 - suave(.72, 1., u))
        y = (1 - suave(-15, -7., z)) * (.5 + duna(29., 1.8, .4, .5)) + (1 - suave(-28, -14, z)) * duna(41., 3.4, .2, -.4) + 2.4 * (1 - suave(-46, -22, z)); patio = suave(197, 199, x) * (1 - suave(243, 247, x)) * suave(-17, -12, z); fundo = suave(153, 154.2, x) * (1 - suave(196.4, 197.6, x)); y = y * (1 - .9 * patio); return y * (1 - fundo) + fundo * (y - 9. - np.interp(x, f.perfil[:, 0], f.perfil[:, 1])) - .5 * suave(4.6, 10, z) * (1 - fundo)
    f.relevo = relevo; X = lambda x: float(f.cam(x)); Y = lambda x, z: float(f.alt(x, z))
    # ---- 1. o portão enterrado
    P('bb_portao', 12., -5.6, 0, 1., y=Y(12., -5.6) - 1.2, marca='portao'); P('bb_torre', -7., -14., 12, 1.05, y=Y(-7., -14.) - 1.6); P('bb_torre', 25., -17., -10, 1.15, y=Y(25., -17.) - 3.4); P('bb_pilha', 1.6, -4.4, 14, 1.); P('ds_mastro_vela_b', -12.4, -2.75, 0, 1.); P('rolos', 19.6, -3.6, 12, 1.); P('vaso', 4.8, -3.7, 0, 1.2)
    # ---- 2. a rua das estantes
    P('bb_estante', 30.4, -6.0, 5, 1., y=Y(30.4, -6.) - 1.3); P('bb_estante_b', 42.6, -6.4, -4, 1., y=Y(42.6, -6.4) - .7); P('bb_torre', 52.6, -15., 0, 1.1, y=Y(52.6, -15.) - 1.4); P('bb_torre', 36.6, -21., 14, 1.3, y=Y(36.6, -21.) - 3.); P('bb_pilha', 36.8, -4.2, -20, .9); P('ds_postes_toldo', 46.6, 0, 0, 1., y=X(46.6)); P('lanterna_pedra', 24.6, -3.6, 0, 1.15); P('caixote', 51.0, -3.8, 14, 1.)
    # ---- 3. por dentro
    for n, x, y in SALAS: P(n, x, 0, 0, 1., y=y)
    for i, x in enumerate((90., 102., 114., 126., 138.)): P('bb_poco', x, -8.6, 0, 1., y=(0, 0, 2., 4., 5.)[i])
    f.marcos['margem'] = [152., A3, -3.6, 0]
    # ---- 4. lá fora, embaixo da varanda
    for x, z, yw, e, y in ((158., -15., 8, 1.1, -10.), (169., -19., -12, 1.4, -6.5), (182., -14.5, 5, 1.0, -11.), (193., -21., 0, 1.3, -11.)): P('bb_torre', x, z, yw, e, y=y)
    # ---- 5. o pátio do Guardião: chão limpo até z = -10
    P('bb_estante', 206., -12.6, 6, 1.1, y=-1.0); P('bb_estante_b', 218., -13.4, 0, 1.2, y=-.6, marca='altar'); P('bb_estante', 230., -12.6, -6, 1.1, y=-1.0); P('bb_torre', 211.6, -22., 10, 1.35, y=-1.); P('bb_torre', 225.6, -23., -8, 1.45, y=-1.); P('bb_torre', 241.4, -13., -14, 1.1, y=-.6); P('bb_pilha', 201.2, -5.0, 20, 1.1); P('bb_pilha', 235.8, -5.2, -24, 1.2); P('rolos', 238.4, -3.9, 0, 1.); P('lanterna_pedra', 243.6, -3.8, 0, 1.2); P('ds_mastro_vela_c', 248.4, -2.75, 0, 1.)
    for k, x in (('inicio', -9.), ('salao', 70.), ('poco', 86.), ('patio', 218.), ('fim', 246.)): f.marcos[k] = [x, X(x), 0, 0]
    fora = lambda x, z: abs(z) > 2.7 and (x < 54 or x > 240); f.mascaras = lambda x, z: (0 * x + .5, 0 * x, 0 * x)
    for a, b in ((-16, 54), (240, FIM)): f.semeia(a, b, [(-7.5, -2.8), (2.8, 5.)], .12, [5, 11, 11], ['seco', 'seco', 'moita'], (.35, .75), fora)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_deserto', nevoa=[.98, .86, .70, .74], sombra=[.42, .40, .78], sol=[1., .94, .82], alcance=[-15, -58], bruma=.42, copas=0., cam=[12.6, 5.0, 2.55], vale=[-4., 6.]), **k)
    D = lambda nome, a, b, **k: Z(nome, a, b, **dict(dict(fundo='bg_castelo', nevoa=[.26, .20, .42, .50], sombra=[.40, .32, .66], sol=[1., .88, .70], alcance=[-9., -34.], bruma=0., cam=[12.2, 4.2, 2.5], dentro=True), **k))
    f.zonas = [Z('O Portão Enterrado', -16, 24, cam=[13.6, 5.0, 3.1]), Z('A Rua das Estantes', 24, 55, cam=[13., 4.8, 2.9]), D('O Salão dos Rolos', 55, 84), D('O Poço dos Rolos', 84, 140.4, cam=[13.8, 4.8, 2.4], sol=[.96, .90, .86], nevoa=[.30, .24, .50, .72], alcance=[-5.5, -12.]), D('A Sala das Margens', 140.4, 154.4, cam=[11.6, 4.0, 2.3]), Z('A Varanda', 154.4, 197.4, cam=[13.8, 4.8, 2.4], dentro=False), Z('O Pátio do Guardião', 197.4, 240, seca=.35, cam=[16.4, 5.2, 3.7], sol=[1., .86, .68], sombra=[.46, .34, .70]), Z('A Saída', 240, FIM)]
    f.chao(1., trechos=[(-16., 56.), (154., FIM)]); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/biblioteca.json'); d = json.load(open(arq)); d['rolos'] = ROLOS
    d['deserto'] = dict(sombras=[[-15.4, -9.6, -2.6, 1.7], [6.4, 17.6, -2.6, 1.7], [25., 41., -2.6, 1.], [154.4, 164.2, -2.6, 2.2], [173.6, 183.2, -2.6, 2.2], [192.6, 197.4, -2.6, 2.2], [245.6, 251., -2.6, 1.7]], toldos=[dict(id='toldo_6', x=46.6)], canais=[], tarde=[196, 202, 400, 401])
    B = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [B('bau_rua', 'pincel', 20.6, 6, selo='selo_onda'), B('bau_salao', 'arco', 80.6, -4), B('bau_margens', 'escorpiao', 143.4, 5), B('bau_varanda', 'ancora', 180.6, -4), B('bau_patio', 'golem', 240.6, -6)]
    d['sem_sombra'] = ['ds_mastro_vela', 'ds_mastro_vela_b', 'ds_mastro_vela_c', 'ds_postes_toldo', 'bb_poco', 'bb_torre', 'bb_portao']
    json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': biblioteca()
