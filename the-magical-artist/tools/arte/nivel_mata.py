"""A mata funda (capítulo 3): data/fases/mata.json.   uso: python3 nivel_mata.py
Os x dos marcos estão combinados com as missões (docs/capitulos/03_marcos.md): embelezar sem mexer neles."""
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2, VARIAS, PROP
N.PE.update(cedro_a=(4.2, 4.0), cedro_b=(3.6, 2.4), cedro_oco=(4.6, 4.2), arvore_fio=(1.3, 1.2), raiz_baixa=(1.6, 11), raiz_alta=(2.0, 11), raizes_chao=(2.4, 1.2), tronco_caido=(6.6, 1.0), pedra_sagrada=(4.2, 3.4), manga=(1.2, .9), toca=(8.4, 6.4))


def mata():
    f = Fase('mata', [(-16, 0), (22, 0), (27, .3), (50, .3), (50, 1.35), (54, 1.35), (54, 2.4), (60, 2.6), (83, 2.6), (83, 1.5), (87, 1.3), (100, 1.3), (100, 2.3), (113, 2.3), (117, 2.7), (117, 3.7), (121, 3.9), (121, 4.9), (124, 5.0), (156, 5.0)], -16, 156)
    f.buracos = [[94.2, 96.7, 2.2, 'canal'], [104., 110.6, 2.8, 'rio']]; J = lambda x, a, b, t=5.: suave(a - t, a + t, x) * (1 - suave(b - t, b + t, x)); P, A, C = f.poe, f.arvore, f.cartao
    def relevo(x, z):
        n = ruido2(x, z, 4.5, 1); be, ma, cl, ca, to = J(x, -60, 14), J(x, 14, 58), J(x, 58, 84), J(x, 84, 114), J(x, 114, 300); lon = 1 - suave(-44, -14, z)
        y = be * ((.6 + .4 * n) * (1 - suave(-16, -6.5, z)) + .8 * lon) + ma * ((1.5 + .9 * n) * (1 - suave(-13, -4.2, z)) + 2. * lon) + cl * ((.9 + .7 * n) * (1 - suave(-17, -8., z)) + 2.4 * lon) + ca * ((2.2 + 1.2 * n) * (1 - suave(-13, -4.0, z)) + 2. * lon) + to * ((3.6 + 1.4 * n) * (1 - suave(-15, -6.8, z)) + 3.5 * lon)
        return y + .22 * n * suave(3.6, 6, z) - .4 * suave(5, 10, z)
    f.relevo = relevo
    def cedro(n, x, z, yaw=0., e=1., marca=None): P(n, x, z, yaw, e, y=float(f.alt(x, z)) - .10, marca=marca)
    def raiz(n, x, alto, marca): P(n, x, 0, 0, 1., y=float(f.cam(x)), marca=marca); f.caixa(x, float(f.cam(x)) + alto / 2 - .5, 0, .80, alto + 1., 13.)
    # ---- 1. a beira da mata: a cerca, a lanterna rasgada, o portão, e a vila lá atrás
    for n, x, z, y_, e in (('casa_a', -13.0, -17.5, 14, 1.2), ('casa_b', -5.6, -21.0, 8, 1.2), ('casa_d', 2.4, -23.5, -6, 1.2), ('torre', -9.6, -27.0, 8, 1.2), ('casa_a', 9.2, -26.0, -12, 1.15), ('cerca_bambu', -5.2, -5.2, 5, 1.15), ('cerca_bambu', -2.0, -5.1, -3, 1.15), ('cerca', 1.4, -5.0, 2, 1.05), ('cerca', 9.6, -4.9, -4, 1.05), ('lenha', -7.6, -5.0, 6, 1.), ('barril', -8.9, -4.4, 0, 1.1), ('poste', -3.4, -3.5, 0, 1.12), ('lanterna_pedra', 11.2, -3.8, 0, 1.15), ('lanterna_pedra', 16.6, -3.7, 0, 1.15), ('rocha_a', 18.6, -5.2, 30, 1.05), ('rocha_c', 9.0, 4.4, 20, 1.1), ('rocha_c', -4.2, 4.4, 60, 1.1)): P(n, x, z, y_, e)
    P('portico', 14.0, 0, -58, 1.02, marca='portao_mata')
    for t, x, z, h in (('rosa', -10.4, -9.4, 9.2), ('bordo', -1.6, -11.0, 9.4), ('pinho', 5.0, -9.4, 9.), ('rosa', 5.8, -17.6, 9.4), ('pinho', 11.4, -8.4, 9.6), ('bordo', 16.0, -12.6, 10.), ('pinho', -14.2, -7.2, 9.)): A(t, x, z, h)
    A('bambu', 18.4, -7.4, 8.4); A('bambu', 20.6, -9.6, 8.8)
    # ---- 2. os cedros gigantes: raízes atravessando o caminho e dois degraus de terra
    for n, x, z, y_, e in (('cedro_a', 23.4, -6.6, 10, 1.), ('cedro_b', 28.6, -9.6, 0, 1.1), ('cedro_a', 34.0, -7.4, 150, 1.05), ('cedro_b', 39.0, -6.0, 40, 1.), ('cedro_a', 44.6, -7.6, -30, 1.1), ('cedro_b', 49.4, -9.8, 90, 1.15), ('cedro_a', 55.6, -7.2, 60, 1.05), ('cedro_a', 29.6, -15.5, 80, 1.1), ('cedro_b', 36.8, -14.5, 200, 1.2), ('cedro_a', 41.8, -17.5, 20, 1.1), ('cedro_a', 51.0, -16.5, 120, 1.1), ('cedro_b', 60.0, -14.0, 20, 1.2)): cedro(n, x, z, y_, e)
    P('arvore_fio', 30.2, -3.5, 0, 1., marca='fio_1'); raiz('raiz_baixa', 42.0, .62, 'raiz_1'); raiz('raiz_alta', 46.4, 1.12, 'raiz_2'); P('arvore_fio', 57.6, -3.5, 40, 1., marca='fio_2')
    for n, x, z, y_, e in (('raizes_chao', 25.6, -3.2, 0, 1.2), ('raizes_chao', 36.2, -3.4, 160, 1.3), ('tronco_caido', 38.0, 4.6, 6, .9), ('raizes_chao', 52.2, -2.9, 20, 1.1), ('rocha_a', 50.4, -4.8, 60, 1.), ('rocha_c', 27.0, 4.3, 0, 1.2), ('rocha_c', 48.4, 4.2, 40, 1.1), ('rocha_b', 53.6, -5.2, 0, 1.)): P(n, x, z, y_, e)
    # ---- 3. a clareira: a pedra da corda, a manga rasgada e o oco
    P('manga', 63.6, -1.9, -12, 1.15, marca='manga'); P('pedra_sagrada', 69.6, -4.9, 0, 1.12, marca='pedra_sagrada'); cedro('cedro_oco', 78.0, -4.7, 0, 1., marca='oco'); f.marcos['oco_dentro'] = [78.1, float(f.alt(78, -4.7)) + .10, -3.55, 0]
    for n, x, z, y_, e in (('cedro_a', 62.4, -9.2, 20, 1.05), ('cedro_b', 73.6, -12.4, 0, 1.2), ('cedro_a', 67.4, -17.0, 60, 1.15), ('cedro_a', 80.8, -13.0, 200, 1.1), ('cedro_b', 85.0, -7.2, 30, 1.1)): cedro(n, x, z, y_, e)
    for n, x, z, y_, e in (('lanterna_pedra', 66.2, -4.0, 0, 1.15), ('lanterna_pedra', 73.2, -4.0, 0, 1.15), ('laje', 69.6, -2.6, 0, .5), ('rocha_c', 75.0, 4.3, 10, 1.2), ('tronco_caido', 66.0, 4.9, -8, .85), ('raizes_chao', 75.4, -3.1, 0, 1.1)): P(n, x, z, y_, e)
    P('arvore_fio', 82.0, -3.4, 90, 1., marca='fio_3')
    # ---- 4. a caçada: raízes, vala, degrau, riacho e o tronco que cai
    raiz('raiz_baixa', 88.0, .62, 'raiz_3'); raiz('raiz_alta', 91.6, 1.12, 'raiz_4')
    for n, x, z, y_, e in (('cedro_a', 89.8, -7.6, 15, 1.05), ('cedro_b', 97.8, -6.6, 0, 1.1), ('cedro_a', 101.6, -8.4, 70, 1.05), ('cedro_a', 93.2, -14.5, 120, 1.1), ('cedro_b', 99.6, -15.5, 50, 1.2), ('cedro_a', 113.2, -8.8, -20, 1.1), ('cedro_a', 116.4, -15.5, 160, 1.1)): cedro(n, x, z, y_, e)
    for n, x, z, y_, e in (('rocha_a', 98.6, -4.6, 20, 1.), ('rocha_c', 100.8, 4.1, 0, 1.1), ('rocha_b', 111.9, -5.0, 30, .95), ('rocha_a', 102.6, -5.0, 200, .9), ('rocha_c', 112.0, 4.3, 70, 1.2), ('raizes_chao', 101.8, -2.8, 180, 1.), ('lanterna_pedra', 112.8, -3.6, 0, 1.15)): P(n, x, z, y_, e)
    f.lacunas = [dict(id='tronco', que='tronco', x=103.0, z=0., esc=1., de=104., ate=110.6)]; f.marcos['tronco'] = [103.0, 2.3, 0, 0]
    P('arvore_fio', 114.6, -3.5, 10, 1., marca='fio_4')
    # ---- 5. a encosta e a toca
    P('toca', 134.0, -7.4, 0, 1., marca='toca'); f.marcos['porta_toca'] = [134.0, 5.0, -2.5, 0]
    for n, x, z, y_, e in (('cedro_b', 119.4, -7.8, 60, 1.1), ('cedro_a', 124.6, -9.8, 0, 1.1), ('cedro_a', 144.4, -9.0, 40, 1.1), ('cedro_b', 149.8, -7.0, 10, 1.1), ('cedro_a', 128.0, -18., 80, 1.1), ('cedro_a', 140.4, -18.5, 10, 1.15), ('cedro_a', 153.6, -11.5, 160, 1.1)): cedro(n, x, z, y_, e)
    for n, x, z, y_, e in (('rocha_a', 118.4, -4.6, 0, 1.05), ('rocha_b', 122.6, -5.4, 40, 1.1), ('rocha_c', 121.6, 4.2, 0, 1.2), ('raizes_chao', 126.0, -3.4, 0, 1.3), ('rocha_a', 142.2, -5.2, 130, 1.1), ('rocha_c', 141.4, 4.4, 30, 1.2), ('tronco_caido', 128.4, 4.8, 4, .9), ('lanterna_pedra', 147.0, -3.8, 0, 1.15)): P(n, x, z, y_, e)
    # ---- baús que cada poder abre (scripts/world/ink_lock.gd); o do Olho e o da mancha pedem que ele olhe com calma
    f.fechaduras = [dict(id=i, que='bau', abre=a, x=x, z=-2.1, yaw=yw, premios=['gota', 'coracao', 'pena'], **k) for i, a, x, yw, k in (('selo_beira', 'pincel', -8.6, 6, dict(selo='selo_circulo')), ('cipo_cedros', 'onca', 28.2, -6, {}), ('rabisco_clareira', 'olho', 74.6, 0, {}), ('tranca_toca', 'mancha_viva', 127.6, 0, {}), ('selo_fim', 'pincel', 146.2, 4, dict(selo='selo_circulo')))]
    # ---- marcos sem peça
    for k, x, z in (('inicio', 2., .3), ('lanterna_rasgada', 6., -2.5), ('neblina', 17., 0.), ('pegada_1', 21., .4), ('luta_1', 33., 0.), ('rastros', 38.5, .2), ('encruzilhada', 60., 0.), ('emboscada', 72., 0.), ('salto', 95.4, 0.), ('riacho', 107.3, 0.), ('luta_toca', 132., 0.), ('fim', 147., 0.)): f.marcos[k] = [x, float(f.cam(x)), z, 0]
    f.lampadas = [dict(id='beira', x=6.0, z=-2.5)]
    # ---- fundo: mais troncos e copas, que na neblina viram só contorno
    for x in np.arange(20, 156, 5.2):
        a = x + f.g.uniform(-1.6, 1.6)
        if VARIAS['cedro']: A('cedro', a, f.g.uniform(-27, -20), f.g.uniform(15, 18.5))
        else: A('pinho', a, f.g.uniform(-25, -19), f.g.uniform(11, 13))
    for x, z, h, t in ((26.4, -5.2, 5.5, 'pinho'), (47.4, -5.2, 6.4, 'bordo'), (64.8, -7.4, 8.6, 'bordo'), (72.4, -8.4, 9.4, 'bordo'), (86.6, -5.0, 5.6, 'pinho'), (103.4, -10.6, 9.2, 'bordo'), (111.0, -12.0, 9.6, 'pinho'), (121.4, -11.6, 9.4, 'bordo'), (138.8, -11.4, 9.2, 'bordo'), (147.4, -12.4, 9.6, 'pinho')): A(t, x, z, h)

    def terreno(x, z): n = ruido2(x, z, 1.6, 9) * .5; cl = 1 - suave(5.6, 8.4, np.hypot(x - 69.6, z * 1.8) + n); to = (1 - suave(1.0, 2.2, np.abs(x - 134))) * suave(-6, -4.4, z) * (1 - suave(-1.4, -.6, z)); return 1 - suave(1.35, 1.95, np.abs(z)), np.maximum(cl, to)
    def mascaras(x, z): _, t = terreno(x, z); return .5 + .5 * np.clip(t, 0, 1), 0 * x, f.regiao(x)
    f.regiao = lambda x: 1. + 0 * x; f.mascaras = mascaras
    terra = lambda x, z: (lambda t: float(max(t[0], t[1])))(terreno(np.array(x), np.array(z))); fora = lambda x, z: terra(x, z) < .5
    # ---- vegetação: samambaias e musgo onde é fundo, capim de verdade só na beira
    for x in np.arange(-15, 155, .36):
        for lado in (-1, 1):
            z = 0.
            while abs(z) < 4 and terra(x, z) > .5: z += .08 * lado
            if not (abs(z) < 4 and f.livre(x, z, .05)): continue
            for _ in range(int(f.g.integers(0, 3))): t = f.g.uniform(.20, .44); a, b = x + f.g.uniform(-.3, .3), z + lado * f.g.uniform(-.02, .30); f.folha(a, float(f.alt(a, b)) - .03, b, t * 1.3, t, int(f.g.choice((4, 5, 5, 6))), str(f.g.choice(['capim', 'moita', 'pinho'])), f.g.uniform(-.06, .06), f.g.uniform(-.4, .4), (f.g.uniform(-.3, .3), .9, .3), 1., 1.)
    f.semeia(-16, 20, [(-9.5, -2.9), (2.7, 6.2)], 1.8, [4, 5, 5, 6, 6], ['capim', 'capim', 'moita'], (.32, .62), fora); f.semeia(20, 156, [(-8.5, -2.7), (2.7, 6.2)], 1.5, [4, 5, 6, 9, 11], ['moita', 'pinho', 'capim'], (.34, .72), fora); f.semeia(20, 156, [(-17, -8.5)], .30, [8, 9, 11], ['moita', 'pinho'], (.8, 1.3), fora)
    for a, b in ((92.8, 94.1), (96.8, 98.0), (102.4, 103.9), (110.7, 112.4)): f.semeia(a, b, [(-9, -2.7), (2.7, 6)], 2.6, [7, 7, 11], ['capim', 'moita'], (.9, 1.5))
    fetos = VARIAS.get('feto') or VARIAS['mato']
    def moitas(x0, x1, z0, z1, cada, tipos, tam, tom=(.42, .6)):
        x = x0
        while x < x1:
            a, z = x + f.g.uniform(0, cada * .7), f.g.uniform(z0, z1)
            if f.livre(a, z, .4) and fora(a, z): t = str(f.g.choice(tipos)); C(t, a, z, f.g.uniform(*tam), 0, f.g.uniform(*tom), .8)
            x += cada
    ms, fl = VARIAS['mato'], VARIAS['flor']
    moitas(-15, 18, -5.8, -3.8, 3.2, ms + fl, (.8, 1.25)); moitas(18, 154, -5.4, -3.4, 2.4, fetos * 2 + ms, (.75, 1.35)); moitas(18, 154, -12, -6.4, 2.6, fetos * 2 + ms, (1.1, 1.9)); moitas(-15, 18, 5.5, 6.3, 5., ms + fl, (.75, 1.1), (.30, .42)); moitas(18, 92, 5.4, 6.3, 3.8, fetos, (.8, 1.25), (.26, .40)); moitas(98, 102, 5.4, 6.2, 3., fetos, (.8, 1.2), (.26, .4)); moitas(113, 154, 5.4, 6.3, 4., fetos, (.8, 1.25), (.26, .40))
    for x0, x1, cada, forca in ((-14, 18, 4.6, .14), (19, 58, 3.4, .20), (62, 82, 2.6, .26), (86, 154, 4., .18)):
        for x in np.arange(x0, x1, cada): z = f.g.uniform(-7.0, -2.4); f.raios.append([round(float(v), 2) for v in (x + f.g.uniform(-1, 1), f.alt(x, 0) + 3.4, z, f.g.uniform(1.1, 3.0), f.g.uniform(8.5, 11), forca * f.g.uniform(.6, 1.25))])
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_mata', nevoa=[.62, .74, .78, .85], sombra=[.40, .48, .74], sol=[1., .97, .88], alcance=[-7.6, -30], bruma=.9, copas=.95, cam=[10.9, 4.2, 1.95]), **k)
    f.zonas = [Z('Beira da Mata', -16, 18, fundo='bg_vila', nevoa=[.93, .80, .74, .78], sombra=[.52, .50, .76], alcance=[-10, -42], copas=.7, cam=[10.8, 4.3, 1.95]), Z('Cedros Gigantes', 18, 59), Z('Clareira da Corda', 59, 84, copas=.75, cam=[11.2, 4.4, 2.05]), Z('Riacho', 84, 115, cam=[11.4, 5.0, 2.05]), Z('A Toca', 115, 156, copas=.8, cam=[11.6, 4.2, 2.2])]
    f.neblina = dict(de=17., ate=400., k=1., vista=4.); f.chao(); f.grava()

if __name__ == '__main__': mata()
