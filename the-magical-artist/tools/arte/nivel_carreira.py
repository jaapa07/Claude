"""A mata do capítulo 6, feita para correr: data/fases/carreira.json (os seis lugares onde se para) e data/pista.json (os ladrilhos de 24 m da corrida).
A corrida tem quase 3 km e não mora na fase: scripts/world/forest_run.gd põe e tira os ladrilhos na frente da Onça, com as mesmas poucas malhas.
uso: python3 nivel_carreira.py"""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2, VARIAS
N.PE.update(placa_torta=(.7, .5), jizo=(.8, .7), casa_cha=(8.2, 5.4), carroca=(3.0, 1.8), onca_pedra=(1.4, 1.5), cedro_a=(4.2, 4.0), cedro_b=(3.6, 2.4), raizes_chao=(2.4, 1.2), tronco_caido=(6.6, 1.0))
LADO = 24.
def COSTURA(z): return 1.5 * (1 - suave(-13, -4.4, z)) + 2. * (1 - suave(-40, -14, z)) - .4 * suave(5, 10, z)      # o corte do terreno nas emendas
def mascara(f, x, z): n = ruido2(x, z, 1.6, 9) * .22; return 1 - suave(1.25 + n, 1.9 + n, np.abs(z))

# ================================================================ ladrilhos: perfil do caminho, vão, e o que há nele (coisas)
# coisas: ['pula', u] tronco · ['galho', u] passa por baixo · ['borrao', u] tinta que barra o caminho · ['fita', de, até, forma, altura] onde se pinta · ['vaga', de, até] vão de pular
LAD = dict(
    a=dict(p=[(0, 0), (24, 0)], v=[], c=[]), b=dict(p=[(0, 0), (6, 0), (12, .55), (18, 0), (24, 0)], v=[], c=[]), c=dict(p=[(0, 0), (6, 0), (12, -.45), (18, 0), (24, 0)], v=[], c=[]),
    tronco=dict(chao='a', c=[['pula', 12]]), tronco2=dict(chao='b', c=[['pula', 5], ['pula', 18]]), galho=dict(chao='a', c=[['galho', 13]]), misto=dict(chao='c', c=[['pula', 5], ['galho', 17]]), bicho=dict(chao='b', c=[['borrao', 13]]), bicho2=dict(chao='a', c=[['borrao', 6], ['borrao', 17]]), briga=dict(chao='c', c=[['borrao', 5], ['pula', 17]]),
    valeta=dict(p=[(0, 0), (24, 0)], v=[(10.4, 13.8, 5.)], c=[['vaga', 10.4, 13.8]]),
    ponte=dict(p=[(0, 0), (24, 0)], v=[(9., 17., 14.)], c=[['fita', 9., 17., 'reta', .35]]), arco=dict(p=[(0, 0), (24, 0)], v=[(8.5, 17.5, 14.)], c=[['fita', 8.5, 17.5, 'arco', 1.9]]), onda=dict(p=[(0, 0), (24, 0)], v=[(6.5, 19.5, 14.)], c=[['fita', 6.5, 19.5, 'onda', 1.1]]),
    parede=dict(p=[(0, 0), (12.6, 0), (12.6, 2.5), (15.4, 2.5), (18.6, 0), (24, 0)], v=[], c=[['fita', 6., 13., 'rampa', 2.5]]))
VAZIO = dict(beira=(0, 21.), nada=(-1, 25), praia=(3., 25))
BOLHAS = dict(nada1=[['bolha', 12., 0.]], nada2=[['bolha', 12., 2.6]], nada3=[['bolha', 5., 0.], ['bolha', 18., 2.6]], nada4=[['bolha', 5., 2.6], ['bolha', 18., 0.]])      # borrões no ar: por cima ou por baixo


def pista():
    f = Fase('pista', [(0, 0)], 0, 0); nomes = [k for k in LAD if 'p' in LAD[k]] + ['beira', 'nada', 'praia']; per = []; f.x1 = len(nomes) * LADO
    for i, k in enumerate(nomes):
        x = i * LADO
        if k in LAD: per += [(x + a, b) for a, b in LAD[k]['p']]; f.buracos += [[x + a, x + b, c, 'abismo'] for a, b, c in LAD[k]['v']]
        else: per += [(x, 0), (x + LADO, 0)]
    x = nomes.index('beira') * LADO; f.buracos.append([x + 21., x + 2 * LADO + 3., 16., 'abismo']); f.perfil = np.array(per, float)
    def relevo(x, z): u = np.mod(x, LADO); w = suave(0, 4, u) * (1 - suave(LADO - 4, LADO, u)); n = ruido2(x, z, 4.2, 1); return COSTURA(z) + w * (.75 * n * (1 - suave(-12, -4.2, z)) + .2 * n * suave(3.6, 6, z))
    f.relevo = relevo; f.mascaras = lambda x, z: (.5 + 0 * x, 0 * x, 1. + 0 * x); f.chao(1., LADO); d = {}
    for k in list(LAD) + ['beira', 'nada', 'praia']:
        q = LAD.get(k, {}); base = q.get('chao', k); b = LAD.get(base, {}); d[k] = dict(chao=nomes.index(base), perfil=[list(p) for p in b.get('p', [(0, 0), (24, 0)])], vaos=[list(v[:2]) for v in b.get('v', [])] if k not in VAZIO else [dict(beira=[21, 24], nada=[0, 24], praia=[0, 3])[k]], coisas=q.get('c', []))
    for k, c in BOLHAS.items(): d[k] = dict(d['nada'], coisas=c)
    json.dump(dict(lado=LADO, n=len(nomes), tipos=d), open(os.path.join(N.RAIZ, 'data/pista.json'), 'w'), separators=(',', ':')); print('ladrilhos', len(nomes))


# ================================================================ os lugares onde se para
LUG = [(-16, 44, 44.), (476, 536, 33.), (1064, 1124, 21.), (1652, 1712, 13.), (2048, 2120, 7.), (2840, 2904, 0.)]
def carreira():
    f = Fase('carreira', [q for a, b, y in LUG for q in ((a, y), (b, y))], -16, 2904); g = f.g; P, A, C = f.poe, f.arvore, f.cartao
    def relevo(x, z):
        n = ruido2(x, z, 4.4, 1); w = 0 * x
        for a, b, _ in LUG: w = w + suave(a, a + 5, x) * (1 - suave(b - 5, b, x))
        w = np.where(x < -10, 1, np.where(x > 2895, 1, w)); return COSTURA(z) + w * (.9 * n * (1 - suave(-13, -4.6, z)) + .2 * n * suave(3.6, 6, z))
    f.relevo = relevo; X = lambda x: float(f.cam(x))
    def L(*l):
        for q in l: P(*q)
    def arv(*l):
        for q in l: A(*q)
    # ---- 1. a beirada que ainda tem cor: o fim da descida da serra
    L(('placa_torta', -4.4, -2.7, 8, 1.05), ('jizo', 3.4, -2.6, 0, 1.05), ('jizo', 4.6, -2.8, -8, .82), ('lanterna_pedra', 12.6, -3.5, 0, 1.15), ('rocha_a', -9.4, -4.8, 20, 1.1), ('rocha_b', 19.2, -5.0, 0, .95), ('rocha_c', 9.0, 4.2, 0, 1.1), ('rocha_a', 33.6, -4.9, 170, 1.), ('raizes_chao', 27.0, -3.2, 0, 1.2), ('rocha_c', 30.0, 4.3, 40, 1.2))
    arv(('pinho', -13.4, -8.4, 9.4), ('bordo', -6.4, -9.8, 9.8), ('pinho', 1.0, -8.8, 9.), ('pinho', 8.0, -10.6, 10.), ('bordo', 15.4, -8.6, 9.6), ('pinho', 22.8, -9.2, 9.8), ('pinho', 29.0, -7.6, 9.2), ('bordo', 36.4, -9.8, 10.), ('pinho', 41.4, -7.8, 9.4))
    # ---- 2. a casa de chá vazia
    P('casa_cha', 507.0, -8.8, 6, .94); L(('poco', 494.0, -5.0, 0, 1.), ('lenha', 499.6, -4.7, 8, 1.), ('lanterna_pedra', 501.8, -3.6, 0, 1.1), ('lanterna_pedra', 513.4, -3.7, 0, 1.1), ('pote', 511.8, -4.4, 0, 1.05), ('barril', 516.2, -4.2, 0, 1.05), ('cerca_bambu', 487.0, -4.9, 4, 1.1), ('cerca_bambu', 520.6, -4.9, -4, 1.1), ('rocha_c', 505.0, 4.2, 0, 1.1), ('rocha_a', 527.0, -4.8, 30, 1.05))
    arv(('rosa', 482.4, -8.8, 9.6), ('rosa', 490.8, -11.4, 10.), ('ouro', 498.4, -13.6, 10.6), ('rosa', 517.4, -11.8, 10.), ('bambu', 522.6, -7.6, 8.6), ('bambu', 524.8, -9.4, 9.), ('ouro', 531.6, -9.6, 10.))
    # ---- 3. a clareira da onça de pedra
    P('onca_pedra', 1094.0, -4.2, 14, 1.5, marca='onca_pedra'); P('laje', 1094.0, -3.4, 0, .62); L(('lanterna_pedra', 1089.4, -3.9, 0, 1.2), ('raizes_chao', 1080.4, -3.1, 0, 1.2), ('rocha_b', 1107.6, -5.0, 0, 1.), ('rocha_c', 1086.0, 4.3, 0, 1.2), ('tronco_caido', 1103.0, 4.8, 5, .85), ('cedro_a', 1083.6, -8.8, 20, 1.05), ('cedro_b', 1104.4, -9.4, 0, 1.1))
    arv(('pinho', 1070.4, -8.6, 9.6), ('bordo', 1077.4, -11.4, 9.8), ('pinho', 1091.0, -12.4, 10.4), ('bordo', 1098.2, -11.2, 10.), ('pinho', 1112.4, -8.6, 9.6), ('bordo', 1119.6, -9.8, 10.))
    # ---- 4. a carroça largada no meio do caminho
    P('carroca', 1684.6, -3.6, 12, 1.05, marca='carroca'); L(('caixote', 1681.2, -3.2, 20, 1.), ('caixote', 1688.6, -3.4, -14, .9), ('rolos', 1690.2, -3.0, -10, 1.), ('barril', 1679.4, -3.8, 0, 1.1), ('rocha_a', 1668.0, -4.8, 10, 1.05), ('rocha_b', 1699.4, -5.0, 0, 1.), ('rocha_c', 1676.0, 4.2, 0, 1.1), ('lanterna_pedra', 1694.6, -3.7, 0, 1.15))
    arv(('bordo', 1657.6, -8.8, 9.8), ('pinho', 1665.4, -9.8, 9.8), ('bordo', 1673.4, -8.6, 9.8), ('pinho', 1681.8, -11.4, 10.4), ('bordo', 1691.4, -9.4, 10.), ('pinho', 1698.8, -8.8, 9.6), ('bordo', 1706.8, -9.4, 10.))
    # ---- 5. onde o branco chegou primeiro
    L(('arco', 2084.0, -5.4, 0, 1.05), ('parede_ruina', 2070.4, -5.4, 6, 1.), ('coluna_a', 2094.6, -4.2, 0, 1.), ('coluna_b', 2100.2, -4.6, 0, 1.), ('rocha_a', 2061.4, -4.8, 0, 1.05), ('rocha_c', 2077.0, 4.2, 0, 1.2), ('jizo', 2090.4, -2.8, 0, 1.05), ('rocha_b', 2108.4, -5.0, 0, 1.))
    arv(('pinho', 2054.6, -8.4, 9.6), ('bordo', 2064.0, -9.8, 10.), ('pinho', 2075.8, -10.4, 10.2), ('bordo', 2088.6, -10.2, 10.), ('pinho', 2098.6, -9., 9.6), ('bordo', 2111.4, -9.4, 10.))
    # ---- 6. a velha muralha: Sten e a vila estão do outro lado
    for i in range(3): P('muralha', 2882.0 + i * 7.9, -5.2, 0, 1.)
    P('portico', 2878.0, -.2, -62, .98, marca='muralha'); L(('lanterna_pedra', 2866.0, -3.7, 0, 1.15), ('barril', 2884.6, -2.9, 0, 1.1), ('caixote', 2886.2, -2.8, 12, 1.), ('lenha', 2889.4, -2.9, 0, 1.), ('jizo', 2859.6, -2.8, 0, 1.05), ('rocha_a', 2852.4, -4.8, 0, 1.05), ('rocha_c', 2870.4, 4.2, 0, 1.2), ('bandeira', 2881.0, -3.2, 0, 1.1))
    arv(('rosa', 2846.0, -8.8, 9.6), ('pinho', 2855.4, -9.4, 9.8), ('rosa', 2864.6, -10.2, 10.), ('pinho', 2873.8, -9.4, 9.8), ('rosa', 2885.4, -11.4, 10.2), ('pinho', 2896.4, -10.4, 10.))
    f.fechaduras = [dict(id=i, que='bau', abre=a, x=x, z=-2.1, yaw=yw, premios=['gota', 'coracao', 'pena'], **k) for i, a, x, yw, k in (('selo_descida', 'pincel', 24.4, 4, dict(selo='selo_circulo')), ('cipo_cha', 'onca', 488.8, 0, {}), ('rabisco_onca', 'olho', 1099.6, -4, {}), ('tranca_carroca', 'mancha_viva', 1691.8, 0, {}), ('selo_muralha', 'pincel', 2868.4, -4, dict(selo='selo_circulo')))]
    for i, (a, b, y) in enumerate(LUG): f.marcos[f'parada_{i + 1}'] = [(a + b) / 2, y, 0, 0]
    # ---- fundo e chão
    for a, b, _ in LUG:
        for x in np.arange(a + 1, b, 5.4): A(str(g.choice(['pinho', 'bordo', 'pinho'])), x + g.uniform(-1.4, 1.4), g.uniform(-23, -16), g.uniform(10, 13), petalas=0)
        fo = lambda x, z: float(mascara(f, np.array(x), np.array(z))) < .5
        f.semeia(a, b, [(-8, -2.4), (2.4, 5.6)], 1.35, [4, 5, 5, 6, 9], ['capim', 'capim', 'moita'], (.32, .62), fo)
        for x in np.arange(a + 1, b, 4.2):
            q, z = x + g.uniform(0, 2), g.uniform(-6.2, -4.0)
            if f.livre(q, z, .4): C(str(g.choice(VARIAS['mato'] + VARIAS['flor'])), q, z, g.uniform(.8, 1.35), 0, g.uniform(.40, .58), .8)
        for x in np.arange(a + 3, b, 9.): C(str(g.choice(VARIAS['mato'])), x + g.uniform(0, 2), g.uniform(5.3, 6.), g.uniform(.7, 1.), 0, g.uniform(.28, .42), .8)
    f.mascaras = lambda x, z: (.5 + 0 * x, 0 * x, 1. + 0 * x)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_floresta', nevoa=[.90, .84, .76, .80], sombra=[.46, .50, .74], sol=[1., .95, .82], alcance=[-9, -40], bruma=.8, copas=.6, cam=[11.4, 4.4, 2.1]), **k); c = [12.6, 4.8, 2.35]
    f.zonas = [Z('A Beirada Verde', -16, 44), Z('A Trilha dos Pinheiros', 44, 476, cam=c), Z('A Casa de Chá', 476, 536, fundo='bg_vila', nevoa=[.95, .82, .80, .80], sol=[1., .92, .84], copas=.45), Z('A Alameda Rosa', 536, 1064, fundo='bg_vila', nevoa=[.95, .82, .82, .82], sol=[1., .90, .84], copas=.35, cam=c), Z('A Onça de Pedra', 1064, 1124, nevoa=[.66, .76, .80, .84], sol=[1., .96, .86], copas=.8), Z('Os Cedros', 1124, 1652, nevoa=[.60, .72, .80, .86], sombra=[.40, .46, .74], sol=[.98, .95, .90], copas=.8, cam=c),
        Z('A Carroça Largada', 1652, 1712, nevoa=[.94, .72, .60, .82], sol=[1., .82, .64], sombra=[.50, .42, .70]), Z('A Descida Vermelha', 1712, 2048, nevoa=[.95, .70, .60, .84], sol=[1., .80, .62], sombra=[.50, .42, .70], copas=.4, cam=c), Z('Onde Chegou Primeiro', 2048, 2120, nevoa=[.93, .89, .82, .90], copas=.1), Z('A Última Corrida', 2120, 2840, fundo='bg_serra', nevoa=[.88, .80, .88, .86], sol=[1., .90, .86], sombra=[.46, .44, .76], copas=.3, cam=c), Z('A Velha Muralha', 2840, 2904, fundo='bg_vila', nevoa=[.94, .82, .78, .80], sol=[1., .90, .80], copas=.3)]
    f.chao(1., 20., [(a, b) for a, b, _ in LUG]); f.grava()

if __name__ == '__main__': pista(); carreira()
