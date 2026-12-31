"""Movimentos a mais para quem já tem os seus: o povo da festa conversa, ri, bate palmas, se assusta, tem medo e se alivia sem a máscara; Torvald, liberto, fala com a mão trêmula;
o Mascareiro ganha um segundo jeito de falar. Só acrescenta animações ao .glb pronto: malha, pesos e pintura não mudam.
uso: python3 movimentos_festa.py festeira festeiro mestre mascareiro"""
import os, sys, json, struct
import numpy as np
from animar import FPS, SOLTA, ABERTA, val, vec
from malha import quat
import festeiros as F
from festeiros import A, X, BAT, ss
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'characters')

def abre(arq): b = open(arq, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), bytearray(b[28 + n:])
def acrescenta(arq, novos):
    """Põe (ou troca) movimentos num .glb: {nome: (tempos, {osso: (rotações, deslocamento)})}."""
    g, D = abre(arq); no = {n.get('name'): i for i, n in enumerate(g['nodes'])}; velhos = [a for a in g['animations'] if a['name'] in novos]
    g['animations'] = [a for a in g['animations'] if a['name'] not in novos]
    def dado(a, tipo, lim=False):
        while len(D) % 4: D.append(0)
        a = np.asarray(a, '<f4'); giro = tipo == 'VEC4'; b = (np.round(a.clip(-1, 1) * 32767).astype('<i2') if giro else a).tobytes()   # rotação em 16 bits, como as outras
        g['bufferViews'].append(dict(buffer=0, byteOffset=len(D), byteLength=len(b))); D.extend(b); d = dict(bufferView=len(g['bufferViews']) - 1, componentType=5122 if giro else 5126, count=len(a), type=tipo)
        if giro: d['normalized'] = True
        if lim: d.update(min=[float(a.min())], max=[float(a.max())])
        g['accessors'].append(d); return len(g['accessors']) - 1
    for nome, (t, tr) in novos.items():
        ti = dado(t, 'SCALAR', True); sm, ch = [], []
        for b, (R, d) in tr.items():
            if R is not None and np.abs(R - np.eye(3)).max() > 1e-3:
                q = quat(R)
                for i in range(1, len(q)):
                    if np.dot(q[i], q[i - 1]) < 0: q[i] = -q[i]
                sm.append(dict(input=ti, output=dado(q, 'VEC4'), interpolation='LINEAR')); ch.append(dict(sampler=len(sm) - 1, target=dict(node=no[b], path='rotation')))
            if d is not None: sm.append(dict(input=ti, output=dado(np.asarray(g['nodes'][no[b]]['translation']) + d, 'VEC3'), interpolation='LINEAR')); ch.append(dict(sampler=len(sm) - 1, target=dict(node=no[b], path='translation')))
        g['animations'].append(dict(name=nome, samplers=sm, channels=ch))
    # joga fora o que ninguém mais usa (rodar duas vezes não engorda o arquivo)
    usa = {i for a in g['animations'] for s in a['samplers'] for i in (s['input'], s['output'])} | {i for m in g['meshes'] for p in m['primitives'] for i in [p['indices'], *p['attributes'].values()]} | {s['inverseBindMatrices'] for s in g['skins']}; de = {}; B, V, C = bytearray(), [], []
    for i in sorted(usa):
        a = dict(g['accessors'][i]); v = dict(g['bufferViews'][a['bufferView']])
        while len(B) % 4: B.append(0)
        o = v.get('byteOffset', 0); v['byteOffset'] = len(B); B.extend(D[o:o + v['byteLength']]); a['bufferView'] = len(V); V.append(v); de[i] = len(C); C.append(a)
    for a in g['animations']:
        for s in a['samplers']: s['input'], s['output'] = de[s['input']], de[s['output']]
    for m in g['meshes']:
        for p in m['primitives']: p['indices'] = de[p['indices']]; p['attributes'] = {k: de[v] for k, v in p['attributes'].items()}
    for s in g['skins']: s['inverseBindMatrices'] = de[s['inverseBindMatrices']]
    while len(B) % 4: B.append(0)
    g['accessors'], g['bufferViews'] = C, V; g['buffers'][0]['byteLength'] = len(B); j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(arq, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(B), 0x004E4942) + bytes(B)); print(os.path.basename(arq), len(B) // 1024, 'KB', list(novos))


# ================================================================ o povo da festa
def rig(arq):
    """O esqueleto e a ponta das mangas, tirados do próprio arquivo."""
    g, D = abre(arq); pai = {c: i for i, x in enumerate(g['nodes']) for c in x.get('children', [])}; pos = lambda i: np.array(g['nodes'][i].get('translation', (0, 0, 0)), float) + (pos(pai[i]) if i in pai else 0); js = g['skins'][0]['joints']; J = {g['nodes'][i]['name']: pos(i) for i in js}
    def ac(i): a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5123: '<u2', 5121: 'u1'}[a['componentType']]; k = dict(SCALAR=1, VEC3=3, VEC4=4)[a['type']]; return np.frombuffer(bytes(D), t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    P = g['meshes'][0]['primitives'][0]['attributes']; p, j, w = ac(P['POSITION']), ac(P['JOINTS_0']), ac(P['WEIGHTS_0']); nm = [g['nodes'][i]['name'] for i in js]; o = {}
    for l in 'LR': i = nm.index('manga_' + l); s = ((j == i) * w).sum(1) > .6; d = np.linalg.norm(p[s] - J['manga_' + l], axis=1); o['manga_' + l] = p[s][d > np.quantile(d, .8)].mean(0)
    return dict(J=J, P=o)
REP = dict(R=(-.285, .80, .07), L=(.285, .80, .07))
def f_fala_a(r):
    """Conta uma coisa: a direita vai e volta, a cabeça acompanha."""
    m = F.Gente(r, 3.2, True); k = m.k; o = m.onda; m.corpo(x=o(.010), y=-.014 + o(.003, 0, 2), giro=k((0, 0), (1., 6), (2.2, -5), (3.2, 0)), ti=3 + o(1.5, 0, 2), tg=k((0, 0), (1., 7), (2.1, -6), (3.2, 0))); m.cabeca(incl=k((0, 4), (.5, 11), (1., 2), (1.6, 9), (2.3, 1), (3.2, 4)), giro=k((0, 0), (1., -9), (2.2, 10), (3.2, 0)), tomba=k((0, 4), (1.1, -7), (2.3, 9), (3.2, 4))); m.pes(); h = r['J']['rosto'][1]
    m.mao('R', k((0, (-.27, .92, .20)), (.55, (-.24, h - .36, .33)), (.95, (-.32, h - .30, .28)), (1.5, (-.14, h - .38, .38)), (2.0, (-.34, h - .33, .26)), (2.6, (-.26, .96, .27)), (3.2, (-.27, .92, .20))), polo=(-.7, -1, -.3)); m.mao('L', m.j(.27 + o(.01), .84 + o(.01, .1, 2), .13)); return m.fim(3)
def f_fala_b(r):
    """As duas mãos: é deste tamanho, eu juro."""
    m = F.Gente(r, 2.8, True); k = m.k; o = m.onda; a = k((0, 0), (.6, .4), (1.1, 1), (1.8, .8), (2.8, 0)); h = r['J']['rosto'][1]; m.corpo(x=-o(.010), y=-.014 - .015 * a, ti=3 - 4 * a, tg=o(4)); m.cabeca(incl=4 - 8 * a + o(3, 0, 3), giro=o(8, .1), tomba=o(7, .3)); m.pes()
    for L in 'LR': m.mao(L, m.j(X(L) * (.20 + .22 * a), .94 + (h - .34 - .94) * a + o(.012, .1, 3), .25 + .02 * a), polo=(X(L) * .8, -1, -.3), dobra=-X(L) * 20 * a)
    return m.fim(3)
def f_ri(r):
    """Ri com o corpo: dobra, sacode, a mão esconde a boca."""
    m = F.Gente(r, 2.4, True); s_ = np.abs(np.sin(m.t * 2 * np.pi * 2.5)); e = m.k((0, .5), (.7, 1), (1.6, 1), (2.4, .5)); f = r['J']['rosto']; m.corpo(y=-.02 - .020 * s_ * e, ti=m.k((0, 6), (.6, -6), (1.5, 17), (2.4, 6)) + 4 * s_ * e, tt=m.onda(3)); m.cabeca(incl=m.k((0, 6), (.6, -12), (1.5, 18), (2.4, 6)) + 5 * s_ * e, tomba=m.onda(9, .1)); m.pes(); G, P = m.fk(); m.mao('R', P['rosto'] + A(-.035, -.115, .115), polo=(-1, -.8, .1)); m.mao('L', m.j(.10, .98 - .012 * s_, .25), polo=(1, -.4, 0)); return m.fim(2)
def f_palmas(r):
    """Uma palma em cada batida, à altura do peito, com o corpo no balanço."""
    m = F.Gente(r, BAT, True); u = (m.t / BAT * 4) % 1; ab = np.sin(np.pi * u)**.8; l = m.onda(1, 0, 2); m.corpo(x=l * .025, y=-.02 - .030 * np.exp(-(np.minimum(u, 1 - u) / .18)**2), tomba=l * -2, tt=l * 5, tg=m.onda(6, .1)); m.cabeca(incl=2 + 5 * (1 - ab), giro=m.onda(9, .1), tomba=l * -8); h = r['J']['rosto'][1]; m.pes(L=(m.j(0, .035 * np.maximum(l, 0), 0), 0, 5), R=(m.j(0, .035 * np.maximum(-l, 0), 0), 0, -5))
    for L in 'LR': m.mao(L, m.j(X(L) * (.030 + .13 * ab), h - .30 + .03 * ab, .33), polo=(X(L) * 1, -.8, -.1))
    return m.fim(1)
def f_susto(r):
    m = F.Gente(r, 1.3); k = m.k; h = r['J']['rosto'][1]; m.corpo(y=k((0, -.012), (.10, -.06), (.24, .03), (.42, -.055), (1.3, -.04)), z=k((0, 0), (.1, 0), (.42, -.10), (1.3, -.10)), ti=k((0, 2), (.1, 9), (.28, -13), (.6, -7), (1.3, -4))); m.cabeca(incl=k((0, 4), (.1, 12), (.28, -14), (.7, 4), (1.3, 2)), tomba=k((0, 4), (.4, -8), (1.3, -4))); c = np.maximum(k((0, 0), (.13, 0), (.26, .05), (.42, 0), (1.3, 0)), 0); z = k((0, 0), (.13, 0), (.42, -.10), (1.3, -.10)); m.pes(L=(m.j(.01, c, z), 0, 6), R=(m.j(-.01, c, z - .04 * (z < -.05)), 0, -10))
    for L in 'LR': m.mao(L, k((0, REP[L]), (.12, (X(L) * .24, .92, .22)), (.32, (X(L) * .24, h - .10, .24)), (.7, (X(L) * .17, h - .20, .28)), (1.3, (X(L) * .14, h - .24, .27))), polo=(X(L) * .9, -.8, -.2), dobra=-X(L) * k((0, 0), (.3, 40), (1.3, 30)))
    return m.fim(2)
def f_medo(r):
    """Encolhe, abraça os próprios braços e treme."""
    m = F.Gente(r, 1.8, True); o = m.onda; tr = o(1., 0, 18); h = r['J']['rosto'][1]; m.corpo(x=o(.008), y=-.06 + o(.005, 0, 2), z=-.02, ti=17 + .8 * tr, tg=o(4)); m.cabeca(incl=10 + tr, giro=o(16, .1), tomba=6 + tr); m.pes(L=(m.j(-.03, 0, .02), 0, -6), R=(m.j(.03, 0, -.02), 0, 6)); m.mao('R', m.j(.115 + .003 * tr, h - .36, .20), polo=(-1, -.8, .3)); m.mao('L', m.j(-.115 + .003 * tr, h - .42, .23), polo=(1, -.8, .3)); return m.fim(2)
def f_alivio(r):
    """Sem a máscara: apalpa o próprio rosto, olha as mãos, solta o ar e leva a mão ao peito."""
    m = F.Gente(r, 4.2); k = m.k; h = r['J']['rosto'][1]; m.corpo(y=k((0, -.03), (1.2, -.03), (2.3, .0), (2.9, -.022), (4.2, -.012)), ti=k((0, 12), (1.1, 10), (2.3, -5), (3., 6), (4.2, 2))); m.cabeca(incl=k((0, 14), (.8, 6), (1.5, 22), (2.4, -10), (3., 5), (4.2, 4)), giro=k((0, 0), (.5, 7), (1., -7), (1.6, 0), (4.2, 0)), tomba=k((0, 3), (.6, 7), (1.1, -6), (2.6, 7), (4.2, 5))); m.pes(); G, P = m.fk(); f = P['rosto']; w = k((0, .3), (.35, 1), (1.05, 1), (1.45, 0), (4.2, 0))[:, None]
    for L in 'LR': livre = k((0, (X(L) * .12, h - .22, .30)), (1.05, (X(L) * .10, h - .25, .32)), (1.6, (X(L) * .085, h - .34, .33)), (2.0, (X(L) * .10, h - .35, .32)), (2.6, (X(L) * (.055 if L == 'R' else .24), h - .40 if L == 'R' else .84, .235 if L == 'R' else .12)), (3.5, (X(L) * (.055 if L == 'R' else .26), h - .40 if L == 'R' else .82, .235 if L == 'R' else .10)), (4.2, REP[L])); m.mao(L, livre * (1 - w) + (f + A(X(L) * .085, -.075, .085)) * w, polo=(X(L) * 1, -.8, -.05))
    return m.fim(2)
FESTA = dict(fala_a=f_fala_a, fala_b=f_fala_b, ri=f_ri, palmas=f_palmas, susto=f_susto, medo=f_medo, alivio=f_alivio)


# ================================================================ Torvald, já gente
def torvald():
    import mestre as a, mestre_gestos as g; from animar import esqueleto
    E = esqueleto(a.OSSOS, a.a.MAO); D = g.D; o = {}; (pr, dr, nr), (pl, dl, nl) = g.RETO; esp = lambda v: np.array(v, float) * [-1, 1, 1]
    def base(dur, incl, cab, ciclo=True, y=-.030):
        m = g.G(E, dur, ciclo); r = m.onda(1, 0, 2); m.pose(x=.010 * m.onda(1) if ciclo else 0., y=y + .005 * r, R=(.110, .00, 16), L=(.125, .08, 14)); m.tronco(incl=incl - 1.5 * r, giro=m.onda(2.5, .1) if ciclo else 0., atraso=3); m.olha(**cab(m, r)); return m, r
    PEITO = ((-.065, 1.40, .245), (1, .25, .1), (.1, -.2, -1))
    # fala com a mão no peito; ela treme quando abre
    m, r = base(4.4, 8, lambda m, r: dict(incl=m.k((0, 8), (.9, 12), (1.8, 4), (2.8, 10), (4.4, 8)) - r, giro=m.k((0, 0), (1.4, 6), (3., -6), (4.4, 0)), tomba=m.k((0, 3), (1.6, -4), (3.2, 6), (4.4, 3)))); tr = np.sin(m.t * 2 * np.pi * 7 / 1.1) * np.sin(np.pi * m.t / m.dur)**2 * .006; t3 = np.stack([tr, .6 * tr, 0 * tr], 1); q = lambda i: m.k((0, PEITO[i]), (1., PEITO[i]), (1.7, [(-.20, 1.17, .36), (.2, .1, 1), (.35, .92, -.1)][i]), (2.7, [(-.21, 1.15, .36), (.2, .05, 1), (.35, .92, -.1)][i]), (3.5, PEITO[i]), (4.4, PEITO[i])); m.alvo('R', q(0) + t3, q(1), q(2), polo=(-1, -.5, -.4)); m.alvo('L', np.array(pl) + np.stack([0 * r, .008 * r, 0 * r], 1), dl, nl); m.maos([(0, g.FINA), (1.1, g.FINA), (1.8, g.CONCHA), (2.8, g.CONCHA), (3.5, g.FINA), (4.4, g.FINA)], [SOLTA]); o['fala_gente'] = m.fim()
    # olha as duas mãos, que tremem
    m, r = base(4.8, 15, lambda m, r: dict(incl=m.k((0, 32), (1.5, 34), (2.6, 14), (3.6, 16), (4.8, 32)), giro=m.k((0, -4), (1.4, 5), (2.8, 0), (4.8, -4)), tomba=m.k((0, 0), (2.8, 5), (4.8, 0))), y=-.042); tr = np.sin(m.t * 2 * np.pi * 6.25) * .0065
    for L, l, fz in (('R', -1, 1), ('L', 1, -1)): m.alvo(L, np.array([l * .115, 1.24, .34]) + np.stack([fz * tr, .7 * tr + .008 * r, 0 * r], 1), (-l * .2, -.05, 1), (-l * .1, .95, -.1))
    m.maos([(0, g.CONCHA), (2.4, SOLTA), (4.8, g.CONCHA)], [(0, SOLTA), (2.4, g.CONCHA), (4.8, SOLTA)]); o['treme_gente'] = m.fim()
    # respira, aperta a mão no peito e agradece com a cabeça
    m, r = base(4.0, 5, lambda m, r: dict(incl=m.k((0, 4), (.8, -8), (1.7, 5), (2.3, 20), (2.9, 18), (4., 4)), tomba=m.k((0, 0), (1.8, 6), (3., 5), (4., 0)))  , False); m.tronco(incl=m.k((0, 4), (.8, -5), (1.6, 6), (2.4, 13), (3., 12), (4., 4)), atraso=3); q = lambda a, b, i: m.k((0, a[i]), (.9, b[i]), (3., b[i]), (4., a[i])); R0 = (tuple(np.array(pr) * [-1, 1, 1]), tuple(np.array(dr) * [-1, 1, 1]), tuple(np.array(nr) * [-1, 1, 1])); L0 = (pl, dl, nl); PL = ((.055, 1.355, .275), (-1, .2, .1), (-.1, -.2, -1)); m.alvo('R', *[q(R0, PEITO, i) for i in range(3)], polo=(-1, -.5, -.4)); m.alvo('L', *[q(L0, PL, i) for i in range(3)], polo=(1, -.5, -.4)); m.maos([(0, SOLTA), (.9, g.FINA), (3., g.FINA), (4., SOLTA)], [(0, SOLTA), (.9, g.FINA), (3., g.FINA), (4., SOLTA)]); o['alivio_gente'] = m.fim()
    return {n: (t, {b: v for b, v in tr.items() if not b.startswith(('leque', 'fita_', 'cerda_', 'veu_'))}) for n, (t, tr) in o.items()}

# ================================================================ o dono da festa
def mascareiro():
    """fala2: as duas mãos em concha apresentam a festa, uma de cada vez, sem pressa. mostra: ergue o que tem na palma para a luz e gira."""
    import mascareiro as a, mascareiro_gestos as g; from animar import esqueleto; E = esqueleto(a.OSSOS, a.MAO); o = {}
    def fala2(sen):
        m = g.Gesto(E, 4.4, True, sen); r = m.resp(1); e = 1 - m.q * .7; k = m.k; m.base(x=k((0, 0), (1.2, -.012), (3., .012)) * e, y=.002 * r, giro=k((0, 0), (1.2, -4), (3., 4)) * e); m.tronco(incl=5 - r + 3 * m.q, giro=k((0, 0), (1.3, -7), (3., 7)), atraso=3); m.olha(incl=k((0, 5), (1., 9), (2., 3), (3.2, 9)) - 9 * m.q, giro=k((0, 0), (1.3, -9), (3.1, 9)), tomba=k((0, 0), (1.3, -6), (3.1, 7)))
        for L, l, d in (('R', -1, 0.), ('L', 1, 2.2)): w = np.exp(-(((m.t - 1.2 - d + 2.2) % 4.4 - 2.2) / .75)**2)[:, None]; m.alvo(L, np.array([l * .20, 1.12, .27]) * (1 - w) + np.array([l * .34, 1.24, .33]) * w, np.array([-l * .3, .05, 1.]) * (1 - w) + np.array([l * .35, .15, 1.]) * w, np.array([-l * .4, .9, 0]) * (1 - w) + np.array([-l * .15, 1., -.05]) * w)
        m.maos([(0, g.CONCHA), (1.2, ABERTA), (2.4, g.CONCHA)], [(0, g.CONCHA), (2.2, g.CONCHA), (3.4, ABERTA)]); return m.fim()
    def mostra(sen):
        m = g.Gesto(E, 5., True, sen); r = m.resp(1); k = m.k; e = 1 - m.q * .7; m.base(y=.002 * r, giro=-3 * e); m.tronco(incl=4 - r + 3 * m.q, giro=-4, atraso=2); m.olha(incl=k((0, 14), (1.8, 10), (3., 16), (5., 14)) - 6 * m.q, giro=k((0, -14), (2.4, -10), (5., -14)), tomba=k((0, 6), (2., 12), (3.6, 3), (5., 6))); m.alvo('R', k((0, (-.17, 1.26, .36)), (1.8, (-.15, 1.31, .37)), (3.4, (-.18, 1.28, .36)), (5., (-.17, 1.26, .36))), k((0, (.2, .1, 1)), (1.8, (.35, .2, 1)), (3.4, (.0, .1, 1)), (5., (.2, .1, 1))), k((0, (.2, .95, -.1)), (1.8, (.45, .85, -.1)), (3.4, (-.05, .98, -.1)), (5., (.2, .95, -.1)))); m.solto('L', np.stack([0 * r, .005 * r, 0 * r], 1)); m.maos([g.CONCHA], [SOLTA]); return m.fim()
    for n, f in (('fala2', fala2), ('mostra', mostra)): o[n] = f(0.); o[n + '_s'] = f(1.)
    return o

if __name__ == '__main__':
    for n in sys.argv[1:]:
        if n in ('festeira', 'festeiro'): arq = os.path.join(RAIZ, 'festa', n + '.glb'); r = rig(arq); acrescenta(arq, {k: f(r) for k, f in FESTA.items()})
        else: acrescenta(os.path.join(RAIZ, n, n + '.glb'), torvald() if n == 'mestre' else mascareiro())
