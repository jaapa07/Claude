"""A planície branca (capítulo 22): data/fases/planicie.json.   uso: python3 nivel_planicie.py   (antes: python3 planicie.py)
O branco onde só o sino guia, a parada dos trenós, o chão que acaba, a gruta, o coração da planície (a luta) e o mirante.
"gelo" liga o frio e a neve (nivel_gelo.py). "papel" diz onde o chão pode virar papel e sumir: scripts/world/paper_floor.gd."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(tl_boneco=(.9, .8), pl_boneco_liso=(.9, .8), pl_treno=(2.8, 1.1), pl_casinha=(1.2, 1.1), pl_quadro=(2.6, .5), ge_cristais=(1.6, 1.))
FIM = 246.
FOLHA = dict(x=50.4, largura=2.4, n=67, trechos=[[50.4, 57.6], [108., 158.4], [182.4, 211.2]])          # folhas de 2,4 m; fora dos trechos o chão é chão


def planicie():
    f = Fase('planicie', [(-18, 0), (34, 0), (42, .5), (74, .5), (160, .5), (166, 1.5), (214, 1.5), (224, 2.7), (FIM, 2.7)], -18, FIM); P = f.poe; X = lambda x: float(f.cam(x)); g = np.random.default_rng(22)
    def relevo(x, z):
        """Quase nada de pé: ondas compridas de neve. No mirante a encosta cai para a cidade."""
        n = ruido2(x, z, 6., 5); y = (.50 + .42 * n) * (1 - suave(-10.5, -4.6, z)) + 1.0 * (1 - suave(-40, -18, z)) - .35 * suave(4.4, 9, z); m = suave(222, 232, x); return y * (1 - m) + m * (-7.5 * (1 - suave(-20, -5.4, z)) - .35 * suave(4.4, 9, z)) - .5 * suave(181, 183, x) * (1 - suave(211, 213, x)) * (1 - suave(-9, -4.6, z))
    f.relevo = relevo; Y = lambda x, z: float(f.alt(x, z))
    # ---- 1. o branco: pedras grandes que seguram o vento (scripts/story/white_walk.gd usa os mesmos x)
    for x, n, e, yw in ((13.0, 'rocha_b', 1.55, 10), (22.4, 'rocha_b', 1.5, 22), (33.0, 'rocha_b', 1.6, 4), (42.4, 'rocha_b', 1.5, 16)): P(n, x, -3.9, yw, e); P('ge_cristais', x + 1.5, -3.0, 30 * x, .7)
    for x, z, yw in ((-6.4, -4.4, 3), (4.4, -5.4, -6), (18.2, -6.2, 9), (28.8, -5.2, -4), (48.4, -4.6, 5)): P('cerca', x, z, yw, 1.05)
    P('bandeira', -11., -3.6, 0, 1.1); P('poste', -2.2, -3.4, 0, 1.12); P('ge_barco', 8.2, -11.5, 24, 1., y=Y(8.2, -11.5) - .8); P('ds_torii_areia', 38.4, -12.5, -8, 1.1, y=Y(38.4, -12.5) - 2.1)
    for x in (60.8, 66.4): P('cerca', x, -4.6, 4, 1.05)
    P('ge_cristais', 70.6, -3.7, 60, .9); P('rocha_c', 59.4, -4.2, 30, 1.2)
    # ---- 2. a parada dos trenós
    P('casa_d', 80.4, -9.4, 5, 1.1, y=Y(80.4, -9.4) - .1); P('casa_a', 96.8, -9.6, -6, 1.1, y=Y(96.8, -9.6) - .1); P('torre', 89.0, -16., 4, 1.05, y=Y(89., -16.) - .2); P('pl_quadro', 83.6, -3.1, 4, 1.); P('pl_treno', 88.4, -2.9, 6, 1.05); P('pl_casinha', 92.0, -3.2, -10, 1.1)
    for x, z, yw, e in ((95.8, -2.5, 8, 1.), (97.9, -2.8, -10, .92), (99.6, -2.5, 4, 1.05)): P('pl_boneco_liso', x, z, yw, e)
    for n, x, z, yw, e in (('poste', 78.6, -3.4, 0, 1.12), ('poste', 102.4, -3.5, 180, 1.12), ('caixote', 86.0, -4.2, 12, 1.), ('barril', 81.6, -4.0, 0, 1.), ('lenha', 94.0, -5.4, 70, 1.), ('cerca', 84.4, 4.5, 3, 1.), ('pl_treno', 101.6, -6.2, 32, .95), ('ge_pingentes', 80.4, -6.1, 5, 1.)): P(n, x, z, yw, e, **(dict(y=X(x) + 3.35) if n == 'ge_pingentes' else {}))
    # ---- 3. onde o chão acaba
    for x in np.arange(109, 158, 8.2): P('cerca', x, -5.0 + .5 * np.sin(x), 6 * np.sin(x * 1.7), 1.05)
    for n, x, z, yw, e in (('rocha_a', 113.4, -7.4, 30, 1.3), ('rocha_b', 124.2, -8.6, 80, 1.5), ('pl_treno', 131.0, -5.9, -18, 1.), ('rocha_a', 138.2, -7.2, 150, 1.3), ('ds_torii_areia', 147.4, -11.5, 6, 1.1), ('rocha_b', 156.2, -7.8, 10, 1.5), ('ge_cristais', 119.4, -5.6, 0, 1.), ('ge_cristais', 143.0, -5.4, 50, 1.1)): P(n, x, z, yw, e, **(dict(y=Y(x, z) - 1.6) if n == 'ds_torii_areia' else {}))
    # ---- 4. a gruta
    for n, x, z, yw, e in (('rocha_b', 163.4, -5.4, 20, 2.1), ('rocha_b', 168.4, -6.4, 200, 2.5), ('rocha_a', 173.0, -5.2, 70, 2.1), ('rocha_c', 161.6, 4.4, 0, 1.2), ('rocha_c', 175.6, 4.5, 50, 1.3), ('ge_cristais', 165.4, -3.6, 20, .9), ('lenha', 171.2, -3.9, 76, .9)): P(n, x, z, yw, e)
    # ---- 5. o coração da planície: onde as crianças brincavam. Os bonecos olham, sem ter com quê
    for x, z, yw, e in ((184.6, -5.4, 14, 1.05), (189.0, -6.2, 6, .95), (193.4, -5.6, -4, 1.1), (198.6, -6.3, 8, 1.), (203.4, -5.5, -8, 1.08), (208.6, -6.1, -14, .96)): P('pl_boneco_liso', x, z, yw, e, marca=f'boneco_{int(x)}')
    for n, x, z, yw, e in (('pl_treno', 186.8, -8.2, 20, 1.1), ('pl_treno', 205.8, -8.4, -24, 1.1), ('bandeira', 181.0, -3.9, 0, 1.15), ('bandeira', 212.6, -3.9, 0, 1.15), ('ds_torii_areia', 196.6, -14.5, 0, 1.25), ('rocha_b', 178.2, -6.6, 0, 1.6), ('rocha_b', 216.4, -6.8, 90, 1.6)): P(n, x, z, yw, e, **(dict(y=Y(x, z) - .9) if n == 'ds_torii_areia' else {}))
    # ---- 6. o mirante: a cidade parada, lá embaixo
    P('castelo', 246., -64., -6, .95, y=-6.5, marca='castelo_longe')
    for n, x, z, yw, e in (('casa_a', 222., -33., 8, 1.1), ('casa_c', 229.5, -37., -6, 1.1), ('pagode', 236.5, -41., 6, 1.), ('casa_d', 243., -35., -10, 1.15), ('casa_a', 226., -44., 3, 1.15), ('torre', 249.5, -39., 4, 1.1), ('casa_a', 234.4, -33., -3, 1.05)): P(n, x, z, yw, e, y=Y(x, z) + .1)
    for n, x, z, yw, e in (('cerca', 224.4, -3.9, 2, 1.05), ('cerca', 236.0, -3.9, -2, 1.05), ('poste', 231.6, -3.6, 180, 1.12), ('rocha_c', 240.4, -4.0, 30, 1.2), ('ge_cristais', 219.0, -3.8, 0, .9)): P(n, x, z, yw, e)
    F = lambda id, x, z=-2.2, **k: dict(dict(id=id, fogo=True, x=x, z=z), **k); f.lampadas = [F('fogo_beira', .4), F('fogo_branco', 24.4, -2.4), F('fogo_rasgo', 47.), F('fogo_parada', 77.4), F('fogo_bonecos', 103.4), F('fogo_gruta', 169.2), F('fogo_coracao', 179.8), F('fogo_coracao_2', 214.2), F('fogo_mirante', 228.6)]
    for k, x in (('inicio', -8.), ('parada', 84.), ('corrida', 108.), ('gruta', 168.), ('coracao', 197.), ('fim', 240.)): f.marcos[k] = [x, X(x), 0, 0]
    f.mascaras = lambda x, z: (0 * x + .5, np.clip(.06 + .12 * ruido2(x, z, 2.6, 11), 0, 1), 0 * x)
    f.semeia(-8, 20, [(-7., -4.2), (3.3, 5.)], .05, [5], ['seco'], (.3, .6)); f.semeia(75, 104, [(-7., -4.2), (3.3, 5.)], .05, [5], ['seco'], (.3, .6))
    for x, z, h in ((-10., -17., 9.), (2., -22., 8.), (16., -20., 9.), (54., -19., 9.), (64., -15., 8.6), (72.4, -12., 9.), (86., -21., 9.4), (102.6, -13., 9.4), (107., -18., 9.), (128., -18., 9.), (152., -17., 8.6), (160., -12., 9.6), (176.4, -13., 9.8), (171., -16., 10.), (218., -14., 9.)): f.arvore('pinho', x, z, h, tom=.42)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_gelo', nevoa=[.80, .86, .95, .80], sombra=[.44, .52, .86], sol=[.97, .96, 1.], alcance=[-9, -46], bruma=.9, copas=0., cam=[13.0, 5.2, 2.6], vale=[-4., 7.], frio=1.), **k)
    branco = dict(nevoa=[.88, .92, .97, .95], alcance=[-6, -30], bruma=1.25)
    f.zonas = [Z('A Planície Branca', -18, 72, **branco), Z('A Parada dos Trenós', 72, 106), Z('Onde o Chão Acaba', 106, 160, cam=[13.6, 5.2, 2.6], frio=1.15, **branco), Z('A Gruta', 160, 178), Z('O Coração da Planície', 178, 215, cam=[13.6, 5.0, 2.8]), Z('O Mirante', 215, FIM, cam=[13.4, 5.4, 2.5], nevoa=[.74, .82, .95, .66], alcance=[-15, -62], bruma=.35)]
    f.chao(1.); f.buracos = [[a, b, 3.6, 'papel'] for a, b in FOLHA['trechos']]; f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/planicie.json'); d = json.load(open(arq))
    d['gelo'] = dict(gente=[]); d['papel'] = FOLHA
    b = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [b('bau_branco', 'pincel', 30.0, 4, selo='selo_circulo'), b('bau_rasgo', 'lanterna', 68.6, 0), b('bau_trenos', 'lobo', 85.6, -4), b('bau_gruta', 'arco', 174.2, -6), b('bau_mirante', 'muralha', 236.4, 0)]
    d['sem_mato'] = True; d['sem_sombra'] = ['ge_pingentes']; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': planicie()
