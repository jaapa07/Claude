"""O castelo de espelhos (capítulo 25): data/fases/espelhos.json.   uso: python3 nivel_espelhos.py   (antes: python3 espelhos.py)
O pátio de neve, três salas de espelho, a sala do chão partido, os espelhos de cada um, o salão do Reflexo e a saída. Tudo no mesmo nível: a parede e o chão refletem (scripts/world/mirror.gd)."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(es_portal=(0, 0), ep_fachada=(16., 3.4), ge_cristais=(1.6, 1.))
FIM = 158.; VAO = (65.4, 70.9)
SALAS = [('ep_espelho', 20), ('ep_espelho', 32), ('ep_corredor', 44), ('ep_espelho', 56), ('ep_espelho', 68), ('ep_corredor', 80), ('ep_espelho', 92), ('ep_espelho', 104), ('ep_corredor', 116), ('ep_salao', 134), ('ep_corredor', 152)]
VAOS = dict(ep_espelho=(6., [[-4., 3.3, 2.95], [0., 3.3, 2.95], [4., 3.3, 2.95]]), ep_salao=(12., [[x, 3.7, 3.9] for x in (-9.4, -4.7, 0., 4.7, 9.4)]))


def espelhos():
    f = Fase('espelhos', [(-18, 0), (FIM, 0)], -18, FIM); P = f.poe; f.buracos = [[*VAO, 12., 'abismo']]
    def relevo(x, z): n = ruido2(x, z, 4.5, 31); return (.5 + .5 * n) * (1 - suave(-11, -5.4, z)) + 1.4 * (1 - suave(-36, -16, z)) - .35 * suave(4.4, 9, z)
    f.relevo = relevo; Y = lambda x, z: float(f.alt(x, z))
    # ---- o pátio: o portão que ele deixou aberto fica para trás, a frente do castelo no fundo
    P('es_portal', -11.6, -4.5, 0, 1., y=0., marca='portal'); P('ep_fachada', 4.2, -6.6, 0, 1.1, y=0., marca='fachada'); P('torre_canto', -19.6, -14., 12, 1.2, y=Y(-19.6, -14.) - .2); P('castelo', 8., -46., -4, 1.1, y=1.)
    for n, x, z, yw, e in (('lanterna_pedra', -1.6, -3.6, 0, 1.25), ('lanterna_pedra', 10.2, -3.6, 0, 1.25), ('onca_pedra', -5.0, -4.0, 14, 1.15), ('ge_cristais', -15.6, -3.9, 0, 1.), ('ge_cristais', 12.6, -4.4, 40, 1.2), ('ge_cristais', 1.0, 4.6, 0, .8)): P(n, x, z, yw, e)
    for x, z, h in ((-15.4, -12., 9.), (-4.6, -14., 9.6), (15.0, -13., 9.4)): f.arvore('pinho', x, z, h, tom=.42)
    # ---- por dentro
    for n, x in SALAS:
        P(n, x, 0, 0, 1., y=0., marca={'ep_salao': 'salao'}.get(n))
        if n in VAOS: P({'ep_salao': 'ep_eco_alto'}.get(n, 'ep_eco'), x, 0, 0, 1., y=0.)
    for x in (14, 50, 86, 122, 146): P('cs_ponta', x, 0, 0, 1., y=0.)
    for x in (14.1, 37.9, 50.1, 73.9, 86.1, 109.9, 122.1, 145.9): P('ep_eco_fim', x, 0, 0, 1., y=0.)
    for x in (53.9, 58.1, 62.0): P('ep_armadura', x, -3.1, 0, 1.12, y=0., marca=f'armadura_{int(x)}')
    P('ep_armadura', 77.9, -3.2, 0, 1.12, y=0.); P('ep_armadura', 119.6, -3.2, 0, 1.12, y=0.)
    f.lacunas = [dict(id='ponte_espelho', que='ponte', x=sum(VAO) / 2, esc=1.12, de=VAO[0], ate=VAO[1])]
    F = lambda id, x, z=-2.3, **k: dict(dict(id=id, fogo=True, x=x, z=z), **k); f.lampadas = [F('fogo_patio', -2.6), F('fogo_sala', 45.6), F('fogo_armas', 82.4), F('fogo_salao', 115.2), F('fogo_alto', 150.6)]
    for k, x in (('inicio', -11.), ('sala', 20.), ('armas', 56.), ('cada_um', 98.), ('reflexo', 134.), ('fim', 152.)): f.marcos[k] = [x, 0., 0, 0]
    f.mascaras = lambda x, z: (0 * x + .5, np.clip(.10 + .14 * ruido2(x, z, 2.6, 11), 0, 1), 0 * x)
    f.semeia(-16, 12, [(3.3, 5.)], .05, [5], ['seco'], (.3, .6))
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_gelo', nevoa=[.66, .74, .92, .55], sombra=[.40, .46, .84], sol=[.94, .95, 1.], alcance=[-18, -70], bruma=0., copas=0., cam=[11.4, 4.4, 2.1], frio=.55), **k)
    f.zonas = [Z('O Pátio de Gelo', -18, 14, nevoa=[.80, .84, .95, .70], alcance=[-13, -60], bruma=.6, cam=[12.8, 5.0, 2.7], vale=[-4., 7.], frio=1.), Z('A Sala dos Espelhos', 14, 50), Z('O Corredor das Armaduras', 50, 86), Z('O Que Cada Um Vê', 86, 122), Z('O Salão do Reflexo', 122, 146, cam=[13.2, 9., 2.2]), Z('A Escada do Cinzel', 146, FIM)]
    f.chao(1., trechos=[(-18., 15.)]); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/espelhos.json'); d = json.load(open(arq)); d['gelo'] = dict(gente=[])
    b = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [b('bau_patio', 'pincel', 7.6, 5, selo='selo_onda'), b('bau_sala', 'mascara', 38.9, -4), b('bau_armas', 'sino', 74.8, 4), b('bau_espelho', 'espada', 110.8, 0), b('bau_escada', 'lanterna', 154.6, -6)]
    d['espelho'] = dict(salas=[[x - VAOS[n][0], x + VAOS[n][0], .16, VAOS[n][1]] for n, x in SALAS if n in VAOS], chao=[[14., VAO[0]], [VAO[1], FIM]], embaixo=['ep_espelho', 'ep_corredor', 'ep_salao', 'ep_armadura'])
    d['sem_mato'] = True; d['sem_sombra'] = ['ge_pingentes'] + ['ep_' + n for n in ('espelho', 'corredor', 'eco', 'salao', 'eco_alto', 'eco_fim', 'fachada')]; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': espelhos()
