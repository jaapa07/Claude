"""O degelo (capítulo 27): data/fases/degelo.json.   uso: python3 nivel_degelo.py   (antes: python3 degelo.py)
A ladeira do castelo (a corrida da enxurrada), a comporta (a água que sobe), a casa de chá, a praça alagada, o canal das placas soltas e o porto da onda parada.
"degelo" guarda os lagos, as placas de gelo e as bandeiras (scripts/world/thaw.gd). "gelo" liga o frio e traz a gente parada."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(of_arco=(7.6, 1.6), of_bloco=(2.5, 2.), ge_cristais=(1.6, 1.), ge_farol=(3., 3.), ge_barco=(3.6, 1.8), ge_rede=(2.6, 1.), ge_onda_mestra=(0, 0), ge_onda_a=(0, 0), ge_onda_b=(0, 0), ge_onda_c=(0, 0), ge_pingentes=(0, 0), mastro=(.6, .6), tambor=(2.8, 1.9), portao_festa=(0, 0), carroca=(2.8, 1.6), casa_cha=(6., 4.), casa_riso=(4.4, 3.8), casa_torta=(3.2, 3.), cd_banca_pao=(2.5, 1.), dg_banco=(2.2, .8), tl_boneco=(.9, .8), dg_entulho=(2.8, 1.4), dg_bandeira=(0, 0))
FIM = 356.; PIT = (126., 138.); CANAL = (264., 300.)
VAOS = [(18., 20.7), (30.4, 33.1), (42.6, 45.3), (53.4, 62.6), (80.0, 85.5), (97.6, 107.2)]
LAGO = {3: (53.4, 62.6), 5: (97.6, 107.2)}
# as placas: [id, x, comprimento, tipo, z, largura]   firme | fina (afunda) | balsa
PLACAS = [['r1', 55.4, 2.9, 'fina', 0, 6.], ['r2', 58.6, 2.9, 'fina', 0, 6.], ['r3', 99.4, 2.7, 'fina', 0, 6.], ['r4', 102.4, 2.7, 'fina', 0, 6.], ['r5', 105.4, 2.7, 'fina', 0, 6.], ['balsa', 132., 11.8, 'balsa', 0, 7.4]]
# o canal: a bandeira do pato está sempre na que segura, ora na frente, ora no fundo
LADO = [1, -1, -1, 1, 1, -1, 1, -1]
for i, s in enumerate(LADO): x = 266.35 + 4.48 * i; PLACAS += [[f'c{i}', x, 3.0, 'fina', -s * 1.32, 2.5], [f'p{i}', x, 3.0, 'firme', s * 1.32, 2.5]]


def degelo():
    f = Fase('degelo', [(-22, 14.5), (6, 14.5), (26, 12.5), (36, 12.5), (50, 10), (66, 10), (78, 7), (92, 7), (96, 6), (110, 6), (116, 4), (138, 4), (138.5, 9), (182, 9), (194, 6.5), (252, 6.5), (260, 5.5), (FIM, 5.5)], -22, FIM); P = f.poe; X = lambda x: float(f.cam(x))
    f.buracos = [[a, b, 3.6, 'abismo'] for a, b in VAOS] + [[*PIT, 4.4, 'abismo'], [*CANAL, 3.4, 'abismo']]
    praca = lambda x: suave(188, 200, x) * (1 - suave(250, 262, x)); porto = lambda x: suave(300, 310, x); corre = lambda x: 1 - suave(112, 124, x)
    def relevo(x, z):
        n = ruido2(x, z, 4.5, 27); y = (.45 + .40 * n) * (1 - suave(-9.5, -4.6, z)) * (1 - .9 * praca(x)) * (1 - porto(x)) + 1.5 * (1 - suave(-40, -17, z)) * (1 - porto(x)); y = y - .35 * suave(4.4, 9, z)
        y = y + corre(x) * (1.6 * (1 - suave(-9, -5, z)) - 1.2 * suave(4.2, 8, z)); return y - 3.4 * porto(x) * (1 - suave(-9.5, -5.6, z))                     # no porto o chão acaba no mar
    f.relevo = relevo; casa = lambda n, x, z, yw=0, e=1.1, dy=-.1: P(n, x, z, yw, e, y=float(f.alt(x, z)) + dy)
    # ---- 1. a ladeira do castelo
    P('castelo', -3., -46., 4, 1.05, y=X(0.) - 6.); P('of_arco', -9.6, -4.6, 0, 1.05); P('of_arco', 12.4, -5.2, 0, 1.); P('of_arco', 37.8, -5.2, 0, 1.); P('of_arco', 75.0, 0., 0, 1.06, y=X(75.) - .05, marca='arco_seguro'); P('of_arco', 117.0, -5.2, 0, 1.)
    for n, x, z, yw, e in (('of_bloco', 2.6, -4.6, -14, 1.), ('ge_cristais', 8.0, -4.2, 0, 1.), ('of_bloco', 24.8, -4.8, 18, 1.1), ('ge_cristais', 35.6, -4.4, 0, 1.2), ('poste', 28.2, -3.7, 0, 1.2), ('poste', 48.2, -3.7, 0, 1.2), ('of_bloco', 50.6, -4.8, -10, .95), ('ge_cristais', 65.4, -4.3, 0, 1.1), ('of_bloco', 70.4, -4.8, 8, 1.), ('poste', 88.8, -3.7, 0, 1.2), ('ge_cristais', 91.8, -4.4, 0, 1.1), ('of_bloco', 94.6, -5., 20, 1.05), ('poste', 110.2, -3.7, 0, 1.2), ('ge_cristais', 121.6, -4.3, 0, 1.)): P(n, x, z, yw, e)
    for n, x, z, yw in (('casa_a', 31.0, -12.4, 5), ('casa_c', 47.0, -12.8, -4), ('casa_a', 68.6, -12.2, 5), ('casa_c', 88.4, -12.2, -5), ('casa_torta', 111.0, -11.6, 4), ('casa_a', 121.8, -11.2, -4)): casa(n, x, z, yw)
    # ---- 2. a comporta e a casa de chá
    casa('casa_c', 145.6, -10.2, 5); casa('casa_cha', 158.4, -8.0, 0, 1.08, -.12); P('dg_banco', 158.0, -3.1, 0, 1.); casa('casa_c', 168.6, -9.8, -6); casa('casa_a', 178.8, -10.2, 5)
    for n, x, z, yw, e in (('poste', 151.6, -3.9, 0, 1.2), ('poste', 164.8, -3.7, 180, 1.12), ('pote', 155.0, -4.2, 0, 1.), ('mastro', 172.4, -4.0, 0, 1.), ('barril', 174.6, -4.0, 0, 1.), ('cerca', 155.4, 4.5, 2, 1.), ('ge_cristais', 141.6, -4.2, 20, 1.), ('dg_entulho', 148.4, -4.4, 0, .9)): P(n, x, z, yw, e)
    # ---- 3. a praça
    for n, x, z, yw, e in (('casa_a', 189.4, -11.0, 5, 1.12), ('casa_c', 198.4, -12.6, 6, 1.2), ('casa_a', 207.0, -14.0, -4, 1.2), ('pagode', 217.0, -19., 6, .92), ('casa_c', 226.4, -14.4, -5, 1.2), ('casa_torta', 234.4, -14.6, 4, 1.2), ('casa_riso', 242.4, -14.2, -5, 1.15), ('casa_a', 250.8, -13.0, 5, 1.15), ('casa_c', 260.6, -12.4, -5, 1.1)): casa(n, x, z, yw, e)
    P('castelo', 205., -62., 6, 1.0, y=-1.4, marca='castelo_longe'); P('cd_banca_pao', 204.4, -4.3, 2, 1.05); P('tambor', 236.8, -4.6, -4, 1.)
    for n, x, z, yw, e in (('mastro', 196.6, -4.2, 0, 1.06), ('mastro', 209.4, -5.6, 0, 1.06), ('mastro', 220.0, -6.6, 0, 1.1), ('mastro', 232.2, -6.6, 0, 1.1), ('mastro', 246.6, -4.6, 0, 1.06), ('poste', 200.6, -3.9, 0, 1.12), ('banquinho', 240.8, -4.4, 0, 1.), ('carroca', 186.4, -4.5, -8, 1.), ('caixote', 207.2, -4.9, 10, 1.), ('dg_entulho', 244.0, -4.8, 0, 1.), ('poste', 253.4, -3.7, 180, 1.12), ('poste', 261.6, -3.7, 0, 1.2)): P(n, x, z, yw, e)
    # ---- 4. o canal e o porto
    for x, z, e, n in ((268., -14., 1.2, 'dg_placa'), (275., -19., 1.6, 'dg_placa'), (283., -13., 1., 'dg_fina'), (291., -18., 1.7, 'dg_placa'), (297., -12., 1.1, 'dg_placa'), (279., -26., 2.2, 'dg_placa')): P(n, x, z, x * 7 % 40, e, y=5.02)
    P('ge_farol', 341.8, -7.0, 0, 1.05, marca='farol_torre'); P('ge_barco', 318.6, -11.4, 8, 1.1, y=4.9, marca='barco'); P('ge_onda_mestra', 331.0, -13.2, 0, 1.15, y=4.7, marca='onda')
    for n, x, z, yw, e in (('ge_rede', 308.2, -3.9, 0, 1.), ('poste', 303.0, -3.7, 0, 1.2), ('barril', 311.6, -4.0, 0, 1.), ('caixote', 313.0, -3.8, 12, 1.), ('dg_entulho', 305.4, -4.9, 0, .8), ('poste', 344.6, -4.2, 180, 1.1), ('ge_cristais', 355.6, -4.6, 0, 1.)): P(n, x, z, yw, e)
    f.lacunas = [dict(id='ponte_corrida', que='ponte', x=82.75, esc=1.12, de=80.0, ate=85.5)]
    F = lambda id, x, z=-2.2, **k: dict(dict(id=id, fogo=True, x=x, z=z), **k); f.lampadas = [F('fogo_balsa', 141.4), F('fogo_cha', 152.8), F('fogo_padeiro', 201.8), F('fogo_praca', 223.0, -5.0), F('fogo_cais', 256.4), F('fogo_leif', 302.2), F('fogo_porto', 323.4), F('fogo_fim', 343.6)]
    for k, x in (('inicio', -8.), ('balsa', 132.), ('cha', 158.), ('praca', 222.), ('canal', 262.), ('porto', 320.), ('fim', 350.)): f.marcos[k] = [x, X(x), 0, 0]
    f.mascaras = lambda x, z: (0 * x + .5, np.clip(.14 + .16 * ruido2(x, z, 2.6, 11) + .18 * praca(x) + .30 * corre(x) * (np.abs(z) < 3), 0, 1), 0 * x)
    for a, b in ((140, 180), (186, 196)): f.semeia(a, b, [(-7., -3.2), (3.3, 5.)], .07, [5], ['seco'], (.3, .6))
    for x, z, h in ((17., -16., 9.), (39., -17., 9.6), (57., -16., 9.), (78., -17., 9.6), (99., -16., 9.), (116., -17., 9.), (150., -17., 9.6), (163.8, -15., 9.), (173., -17., 9.6), (184., -16., 9.), (202.8, -20., 9.6), (221.6, -24., 10.), (238., -20., 9.4), (246.4, -18., 9.), (256., -17., 9.6)): f.arvore('pinho', x, z, h, tom=.42)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_gelo', nevoa=[.84, .86, .93, .66], sombra=[.46, .54, .86], sol=[1., .96, .92], alcance=[-15, -62], bruma=.5, copas=0., cam=[13.0, 5.2, 2.6], vale=[-4., 6.], frio=.9), **k)
    f.zonas = [Z('A Ladeira do Castelo', -22, 114, cam=[14.6, 6.4, 2.5], vale=[-5., 7.], frio=.8), Z('A Comporta', 114, 143, cam=[15.0, 5.6, 3.0], frio=.8), Z('A Casa de Chá', 143, 184, cam=[12.8, 5.2, 2.6]), Z('A Praça', 184, 258, cam=[13.8, 5.4, 2.7]), Z('O Canal', 258, 302, cam=[14.4, 7.4, 2.5], frio=.8), Z('O Porto', 302, FIM, cam=[14.0, 5.0, 3.0], frio=.8)]
    f.chao(1.); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/degelo.json'); d = json.load(open(arq))
    # a gente parada que a história não chama pelo nome: [x, z, giro, corpo, roupa, pele, movimento, instante, rosto, tamanho, quanto a mão subiu]
    g = [[176.6, -2.9, -30, 'festeiro', 6, 1, 'ri', .28, 2, 1., 1], [185.0, -2.9, -26, 'festeira', 2, 0, 'palmas', .3, 1, .96, 0], [192.4, -2.8, -34, 'festeira', 5, 3, 'ri', .30, 3, .66, 1], [193.6, -3.1, -30, 'festeiro', 3, 2, 'fala_a', .24, 2, 1., 1],
         [215.4, -3.1, -24, 'festeiro', 1, 1, 'ri', .27, 2, 1., 0], [229.8, -4.4, -30, 'festeira', 7, 1, 'palmas', .30, 1, .95, 0], [242.6, -2.9, -34, 'festeiro', 5, 3, 'palmas', .5, 0, 1.02, 0], [244.0, -3.2, -30, 'festeira', 3, 0, 'ri', .28, 3, .68, 1],
         [330.4, -2.9, 22, 'festeiro', 4, 0, 'ri', .25, 2, 1.02, 1], [335.6, -2.8, -28, 'festeira', 1, 2, 'ri', .30, 1, .96, 1], [337.0, -3.1, -34, 'festeira', 6, 1, 'ri', .28, 3, .68, 1], [339.0, -3.0, -32, 'festeiro', 2, 3, 'ri', .30, 0, 1., 1]]
    for q in g: q += [0, True]
    d['gelo'] = dict(gente=g); b = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [b('bau_sacada', 'pincel', -14.6, 6, selo='selo_folha'), b('bau_cha', 'sino', 170.4, 0), b('bau_praca', 'mascara', 248.8, -4), b('bau_cais', 'espadas', 259.4, 0), b('bau_porto', 'ancora', 354.0, -4)]
    d['sem_mato'] = True; d['sem_sombra'] = ['ge_pingentes', 'mastro', 'dg_bandeira']
    lagos = [[a, b, X((a + b) / 2) - (.75 if b - a > 5 else 1.5), f'vao{k}'] for k, (a, b) in enumerate(VAOS)] + [[*PIT, 2.6, 'comporta'], [*CANAL, 5.02, 'canal'], [300., 396., 5.02, 'porto']]
    d['degelo'] = dict(lagos=lagos, placas=PLACAS, perfil=[[float(a), float(b)] for a, b in f.perfil if a < 140], bandeiras=[[f'p{i}', s] for i, s in enumerate(LADO)]); json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': degelo()
