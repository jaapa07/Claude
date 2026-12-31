"""Do volume pintado ao modelo do jogo, para a gente e os chefes do mundo 2. Aqui mora o que é comum: esqueleto em metros, pele, pano com mola, movimentos de pessoa, folha de tinta e gravação.
Quem usa: mundo2_copiador.py (Kellan e o Copiador), mundo2_gente.py e mundo2_bichos.py."""
import os, sys
import cv2
import numpy as np
from PIL import Image
import bichos as B, criaturas as C
from animar import eul, rx, ry, rz, val, vec, ap
from aidan import ss, uni, normais, vizinhos
from malha import Malha, grava_glb
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
GENTE, BICHOS = os.path.join(RAIZ, 'assets', 'characters', 'moradores'), os.path.join(RAIZ, 'assets', 'creatures')
T_ = lambda M: np.swapaxes(M, 1, 2)
SOLO = {}                                                     # por nome: esc (m por ponto do desenho), base (o ponto que vira a origem) e pano [(nome, pai, puxa)]

def esqueleto(nome, alt, j, p, pano=(), extra=None, chao=None, meio=None):
    """j e p nas medidas do desenho (y para baixo, positivo). pano: (nome, pai, começo, fim, mole, perna): dois ossos em fila. Tudo sai em metros, com o pé em y = 0."""
    P = lambda a: np.array([a[0], -a[1], a[2]], float); topo = min(a[1] for a in p.values()) if 'topo' not in p else p.pop('topo')[1]; chao = max(a[1] for a in p.values()) if chao is None else chao; esc = alt / (chao - topo); r = next(a for n, _, a in j if n == 'hips') if meio is None else meio; base = np.array([r[0], -chao, r[2]], float); M = lambda a: tuple((P(a) - base) * esc)
    J = [('root', None, (0., 0., 0.))] + [(n, pai, M(a)) for n, pai, a in j if n != 'root']; Q = {n: M(a) for n, a in p.items()}; Q['root'] = (0, .05, 0); PA = []
    for n, pai, a, c, mole, perna in pano: J += [(n + '1', pai, M(a)), (n + '2', n + '1', M((np.array(a) + np.array(c)) / 2))]; Q[n + '2'] = M(c); PA.append((n, pai, mole, perna))
    B.ESQ[nome] = dict(desl=(0, 0, 0), j=J, p=Q, extra={b: [(M(a), M(c)) for a, c in l] for b, l in (extra or {}).items()}); C.PECAS[nome] = dict(alt=alt, giro=0, vol=nome); SOLO[nome] = dict(esc=esc, base=base, pano=PA, alt=alt); return esc, base

def pesos(nome, p, f, fora=7.):
    """Pele pela distância por dentro do volume; p já em metros."""
    r = np.random.default_rng(1).random((len(f), 10, 2)); r = np.where(r.sum(-1, keepdims=True) > 1, 1 - r, r); T = p[f]; pts = np.vstack([(T[:, None, 0] + r[..., :1] * (T[:, None, 1] - T[:, None, 0]) + r[..., 1:] * (T[:, None, 2] - T[:, None, 0])).reshape(-1, 3), p]); velho = B.denso, B.FORA; B.denso, B.FORA = (lambda n: pts), fora; W = B.pele(nome, p, f); B.denso, B.FORA = velho; return W

# ================================================================ movimento de pessoa. Medidas para 1,75 m: cada um multiplica pela sua altura
class Gente(B.Bicho):
    def __init__(s, nome, dur, ciclo=False): super().__init__(nome, dur, ciclo); s.nome = nome; s.h = SOLO[nome]['alt'] / 1.75; s.u = s.t / s.dur; s.db = {}; s.vento = 0.; s.braco0 = {la: np.linalg.norm(s.pos['fore_' + la] - s.pos['arm_' + la]) + np.linalg.norm(s.pos['hand_' + la] - s.pos['fore_' + la]) for la in 'RL'}
    def S(s, k=1, a=0.): return np.sin(2 * np.pi * (k * s.u + a))
    def K(s, *v, em=None):
        """Chaves igualmente espaçadas (ou em `em`, de 0 a 1)."""
        em = np.linspace(0, 1, len(v)) if em is None else em; return s.k(*[(t * s.dur, x) for t, x in zip(em, v)])
    def corpo(s, x=0, y=0, z=0, incl=0, giro=0, tomba=0): s.d = np.stack([val(x, s.n), val(y, s.n), val(z, s.n)], 1) * s.h; s.r['hips'] = eul(val(incl, s.n), val(giro, s.n), val(tomba, s.n))
    def tronco(s, x=0, y=0, z=0): x, y, z = [val(a, s.n) for a in (x, y, z)]; s.gira('spine', .45 * x, .4 * y, .45 * z); s.gira('chest', .55 * x, .6 * y, .55 * z, atraso=1)
    def olha(s, x=0, y=0, z=0):
        G, _ = s.fk(); pa = s.pai['head']; alvo = eul(val(x, s.n), val(y, s.n), val(z, s.n)); s.r['head'] = T_(G[pa]) @ alvo
    def mao(s, la, X, polo=None, dedo=None, solto=0.):
        """X: lugar do punho a partir do ombro, em braços (x para fora, y para cima, z para a frente), no rumo do peito. dedo: para onde a mão aponta, na mesma conta."""
        l = 1 if la == 'L' else -1; G, P = s.fk(); R = G['chest']; f = lambda a: vec(s.k(*a) if isinstance(a, list) else a, s.n) * [l, 1, 1]; w = P['arm_' + la] + ap(R, f(X) * s.braco0[la]); kw = {}
        if dedo is not None: kw['fim'] = ap(R, uni(f(dedo)))
        s.membro('arm_' + la, 'fore_' + la, 'hand_' + la, w, polo=ap(R, f((.35, -.6, -.8) if polo is None else polo)), **kw)
    def repouso(s, k=1.):
        """Braços soltos ao lado, respirando."""
        for la, a in (('R', 0), ('L', .12)): l = 1 if la == 'L' else -1; s.gira('arm_' + la, x=1.4 * k * s.S(1, a), z=l * 1.2 * k * s.S(1, a - .1)); s.gira('fore_' + la, x=-4 - 2 * k * s.S(1, a))
    def pes(s, R=(0, 0, 0), L=(0, 0, 0), aR=0, aL=0, polo=(0, .1, 1)):
        for la, d, a in (('R', R, aR), ('L', L, aL)): D = s.dir['foot_' + la]; a = np.radians(val(a, s.n)); f = np.stack([np.full(s.n, D[0]), D[1] * np.cos(a) - D[2] * np.sin(a), D[2] * np.cos(a) + D[1] * np.sin(a)], 1); s.membro('leg_' + la, 'shin_' + la, 'foot_' + la, vec(s.pos['foot_' + la], s.n) + vec(d, s.n) * s.h, polo=polo, fim=f)
    def passo(s, meia, apoio, alto, ergue, calc=14, sola=28, x=.075):
        """No apoio o pé recua na velocidade do corpo: não escorrega. Devolve a velocidade em m/s."""
        for la, fase in (('R', 0.), ('L', .5)):
            t = (s.u + fase) % 1; no = t < apoio; k = np.clip((t - apoio) / (1 - apoio), 0, 1); z = np.where(no, meia - 2 * meia * t / apoio, -meia + 2 * meia * (k - .85 * np.sin(2 * np.pi * k) / (2 * np.pi))); rola = ss(.62, 1., t / apoio); y = np.where(no, ergue * rola, ergue * (1 - ss(0, .6, k)) + alto * np.sin(np.pi * k) ** 1.3); a = np.radians(np.where(no, -calc * (1 - ss(0, .22, t / apoio)) + sola * rola, sola * (1 - ss(.05, .55, k)) - calc * ss(.55, 1., k)))
            l = 1 if la == 'L' else -1; D = uni(np.array([s.dir['foot_' + la][0] * .3, s.dir['foot_' + la][1], max(s.dir['foot_' + la][2], .5)])); s.membro('leg_' + la, 'shin_' + la, 'foot_' + la, np.stack([np.full(s.n, x * l * s.h), s.pos['foot_' + la][1] + y * s.h, z * s.h], 1), polo=(.05 * l, .1, 1), fim=np.stack([np.full(s.n, D[0]), D[1] * np.cos(a) - D[2] * np.sin(a), D[2] * np.cos(a) + D[1] * np.sin(a)], 1))
        s.metros = 2 * meia * s.h / (apoio * s.dur); return s.metros
    def panos(s):
        """Cada tira de pano é uma mola pendurada: quer voltar ao lugar do desenho, vai atrasada e cede ao vento e à perna que passa."""
        for n, pai, mole, perna in SOLO[s.nome]['pano']:
            for b in (n + '1', n + '2'):
                pa = s.pai[b]; d = (s.pos[n + '2'] if b[-1] == '1' else s.ponta[n + '2']) - s.pos[b]; l = np.linalg.norm(d); s.r[b] = np.repeat(np.eye(3)[None], s.n, 0); G, P = s.fk(); q = ap(G[pa], d); desce = np.array([0, -l, 0.]); caimento = .55 * mole if d[1] < 0 else 0; q = q * (1 - caimento) + desce * caimento + np.array([0, .25, -1.]) * l * s.vento * mole
                if perna: la = perna; D = ap(G['leg_' + la], s.pos['shin_' + la] - s.pos['leg_' + la]); q = q + np.stack([0 * D[:, 0], 0 * D[:, 0], D[:, 2]], 1) / np.linalg.norm(s.pos['shin_' + la] - s.pos['leg_' + la]) * l * (.55 if b[-1] == '1' else .2)
                X = P[b] + uni(q) * l; w = 2 * np.pi * (2.6 - 1.5 * mole) / max(l / .35, .6) ** .5; z = .42; h = 1 / 30.; rep = 4 if s.ciclo else 1; n_ = s.n - 1 if s.ciclo else s.n; x, v = X[0].copy(), np.zeros(3); O = []
                for i in range(rep * n_):
                    alvo = X[i % n_]
                    for _ in range(4): v = v + ((alvo - x) * w * w - 2 * z * w * v) * h / 4; x = x + v * h / 4
                    O.append(x.copy())
                O = np.array(O)[-n_:]; O = np.vstack([O, O[:1]]) if s.ciclo else O; u = uni(O - P[b]); a = uni(d); g = ap(T_(G[pa]), u); e = np.cross(np.broadcast_to(a, g.shape), g); sn = np.linalg.norm(e, axis=1); ang = np.clip(np.degrees(np.arctan2(sn, g @ a)), 0, 62); from_ = np.where(sn[:, None] < 1e-6, [1., 0, 0], e); from animar import eixo; s.r[b] = eixo(uni(from_), ang)
    def fim(s):
        s.panos(); t, tr = B.Bicho.fim(s)
        for b, d in s.db.items(): d = d.copy(); d[-1] = d[0] if s.ciclo else d[-1]; tr[b] = (tr[b][0], d)
        return t, tr

def pessoa(N, jeito=None):
    """Os movimentos de todo morador. jeito: vento (o quanto o pano voa), braços presos etc. Devolve {nome: fim} e as velocidades."""
    J = dict(calma=1., passada=.30, dur_anda=.96, dur_corre=.62, prende=lambda m, nome: None, rep=lambda m: m.repouso()); J.update(jeito or {}); O, V = {}, {}; fecha = J['prende']; q = J['calma']
    def novo(nome, d, c=False): m = Gente(N, d, c); m.qual = nome; return m
    def ok(m): fecha(m, m.qual); O[m.qual] = m.fim()
    def base(m, a=1.): m.corpo(y=-.008 + .004 * m.S(max(1, round(m.dur / 3.5))) * a)
    m = novo('parado', 6., True); px = m.K(0, .016, .014, -.014, -.008, 0, em=(0, .23, .5, .7, .9, 1)); m.corpo(x=px, y=-.008 - .2 * abs(px) + .003 * m.S(2), tomba=-px * 90); m.tronco(x=1.2 * m.S(2), y=m.K(0, 3, -3, 0), z=px * 90); m.olha(x=m.K(1, 3, -1, 2, 1), y=m.K(0, 12, 10, -10, -8, 0), z=m.K(0, 2, -2, 0)); J['rep'](m); m.pes(); ok(m)
    m = novo('anda', J['dur_anda'], True); m.corpo(x=.013 * m.S(1, .02), y=-.034 + .015 * m.S(2, .12), incl=2.5, giro=6 * m.S(1, .25), tomba=2 * m.S(1, 0)); m.tronco(x=3 + 1.4 * m.S(2, .05), y=-13 * m.S(1, .23), z=-3 * m.S(1, 0)); m.olha(x=2 + 1.4 * m.S(2, .05), y=1.5 * m.S(1, .2), z=.8 * m.S(1, .06)); V['anda'] = m.passo(J['passada'], .58, .085, .04)
    for la, a in (('R', .25), ('L', .75)): w = m.S(1, a); m.gira('arm_' + la, x=-22 * w - 1, z=(-2 if la == 'R' else 2)); m.gira('fore_' + la, x=-13 - 10 * m.S(1, a - .06))
    m.vento = .10; ok(m)
    m = novo('corre', J['dur_corre'], True); m.corpo(x=.008 * m.S(1, .02), y=-.060 + .034 * m.S(2, .36), incl=8, giro=8 * m.S(1, .25), tomba=2 * m.S(1, 0)); m.tronco(x=9 + 2 * m.S(2, .1), y=-20 * m.S(1, .24)); m.olha(x=4 + 1.5 * m.S(2, .05), y=2 * m.S(1, .23)); V['corre'] = m.passo(J['passada'] * 1.02, .34, .23, .06, 6, 44)
    for la, a in (('R', .25), ('L', .75)): w = m.S(1, a); m.gira('arm_' + la, x=-44 * w + 8, z=(-8 if la == 'R' else 8)); m.gira('fore_' + la, x=-72 - 14 * m.S(1, a - .05))
    m.vento = .55; ok(m)
    m = novo('freia', .7); m.corpo(y=m.K(-.05, -.095, -.03, -.008), z=m.K(.03, .05, .01, 0), incl=m.K(7, -8, 2, 0)); m.tronco(x=m.K(8, 10, -2, 0)); m.olha(x=m.K(2, 5, -2, 0)); J['rep'](m); a = m.K(.16, .22, .06, 0); b = np.maximum(m.K(.0, .0, .04, 0), 0); m.pes(L=np.stack([0 * a, b, a], 1), aL=m.K(-14, -8, 0, 0)); ok(m)
    m = novo('ouve', 4., True); base(m); m.tronco(x=2 + 1.2 * m.S(1), y=m.K(0, 2, 0, -1, 0)); m.olha(x=m.K(3, 3, 9, 3, 8, 3, 3, em=(0, .18, .25, .33, .41, .5, 1)), y=m.K(0, -2, 3, -4, 0), z=m.K(0, 0, 5, 4, 0)); J['rep'](m); m.pes(); ok(m)
    m = novo('vira', .55); m.corpo(y=m.K(-.008, -.03, -.008), giro=m.K(0, 10, 0)); m.tronco(y=m.K(0, 9, 0)); m.olha(y=m.K(0, 18, 0), x=m.K(1, 4, 1)); J['rep'](m); a = np.maximum(m.K(0, 0, .04, 0, 0, em=(0, .08, .3, .55, 1)), 0); b = np.maximum(m.K(0, 0, .036, 0, 0, em=(0, .42, .66, .92, 1)), 0); m.pes(R=np.stack([0 * a, a, 0 * a], 1), L=np.stack([0 * b, b, 0 * b], 1)); ok(m)
    def conversa(m, a=1.): m.corpo(x=m.K(0, -.008 * a, 0), y=-.008); m.tronco(x=m.K(1, 3, -1, 1), y=m.K(0, 7 * a, -5 * a, 0)); m.olha(x=m.K(1, 6, -2, 5, 0, 1), y=m.K(0, -4 * a, 5 * a, 0), z=m.K(0, 4 * a, -3 * a, 0)); m.repouso(.6); m.pes()
    D = (.10, -.96, .10)                                                                                  # a mão caída
    m = novo('fala1', 3.6); conversa(m); m.mao('L', [(0, D), (.6, (.10, -.62, .55)), (1.1, (.42, -.36, .62)), (1.7, (.36, -.46, .60)), (2.1, (.50, -.34, .55)), (2.8, (.14, -.70, .44)), (3.6, D)], dedo=[(0, (0, -1, .1)), (.8, (.2, .1, 1)), (1.3, (.6, .3, .8)), (2.2, (.7, .25, .7)), (2.9, (.1, -.5, .8)), (3.6, (0, -1, .1))]); ok(m)
    m = novo('fala2', 3.2); conversa(m, -.8); m.mao('L', [(0, D), (.6, (.05, -.40, .60)), (1., (.0, .02, .62)), (1.3, (.0, -.06, .68)), (1.6, (.0, .03, .62)), (2.1, (.02, -.02, .62)), (2.6, (.08, -.6, .5)), (3.2, D)], polo=(.8, -.9, -.2), dedo=[(0, (0, -1, .1)), (.8, (0, .9, .5)), (2.1, (0, .95, .4)), (2.6, (.1, -.5, .8)), (3.2, (0, -1, .1))]); ok(m)
    m = novo('fala3', 3.4); conversa(m, .7); m.mao('L', [(0, D), (.5, (.05, -.6, .5)), (1., (-.52, -.26, .40)), (2.2, (-.52, -.25, .41)), (2.7, (.05, -.6, .5)), (3.4, D)], polo=(.95, -.5, -.2), dedo=[(0, (0, -1, .1)), (1., (-1, .15, .1)), (2.2, (-1, .15, .1)), (2.7, (0, -.6, .8)), (3.4, (0, -1, .1))]); ok(m)
    O['fala'] = O['fala1']
    m = novo('aponta', 2.6); o = m.K(0, .1, 1, 1, .9, 0, em=(0, .12, .34, .62, .74, 1)); m.corpo(y=-.01, giro=-5 * o, incl=2 * o, z=.012 * o); m.tronco(y=-14 * o, x=2 * o); m.olha(x=-1 * o, y=2 * o); m.repouso(.6); a = o[:, None]; m.mao('L', np.array(D) * (1 - a) + np.array([-.05, .06, .97]) * a + np.array([.3, .0, .2]) * np.sin(np.pi * a), dedo=np.array([0, -1, .1]) * (1 - a) + np.array([0, .05, 1]) * a + 1e-3); m.pes(); ok(m)
    m = novo('comemora', 1.8, True); o = .5 - .5 * np.cos(2 * np.pi * m.u); m.corpo(y=-.030 + .034 * o, x=.008 * m.S(1)); m.tronco(x=2 - 8 * o); m.olha(x=2 - 9 * o, z=3 * m.S(1)); m.repouso(.5); a = o[:, None] * J.get('festa', 1.); m.mao('L', np.array([.12, -.25, .52]) * (1 - a) + np.array([.22, .55, .45]) * a, polo=(.9, -.5, 0), dedo=(.05, 1, .15)); m.pes(); ok(m)
    m = novo('susto', 1.5); z = m.K(0, 0, -.045, -.04, -.03, em=(0, .1, .3, .6, 1)); m.corpo(y=m.K(-.008, -.045, .012, -.03, -.015, em=(0, .1, .22, .38, 1)), z=z, incl=m.K(0, 5, -7, -4, -1, em=(0, .1, .26, .5, 1))); m.tronco(x=m.K(0, 9, -11, -6, -1, em=(0, .1, .26, .5, 1))); m.olha(x=m.K(0, 8, -8, 1, 1, em=(0, .1, .26, .5, 1))); m.repouso(.4)
    for la in 'RL': m.mao(la, [(0, D), (.16, (.1, -.8, .3)), (.4, (.34, -.18, .55)), (.8, (.26, -.34, .52)), (1.5, (.14, -.80, .30))], dedo=[(0, (0, -1, .1)), (.4, (.2, .9, .4)), (.8, (.1, .7, .6)), (1.5, (0, -.8, .4))])
    m.pes(); ok(m)
    m = novo('medo', 1.6, True); tr = .7 * m.S(11); m.corpo(x=.006 * m.S(1), y=-.050 + .005 * m.S(2, .1), incl=-2); m.tronco(x=17 + tr, y=-3 * m.S(1)); m.olha(x=5 + tr, y=m.K(0, 13, -13, 0), z=tr)
    for la in 'RL': m.mao(la, np.stack([np.full(m.n, -.24), -.30 + .008 * m.S(11), np.full(m.n, .46)], 1), polo=(.7, -1, -.1), dedo=(-.5, .8, .2))
    m.pes(); ok(m)
    m = novo('triste', 5., True); m.corpo(x=-.006, y=-.014, incl=2); m.tronco(x=13 + 1.5 * m.S(2)); m.olha(x=m.K(24, 29, 21, 27, 24), y=m.K(5, 8, -7, -5, 5), z=m.K(3, 4, -3, 3)); m.repouso(.7); m.pes(); ok(m)
    m = novo('acorda', 2.2); o = m.K(1, .8, .15, 0, em=(0, .3, .75, 1)); m.corpo(y=-.008 - .02 * o, incl=3 * o); m.tronco(x=16 * o); m.olha(x=30 * o + m.K(0, 0, -5, 0), y=m.K(0, 0, 10, -8, 0)); m.repouso(.5); m.pes(); ok(m)
    return O, V

# ================================================================ do rascunho ao .glb
def folha_unica(corpo, tiras, L=1024):
    """Corpo em cima (L x L) e, embaixo, uma faixa de L/4 com as peças. tiras: {nome: imagem}. Devolve a folha e a conta de uv de cada peça."""
    B_ = L // 4 if tiras else 0; H = L + B_; I = np.zeros((H, L, 3), np.float32); I[:L] = cv2.resize(corpo.astype(np.float32), (L, L), interpolation=cv2.INTER_AREA); x = 0; conta = {'corpo': lambda u: u * [1, L / H]}
    for n, im in tiras.items(): h, w = im.shape[:2]; assert h <= B_ and x + w <= L, (n, x, w, h); I[L:L + B_, x:x + w] = cv2.resize(im.astype(np.float32), (w, B_), interpolation=cv2.INTER_NEAREST) if h != B_ else im; conta[n] = (lambda u, x=x, w=w: np.stack([(x + .75 + u[:, 0] * (w - 1.5)) / L, (L + .75 + u[:, 1] * (B_ - 1.5)) / H], 1)); x += w
    return np.clip(I, 0, 1), conta

def grava(nome, pasta, pecas, img, anims, brilho=None):
    """pecas: [(no, superficie, dict(p, n, uv, f, W, ao, traco, solto, caco, uv2))] em metros. Cada `no` vira uma malha à parte (dá para esconder), no mesmo esqueleto. brilho: o que acende (corpo.gdshader da raiva lê no alfa)."""
    E = B.ESQ[nome]; ossos = [(b, a, tuple(np.array(c, float))) for b, a, c in E['j']]; os.makedirs(pasta, exist_ok=True); al = np.full(img.shape[:2], 255, 'u1') if brilho is None else np.clip(24 + brilho * 231, 24, 255).round().astype('u1'); Image.fromarray(np.dstack([(img * 255).round().astype('u1'), al]), 'RGBA').save(os.path.join(pasta, nome + '_cor.png'), optimize=True); sup = []
    for no, r in pecas: r = acerta(r); M = Malha(ossos); M.soma(r['p'], r['f'], r['uv'], r['W'], ao=r.get('ao', 1.), traco=r.get('traco', .35), livre=r.get('solto', 0.), N=r['n']); M.c[-1][:, 3] = r.get('caco', 1.); M.uv2 = r.get('uv2'); sup.append((no, M))
    arq = os.path.join(pasta, nome + '.glb'); grava_glb(arq, sup, ossos, anims, nome=nome)
    if len(sup) > 1: separa(arq)

def acerta(r, minimo=.25):
    """Pano fino: a normal alisada às vezes aponta para o avesso, e a luz de beirada acendia a peça inteira. Esse canto ganha a normal do próprio triângulo."""
    p, f, n = r['p'], r['f'], r['n']; fn = uni(np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]])); ruim = np.einsum('ijk,ik->ij', n[f], fn) < minimo; i, c = np.where(ruim); v = f[i, c]; m = uni(uni(n[v]) * .35 + fn[i] * 1.); novo = np.arange(len(v)) + len(p); f = f.copy(); f[i, c] = novo; g = lambda a: np.concatenate([a, a[v]]) if np.ndim(a) else a
    o = {k: ({b: g(np.asarray(w)) for b, w in x.items()} if k == 'W' else x if k == 'f' else None if x is None else g(np.asarray(x))) for k, x in r.items()}; o['f'] = f; o['n'] = np.concatenate([n, m]); usa = np.zeros(len(o['p']), bool); usa[f] = True; k_ = np.cumsum(usa) - 1; h = lambda a: a[usa] if np.ndim(a) else a
    o = {k: ({b: h(w) for b, w in x.items()} if k == 'W' else x if k == 'f' or x is None else h(x)) for k, x in o.items()}; o['f'] = k_[f]; return o

def aceso(img, h0=(262, 274), h1=(312, 298), s0=(.45, .62), b0=(.52, .72)):
    """Olhos, cristal e veios roxos vivos da pintura."""
    h, s, b = [cv2.cvtColor(img.astype(np.float32), cv2.COLOR_RGB2HSV)[..., i] for i in range(3)]; return np.maximum(ss(*h0, h) * ss(*h1, h) * ss(*s0, s) * ss(*b0, b), ss(.80, .92, b) * (img[..., 2] > .92) * (h > 250) * (h < 312)).astype(np.float32)

def separa(arq):
    """Cada superfície do .glb vira um nó com o nome dela."""
    import json, struct
    b = open(arq, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); resto = b[20 + n:]; pr = j['meshes'][0]['primitives']; nomes = [j['materials'][p['material']]['name'] for p in pr]; sk = j['nodes'][0].get('skin'); j['meshes'] = [dict(name=a, primitives=[p]) for a, p in zip(nomes, pr)]; j['nodes'][0].update(name=nomes[0], mesh=0)
    for i in range(1, len(pr)): j['nodes'].append(dict(name=nomes[i], mesh=i, **({'skin': sk} if sk is not None else {}))); j['scenes'][0]['nodes'].append(len(j['nodes']) - 1)
    t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); t += b' ' * (-len(t) % 4); open(arq, 'wb').write(struct.pack('<4sII', b'glTF', 2, 20 + len(t) + len(resto)) + struct.pack('<I4s', len(t), b'JSON') + t + resto)

def oclui(p, n, f, piso=.45):
    from sakray import oclusao
    return np.clip(piso + (1 - piso) * np.clip(oclusao(p, n, p[f], 40, .30) * 1.25, 0, 1), 0, 1)

def rigida(peca, osso, conta, esc, base, traco=.35, ao=1.):
    """Peça solta (medidas do desenho) presa num osso só."""
    p = (peca['p'] - base) * esc; return dict(p=p, n=uni(peca['n']), uv=conta(peca['uv']), f=peca['f'], W={osso: np.ones(len(p))}, traco=np.full(len(p), traco), ao=np.full(len(p), ao))

def cola(*l):
    """Várias peças numa malha só."""
    ks = sorted({k for r in l for k in r['W']}); o = 0; f = []
    for r in l: f.append(r['f'] + o); o += len(r['p'])
    g = lambda k, d: np.concatenate([np.broadcast_to(r.get(k, d), len(r['p'])) for r in l]); return dict(p=np.concatenate([r['p'] for r in l]), n=np.concatenate([r['n'] for r in l]), uv=np.concatenate([r['uv'] for r in l]), f=np.concatenate(f), W={k: np.concatenate([np.broadcast_to(r['W'].get(k, 0.), len(r['p'])) for r in l]) for k in ks}, ao=g('ao', 1.), traco=g('traco', .35), solto=g('solto', 0.), caco=g('caco', 1.))

# ================================================================ conferir sem abrir o jogo
def dobra(r, nome, saida, quadro):
    t, tr = saida; E = B.ESQ[nome]; pos = {n: np.array(c, float) for n, _, c in E['j']}; G, P = {}, {}
    for n, pai, _ in E['j']:
        R, D = tr.get(n, (None, None)); R = np.eye(3) if R is None else R[quadro]; D = 0 if D is None else D[quadro]
        G[n] = R if pai is None else G[pai] @ R; P[n] = pos[n] + D if pai is None else P[pai] + G[pai] @ (pos[n] - pos[pai] + D)
    p = np.zeros_like(r['p']); n_ = np.zeros_like(p); s = np.zeros(len(p))
    for b, w in r['W'].items():
        w = np.broadcast_to(w, len(p)); a = w > 1e-4
        if a.any(): p[a] += w[a, None] * ((r['p'][a] - pos[b]) @ G[b].T + P[b]); n_[a] += w[a, None] * (r['n'][a] @ G[b].T); s[a] += w[a]
    return p / s[:, None], uni(n_)

def folha(nome, pecas, img, anims, quais, arq, giro=25, W=300, H=480, alt=None, cols=8, meio=None):
    """Uma foto por pedido (movimento, fração do tempo[, giro])."""
    from retrato import Modelo, Janela
    r = cola(*[a for _, a in pecas]); alt = alt or SOLO[nome]['alt'] * 1.25; o = []
    for q in quais:
        mv, u = q[:2]; g = q[2] if len(q) > 2 else giro; p, n = (r['p'], r['n']) if mv is None else dobra(r, nome, anims[mv], int(round(u * (len(anims[mv][0]) - 1)))); x = Modelo([('t', dict(p=p, n=n, uv=r['uv'], c=np.ones((len(p), 4)), f=r['f']))], [img.astype(np.float32)]).foto(Janela(g, 5, np.array([0, alt * .42, 0]) if meio is None else np.array(meio, float), alt, W, H)); M = x['M'][..., None]; im = np.ascontiguousarray((np.clip(np.where(M > .02, x['cor'] * (.6 + .4 * x['luz'][..., None]) * M + .74 * (1 - M), .74), 0, 1) * 255).astype('u1')); im = np.ascontiguousarray(im); cv2.putText(im, f'{mv or "repouso"} {u:.2f}', (5, 14), 0, .42, (40, 20, 60), 1, cv2.LINE_AA); o.append(im)
    while len(o) % cols: o.append(np.full_like(o[0], 188))
    Image.fromarray(np.vstack([np.hstack(o[i:i + cols]) for i in range(0, len(o), cols)])).save(arq, quality=88)
