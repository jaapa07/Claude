"""A cidade dos momentos (capítulo 23): data/fases/cidade.json.   uso: python3 nivel_cidade.py   (antes: python3 cidade.py)
A ladeira, o canal gelado, a praça da festa e a casa de chá. As pessoas das cenas paradas são do capítulo (data/missoes/cap23.json, "momentos"); aqui fica só a multidão."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(mastro=(.6, .6), palco=(7.4, 3.6), tambor=(2.8, 1.9), roda=(0, 0), portao_festa=(0, 0), barraca_peixe=(3.9, 2.2), barraca_mascaras=(4.3, 2.), carroca=(2.8, 1.6), casa_cha=(6., 4.), casa_riso=(4.4, 3.8), casa_torta=(3.2, 3.), cd_banca_pao=(2.5, 1.), cd_banco_avo=(2.2, .8), tl_boneco=(.9, .8), ge_cristais=(1.6, 1.), ge_pingentes=(0, 0))
FIM = 156.


def cidade():
    f = Fase('cidade', [(-18, 3.2), (4, 3.2), (16, 1.6), (26, 1.6), (36, 0), (116, 0), (124, .8), (FIM, .8)], -18, FIM); P = f.poe; f.buracos = [[41.2, 46.7, 3.4, 'abismo']]
    praca = lambda x: suave(50, 62, x) * (1 - suave(114, 124, x))
    def relevo(x, z):
        """A rua é estreita, a praça é larga: lá atrás só sobe a neve dos telhados."""
        n = ruido2(x, z, 4., 6); y = (.45 + .30 * n) * (1 - suave(-9.5, -4.6, z)) * (1 - .9 * praca(x)) + 1.4 * (1 - suave(-40, -17, z)); return y - .35 * suave(4.4, 9, z)
    f.relevo = relevo; casa = lambda n, x, z, yw=0, e=1.1, dy=-.1: P(n, x, z, yw, e, y=float(f.alt(x, z)) + dy)
    # ---- 1. a ladeira
    for n, x, z, yw, e in (('casa_a', -11.4, -9.2, 5, 1.1), ('casa_c', -3.0, -9.0, -5, 1.1), ('casa_d', 5.0, -9.6, 6, 1.12), ('casa_b', 13.4, -9.4, -4, 1.1), ('casa_riso', 21.4, -9.0, 4, 1.02), ('casa_a', 30.0, -9.2, -6, 1.1)): casa(n, x, z, yw, e)
    for n, x, z, yw, e in (('poste', -6.4, -3.5, 0, 1.12), ('mastro', 1.4, -3.9, 0, 1.), ('mastro', 11.6, -3.9, 0, 1.), ('barril', -12.6, -4., 0, 1.), ('carroca', 17.0, -4.5, -8, 1.), ('mastro', 25.0, -3.9, 0, 1.), ('caixote', 27.8, -4.2, 12, 1.), ('tl_boneco', 33.4, -3.8, -12, .95), ('cerca', 8.0, 4.5, 2, 1.), ('cerca', 22.6, 4.5, -2, 1.)): P(n, x, z, yw, e)
    # ---- 2. o canal e o portão da festa
    for n, x, z, yw, e in (('lanterna_pedra', 39.4, -3.7, 0, 1.2), ('lanterna_pedra', 48.6, -3.7, 0, 1.2), ('ge_cristais', 47.8, -4.6, 20, .8)): P(n, x, z, yw, e)
    casa('casa_torta', 38.0, -9.6, 5, 1.1); casa('casa_d', 50.2, -10.4, -5, 1.1); P('portao_festa', 54.4, 0, -60, .98, marca='portao')
    # ---- 3. a praça: a banca, a roda, o tambor, as barracas
    for n, x, z, yw, e in (('casa_b', 60.4, -12.6, 6, 1.2), ('casa_a', 68.6, -14.0, -4, 1.2), ('pagode', 79.0, -19., 6, .92), ('casa_c', 87.4, -14.4, -5, 1.2), ('casa_torta', 95.4, -14.6, 4, 1.2), ('casa_riso', 103.4, -14.2, -5, 1.15), ('casa_d', 111.8, -13.4, 5, 1.2)): casa(n, x, z, yw, e)
    P('castelo', 99., -60., -6, 1.02, y=-2.4, marca='castelo_longe'); P('cd_banca_pao', 66.4, -4.3, 2, 1.05); P('roda', 88.0, -3.4, 0, .84, y=.012); P('tambor', 105.0, -4.7, -4, 1.); P('barraca_peixe', 79.6, -8.6, 4, 1.); P('barraca_mascaras', 97.0, -9.2, -4, 1.)
    for n, x, z, yw, e in (('mastro', 59.6, -4.2, 0, 1.06), ('mastro', 71.4, -5.6, 0, 1.06), ('mastro', 82.0, -6.6, 0, 1.1), ('mastro', 94.2, -6.6, 0, 1.1), ('mastro', 110.6, -4.6, 0, 1.06), ('poste', 62.6, -3.9, 0, 1.12), ('banquinho', 100.2, -4.4, 0, 1.), ('cerca', 70.0, 4.6, 2, 1.), ('cerca', 104.2, 4.6, -2, 1.), ('caixote', 69.2, -4.9, 10, 1.)): P(n, x, z, yw, e)
    # ---- 4. a casa de chá
    casa('casa_cha', 131.4, -8.0, 0, 1.08, -.12); P('cd_banco_avo', 131.0, -3.1, 0, 1.); casa('casa_a', 121.4, -11.0, 5, 1.1); casa('casa_c', 141.4, -9.8, -6, 1.1); casa('casa_b', 150.2, -9.6, 5, 1.1)
    for n, x, z, yw, e in (('lanterna_pedra', 124.6, -3.9, 0, 1.2), ('poste', 137.8, -3.7, 180, 1.12), ('pote', 128.0, -4.2, 0, 1.), ('mastro', 145.4, -4.0, 0, 1.), ('barril', 147.6, -4.0, 0, 1.), ('cerca', 128.4, 4.5, 2, 1.), ('ge_cristais', 153.4, -3.9, 20, .9)): P(n, x, z, yw, e)
    f.lacunas = [dict(id='ponte_canal', que='ponte', x=43.95, esc=1.12, de=41.2, ate=46.7)]
    F = lambda id, x, z=-2.2, **k: dict(dict(id=id, fogo=True, x=x, z=z), **k); f.lampadas = [F('fogo_ladeira', -1.0), F('fogo_rua', 28.8), F('fogo_portao', 56.8), F('fogo_pao', 73.4), F('fogo_roda', 82.2), F('fogo_tambor', 100.6), F('fogo_cha', 126.8), F('fogo_fim', 143.)]
    for k, x in (('inicio', -8.), ('canal', 40.), ('praca', 88.), ('cha', 131.), ('fim', 146.)): f.marcos[k] = [x, float(f.cam(x)), 0, 0]
    f.mascaras = lambda x, z: (0 * x + .5, np.clip(.12 + .16 * ruido2(x, z, 2.6, 11) + .18 * praca(x), 0, 1), 0 * x)
    for a, b in ((-12, 36), (126, 150)): f.semeia(a, b, [(-7., -3.2), (3.3, 5.)], .07, [5], ['seco'], (.3, .6))
    for x, z, h in ((-15.4, -16., 9.), (9.4, -17., 9.6), (25.6, -17., 9.), (45., -18., 9.6), (56., -17., 9.), (73.8, -20., 9.6), (91.6, -21., 10.), (108., -20., 9.4), (117.4, -14., 9.), (126., -17., 9.6), (136.8, -15., 9.), (146., -17., 9.6), (154.6, -12., 9.)): f.arvore('pinho', x, z, h, tom=.42)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_gelo', nevoa=[.80, .82, .95, .64], sombra=[.44, .50, .86], sol=[1., .95, .97], alcance=[-15, -62], bruma=.48, copas=0., cam=[12.8, 5.2, 2.6], vale=[-4., 6.], frio=1.), **k)
    f.zonas = [Z('A Ladeira', -18, 38, vale=[-2., 7.]), Z('O Canal', 38, 52, cam=[13.4, 5.2, 2.6]), Z('A Praça da Festa', 52, 118, cam=[13.8, 5.2, 2.7], frio=.9), Z('A Casa de Chá', 118, FIM, frio=.9)]
    f.chao(1.); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/cidade.json'); d = json.load(open(arq))
    # a multidão: [x, z, giro, corpo, roupa, pele, movimento, instante, rosto, tamanho, quanto a mão subiu]
    d['gelo'] = dict(gente=[[-4.6, -3.3, -30, 'festeiro', 6, 1, 'ri', .28, 2, 1., 1], [5.2, -3.2, -26, 'festeira', 2, 0, 'palmas', .3, 1, .96, 0], [6.2, -3.5, -34, 'festeira', 5, 3, 'ri', .30, 3, .66, 1], [30.9, -3.2, -30, 'festeiro', 3, 2, 'fala_a', .24, 2, 1., 1], [50.6, -3.3, -32, 'festeira', 7, 1, 'ri', .30, 1, .95, 1],
      [60.9, -3.4, -28, 'festeiro', 4, 0, 'palmas', .25, 2, 1.02, 0], [98.0, -7.2, -20, 'festeiro', 1, 1, 'ri', .27, 2, 1., 0], [110.2, -3.5, -34, 'festeiro', 5, 3, 'palmas', .5, 0, 1.02, 0], [112.4, -3.3, -30, 'festeira', 3, 0, 'ri', .28, 3, .68, 1], [139.8, -3.4, -30, 'festeiro', 2, 1, 'parado', .3, 0, 1., 1]])
    b = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    for g in d['gelo']['gente']: g += [0, True]                                     # a pose inteira do instante
    d['fechaduras'] = [b('bau_ladeira', 'pincel', 9.0, 6, selo='selo_folha'), b('bau_canal', 'ancora', 37.0, 0), b('bau_praca', 'mascara', 95.6, -4), b('bau_cha', 'sino', 135.6, 0), b('bau_fim', 'espada', 150.6, -6)]
    d['sem_mato'] = True; d['sem_sombra'] = ['ge_pingentes', 'roda', 'mastro']; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': cidade()
