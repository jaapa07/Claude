"""A oficina do Escultor (capítulo 26): data/fases/oficina.json.   uso: python3 nivel_oficina.py   (antes: python3 oficina.py)
A escada dos sorrisos, o depósito dos instantes com os dois vãos, o corredor dos blocos, a oficina (a luta) e a janela dela.
"oficina" guarda as estátuas dela e os blocos que caem sem parar nos vãos e só viram chão quando o tempo para (scripts/world/workshop.gd). "gelo" liga o frio."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(of_arco=(7.6, 1.6), of_pedestal=(1.5, 1.3), of_bloco=(2.5, 2.), of_estante=(5.4, 1.), of_bancada=(3.3, 1.2), of_rosto=(5., 4.), of_janela=(8.4, .8), of_batedor=(0, 0), of_poltrona=(1.9, 1.3), ge_cristais=(1.6, 1.), es_sarilho=(1.3, .9))
FIM = 232.; VAOS = [(62.4, 69.0), (78.0, 88.0)]; ESTATUAS = [(-3.0, 'ri', .30, 0, 'nº 1'), (4.2, 'parado', .1, 2, 'nº 38'), (11.6, 'fala_a', .35, 0, 'nº 212'), (21.0, 'alivio', .6, 5, 'nº 640'), (26.6, 'palmas', .2, 2, 'nº 871'), (40.2, 'ri', .75, 5, 'nº 999')]


def oficina():
    f = Fase('oficina', [(-18, 0), (-6, 0), (40, 4.6), (46, 4.8), (112, 4.8), (122, 5.4), (176, 5.4), (184, 5.8), (FIM, 5.8)], -18, FIM); P = f.poe; X = lambda x: float(f.cam(x)); f.buracos = [[a, b, 14., 'abismo'] for a, b in VAOS]
    def relevo(x, z):
        """Um terraço de castelo: chão liso, um degrau de neve atrás, e depois dele o céu."""
        n = ruido2(x, z, 5., 31); return (.35 + .45 * n) * (1 - suave(-9, -5.2, z)) - 7. * (1 - suave(-20, -13, z)) - .30 * suave(4.2, 9, z)
    f.relevo = relevo; Y = lambda x, z: float(f.alt(x, z))
    # ---- 1. a escada dos sorrisos
    for x, *_ in ESTATUAS: P('of_pedestal', x, -2.9, 0, 1.)
    P('of_arco', -11.5, -5.2, 0, 1.0); P('of_arco', 15.2, -6.2, 0, 1.05); P('of_arco', 41.6, -5.4, 0, 1.0)
    for n, x, z, yw, e in (('ge_cristais', -9.4, -4.4, 0, 1.), ('lanterna_pedra', 0.6, -3.6, 0, 1.2), ('lanterna_pedra', 24.2, -3.6, 0, 1.2), ('ge_cristais', 30.6, -4.3, 0, 1.1), ('of_bloco', 36.8, -4.4, 14, .95), ('castelo', 6., -44., 4, 1.0), ('torre', -16.6, -12.5, 6, 1.0)): P(n, x, z, yw, e, **(dict(y=-9.) if n == 'castelo' else dict(y=-5.) if n == 'torre' else {}))
    # ---- 2. o depósito dos instantes
    for k, (x, z, yw) in enumerate(((50.6, -3.6, 0), (56.4, -3.7, 2), (73.4, -3.7, -2), (93.6, -3.8, 2), (99.6, -3.7, 0), (105.8, -3.8, -3))): P('of_estante', x, z, yw, 1., marca=f'estante_{k}')
    for n, x, z, yw, e in (('caixote', 47.2, -3.2, 10, 1.), ('caixote', 77.2, -3.8, -8, 1.), ('ge_cristais', 71.2, -4.2, 0, .9), ('caixote', 90.0, -3.6, 6, 1.1), ('barril', 109.4, -3.4, 0, 1.)): P(n, x, z, yw, e)
    # ---- 3. o corredor dos blocos
    P('of_arco', 114.4, -5.4, 0, 1.); P('of_arco', 137.6, -5.4, 0, 1.)
    for n, x, z, yw, e in (('of_bloco', 118.6, -4.2, -12, 1.), ('of_bloco', 122.6, -4.8, 20, 1.15), ('of_bancada', 128.6, -3.5, 0, 1.), ('of_bloco', 133.6, -4.4, -24, 1.05)): P(n, x, z, yw, e, **(dict(marca='bancada') if n == 'of_bancada' else {}))
    # ---- 4. a oficina
    P('of_rosto', 157.4, -9.6, 0, 1.15, y=X(157.4) - .5, marca='rosto')
    for n, x, z, yw, e in (('of_arco', 147.0, -6.0, 0, 1.1), ('of_arco', 168.4, -6.0, 0, 1.1), ('of_bloco', 151.2, -5.0, 10, .9), ('of_bloco', 164.0, -5.2, -14, .95), ('ge_cristais', 142.0, -4.2, 0, 1.), ('ge_cristais', 173.2, -4.4, 0, 1.1)): P(n, x, z, yw, e)
    # ---- 5. a janela dela
    P('of_janela', 190.0, -4.0, 0, 1., y=X(190.), marca='janela'); P('of_poltrona', 186.6, -2.6, 16, 1.)
    for n, x, z, yw, e in (('of_arco', 179.4, -5.6, 0, .9), ('of_estante', 196.9, -3.9, -4, .9), ('caixote', 183.6, -3.8, 8, .9), ('of_arco', 204.6, -5.6, 0, 1.), ('of_bloco', 211.4, -4.6, 12, 1.), ('lanterna_pedra', 207.4, -3.6, 0, 1.2), ('lanterna_pedra', 222.6, -3.6, 0, 1.2), ('ge_cristais', 217.0, -4.2, 0, 1.)): P(n, x, z, yw, e)
    F = lambda id, x, z=-2.2, **k: dict(dict(id=id, fogo=True, x=x, z=z), **k); f.lampadas = [F('fogo_pe', -7.4), F('fogo_meio', 22.6), F('fogo_alto', 44.0), F('fogo_vaos', 73.4), F('fogo_deposito', 102.6), F('fogo_blocos', 125.0), F('fogo_oficina', 140.2), F('fogo_oficina_2', 174.6), F('fogo_dela', 199.6), F('fogo_fim', 214.0)]
    for k, x in (('inicio', -10.), ('deposito', 50.), ('blocos', 118.), ('oficina', 150.), ('janela', 190.), ('fim', 224.)): f.marcos[k] = [x, X(x), 0, 0]
    f.mascaras = lambda x, z: (0 * x + .55, np.clip(.05 + .10 * ruido2(x, z, 2.6, 11), 0, 1), 0 * x)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_gelo', nevoa=[.80, .86, .95, .85], sombra=[.44, .52, .86], sol=[.97, .96, 1.], alcance=[-9, -46], bruma=1., copas=0., cam=[12.8, 5.2, 2.5], vale=[-4., 7.], frio=1.), **k)
    f.zonas = [Z('A Escada dos Sorrisos', -18, 46, cam=[13.2, 5.0, 2.6]), Z('O Depósito dos Instantes', 46, 112, cam=[13.4, 5.2, 2.6], frio=1.1), Z('O Corredor dos Blocos', 112, 139, frio=1.1), Z('A Oficina', 139, 176, cam=[13.8, 5.0, 2.9], alcance=[-12, -60], bruma=.6), Z('A Janela Dela', 176, 204, cam=[12.2, 4.8, 2.5], frio=.7), Z('A Varanda', 204, FIM, cam=[13.6, 5.0, 2.7], frio=1.)]
    f.chao(1.); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/oficina.json'); d = json.load(open(arq)); d['gelo'] = dict(gente=[])
    quedas = [dict(id=f'vao_{k + 1}', a=a, b=b) for k, (a, b) in enumerate(VAOS)]
    b = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [b('bau_escada', 'pincel', 7.8, 4, selo='selo_raio'), b('bau_vaos', 'raposa', 75.8, 0), b('bau_deposito', 'lobo', 96.6, -4), b('bau_blocos', 'onca', 135.6, 4), b('bau_fim', 'sino', 219.6, 0)]
    d['sem_mato'] = True; d['sem_sombra'] = ['ge_pingentes']; d['oficina'] = dict(janela=[190., -4.0], quedas=quedas, estatuas=[[x, *r] for x, *r in ESTATUAS]); json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': oficina()
