"""O mosteiro do silêncio (capítulo 21): data/fases/mosteiro.json.   uso: python3 nivel_mosteiro.py   (antes: python3 mosteiro.py)
O pé da montanha, os mil degraus (três lances), o portão, o pátio das doze tigelas, os pátios de cima, o caminho dos sinos e o campanário. "gelo" liga o frio e a neve (nivel_gelo.py)."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(ms_lance=(0, 0), ms_salao=(12., 7.4), ms_campanario=(4.6, 4.2), ms_sino=(0, 0), ms_tora=(0, 0), ms_sininho=(1.3, .5), ms_gelo=(0, 0), ms_tigelas=(5.2, 1.), tl_boneco=(.9, .8), ge_cristais=(1.6, 1.))
FIM = 242.; Y1, Y2, Y3, Y4, Y5 = 6., 12., 17., 21., 23.
LANCES = [(12., 24., 0.), (33., 45., Y1)]                                                     # [começo, fim, altura do começo]: os lances inteiros, de 12 m por 6


def mosteiro():
    f = Fase('mosteiro', [(-18, 0), (12, 0), (24, Y1), (33, Y1), (45, Y2), (60, Y2), (70, Y3), (132, Y3), (140, Y4), (206, Y4), (210, Y5), (FIM, Y5)], -18, FIM); P = f.poe; f.buracos = [[176., 181.5, 14., 'abismo']]
    faixa = lambda x, a, b, t=.4: suave(a - t, a + t, x) * (1 - suave(b - t, b + t, x)); lance = lambda x: faixa(x, 12, 24) + faixa(x, 33, 45) + faixa(x, 60, 70) + faixa(x, 132, 140) + faixa(x, 206, 210)
    patio = lambda x: suave(68, 76, x) * (1 - suave(164, 172, x)); trilha = lambda x: suave(166, 173, x) * (1 - suave(206, 211, x)); alto = lambda x: suave(206, 212, x)
    def relevo(x, z):
        """A encosta sobe atrás e cai na frente; nos pátios o chão é largo; no caminho dos sinos só há a beirada."""
        n = ruido2(x, z, 4., 9); m = suave(14, 30, x) * (1 - patio(x)) * (1 - alto(x)); atras = 1 - suave(-11., -4.2, z); y = (.45 + .3 * n) * (1 - suave(-9.5, -4.4, z)) + 1.5 * (1 - suave(-40, -17, z))
        y = y + m * ((3.4 + 1.6 * n) * (1 - suave(-9., -4.0, z)) + (3.4 + 1.8 * n) * (1 - suave(-24, -9, z))) * (1 - .0 * trilha(x)) - 9. * trilha(x) * suave(3.3, 7., z) - 2.6 * m * suave(3.4, 8., z)
        y = y + alto(x) * (5.5 + 2. * n) * (1 - suave(-30, -13, z)) + patio(x) * 3. * (1 - suave(-34, -18, z)); return y - .32 * lance(x) * (1 - suave(3.2, 3.5, np.abs(z))) - .3 * suave(4.4, 9, z)
    f.relevo = relevo; X = lambda x: float(f.cam(x)); casa = lambda n, x, z, yw=0, e=1.1, dy=-.1: P(n, x, z, yw, e, y=float(f.alt(x, z)) + dy)
    # ---- 1. o pé da montanha
    P('portico', 7.6, 0, -60, 1.0, marca='torii'); casa('casa_c', -9.4, -8.8, 6); casa('casa_a', -1.4, -9.6, -4); P('castelo', 60., -66., -6, .9, y=-3., marca='castelo_longe')
    for n, x, z, yw, e in (('poste', -5.4, -3.4, 0, 1.12), ('barril', -12.4, -4.0, 0, 1.), ('caixote', -11.4, -4.3, 12, 1.), ('jizo', 9.6, -3.6, 8, 1.2), ('jizo', 10.5, -3.9, -6, 1.05), ('lanterna_pedra', 3.6, -3.7, 0, 1.15), ('cerca', -8.6, 4.5, 2, 1.), ('ge_cristais', -14.4, -3.9, 30, .8)): P(n, x, z, yw, e)
    # ---- 2. os mil degraus
    for a, b, y in LANCES: P('ms_lance', a, 0, 0, 1., y=y)
    P('ms_lance', 60., 0, 0, .8334, y=Y2)
    for n, x, z, yw, e in (('lanterna_pedra', 25.2, -3.7, 0, 1.2), ('lanterna_pedra', 32.0, -3.7, 0, 1.2), ('jizo', 29.6, -3.9, -8, 1.25), ('ms_sininho', 27.4, -4.0, 6, 1.), ('lanterna_pedra', 46.4, -3.7, 0, 1.2), ('ge_cristais', 53.2, -3.9, 20, .9), ('jizo', 57.4, -3.8, 4, 1.2), ('jizo', 58.4, -4.0, -6, 1.1), ('lanterna_pedra', 59.4, -3.9, 0, 1.2), ('bandeira', 48.6, -4.0, 0, 1.1), ('bandeira', 30.8, -4.2, 0, 1.05)): P(n, x, z, yw, e)
    # ---- 3. o portão
    P('portico', 91.4, 0, -60, 1.22, marca='portao'); casa('torre', 75.6, -12.6, 8, 1.1); casa('casa_d', 84.8, -10.4, -5, 1.1)
    for n, x, z, yw, e in (('lanterna_pedra', 72.0, -3.7, 0, 1.25), ('lanterna_pedra', 88.6, -3.8, 0, 1.25), ('onca_pedra', 82.2, -4.6, 14, 1.2), ('muro_alto', 79.0, -5.6, 0, 1.), ('ge_cristais', 73.8, -4.3, 0, .9), ('bandeira', 86.6, -4.2, 0, 1.1)): P(n, x, z, yw, e)
    # ---- 4. o pátio das doze tigelas: o salão, metade dele debaixo da neve
    casa('ms_salao', 107.6, -9.0, 0, 1.06, -.25); casa('pagode', 121.4, -17.4, 8, .86); casa('casa_b', 127.6, -11.6, -8, 1.1); P('ms_tigelas', 101.2, -3.4, 2, 1.); P('ms_sininho', 117.4, -4.1, -4, 1.1)
    for n, x, z, yw, e in (('lanterna_pedra', 97.0, -3.9, 0, 1.25), ('lanterna_pedra', 114.8, -3.9, 0, 1.25), ('pote', 98.0, -4.2, 0, 1.1), ('lenha', 120.2, -4.4, 6, 1.), ('caixote', 94.2, -4.2, 10, 1.), ('jizo', 130.4, -3.8, -6, 1.2), ('cerca', 103.4, 4.5, 2, 1.), ('cerca', 118.6, 4.5, -2, 1.)): P(n, x, z, yw, e)
    # ---- 5. os pátios de cima
    P('ms_lance', 132., 0, 0, .6667, y=Y3); casa('casa_a', 146.0, -10.4, 5, 1.1); casa('ms_salao', 158.6, -11.4, -4, .92, -1.1); casa('torre', 168.0, -13.4, -6, 1.1)
    for n, x, z, yw, e in (('lanterna_pedra', 141.2, -3.8, 0, 1.25), ('bandeira', 149.8, -4.2, 0, 1.1), ('ms_sininho', 153.4, -4.1, 5, 1.05), ('ge_cristais', 161.4, -4.0, 40, 1.), ('ge_cristais', 147.2, -4.2, 10, .8), ('lanterna_pedra', 164.8, -3.9, 0, 1.25), ('cerca', 150.4, 4.5, 2, 1.)): P(n, x, z, yw, e)
    # ---- 6. o caminho dos sinos: a beirada da montanha
    for n, x, z, yw, e in (('jizo', 174.4, -3.6, 0, 1.2), ('lanterna_pedra', 183.2, -3.7, 0, 1.2), ('bandeira', 187.4, -4.0, 0, 1.05), ('jizo', 190.8, -3.7, -6, 1.15), ('jizo', 191.7, -3.9, 8, 1.05), ('lanterna_pedra', 203.8, -3.7, 0, 1.2), ('ge_cristais', 198.6, -3.9, 0, .9)): P(n, x, z, yw, e)
    # ---- 7. o campanário
    P('ms_lance', 206., 0, 0, .3334, y=Y4); P('ms_campanario', 223.4, -3.7, 0, 1.12, y=Y5 - .04, marca='campanario'); casa('casa_d', 213.6, -10.4, 6, 1.1)
    f.caixa(223.4, Y5 + .5, -3.7, 5.2, 1.1, 4.6); f.caixa(223.4, Y5 + .3, -.9, 2.1, .7, 1.)            # a base do campanário e a escada
    for n, x, z, yw, e in (('lanterna_pedra', 218.6, -3.9, 0, 1.25), ('lanterna_pedra', 228.2, -3.9, 0, 1.25), ('bandeira', 215.4, -4.1, 0, 1.1), ('ge_cristais', 239.6, -3.9, 20, 1.), ('cerca', 217.6, 4.5, 1, 1.), ('cerca', 231.0, 4.5, -2, 1.)): P(n, x, z, yw, e)
    f.lacunas = [dict(id='ponte_sinos', que='ponte', x=178.75, esc=1.12, de=176., ate=181.5)]
    F = lambda id, x, z=-2.2, **k: dict(dict(id=id, fogo=True, x=x, z=z), **k); f.lampadas = [F('fogo_pe', .6), F('fogo_lance', 28.6), F('fogo_lance_2', 50.6), F('fogo_portao', 77.4), F('fogo_patio', 104.6), F('fogo_licao', 124.), F('fogo_alto', 143.6), F('fogo_alto_2', 160.), F('fogo_sinos', 172.2), F('fogo_vento', 190.4), F('fogo_sino', 216.8), F('fogo_sino_2', 227.5)]
    for k, x in (('inicio', -8.), ('degraus', 28.), ('patio', 108.), ('alto', 150.), ('sinos', 185.), ('sino', 222.), ('fim', 236.)): f.marcos[k] = [x, X(x), 0, 0]
    f.mascaras = lambda x, z: (0 * x + .5, np.clip(.12 + .16 * ruido2(x, z, 2.6, 11) + .5 * trilha(x) * suave(3.4, 5., np.abs(z)), 0, 1), 0 * x)
    for a, b in ((-8, 10), (72, 130), (142, 166), (212, 238)): f.semeia(a, b, [(-7., -3.2), (3.3, 5.)], .07, [5], ['seco'], (.3, .6))
    for x, z, h in ((-13., -17., 9.), (4.6, -16., 9.6), (13.6, -7.4, 8.), (19.4, -9.4, 9.), (27., -8.2, 8.6), (34.4, -7.6, 8.4), (41., -9.6, 9.), (49.6, -9., 9.4), (56.6, -7.8, 8.6), (64.6, -8.6, 9.), (71.4, -16., 9.6), (80.2, -15., 9.), (95., -12., 9.6), (100.2, -18., 10.), (115.4, -14.6, 9.4), (134.8, -8.6, 9.), (140.4, -12., 9.6), (152.2, -15., 9.4), (173.2, -7.4, 8.4), (184.6, -8.2, 9.), (193.4, -7.6, 8.6), (202.2, -8.4, 9.), (209.4, -14., 9.6), (230.6, -17., 9.4), (239.4, -12., 9.)): f.arvore('pinho', x, z, h, tom=.42)
    Z = lambda nome, a, b, y=0., **k: dict(dict(nome=nome, x=[a, b], fundo='bg_serra', nevoa=[.72, .76, .94, .72], sombra=[.42, .48, .86], sol=[.97, .95, 1.], alcance=[-13, -56], bruma=.60, copas=0., cam=[12.8, 5.2, 2.6], vale=[y - 5., 7.], frie=1.), **k)
    Zf = lambda *a, frio=1., **k: {**{q: v for q, v in Z(*a, **k).items() if q != 'frie'}, 'frio': frio}
    f.zonas = [Zf('O Pé da Montanha', -18, 12), Zf('Os Mil Degraus', 12, 71, 6., cam=[14.2, 5., 2.9], frio=1.15), Zf('O Portão', 71, 92, Y3, cam=[13.4, 5., 2.7]), Zf('O Pátio das Doze Tigelas', 92, 132, Y3), Zf('Os Pátios de Cima', 132, 168, Y4, cam=[13.4, 5., 2.7], frio=1.1), Zf('O Caminho dos Sinos', 168, 206, Y4, cam=[14., 5., 2.6], frio=1.3), Zf('O Campanário', 206, FIM, Y5, cam=[14.2, 4.8, 3.1])]
    f.chao(1.); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/mosteiro.json'); d = json.load(open(arq))
    # os onze que ouviram: [x, z, giro, corpo, roupa, pele, movimento, instante, rosto, tamanho, quanto a mão subiu]
    monges = [[229.2, -4.9, -32, 'festeiro', 1, 0, 'ri', .28, 2, 1., 0], [230.3, -5.5, -26, 'festeiro', 3, 1, 'parado', .3, 0, 1.02, 0], [231.2, -4.8, -36, 'festeiro', 0, 2, 'ri', .3, 1, .96, 1], [232.3, -5.4, -30, 'festeiro', 6, 0, 'fala_a', .24, 2, 1., 0], [233.3, -4.8, -28, 'festeiro', 4, 3, 'ri', .26, 0, .94, 0], [234.3, -5.5, -34, 'festeiro', 1, 1, 'parado', .5, 1, 1.04, 1], [235.3, -4.9, -30, 'festeiro', 3, 2, 'ri', .3, 2, .98, 0], [236.3, -5.3, -26, 'festeiro', 0, 0, 'fala_a', .22, 3, .68, 1],
              [230.8, -6.5, -30, 'festeiro', 4, 2, 'ri', .3, 0, 1.06, 0], [232.9, -6.6, -32, 'festeiro', 6, 1, 'parado', .4, 1, 1.02, 0], [235., -6.5, -28, 'festeiro', 1, 3, 'ri', .26, 2, 1.04, 0]]
    d['gelo'] = dict(gente=monges)
    b = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [b('bau_pe', 'pincel', -4.2, 6, selo='selo_folha'), b('bau_degraus', 'onca', 56.0, 0), b('bau_tigelas', 'mascara', 112.6, -4), b('bau_cima', 'golem', 148.4, 0), b('bau_campanario', 'raposa', 239.0, -6)]
    d['sem_mato'] = True; d['sem_sombra'] = ['ge_pingentes', 'ms_lance']; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': mosteiro()
