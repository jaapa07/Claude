"""A estrada da neve (capítulo 24): data/fases/estrada.json.   uso: python3 nivel_estrada.py   (antes: python3 estrada.py)
A casa do correio, a estrada com a grade, a feira das molduras com a ponte levadiça, a planura à noite com a ponte que não se vê, e o portão dos dois, na muralha do castelo.
"pares" são as coisas que só abrem a dois (scripts/world/pair_work.gd). "papel" é o branco por cima da ponte do mapa (scripts/world/paper_floor.gd). "gelo" liga o frio."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(es_correio=(6.6, 3.4), es_sarilho=(1.3, .9), es_batente=(0, 0), es_grade=(0, 0), es_ponte=(0, 0), es_moldura=(1.7, .4), es_placa=(.4, .3), es_portal=(15., 2.), es_folha=(0, 0), pl_treno=(2.8, 1.1), pl_quadro=(2.6, .5), ge_cristais=(1.6, 1.), tl_boneco=(.9, .8))
FIM = 284.; VAO = (141.6, 149.2)
FOLHA = dict(x=204., largura=2.4, n=6, trechos=[[204., 218.4]])
PARES = [dict(id='grade', tipo='grade', a=76.4, b=82.2, x=87.6), dict(id='ponte', tipo='ponte', a=132.4, b=139.0, x=VAO[0], ate=VAO[1]), dict(id='portao', tipo='portao', a=264.9, b=267.1, x=266.)]


def estrada():
    f = Fase('estrada', [(-18, 0), (52, 0), (62, .8), (112, .8), (122, 1.6), (176, 1.6), (186, 1.0), (232, 1.0), (244, 2.4), (FIM, 2.4)], -18, FIM); P = f.poe; X = lambda x: float(f.cam(x)); f.buracos = [[VAO[0], VAO[1], 12., 'abismo']]
    def relevo(x, z):
        """Uma estrada funda entre dois barrancos de neve; na planura os barrancos somem."""
        n = ruido2(x, z, 5., 24); plano = suave(174, 188, x) * (1 - suave(232, 246, x)); y = (.9 + .7 * n) * (1 - suave(-10, -4.4, z)) + 1.6 * (1 - suave(-36, -15, z)); return y * (1 - .72 * plano) - .35 * suave(4.4, 9, z) - .6 * suave(256, 259, x) * (1 - suave(-9, -4.4, z))
    f.relevo = relevo; Y = lambda x, z: float(f.alt(x, z))
    # ---- 1. a casa do correio
    P('es_correio', 6.4, -5.2, 0, 1.08, y=.0, marca='correio'); P('casa_d', -6.4, -9.6, 6, 1.1, y=Y(-6.4, -9.6) - .2)
    for n, x, z, yw, e in (('poste', -9.0, -3.6, 0, 1.12), ('pl_treno', 16.4, -4.6, -8, 1.05), ('caixote', 1.4, -4.2, 12, 1.), ('caixote', 2.4, -4.6, -8, .9), ('barril', 11.2, -4.2, 0, 1.), ('poste', 22.8, -3.6, 180, 1.12), ('cerca', 27.2, -4.5, 4, 1.05), ('cerca', 33.2, -4.5, -3, 1.05), ('rocha_a', 38.4, -5.6, 30, 1.3), ('ge_cristais', 41.0, -4.2, 0, .9), ('rocha_b', 57.4, -6.6, 10, 1.5), ('cerca', -3.6, 4.5, 2, 1.)): P(n, x, z, yw, e)
    # ---- 2. a estrada: um par de pegadas
    for x, yw in ((62., 3), (68.2, -4), (96.4, -3), (102.6, 4), (110.4, -2)): P('cerca', x, -4.6, yw, 1.05)
    for n, x, z, yw, e in (('lanterna_pedra', 71.2, -3.8, 0, 1.25), ('rocha_b', 85.0, -7.2, 20, 1.7), ('rocha_b', 91.6, -7.0, 70, 1.6), ('rocha_c', 88.4, 4.7, 0, 1.1), ('ge_cristais', 99.6, -4.1, 0, 1.), ('lanterna_pedra', 106.8, -3.8, 0, 1.25), ('rocha_a', 114.8, -6.0, 60, 1.4)): P(n, x, z, yw, e)
    # ---- 3. a feira das molduras
    for x, z, yw, e in ((122.6, -3.3, 8, 1.), (126.2, -3.9, -10, 1.15), (129.4, -3.3, 6, .95), (152.6, -4.0, -6, 1.1), (157.4, -4.5, 10, 1.25), (163.6, -4.1, -8, 1.05), (168.0, -4.6, 6, 1.2)): P('es_moldura', x, z, yw, e, marca=f'moldura_{int(x)}')
    for n, x, z, yw, e in (('bandeira', 120.2, -3.8, 0, 1.1), ('caixote', 124.4, -4.2, 10, 1.), ('pl_quadro', 135.8, -4.4, 4, 1.), ('bandeira', 140.2, -4.2, 0, 1.1), ('rocha_b', 151.0, -7.4, 30, 1.6), ('barril', 155.0, -4.2, 0, 1.), ('caixote', 161.0, -4.3, -10, 1.), ('bandeira', 171.4, -3.9, 0, 1.1), ('cerca', 125.0, 4.5, 2, 1.), ('cerca', 165.0, 4.5, -2, 1.)): P(n, x, z, yw, e)
    # ---- 4. a planura sem estrada: só as placas dele
    for x, yw in ((183.4, 6), (201.6, -5), (220.6, 8)): P('es_placa', x, -1.7, yw, 1.15, marca=f'placa_{int(x)}')
    for n, x, z, yw, e in (('rocha_c', 188.2, -4.4, 200, 1.7), ('ge_cristais', 193.2, -4.8, 0, 1.), ('rocha_a', 221.0, -7.2, 40, 1.4), ('pl_treno', 218.0, -5.4, 24, 1.)): P(n, x, z, yw, e)
    # ---- 5. o portão dos dois
    P('es_portal', 266., -4.5, 0, 1., y=X(266.), marca='portal'); P('castelo', 262., -52., -4, 1.15, y=1.5, marca='castelo_longe'); P('torre', 254.4, -14.5, 6, 1.15, y=Y(254.4, -14.5) - .2)
    for n, x, z, yw, e in (('lanterna_pedra', 237.4, -3.8, 0, 1.25), ('onca_pedra', 256.4, -4.3, 12, 1.15), ('onca_pedra', 276.2, -4.3, -12, 1.15), ('bandeira', 251.4, -4.1, 0, 1.15), ('lanterna_pedra', 279.4, -3.8, 0, 1.25)): P(n, x, z, yw, e)
    F = lambda id, x, z=-2.2, **k: dict(dict(id=id, fogo=True, x=x, z=z), **k); f.lampadas = [F('fogo_correio', 12.8), F('fogo_briga', 53.2, -2.6), F('fogo_so', 65.2), F('fogo_grade', 94.0), F('fogo_feira', 118.4), F('fogo_ponte', 136.0), F('fogo_feira_2', 171.6), F('fogo_lenha', 190.6), F('fogo_ultimo', 224.4), F('fogo_portao', 243.6), F('fogo_portao_2', 271.8)]
    for k, x in (('inicio', -8.), ('correio', 6.), ('grade', 80.), ('feira', 128.), ('planura', 200.), ('portao', 262.), ('fim', 276.)): f.marcos[k] = [x, X(x), 0, 0]
    f.mascaras = lambda x, z: (0 * x + .5, np.clip(.08 + .14 * ruido2(x, z, 2.6, 11), 0, 1), 0 * x)
    for a, b in ((-10, 56), (60, 138), (152, 174)): f.semeia(a, b, [(-7., -4.2), (3.3, 5.)], .05, [5], ['seco'], (.3, .6))
    for x, z, h in ((-14., -16., 9.), (1.6, -15., 9.6), (14.6, -12., 9.), (24., -17., 9.6), (34.4, -11., 9.), (46., -14., 9.6), (56., -18., 9.), (66.4, -11., 9.4), (76., -14., 9.), (82.6, -19., 9.6), (98., -11., 9.), (108.4, -15., 9.6), (118.6, -12., 9.), (131., -14., 9.6), (146., -12., 9.), (160.4, -13., 9.6), (172.6, -16., 9.), (235., -17., 9.4)): f.arvore('pinho', x, z, h, tom=.42)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_gelo', nevoa=[.80, .86, .95, .80], sombra=[.44, .52, .86], sol=[.97, .96, 1.], alcance=[-9, -46], bruma=.9, copas=0., cam=[12.8, 5.2, 2.5], vale=[-4., 7.], frio=1.), **k)
    branco = dict(nevoa=[.84, .88, .96, .95], alcance=[-6, -30], bruma=1.3)
    f.zonas = [Z('A Casa do Correio', -18, 58), Z('A Estrada da Neve', 58, 116, cam=[13.4, 5.2, 2.6], frio=1.15), Z('A Feira das Molduras', 116, 176, cam=[13.4, 5.2, 2.6]), Z('A Planura', 176, 236, cam=[13.8, 5.2, 2.7], frio=1.25, **branco), Z('O Portão dos Dois', 236, FIM, cam=[13.8, 4.8, 3.0], alcance=[-13, -60], bruma=.6)]
    f.chao(1.); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/estrada.json'); d = json.load(open(arq)); d['buracos'] = d['buracos'] + [[204., 218.4, 3.6, 'papel']]
    d['gelo'] = dict(gente=[[24.4, -3.9, -24, 'festeiro', 1, 0, 'fala_a', .3, 2, 1., 1], [127.9, -4.9, 20, 'festeira', 2, 0, 'ri', .3, 0, 1., 0], [159.4, -5.0, -18, 'festeiro', 4, 1, 'parado', .3, 1, 1.02, 0]]); d['papel'] = FOLHA; d['pares'] = PARES
    b = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [b('bau_correio', 'pincel', 19.6, 4, selo='selo_onda'), b('bau_estrada', 'onca', 104.4, 0), b('bau_feira', 'lanterna', 165.8, -4), b('bau_planura', 'raposa', 195.8, 6), b('bau_portao', 'muralha', 252.6, 0)]
    d['sem_mato'] = True; d['sem_sombra'] = ['ge_pingentes']; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': estrada()
