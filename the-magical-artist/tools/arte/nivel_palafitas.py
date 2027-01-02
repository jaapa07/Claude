"""A bruxa do orbe (capítulo 29): data/fases/palafitas.json.   uso: python3 nivel_palafitas.py
A praia de tinta, as palafitas, a casa dela, a rua que já foi, o convés aberto e o cais. O escuro: scripts/world/deep_dark.gd; o que só existe no círculo do orbe: scripts/world/past_orb.gd ("orbe").
As peças são as do porto do capítulo 18: no preto e prata são outro lugar, e no círculo do orbe voltam a ter cor."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(cedro_a=(4.2, 4.0), raizes_chao=(2.4, 1.2))
FIM = 199.
PAS = [('cs_mr_passarela', 26.), ('cs_mr_passarela_b', 34.), ('cs_mr_passarela', 42.), ('cs_mr_passarela_b', 50.), ('cs_mr_cais', 59.), ('cs_mr_cais_b', 69.), ('cs_mr_passarela', 78.), ('cs_mr_passarela_b', 86.), ('cs_mr_passarela', 99.5), ('cs_mr_passarela_b', 107.5), ('cs_mr_passarela', 115.5), ('cs_mr_passarela_b', 129.), ('cs_mr_passarela', 137.), ('cs_nv_conves', 148.5), ('cs_nv_conves_b', 163.5), ('cs_mr_passarela', 175.), ('cs_mr_passarela_b', 183.), ('cs_mr_passarela', 191.)]


def palafitas():
    f = Fase('palafitas', [(-16, 1.2), (-6, 1.3), (12, .6), (22, 0), (FIM, 0)], -16, FIM); P = f.poe
    f.buracos = [[90., 95.5, 14., 'abismo'], [119.5, 125., 14., 'abismo']]
    def relevo(x, z): n = ruido2(x, z, 4.5, 31); return (.5 * n + .5) * (1 - suave(-12, -5, z)) * (1 - suave(4, 14, x)) - 5.5 * (1 - suave(-11., -5., z)) * suave(0, 12, x) - 6. * suave(20., 25., x + .25 * np.abs(z)) * suave(3.2, 3.9, np.abs(z + .4)) - 3. * suave(22.4, 24., x) - 3.4 * suave(3.6, 9., z) * suave(0, 20, x)
    f.relevo = relevo; Y = lambda x, z: float(f.alt(x, z)) - .1
    R = lambda l: [P(n, x, z, yw, e, y=Y(x, z)) for n, x, z, yw, e in l]
    R([('rocha_a', -12.4, -5.0, 30, 1.3), ('raizes_chao', -5.0, -3.2, 0, 1.1), ('rocha_b', 3.6, -4.6, 60, .9), ('cedro_a', -9.0, -9.6, 20, 1.05), ('rocha_c', -4.0, 4.4, 0, 1.1), ('rocha_c', 12.4, 4.4, 40, 1.)]); P('ds_ancora', 15.6, -3.2, -20, 1.); P('ds_barco', 9.0, -7.4, 14, 1., y=-1.5)
    for n, x in PAS: P(n, x, 0, 0, 1., y=0.)
    # a casa dela, em cima de estacas
    P('casa_cha', 67.4, -7.4, 6, 1.1, y=.5); [P('estaca', x, z, 0, 2.4, y=-3.4) for x, z in ((64.4, -6.0), (70.2, -6.0), (67.3, -5.6))]; P('varal', 60.4, -3.0, 0, .9, y=0.)
    # naufrágios parados na água
    for n, x, z, yw, e, y in (('mr_nau', 30., -17., 10, 1., -2.0), ('mr_nau_b', 47., -25., -12, 1.2, -2.2), ('ds_barco', 38.6, -7.6, -20, 1., -2.0), ('mr_boia', 55.0, -6.0, 10, 1.1, -1.5), ('casa_cha', 84., -15.0, -10, 1., -1.0), ('mr_nau_b', 101., -21., 8, 1.1, -2.1), ('casa_cha', 118., -16., 12, 1.05, -1.2), ('ds_barco', 130.6, -7.4, 26, 1., -2.0), ('mr_nau', 142., -19., -8, 1.1, -2.0), ('mr_nau_b', 166., -24., 10, 1.2, -2.2), ('mr_boia', 177.4, -6.2, 0, 1.1, -1.5), ('mr_nau', 190., -23., 14, 1., -2.1)): P(n, x, z, yw, e, y=y)
    f.lacunas = [dict(id='ponte_ontem', que='ponte', x=122.25, esc=1.12, de=119.5, ate=125., historia=True)]
    for k, x in (('inicio', -11.), ('casa', 63.), ('ponte', 88.), ('conves', 156.), ('fim', 187.)): f.marcos[k] = [x, float(f.cam(x)), 0., 0]
    def terreno(x, z): n = ruido2(x, z, 1.6, 9) * .5; return 1 - suave(1.35, 1.95, np.abs(z) + .5 * n), 0 * x
    f.mascaras = lambda x, z: (.5 + .5 * terreno(x, z)[0], .15 + 0 * x, .55 + 0 * x)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_mata', nevoa=[.50, .66, .80, .7], sombra=[.40, .48, .74], sol=[1., .97, .92], alcance=[-12, -46], bruma=.4, copas=0., cam=[12.0, 4.6, 2.2], vale=[-6., 5.]), **k)
    f.zonas = [Z('A Praia de Tinta', -16, 22), Z('As Palafitas', 22, 54), Z('A Casa do Orbe', 54, 74, cam=[12.4, 4.7, 2.4]), Z('A Rua que Já Foi', 74, 141), Z('O Convés Parado', 141, 171, cam=[13.6, 5.0, 2.8]), Z('O Último Cais', 171, FIM)]
    f.chao(1., trechos=[(-16., 26.)]); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/palafitas.json'); d = json.load(open(arq))
    b = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [b('bau_praia', 'pincel', 7.6, 5, selo='selo_folha'), b('bau_palafita', 'ancora', 45.4, -4), b('bau_orbe', 'raposa', 72.4, 4), b('bau_rua', 'escorpiao', 101.6, 0), b('bau_cais', 'arco', 178.6, -6)]
    O = lambda id, que, x, y, tam, **k: dict(dict(id=id, que=que, x=x, y=y, tam=tam, z=-2.9), **k)
    d['breu'] = dict(folhas=40, ocultos=[O('seta_praia', 'seta', 4.0, 1.5, 1.4, z=-3.6), O('sol_rua', 'sol', 133.0, 1.1, .8, z=-2.75)],
      pilhas=[dict(id='q1', x=38.0, z=-1.2), dict(id='q2', x=112.4, z=-1.2), dict(id='fio_1', x=146.4, z=-1.1), dict(id='fio_2', x=166.0, z=-1.1)],
      penduradas=[['mr_nau_b', 20., 15.6, -11., 10, .9, 180], ['ds_barco', 36., 12.6, -7., 40, 1., 176], ['mr_nau', 74., 16., -13., -16, .95, 184], ['ds_barco', 104., 12.8, -7.4, -30, 1., 182], ['mr_nau_b', 134., 16., -13., 24, .95, 178], ['ds_barco', 182., 13., -8., 12, 1., 181]])
    gente = lambda *l: [list(g) for g in l]
    d['orbe'] = dict(de=2, mar=-1.5, lugares=[
      dict(id='ponte', x=92.75, raio=6.6, ponte=[90., 95.5], ontem=[['cs_mr_passarela_b', 92.75, -.015, 0, 0, 1.], ['ds_barco', 92.0, -1.9, -6.6, 12, 1.], ['banca', 89.2, 0, -2.5, 0, .95], ['lanterna_papel', 95.6, 2.6, -2.2, 0, 1.2]],
        gente=gente([89.4, -1.7, 20, 'festeira', 1, 1, 'fala_a', 1, .95], [91.6, -1.5, -40, 'festeiro', 2, 0, 'ri', 0, 1.], [94.6, -1.4, 10, 'festeira', 5, 3, 'sentada', 2, .72])),
      dict(id='rua', x=108., raio=6.8, tapa=[106.4, 109.6], ontem=[['barraca_peixe', 105.2, 0, -3.1, 0, 1.], ['banca', 110.6, 0, -2.6, 0, 1.], ['lanterna_papel', 108., 2.9, -2.2, 0, 1.3], ['varal', 112.2, 0, -3.0, 0, .9]],
        hoje=[['dg_entulho', 107.2, 0, -.6, 20, 1.5], ['dg_entulho', 108.8, 0, .5, 200, 1.3], ['tronco_caido', 108., 0, -1.9, 12, .62], ['barril', 109.4, 0, -1.2, 0, 1.]],
        gente=gente([104.6, -2.0, 15, 'festeiro', 6, 1, 'fala_b', 3, 1.], [110.2, -1.7, -20, 'festeira', 3, 2, 'palmas', 1, .96], [111.6, -1.5, 30, 'festeiro', 4, 3, 'ri', 2, .98], [107.4, -1.9, 0, 'festeira', 7, 0, 'danca_a', 0, .70])),
      dict(id='ontem', x=122.25, raio=7.2, pinta='ponte_ontem', ontem=[['placa_torta', 126.6, 0, -2.5, 0, 1.], ['lanterna_papel', 118.4, 2.7, -2.2, 0, 1.2]],
        gente=gente([126.4, -.9, -60, 'festeira', 5, 0, 'medo', 1, .72], [127.3, -1.5, -50, 'festeiro', 1, 2, 'parado', 0, .70], [128.1, -1.0, -60, 'festeira', 2, 1, 'parado', 2, .95])),
      dict(id='cais', x=187., raio=7.4, z=-1.8, ontem=[['ds_barco', 187.6, -1.35, -5.2, 0, 1.], ['lanterna_papel', 184.2, 2.7, -2.2, 0, 1.2]],
        gente=gente([187.6, 1.9, 180, 'festeiro', 6, 0, 'parado', -1, 1.02], [188.9, -4.4, 10, 'festeiro', 3, 1, 'parado', 3, .98]))])
    d['sem_mato'] = True; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__': palafitas()
