"""Peças soltas e movimentos próprios de cada pessoa e chefe do mundo 2. Os comuns de morador estão em mundo2.pessoa."""
import cv2
import numpy as np
import mundo2 as M2
from mundo2 import Gente, eul, rx, ry, rz, ss, uni, normais, val, vec, T_, ap
from mundo2_escorpiao import fio, casca, smin, smax, cone, esculpe, ruido
from animar import eixo
A = lambda *x: np.array(x, float)

def esculpida(campo, lo, hi, tri, caixa_uv=None):
    """Uma peça de campo de distância com uv de frente (x, y) dentro da caixa."""
    v, f, n, _ = esculpe(campo, lo, hi, tri); lo, hi = A(*lo), A(*hi); uv = np.stack([(v[:, 0] - lo[0]) / (hi[0] - lo[0]), (hi[1] - v[:, 1]) / (hi[1] - lo[1])], 1); return dict(p=v, n=n, uv=np.clip(uv, .02, .98), f=f)
def osso(nome, b, pai, p, ponta): M2.B.ESQ[nome]['j'].append((b, pai, tuple(A(*p)))); M2.B.ESQ[nome]['p'][b] = tuple(A(*ponta))
def junta_de(nome, b): return A(*dict((a, c) for a, _, c in M2.B.ESQ[nome]['j'])[b])
def prega(m, b, X, R):
    """Põe o osso solto num lugar e num giro do mundo, seja quem for o pai."""
    G, P = m.fk(); pa = m.pai[b]; m.r[b] = T_(G[pa]) @ R; m.db[b] = ap(T_(G[pa]), X - P[pa]) - (m.pos[b] - m.pos[pa])
def ferro(seed=1, a=(34, 38, 60), b=(104, 112, 150), h=256, w=128): r = np.random.default_rng(seed); n = cv2.GaussianBlur(r.normal(size=(h, w)).astype(np.float32), (0, 0), 5); n = (n - n.min()) / np.ptp(n); s = cv2.GaussianBlur(r.normal(size=(h, w)).astype(np.float32), (0, 0), 1.1); s = (s - s.min()) / np.ptp(s); k = np.clip(.25 + .9 * n - .35 * (s > .62), 0, 1)[..., None]; return ((A(*a) * (1 - k) + A(*b) * k) / 255).astype(np.float32)

# ================================================================ o Capitão: pesado, de perna aberta, a lanterna numa mão e a âncora na outra
ELOS = 7
def _lampiao(corpo, L):
    """Só o vidro do lampião pode acender."""
    m = np.zeros((L, L), np.uint8); f = corpo['f'][(corpo['q'][corpo['f']][:, :, 0].max(1) < 200) & (corpo['q'][corpo['f']][:, :, 1].max(1) < 300)]; uv = corpo['uv'] * [1, 1.25]
    for t in f: cv2.fillPoly(m, [np.round(uv[t] * L).astype(np.int32)], 1)
    return m.astype(np.float32)
def cap():
    import mundo2_gente as MG
    r, corpo, img, esc, base = MG.monta('cap'); N_ = 'cap'; hR, hL = junta_de(N_, 'hand_R'), junta_de(N_, 'hand_L'); em = lambda x, y, z: (A(x, -y, z) - base) * esc
    # vara nova abaixo da mão, reta até o chão
    zR = hR[2]; vara = esculpida(lambda P: np.minimum(fio(P, [(em(152, 440, 0)[0], em(0, 440, 0)[1], zR + .02), (em(166, 1190, 0)[0], .02, zR + .02)], [.026, .021], .01), fio(P, [(em(166, 0, 0)[0], .10, zR + .02), (em(166, 0, 0)[0], .0, zR + .02)], [.040, .030], .01)), (em(152, 0, 0)[0] - .1, -.05, zR - .08), (em(166, 0, 0)[0] + .1, em(0, 425, 0)[1], zR + .12), 160)
    # âncora de 1 m pendurada na mão esquerda pela corrente
    c0 = hL + A(.03, -.17, .05); ac = c0 + A(0, -.16, 0)
    def anc(P):
        Q = P - ac; X = np.abs(Q[..., 0]); q = np.stack([X, Q[..., 1], Q[..., 2]], -1); s = np.abs(np.hypot(np.hypot(Q[..., 0], Q[..., 1] - .02) - .062, 0)); s = np.hypot(s, Q[..., 2]) - .020; s = smin(s, fio(q, [(0, -.03, 0), (0, -.68, 0)], [.036, .050], .02), .02); s = smin(s, fio(q, [(0, -.14, 0), (.20, -.13, 0)], [.030, .024], .02), .02); s = np.minimum(s, np.linalg.norm(q - A(.215, -.13, 0), axis=-1) - .038); s = smin(s, fio(q, [(0, -.71, 0), (.17, -.66, 0), (.30, -.53, 0), (.345, -.40, 0)], [.062, .052, .042, .026], .03), .03); return smin(s, fio(q, [(.365, -.335, 0), (.335, -.42, 0), (.245, -.50, 0)], [.004, .058, .012], .02), .015) - .003 * ruido(P, .04, 3)
    ancora = esculpida(anc, ac - A(.46, .84, .10), ac + A(.46, .12, .10), 620); osso(N_, 'ancora', 'root', ac, ac + A(0, -.6, 0)); pecas = [('ferro', ancora, 'ancora')]
    for i in range(ELOS):
        p = c0 + A(0, .05 - .045 * i, 0); gi = i % 2; elo = esculpida(lambda P, p=p, gi=gi: (lambda Q: np.hypot(np.hypot(np.maximum(np.abs(Q[..., 1]) - .032, 0), Q[..., 2 if gi else 0]) - .026, Q[..., 0 if gi else 2]) - .012)(P - p), p - .085, p + .085, 72); osso(N_, f'elo{i}', 'root', p, p + A(0, -.05, 0)); pecas.append(('ferro', elo, f'elo{i}'))
    im, conta = M2.folha_unica(img, dict(ferro=ferro(1, (16, 17, 30), (74, 80, 112)), vara=ferro(4, (58, 38, 34), (118, 82, 62)))); corpo['uv'] = conta['corpo'](corpo['uv']); ks = ('p', 'n', 'uv', 'f', 'W', 'ao', 'traco'); pecs = [('corpo', M2.cola({k: corpo[k] for k in ks}, M2.rigida(vara, 'hand_R', conta['vara'], 1., A(0, 0, 0), .3), *[M2.rigida(x, o, conta[t], 1., A(0, 0, 0), .4) for t, x, o in pecas]))]
    rel = np.stack([junta_de(N_, f'elo{i}') - hL for i in range(ELOS)]); O, V = {}, {}
    def novo(d, c=False): return Gente(N_, d, c)
    def ok(m, nome, voa=None, gira=None, solta=0.):
        """A âncora pendurada na mão balança com atraso; `voa`: lugar no mundo quando arremessada, e quanto disso vale (n x 4)."""
        G, X = m.fk(); mao = X['hand_L'] + ap(G['hand_L'], c0 - hL); L_ = .16; al = mao + A(0, -L_, 0); x, v = al[0].copy(), np.zeros(3); O_ = []; rep = 3 if m.ciclo else 1; w = 6.2
        for k in range(rep * m.n):
            a = mao[k % m.n]
            for _ in range(4): v = v + ((a + A(0, -L_, 0) - x) * w * w - 2.2 * v) / 120; x = x + v / 120; d = x - a; x = a + uni(d) * L_ if solta == 0 else x
            O_.append(x.copy())
        pen = np.array(O_)[-m.n:]
        if m.ciclo: f = np.linspace(0, 1, m.n)[:, None]; pen = pen + (pen[0] - pen[-1]) * f
        rum = uni(mao + 1e-6 - pen); R = eixo(uni(np.cross(np.broadcast_to(A(0, 1., 0), rum.shape), rum) + A(1e-7, 0, 0)), np.degrees(np.arccos(np.clip(rum[:, 1], -1, 1))))
        if voa is not None: k = voa[:, 3:]; pen = pen * (1 - k) + voa[:, :3] * k
        if gira is not None: R = gira @ R
        falta = np.degrees(np.arccos(np.clip((pen[:, 1] - .05) / .80, 0, 1))); falta = falta * (1 if voa is None else 1 - voa[:, 3]); R = R @ rz(falta); pen[:, 1] = np.maximum(pen[:, 1], .10)      # baixa demais, ela deita no chão
        prega(m, 'ancora', pen, R)
        for i in range(ELOS): t = (i + .5) / ELOS; q = mao * (1 - t) + pen * t; far = np.linalg.norm(pen - mao, axis=1); q[:, 1] -= np.clip(far - .3, 0, 2) * .10 * np.sin(np.pi * t); d = uni(pen - mao + 1e-6); Re = eixo(uni(np.cross(np.broadcast_to(A(0, -1., 0), d.shape), d) + A(1e-7, 0, 0)), np.degrees(np.arccos(np.clip(-d[:, 1], -1, 1)))); prega(m, f'elo{i}', q, Re)
        O[nome] = m.fim()
    def vara_(m, k=1.):
        """A mão da lanterna segura a vara em pé: o punho fica no lugar do mundo e não gira com o corpo."""
        m.membro('arm_R', 'fore_R', 'hand_R', vec(m.pos['hand_R'], m.n) + (m.d * [1, 0, 1]) * k, polo=(-.6, -1, -.5), fim=eul(np.zeros(m.n), 0, 0))
    m = novo(4.2, True); S = m.S; m.corpo(x=.010 * S(1, .2), y=-.012 + .006 * S(2), tomba=-.5 * S(1, .2)); m.tronco(x=3 + 1.6 * S(2, .05), y=3 * S(1, .3)); m.olha(x=3 + S(2), y=m.K(0, 10, 8, -10, 0)); m.gira('arm_L', x=-3 + 2 * S(2), z=3); m.gira('fore_L', x=-10 + 2 * S(2, .1)); vara_(m); m.pes(); ok(m, 'parado')
    m = novo(1.3, True); S = m.S; m.corpo(x=.030 * S(1, .02), y=-.045 + .018 * S(2, .12), incl=3, giro=6 * S(1, .25), tomba=3.5 * S(1, 0)); m.tronco(x=6 + 1.5 * S(2, .05), y=-9 * S(1, .23), z=-4 * S(1)); m.olha(x=3 + S(2), z=1.5 * S(1)); V['anda'] = m.passo(.27, .62, .085, .035); al = S(1, .20); m.membro('arm_R', 'fore_R', 'hand_R', vec(m.pos['hand_R'], m.n) + np.stack([0 * al, .10 + .06 * np.maximum(al, 0), .18 * al], 1), polo=(-.6, -1, -.5), fim=eul(7 * al, 0, 0)); m.gira('arm_L', x=-13 * S(1, .75), z=4); m.gira('fore_L', x=-14 - 6 * S(1, .7)); m.vento = .1; ok(m, 'anda')
    # golpe: a âncora sobe por cima do ombro (aviso até 0,75) e desce na frente (0,86 a 1,00)
    m = novo(2.0); e = (0, .22, .38, .45, .50, .68, 1); k = lambda *a: m.K(*a, em=e); m.corpo(y=k(-.01, -.05, -.03, -.09, -.13, -.09, -.01), z=k(0, -.08, -.10, .16, .20, .14, 0), incl=k(0, -5, -7, 8, 12, 8, 0), giro=k(0, 16, 20, -12, -18, -10, 0)); m.tronco(x=k(3, -12, -16, 22, 32, 20, 3), y=k(0, 20, 26, -14, -20, -10, 0)); m.olha(x=k(3, 0, -2, 2, 0, 2, 3), y=k(0, 4, 4, 0, 0, 0, 0)); vara_(m); D = (.10, -.96, .12); m.mao('L', [(t * 2., x) for t, x in zip(e, (D, (.40, .52, -.35), (.22, .92, -.20), (.0, .55, .80), (-.05, -.30, .92), (.05, -.60, .60), D))], polo=(.9, -.3, -.4)); al = k(0, 0, 0, 0, .10, .06, 0); m.pes(L=np.stack([0 * al, k(0, .10, .06, 0, 0, .03, 0).clip(0), k(0, .05, .10, .26, .26, .14, 0)], 1)); ch = lambda *p: np.array(p, float); voa = m.k(*[(t * 2., x) for t, x in ((0, A(.6, .6, .3, 0)), (.28, A(.70, 1.9, -.75, 0)), (.38, A(.55, 2.75, -.55, .7)), (.44, A(.30, 2.4, 1.25, .95)), (.49, A(.15, .55, 2.05, 1)), (.60, A(.15, .50, 2.05, 1)), (.74, A(.45, .7, 1.1, .4)), (1, A(.6, .6, .3, 0)))]); voa[:, 3] = np.clip(voa[:, 3], 0, 1); gi = m.K(0, -40, -120, -190, -215, -120, 0, em=e); ok(m, 'golpe', voa, rx(-gi), 1.)
    # gancho: roda a âncora ao lado, atira a 5 m (solta em 0,95; chega em 1,25) e puxa de volta
    m = novo(2.8); e = (0, .14, .30, .36, .46, .60, .82, 1); k = lambda *a: m.K(*a, em=e); m.corpo(y=k(-.01, -.03, -.05, -.05, -.05, -.07, -.03, -.01), z=k(0, -.04, -.10, .14, .14, -.04, -.04, 0), incl=k(0, -2, -5, 7, 6, -7, -3, 0), giro=k(0, 12, 20, -20, -18, 8, 4, 0)); m.tronco(x=k(3, 2, -6, 12, 10, -8, -2, 3), y=k(0, 12, 24, -24, -20, 10, 4, 0)); m.olha(x=3); vara_(m); m.mao('L', [(t * 2.8, x) for t, x in zip(e, (D, (.55, -.1, -.1), (.55, .30, -.45), (-.05, .10, .97), (-.05, .05, .95), (.25, -.25, .30), (.2, -.6, .3), D))], polo=(.9, -.4, -.4)); G, X = m.fk(); u = m.u; ro = ss(.08, .16, u) * (1 - ss(.31, .34, u)); an = 2 * np.pi * (u - .08) * 2.8 * 2.1; cir = X['hand_L'] + np.stack([.12 + 0 * u, .52 * np.cos(an), .52 * np.sin(an)], 1); t1, t2 = ss(.34, .447, u), ss(.54, .80, u); lon = np.stack([.05 + 0 * u, .45 + 1.1 * np.sin(np.pi * np.clip((u - .34) / .107, 0, 1)) * .55 + .9 * (1 - t1), .9 + 4.1 * t1], 1); lon = lon * (1 - t2[:, None]) + (X['hand_L'] + A(0, -.25, .1)) * t2[:, None]; j_ = ss(.325, .36, u)[:, None]; al = cir * (1 - j_) + lon * j_; kk = np.maximum(ro, ss(.32, .345, u)) * (1 - ss(.80, .90, u)); al = np.c_[al, kk]; m.pes(L=np.stack([0 * u, 0 * u, k(0, .05, -.05, .22, .22, .20, .08, 0)], 1)); ok(m, 'gancho', al, rx(k(0, 0, 0, -90, -90, -60, 0, 0)), 1.)
    # varre: a âncora roda numa volta larga na altura do peito (aviso até 0,75; cruza a frente de 0,86 a 1,12)
    m = novo(2.1); e = (0, .20, .36, .42, .53, .72, 1); k = lambda *a: m.K(*a, em=e); m.corpo(y=k(-.01, -.05, -.06, -.07, -.07, -.04, -.01), z=k(0, -.05, -.06, .05, .08, .04, 0), giro=k(0, 26, 32, 10, -34, -20, 0), incl=k(0, 2, 2, 3, 3, 1, 0)); m.tronco(x=k(3, 4, 4, 6, 6, 4, 3), y=k(0, 26, 32, 8, -34, -18, 0)); m.olha(x=3); vara_(m); m.mao('L', [(t * 2.1, x) for t, x in zip(e, (D, (.80, -.30, -.40), (.75, -.22, -.55), (.62, -.12, .70), (-.45, -.15, .82), (-.20, -.45, .60), D))], polo=(.9, -.5, -.3)); an = np.radians(k(100, 160, 178, 78, -62, -84, -30)); ra = k(.7, 1.1, 1.5, 2.45, 2.55, 1.5, .7); voa = np.stack([np.sin(an) * ra, k(.7, .8, .9, .75, .70, .60, .6), np.cos(an) * ra, np.clip(k(0, .5, 1, 1, 1, .7, 0), 0, 1)], 1); m.pes(L=(.03, 0, .10), R=(-.05, 0, -.06)); d_ = np.stack([np.sin(an), 0 * an, np.cos(an)], 1); ok(m, 'varre', voa, ry(np.degrees(an)) @ rx(k(0, -50, -80, -88, -88, -50, 0)), 1.)
    # estaca: ergue a vara do lampião e finca no convés em 0,95: a onda corre pelo chão
    m = novo(2.0); e = (0, .18, .40, .475, .60, 1); k = lambda *a: m.K(*a, em=e); s = k(0, .5, 1, 0, 0, 0); m.corpo(y=k(-.01, -.02, .015, -.09, -.08, -.01), incl=k(0, -2, -5, 8, 6, 0), z=k(0, -.02, -.04, .06, .06, 0)); m.tronco(x=k(3, -4, -10, 16, 13, 3), y=k(0, -6, -10, 4, 3, 0)); m.olha(x=k(3, 0, -4, 6, 6, 3)); m.membro('arm_R', 'fore_R', 'hand_R', vec(m.pos['hand_R'], m.n) + np.stack([.05 * s, .52 * s, .16 + 0 * s], 1) * [1, 1, 1] - np.stack([0 * s, 0 * s, .16 * (1 - ss(0, .2, m.u)) + .16 * ss(.7, 1, m.u)], 1), polo=(-.9, -.7, -.4), fim=eul(np.zeros(m.n), 0, 0)); m.gira('arm_L', x=-6 - 10 * s, z=6 + 14 * s); m.gira('fore_L', x=-14); m.pes(); ok(m, 'estaca')
    # lanterna: ergue a luz bem alto e segura (acende em 0,75; segura até 2,1)
    m = novo(2.8); s = m.K(0, -.10, 1.05, 1, 1, .2, 0, em=(0, .10, .27, .36, .74, .90, 1)); m.corpo(y=-.01 + .02 * s, incl=-3 * s, giro=-8 * s); m.tronco(x=3 - 10 * s, y=-12 * s); m.olha(x=3 - 12 * s, y=-6 * s); m.membro('arm_R', 'fore_R', 'hand_R', vec(m.pos['hand_R'], m.n) + np.stack([.04 * s, .62 * s, .30 * s], 1), polo=(-1, -.5, -.3), fim=eul(6 * s, 0, 0)); m.gira('arm_L', x=6 * s, z=12 * s); m.gira('fore_L', x=-14 - 10 * s); m.pes(); ok(m, 'lanterna')
    m = novo(2.4, True); S = m.S; m.corpo(x=.03 * S(1), y=-.20 + .01 * S(2), z=-.05, incl=8, tomba=3 * S(1, .1)); m.tronco(x=22 + 3 * S(1, .1), y=5 * S(1, .2), z=4 * S(1, .3)); m.olha(x=30 + 5 * S(1, .15), y=10 * S(1, .3), z=8 * S(1, .4)); vara_(m, .5); m.gira('arm_L', x=-14 + 5 * S(1), z=6); m.gira('fore_L', x=-10); m.pes(L=(.02, 0, .10)); ok(m, 'tonto')
    m = novo(.6); e = (0, .2, .5, 1); k = lambda *a: m.K(*a, em=e); m.corpo(y=k(-.01, -.04, -.05, -.01), z=k(0, -.10, -.05, 0), incl=k(0, -7, -2, 0), giro=k(0, 9, 3, 0)); m.tronco(x=k(3, -14, -2, 3), y=k(0, 12, 3, 0)); m.olha(x=k(3, -14, 6, 3), z=k(0, 9, 2, 0)); vara_(m); m.gira('arm_L', x=k(0, -18, -6, 0), z=k(3, 24, 8, 3)); m.pes(); ok(m, 'dano')
    # morre: ajoelha apoiado na vara e tomba de lado, sem virar bola
    m = novo(3.0); e = (0, .12, .34, .50, .68, .80, 1); k = lambda *a: m.K(*a, em=e); f = k(0, 0, 0, 0, .8, 1, 1); m.corpo(x=k(0, 0, .02, .04, .42, .50, .50), y=k(-.01, -.06, -.52, -.55, -.80, -.86, -.86), z=k(0, -.06, .02, .04, .05, .05, .05), incl=k(0, -6, 6, 10, 8, 6, 6), tomba=k(0, 0, 2, 4, -62, -80, -80)); m.tronco(x=k(3, -14, 18, 26, 18, 12, 12), z=k(0, 0, 0, 0, -6, -4, -4)); G, _ = m.fk(); m.gira('head', x=k(0, -14, 20, 28, 18, 14, 14), z=k(0, 0, 0, 0, -8, -6, -6)); m.gira('arm_L', x=k(0, -10, -6, -10, -30, -40, -40)); m.gira('fore_L', x=k(-8, -8, -20, -24, -30, -30, -30)); a = 1 - f; m.membro('arm_R', 'fore_R', 'hand_R', np.stack([m.pos['hand_R'][0] + .02 + f * .55, m.pos['hand_R'][1] * (1 - f) + .30 * f, m.pos['hand_R'][2] + .30 * f], 1), polo=(-.6, -1, -.5), fim=eul(12 * f, 0, -78 * f)); m.gira('leg_R', x=k(0, 2, -44, -48, -40, -36, -36)); m.gira('shin_R', x=k(0, 0, 112, 116, 84, 72, 72)); m.gira('leg_L', x=k(0, 2, -82, -84, -48, -40, -40)); m.gira('shin_L', x=k(0, 0, 86, 86, 62, 52, 52)); ok(m, 'morre', None, None, 1.)
    # senta: na cadeira do convés (assento a 0,62 m), a lanterna em pé ao lado e a âncora no colo da mão; 'levanta' sai dela
    def sentado(m, a): m.corpo(y=-.375 * a - .010, z=-.06 * a, incl=-4 * a); m.gira('leg_R', x=-80 * a, z=-9 * a); m.gira('shin_R', x=80 * a); m.gira('leg_L', x=-74 * a, z=9 * a); m.gira('shin_L', x=66 * a); m.gira('foot_L', x=10 * a)
    m = novo(5.0, True); S = m.S; sentado(m, np.ones(m.n)); m.tronco(x=9 + 1.6 * S(2, .05), y=2 * S(1, .3)); m.olha(x=m.K(17, 14, 5, 6, 17), y=m.K(0, 9, 5, -7, 0)); m.membro('arm_R', 'fore_R', 'hand_R', vec(m.pos['hand_R'] + A(-.04, 0, .10), m.n), polo=(-.8, -1, -.3), fim=eul(np.zeros(m.n), 0, 0)); m.gira('arm_L', x=-20 + S(2), z=9); m.gira('fore_L', x=-22 + S(2, .1)); ok(m, 'senta')
    m = novo(1.8); a = 1 - ss(.22, .72, m.u); sentado(m, a); m.tronco(x=m.K(9, 30, 22, 0, 3), y=0); m.olha(x=m.K(17, 4, -4, 3)); m.membro('arm_R', 'fore_R', 'hand_R', m.pos['hand_R'] + A(-.04, 0, .10) * a[:, None], polo=(-.8, -1, -.3), fim=eul(np.zeros(m.n), 0, 0)); m.gira('arm_L', x=-20 * a, z=9 * a + 3); m.gira('fore_L', x=-22 * a - 6); ok(m, 'levanta')
    luz = np.zeros(im.shape[:2], np.float32); h = cv2.cvtColor(im.astype(np.float32), cv2.COLOR_RGB2HSV); luz[:1024] = (ss(34, 40, h[:1024, :, 0]) * ss(58, 52, h[:1024, :, 0]) * ss(.30, .42, h[:1024, :, 1]) * ss(.80, .90, h[:1024, :, 2])) * _lampiao(corpo, 1024); return pecs, im, O, V, M2.BICHOS, luz

# ================================================================ o Guardião Rasgado: 4,6 m de papel velho por cima de tinta; o braço esquerdo se solta
def tinta_pagina(w=256, h=256, sem=3):
    """Página velha: escrita apagada em colunas, manchas e a beirada comida."""
    r = np.random.default_rng(sem); n = sum(cv2.GaussianBlur(r.normal(size=(h, w)).astype(np.float32), (0, 0), g) * g for g in (4, 14, 34)); n = (n - n.min()) / np.ptp(n); C = A(255, 236, 200) * (.66 + .46 * n[..., None]); I = np.zeros((h, w), np.float32)
    for x in range(26, w - 18, 34):
        y = 14; fim = h - r.integers(20, 110)
        while y < fim:
            for _ in range(3): a = x + r.integers(-8, 9); b = y + r.integers(0, 12); cv2.line(I, (int(a), int(b)), (int(a + r.integers(-8, 9)), int(b + r.integers(-3, 9))), float(r.uniform(.4, 1)), 2, cv2.LINE_AA)
            y += 19
    I = np.clip(I, 0, 1) * np.clip(1.4 - 1.5 * n, .1, .75); C = C * (1 - I[..., None]) + A(58, 40, 78) * I[..., None]; yy = np.linspace(0, 1, h)[:, None, None]; C = C * (1 - .55 * yy**2.5) + A(66, 40, 110) * .55 * yy**2.5
    for _ in range(3): cv2.circle(C, (int(r.integers(0, w)), int(r.integers(0, h))), int(r.integers(5, 16)), (74, 42, 124), -1, cv2.LINE_AA)
    return np.clip(C / 255, 0, 1).astype(np.float32)
def lencol(c, u, v, larg, alto, sem):
    """Página rasgada de duas faces: centro c, u para o lado, v para baixo."""
    r = np.random.default_rng(sem); u, v = uni(A(*u)), uni(A(*v)); n = np.cross(v, u); P, U, F = [], [], []
    for i in range(5):
        for j in range(4): t, s = i / 4, j / 3 - .5; b = 1 - .25 * t * r.random() - (.35 * r.random() if i == 4 else 0); P.append(A(*c) + u * larg * s * b + v * alto * (t * (1 + .20 * (r.random() - .5) * (i == 4))) + n * (.05 * alto * np.sin(t * 5 + sem) + .04 * alto * np.cos(s * 5))); U.append((.02 + .96 * (j / 3), .02 + .96 * t))
    for i in range(4):
        for j in range(3): a = i * 4 + j; F += [(a, a + 4, a + 1), (a + 1, a + 4, a + 5)]
    P, U, F = np.array(P), np.array(U), np.array(F); N = normais(P, F); k = len(P); return dict(p=np.concatenate([P + N * .006, P - N * .006]), n=np.concatenate([N, -N]), uv=np.concatenate([U, U]), f=np.concatenate([F, F[:, ::-1] + k]))
def gig():
    import mundo2_gente as MG
    r, corpo, img, esc, base = MG.monta('gig'); N_ = 'gig'; J = lambda b: junta_de(N_, b); p, f = corpo['p'], corpo['f']; W = corpo['W']
    # corta o antebraço esquerdo: vértices repetidos na emenda e uma bola de tinta em cada lado
    ax = uni(J('hand_L') - J('fore_L')); t = (p - J('fore_L')) @ ax; br = sum(W[b] for b in ('arm_L', 'fore_L', 'hand_L')); fora = (t > .10) & (br > .5); lado = fora[f].sum(1) >= 2; F = f * 2 + lado[:, None]; q, inv = np.unique(F, return_inverse=True); o = q // 2; s = (q % 2).astype(float); c2 = {k: (v[o] if np.ndim(v) else v) for k, v in corpo.items() if k in ('p', 'n', 'uv', 'ao', 'traco')}; W2 = {b: w[o].copy() for b, w in W.items()}
    fl, hl = W2['fore_L'], W2['hand_L']; al = sum(W2.values()); h_ = np.where(s > 0, np.clip(hl / np.maximum(hl + fl, 1e-6), 0, 1), 0)
    for b in W2: W2[b] = np.where(s > 0, 0, W2[b])
    W2['arm_L'] = W2['arm_L'] + np.where(s > 0, 0, W2['fore_L'] + W2['hand_L']); W2['fore_L'] = np.where(s > 0, 1 - h_, 0); W2['hand_L'] = np.where(s > 0, h_, 0); corpo = dict(c2, f=inv.reshape(-1, 3), W=W2)
    e0 = J('fore_L') + ax * .10; bola = lambda c, rr: esculpida(lambda P: np.linalg.norm(P - c, axis=-1) - rr - .03 * ruido(P, .12, 5), c - rr - .12, c + rr + .12, 130); tinta_ = [('tinta', bola(e0 - ax * .10, .23), 'arm_L'), ('tinta', bola(e0 + ax * .10, .20), 'fore_L')]
    # páginas soltas: tanga, capa e ombros
    em = lambda x, y: ((x - 440) * 4.6 / 1026., (1112 - y) * 4.6 / 1026.); zf = lambda x, y, tras: (lambda a: (np.percentile(p[a, 2], 3) - .03) if tras else (np.percentile(p[a, 2], 97) + .03))(np.argsort((p[:, 0] - x)**2 + (p[:, 1] - y)**2)[:60])
    PG = []
    for i, (x, y, tr, la, al_, pai) in enumerate(((330, 300, 1, .95, 1.7, 'chest'), (440, 290, 1, 1.0, 2.1, 'chest'), (550, 300, 1, .95, 1.6, 'chest'), (390, 590, 1, .85, 1.15, 'hips'), (500, 590, 1, .85, 1.2, 'hips'), (400, 610, 0, .62, .95, 'hips'), (505, 610, 0, .60, 1.05, 'hips'), (262, 330, 0, .62, .75, 'arm_R'), (628, 335, 0, .60, .7, 'arm_L'))):
        X, Y = em(x, y); c = A(X, Y, zf(X, Y, tr)); b = f'folha{i}'; osso(N_, b, pai, c, c + A(0, -.5, 0)); PG.append((b, pai, c)); tinta_.append(('pagina', lencol(c, (1 if tr else -1, 0, 0), (0, -1, -.22 if tr else .10), la, al_, 11 + i), b))
    ink = np.full((256, 128, 3), 0, np.float32); ink[:] = A(.42, .16, .86); ink *= (.6 + .8 * tinta_pagina(128, 256, 9)[..., :1]); im, conta = M2.folha_unica(img, dict(pagina=tinta_pagina(), tinta=np.clip(ink, 0, 1))); corpo['uv'] = conta['corpo'](corpo['uv']); pecs = [('corpo', M2.cola(corpo, *[M2.rigida(x, o, conta[t], 1., A(0, 0, 0), .25) for t, x, o in tinta_]))]; O, V = {}, {}; D = (.12, -.94, .22)
    def novo(d, c=False): return Gente(N_, d, c)
    def ok(m, nome, solta=None):
        if solta is not None:                                    # solta: quanto cada página já caiu (0 = no lugar, 1 = no chão), por página
            G, X = m.fk(); rg = np.random.default_rng(5)
            for i, (b, pai, c) in enumerate(PG): s = np.clip(solta(i), 0, 1); casa = X[pai] + ap(G[pai], c - m.pos[pai]); an = i * 2.4 + .5; chao = np.stack([np.full(m.n, 2.1 * np.cos(an)), np.full(m.n, .10), np.full(m.n, 1.9 * np.sin(an) + .3)], 1); k = ss(0, 1, s)[:, None]; q = casa * (1 - k) + chao * k + np.stack([.35 * np.sin(s * 9 + i), 1.5 * np.sin(np.pi * s) * (1 - .4 * s), .3 * np.cos(s * 8 + i)], 1) * np.sin(np.pi * np.clip(s, 0, 1))[:, None]; prega(m, b, q, G[pai] @ eul(-88 * ss(.3, 1, s) + 60 * np.sin(s * 11) * np.sin(np.pi * s), 120 * s * (1 if i % 2 else -1), 40 * np.sin(s * 7) * np.sin(np.pi * s)))
        else:
            for i, (b, _, _) in enumerate(PG): m.gira(b, x=(1 if i < 5 else -1) * (4 + (3 + 5 * (m.vento > 0)) * m.S(max(1, round(m.dur / 2.4)), .13 * i)), z=2 * m.S(max(1, round(m.dur / 2.4)), .2 * i))
        O[nome] = m.fim()
    def bra(m, a=1.):
        for la, f_ in (('R', 0), ('L', .15)): l = 1 if la == 'L' else -1; m.gira('arm_' + la, x=-4 + 2 * a * m.S(1, f_), z=l * (5 + 1.5 * a * m.S(1, f_ - .1))); m.gira('fore_' + la, x=-10 - 3 * a * m.S(1, f_))
    m = novo(4.8, True); S = m.S; m.corpo(x=.008 * S(1, .2), y=-.020 + .008 * S(1)); m.tronco(x=9 + 2.5 * S(1, .05), y=2 * S(1, .3)); m.olha(x=10 + 2 * S(1, .1), y=m.K(0, 9, 7, -9, 0)); bra(m); m.pes(); ok(m, 'parado')
    m = novo(1.9, True); S = m.S; m.corpo(x=.038 * S(1, .02), y=-.050 + .020 * S(2, .12), incl=4, giro=7 * S(1, .25), tomba=4 * S(1, 0)); m.tronco(x=11 + 2 * S(2, .05), y=-12 * S(1, .23), z=-5 * S(1)); m.olha(x=9 + S(2), y=2 * S(1, .2)); V['anda'] = m.passo(.23, .64, .075, .025, 8, 18, x=.115); [(m.gira('arm_' + la, x=-15 * S(1, a) - 6, z=(-7 if la == 'R' else 7)), m.gira('fore_' + la, x=-16 - 7 * S(1, a - .06))) for la, a in (('R', .25), ('L', .75))]; m.vento = .1; ok(m, 'anda')
    # soco: puxa o direito para trás (aviso até 0,95) e atravessa a frente em 1,05 a 1,18
    m = novo(2.2); e = (0, .22, .42, .48, .54, .72, 1); k = lambda *a: m.K(*a, em=e); m.corpo(y=k(-.02, -.05, -.06, -.07, -.10, -.06, -.02), z=k(0, -.06, -.09, .13, .17, .10, 0), incl=k(0, -4, -6, 8, 10, 5, 0), giro=k(0, -22, -28, 18, 26, 12, 0)); m.tronco(x=k(9, 0, -4, 18, 22, 14, 9), y=k(0, -24, -32, 24, 34, 14, 0)); m.olha(x=10, y=k(0, 8, 8, 0, 0, 0, 0)); m.mao('R', [(t * 2.2, x) for t, x in zip(e, (D, (.55, -.20, -.62), (.52, -.05, -.70), (.05, -.02, .96), (-.22, -.12, .95), (.1, -.5, .6), D))], polo=(.9, -.2, -.5), dedo=[(t * 2.2, x) for t, x in zip(e, ((0, -1, .2), (0, -.3, .9), (0, .1, 1), (0, 0, 1), (-.2, -.1, 1), (0, -.7, .6), (0, -1, .2)))]); m.gira('arm_L', x=k(-4, -16, -20, 14, 18, 6, -4), z=k(5, 14, 16, 10, 10, 6, 5)); m.gira('fore_L', x=k(-10, -40, -46, -30, -24, -16, -10)); al = k(0, 0, 0, 0, 0, 0, 0); m.pes(L=np.stack([0 * al, k(0, .06, 0, 0, 0, 0, 0).clip(0), k(0, .06, .14, .14, .14, .08, 0)], 1)); ok(m, 'soco')
    # palma: ergue os dois braços (aviso até 1,15), bate as duas mãos no chão em 1,30
    m = novo(2.9); e = (0, .20, .38, .43, .46, .66, 1); k = lambda *a: m.K(*a, em=e); m.corpo(y=k(-.02, -.05, .02, -.16, -.235, -.225, -.02), z=k(0, -.05, -.07, -.05, -.10, -.10, 0), incl=k(0, -4, -9, 20, 34, 32, 0)); m.tronco(x=k(9, -4, -16, 34, 50, 48, 9)); m.olha(x=k(10, -6, -14, 18, 24, 22, 10)); G, X = m.fk(); ch = lambda l: m.k(*[(t * 2.9, A(*x) * [l, 1, 1]) for t, x in zip(e, ((.95, 1.75, .35), (1.15, 2.9, .4), (.75, 4.65, .25), (.70, 1.7, 2.2), (.72, .42, 2.15), (.72, .42, 2.1), (.95, 1.75, .35)))])
    for la, l in (('R', -1), ('L', 1)): m.membro('arm_' + la, 'fore_' + la, 'hand_' + la, ch(l), polo=(.9 * l, -.1, -.6), fim=m.k(*[(t * 2.9, A(x[0] * l, x[1], x[2])) for t, x in zip(e, ((0, -1, .2), (.1, .3, .9), (0, .9, .5), (0, -.5, .9), (0, -.42, .9), (0, -.42, .9), (0, -1, .2)))]))
    m.pes(); ok(m, 'palma')
    def braco_solto(m, s):
        """O antebraço esquerdo sai do cotovelo e fica no chão, a 1,6 m dele. s: 0 no lugar, 1 no chão."""
        G, X = m.fk(); casa = X['fore_L']; k = ss(0, 1, s)[:, None]; q = casa * (1 - k) + A(1.95, .30, .95) * k + A(.1, .9, 0) * (np.sin(np.pi * s) * (1 - s))[:, None]; m.gira('hand_L', x=-12 * s); R0 = G['fore_L']; f = M2.eul(88 * ss(.15, .85, s), 0, 30 * ss(.2, 1, s)); prega(m, 'fore_L', q, np.where((s > 1e-4)[:, None, None], R0 @ f, R0))
    # rasga: agarra o próprio braço, urra e se parte: páginas voam, o antebraço cai em 1,0 a 1,5 s
    m = novo(2.4); e = (0, .16, .34, .44, .62, 1); k = lambda *a: m.K(*a, em=e); fim = (-.10, 4, 24, 26); m.corpo(y=k(-.02, -.07, -.08, .0, -.11, -.10), z=k(0, 0, 0, -.06, -.02, 0), incl=k(0, 5, 6, -8, 4, 4), giro=k(0, 10, 12, -10, -6, -6), tomba=k(0, 0, 0, 4, 5, 4)); m.tronco(x=k(9, 24, 27, -14, 24, 24), y=k(0, 14, 18, -22, -10, -8)); m.olha(x=k(10, 22, 24, -24, 26, 26), z=k(0, 6, 8, -8, 6, 6)); m.mao('R', [(t * 2.4, x) for t, x in zip(e, (D, (-.52, -.30, .62), (-.58, -.42, .60), (.55, -.10, .55), (.22, -.70, .42), (.18, -.80, .34)))], polo=(.9, -.6, -.1)); m.gira('arm_L', x=k(-4, -26, -28, 10, 2, 0), z=k(5, 4, 4, 34, 14, 10)); m.gira('fore_L', x=k(-10, -40, -44, -10, 0, 0)); tb = ss(.40, .62, m.u)**1.4; braco_solto(m, tb); m.pes(); ok(m, 'rasga', lambda i: (m.u - .36 - .018 * i) / .40)
    # refaz: chama tudo de volta; braço encaixa em 1,45 s
    m = novo(2.8); k = lambda *a: m.K(*a, em=(0, .18, .46, .56, .72, 1)); m.corpo(y=k(-.10, -.12, -.06, -.03, .01, -.02), incl=k(4, 6, 0, -5, -5, 0), giro=k(-6, -4, 2, 4, 0, 0), tomba=k(4, 4, 0, 0, 0, 0)); m.tronco(x=k(24, 28, 6, -6, -12, 9), y=k(-8, -6, 6, 6, 0, 0)); m.olha(x=k(26, 28, 6, -6, -14, 10), z=k(6, 4, 0, 0, 0, 0)); m.mao('R', [(t * 2.8, x) for t, x in zip((0, .18, .46, .56, .72, 1), ((.18, -.80, .34), (.30, -.62, .55), (.62, -.05, .55), (.60, .05, .50), (.62, .20, .30), D))], polo=(.9, -.6, -.1)); m.gira('arm_L', x=k(0, 0, -20, -24, -10, -4), z=k(10, 14, 34, 36, 34, 5)); m.gira('fore_L', x=k(0, 0, -30, -36, -40, -10)); braco_solto(m, 1 - ss(.24, .52, m.u)); m.pes(); ok(m, 'refaz', lambda i: 1 - (m.u - .14 - .03 * i) / .40)
    # remenda: rasga e refaz emendados num golpe só; fica exposto, sem o braço, de 1,5 a 3,6 s
    def emenda(a, b, ate):
        t, x = O[a]; n = int(np.argmin(abs(t - ate))) + 1; t2, y = O[b]; dt = t2[1] - t2[0]; O['remenda'] = (np.r_[t[:n], t[n - 1] + dt + t2], {k: (np.concatenate([x[k][0][:n], y[k][0]]), None if x[k][1] is None else np.concatenate([x[k][1][:n], y[k][1]])) for k in y})
    emenda('rasga', 'refaz', 2.2)
    # varre: o braço direito passa rente ao chão, de fora para dentro (aviso até 0,95; cruza a frente de 1,05 a 1,35)
    m = novo(2.4); e = (0, .20, .39, .47, .56, .74, 1); k = lambda *a: m.K(*a, em=e); m.corpo(y=k(-.02, -.12, -.15, -.17, -.16, -.10, -.02), z=k(0, -.04, -.05, .08, .08, .04, 0), incl=k(0, 8, 10, 22, 20, 10, 0), giro=k(0, -22, -30, 6, 30, 16, 0)); m.tronco(x=k(9, 18, 22, 34, 32, 20, 9), y=k(0, -20, -28, 8, 32, 16, 0)); m.olha(x=k(10, 4, 0, -4, 0, 6, 10), y=k(0, 14, 18, 0, -16, -6, 0))
    m.membro('arm_R', 'fore_R', 'hand_R', m.k(*[(t * 2.4, A(*x)) for t, x in zip(e, ((-.95, 1.75, .35), (-1.9, 1.35, -.1), (-2.1, 1.2, .1), (-.55, .75, 2.35), (1.35, .80, 1.95), (.5, 1.2, 1.5), (-.95, 1.75, .35)))]), polo=(-.6, .5, -.6), fim=m.k(*[(t * 2.4, A(*x)) for t, x in zip(e, ((0, -1, .2), (-.8, -.5, .1), (-.9, -.4, .3), (.3, -.3, 1), (1, -.2, .5), (.3, -.7, .6), (0, -1, .2)))])); m.gira('arm_L', x=k(-4, -10, -10, 22, 28, 10, -4), z=k(5, 12, 14, 18, 18, 10, 5)); m.gira('fore_L', x=k(-10, -26, -30, -20, -16, -12, -10)); m.vento = .15; m.pes(L=np.stack([k(.04, .04, .04, .04, .04, .04, .04) * 0, 0 * m.u, k(0, 0, .10, .14, .14, .06, 0)], 1)); ok(m, 'varre')
    # chuva: abre os braços e urra para o alto; as páginas se levantam (solta tudo em 1,0 s)
    m = novo(3.0); e = (0, .16, .32, .40, .74, 1); k = lambda *a: m.K(*a, em=e); w = k(0, 0, 0, 1, 1, 0); tr = np.sin(m.t * 38) * w; m.corpo(y=k(-.02, -.10, -.11, .01, .0, -.02), z=k(0, .02, .02, -.05, -.05, 0), incl=k(0, 8, 9, -7, -7, 0)); m.tronco(x=k(9, 26, 28, -15, -13, 9) + 1.2 * tr); m.olha(x=k(10, 20, 22, -26, -24, 10) + 2 * tr, y=1.5 * tr); [(m.gira('arm_' + la, x=k(-4, -30, -34, 6, 4, -4), z=l * k(5, 2, 0, 58, 54, 5)), m.gira('fore_' + la, x=k(-10, -56, -60, -26, -24, -10))) for la, l in (('R', -1), ('L', 1))]; m.pes()
    for i, (b, _, _) in enumerate(PG): m.gira(b, x=(1 if i < 5 else -1) * (4 + (46 + 12 * np.sin(m.t * 16 + i)) * w), z=9 * w * np.sin(m.t * 13 + 2 * i))
    O['chuva'] = m.fim()
    def ajoelha(m, a=1.):
        for la, l in (('R', -1), ('L', 1)): m.gira('leg_' + la, x=-22 * a, z=3 * l * a); m.gira('shin_' + la, x=108 * a); m.gira('foot_' + la, x=30 * a)
    m = novo(2.8, True); S = m.S; m.corpo(x=.02 * S(1), y=-.300 + .008 * S(2), incl=6, tomba=2.5 * S(1, .1)); m.tronco(x=26 + 3 * S(1, .1), y=4 * S(1, .2)); m.olha(x=34 + 5 * S(1, .15), y=9 * S(1, .3), z=7 * S(1, .4)); ajoelha(m); [(m.gira('arm_' + la, x=-34 + 3 * S(1, a), z=(-6 if la == 'R' else 6)), m.gira('fore_' + la, x=-8)) for la, a in (('R', 0), ('L', .3))]; ok(m, 'tonto')
    m = novo(.7); e = (0, .2, .5, 1); k = lambda *a: m.K(*a, em=e); m.corpo(y=k(-.02, -.03, -.04, -.02), z=k(0, -.07, -.04, 0), incl=k(0, -6, -2, 0), giro=k(0, 8, 3, 0)); m.tronco(x=k(9, -10, 2, 9), y=k(0, 12, 3, 0)); m.olha(x=k(10, -12, 6, 10), z=k(0, 9, 2, 0)); m.gira('arm_L', x=k(-4, -20, -8, -4), z=k(5, 22, 9, 5)); m.gira('arm_R', x=k(-4, -14, -6, -4), z=k(-5, -16, -8, -5)); m.gira('fore_L', x=-10); m.gira('fore_R', x=-10); m.pes(); ok(m, 'dano')
    m = novo(3.6); e = (0, .10, .28, .46, .64, .74, 1); k = lambda *a: m.K(*a, em=e); a = k(0, 0, .9, 1, .85, .7, .7); m.corpo(y=k(-.02, .0, -.27, -.30, -.52, -.60, -.60), z=k(0, -.05, 0, .02, .16, .22, .22), incl=k(0, -6, 4, 8, 58, 80, 80)); m.tronco(x=k(9, -14, 14, 26, 14, 4, 4), z=k(0, 4, -4, 3, 0, 0, 0)); m.gira('head', x=k(0, -16, 14, 24, 4, -8, -8), z=k(0, 6, -6, 6, 14, 18, 18)); ajoelha(m, a); [(m.gira('arm_' + la, x=k(-4, -18, -14, -22, -88, -112, -112), z=k(5, 26, 14, 8, 20, 26, 26) * (1 if la == 'L' else -1)), m.gira('fore_' + la, x=k(-10, -24, -16, -10, -34, -44, -44))) for la in 'RL']; braco_solto(m, ss(.30, .46, m.u)); ok(m, 'morre', lambda i: (m.u - .16 - .05 * i) / .30)
    # fios que o volume deixou entre a mão e a coxa: esticam demais quando ele abre os braços
    R_ = pecs[0][1]; F = R_['f']; le = lambda q: np.stack([np.linalg.norm(q[F[:, i]] - q[F[:, i - 1]], axis=1) for i in range(3)]).max(0); L0 = le(R_['p']); ruim = np.zeros(len(F), bool)
    for mv, q in (('chuva', .6), ('varre', .39), ('palma', .38), ('refaz', .56)): t = O[mv][0]; ruim |= le(M2.dobra(R_, N_, O[mv], int(q * (len(t) - 1)))[0]) > 2.6 * L0 + .16
    R_['f'] = F[~ruim]; print('  fios', ruim.sum())
    h = cv2.cvtColor(im.astype(np.float32), cv2.COLOR_RGB2HSV); luz = M2.aceso(im) * .8; luz[1024:] = 0; luz[1024:, 256:384] = .55; return pecs, im, O, V, M2.BICHOS, luz

# ================================================================ Dylan
def baixa_bracos(m, g):
    """O desenho tem os braços abertos: em descanso eles caem mais perto do corpo. O braço que faz o gesto fica como está."""
    so = dict(fala1='R', fala2='R', fala3='R', aponta='R', comemora='R', parado2='R', oculos='L', susto='', medo='', guarda='', saca='', embainha='', luta1='', luta2='').get(m.qual, 'RL')
    for la in so: m.r['arm_' + la] = rz(np.full(m.n, -g if la == 'L' else g)) @ m.r['arm_' + la]
def dyl():
    import mundo2_gente as MG
    prende = lambda m, nome: baixa_bracos(m, 13)
    def extra(O, V):
        m = Gente('dyl', 3.6); m.qual = 'parado2'; S = m.S; o = m.K(0, 1, 1, 1, 0, em=(0, .2, .5, .8, 1)); m.corpo(y=-.008 - .01 * o); m.tronco(x=3 * o, y=6 * o); m.olha(x=4 * o, y=14 * o, z=9 * o); m.repouso(.6); D = (.10, -.96, .10); m.mao('L', [(0, D), (.7, (.10, .34, .13)), (2.9, (.10, .35, .13)), (3.6, D)], polo=(1., -.5, 0), dedo=[(0, (0, -1, .1)), (.7, (-.45, .85, .1)), (2.9, (-.45, .85, .1)), (3.6, (0, -1, .1))]); m.pes(); prende(m, 0); O['parado2'] = m.fim()      # põe a concha no ouvido
        m = Gente('dyl', 2.6); m.qual = 'oculos'; o = m.K(0, 1, 1, .2, 0); m.corpo(y=-.008); m.tronco(x=-3 * o); m.olha(x=-6 * o, y=m.K(0, 8, -8, 0)); m.repouso(.6); m.mao('R', [(0, D), (.6, (-.14, .52, .40)), (1.9, (-.14, .53, .40)), (2.6, D)], polo=(1., -.3, 0), dedo=[(0, (0, -1, .1)), (.6, (-.6, .8, .1)), (1.9, (-.6, .8, .1)), (2.6, (0, -1, .1))]); m.pes(); prende(m, 0); O['oculos'] = m.fim()
    pecs, im, O, V = MG.morador('dyl', dict(calma=1.1, passada=.30, dur_anda=.88, dur_corre=.58, festa=1.1, prende=prende), extra); return pecs, im, O, V, M2.GENTE, None

# ================================================================ Sigrid e a katana
K0 = dict(cabo=A(.165, .975, .115), d=uni(A(.10, -.40, -.91)))    # na bainha: onde fica a guarda e para onde aponta a lâmina
def katana():
    d = K0['d']; g = K0['cabo']; lado = uni(np.cross(d, A(0, 1., 0))); fio_ = uni(np.cross(lado, d)); P0 = lambda t, h: g + d * t + fio_ * h; q = lambda P: np.stack([(P - g) @ d, (P - g) @ fio_, (P - g) @ lado], -1)
    def cx(a, b): L = np.stack([a, b]); return L.min(0) - .10, L.max(0) + .10
    arco = lambda t: .035 * (t / .70)**2
    def cab(P): Q = q(P); t = Q[..., 0]; return np.minimum(np.maximum(np.hypot(Q[..., 1], Q[..., 2] * 1.35) - .0165 - .0025 * np.cos(t * 180), np.maximum(t, -t - .25)), np.maximum(np.hypot(Q[..., 1], Q[..., 2]) - .042, np.abs(t) - .006))
    def tubo(ts, sec):
        """Seções (altura, largura) ao longo da lâmina: liso, sem degrau de grade."""
        a = np.stack([np.stack([g + d * t + fio_ * (arco(np.clip(t, 0, .7)) + h) + lado * w for h, w in c]) for t, c in zip(ts, sec)]); n, m = a.shape[:2]; f = [x for i in range(n - 1) for k in range(m) for x in ((i * m + k, i * m + (k + 1) % m, i * m + m + k), (i * m + (k + 1) % m, i * m + m + (k + 1) % m, i * m + m + k))] + [(0, k + 1, k) for k in range(1, m - 1)] + [((n - 1) * m, (n - 1) * m + k, (n - 1) * m + k + 1) for k in range(1, m - 1)]; v = a.reshape(-1, 3); f = np.array(f); N = normais(v, f); f = f if np.einsum('ij,ij->', N, v - np.repeat(a.mean(1), m, 0)) > 0 else f[:, ::-1]; return dict(p=v, f=f, n=normais(v, f))
    tl = np.r_[np.linspace(-.004, .62, 11), .665, .70]; wl = np.interp(tl, [0, .62, .665, .70], [.0165, .0145, .011, .0012]); lamina = tubo(tl, [((-w, 0), (-w * .1, .0042 * w / .016), (w, .0022 * w / .016), (w, -.0022 * w / .016), (-w * .1, -.0042 * w / .016)) for w in wl])
    c8 = [(np.cos(a), np.sin(a) * .66) for a in np.arange(8) * np.pi / 4]; tb = np.r_[.012, .03, .032, .06, .062, np.linspace(.15, .70, 8), .73]; rb = np.r_[.026, .026, .023, .023, .021, np.linspace(.021, .018, 8), .014]; bainha = tubo(tb, [[(h * w, l * w) for h, l in c8] for w in rb]); lo, hi = cx(g - d * .26, g + d * .01); r = []
    for n, s in (('lamina', lamina), ('cabo', esculpida(cab, lo, hi, 260)), ('bainha', bainha)): Q = q(s['p']); s['uv'] = np.stack([np.clip(.5 + Q[:, 1] * 9 if n != 'lamina' else .5 + (Q[:, 1] - arco(np.clip(Q[:, 0], 0, .7))) * 24, .03, .97), np.clip((Q[:, 0] + .26) / 1.0, .02, .98)], 1); r.append((n, s))
    return r
def poe_katana(m, s, X=None, D=None, F=None):
    """s: 0 na bainha, 1 na mão. X: lugar da guarda, D: rumo da lâmina, F: rumo do lado das costas da lâmina (tudo no mundo)."""
    G, P = m.fk(); s = val(s, m.n); casa = P['hips'] + ap(G['hips'], K0['cabo'] - m.pos['hips']); d0 = K0['d']; l0 = uni(np.cross(d0, A(0, 1., 0))); f0 = uni(np.cross(l0, d0)); B0 = np.stack([d0, f0, l0], 1)
    if X is None: prega(m, 'katana', casa, G['hips']); return
    D = uni(vec(D, m.n)); F = vec(F, m.n); F = uni(F - (F * D).sum(1)[:, None] * D); B1 = np.stack([D, F, np.cross(D, F)], 2); R1 = B1 @ B0.T; k = ss(0, 1, s); rel = T_(G['hips']) @ R1; from animar import fracao; prega(m, 'katana', casa * (1 - k[:, None]) + vec(X, m.n) * k[:, None], G['hips'] @ fracao(rel, k))
def sig():
    import mundo2_gente as MG
    tinta_k = np.zeros((256, 64, 3), np.float32); tinta_k[:] = A(.80, .84, .94); tinta_k[:, :26] = A(.52, .56, .78); tinta_k[:64] = A(.20, .13, .34); tinta_k[4:62:14, 10:54] = A(.62, .52, .86); tinta_k[60:72] = A(.78, .62, .30); bai_ = np.zeros((256, 64, 3), np.float32); bai_[:] = A(.13, .09, .22); bai_[:, 38:46] = A(.36, .24, .62); bai_[70:84] = A(.70, .56, .28)
    # rabo de cavalo: mechas em volta de um fio que sobe, dobra e cai pelas costas; três ossos que o vento leva
    fio_k = [A(0, 1.660, -.070), A(-.015, 1.735, -.135), A(-.035, 1.690, -.225), A(-.055, 1.540, -.265), A(-.060, 1.360, -.262), A(-.045, 1.190, -.235), A(-.030, 1.060, -.215)]
    def rabo(tr):
        rg = np.random.default_rng(8); base_ = np.array(fio_k); gr = [.034, .050, .064, .068, .058, .034, .004]
        def campo(P):
            s = fio(P, fio_k, gr)
            for i in range(9): an = i * 2.4; o_ = A(np.cos(an), .15 * np.sin(an), np.sin(an)); L_ = [c + o_ * g * .80 * (1 + .25 * np.sin(j * 1.7 + i)) for j, (c, g) in enumerate(zip(base_, gr))]; L_[-1] = base_[-1] + o_ * .030 + A(0, rg.uniform(-.05, .12), 0); s = smin(s, fio(P, L_, [.012, .017, .021, .022, .019, .011, .002]), .007)
            return s
        x = esculpida(campo, base_.min(0) - .11, base_.max(0) + .11, 900); L = 256; I = np.zeros((L, 128, 3), np.float32); u = np.linspace(0, 1, 128)[None]; y = np.linspace(0, 1, L)[:, None]; m = .5 + .5 * np.sin(u * 46 + 2.2 * np.sin(y * 5) + 1.4 * np.sin(u * 17)); I[:] = A(.105, .065, .20); I += m[..., None] ** 3 * A(.13, .08, .25) * .8; I += (np.exp(-((y - .27 - .02 * np.sin(u * 40)) / .05) ** 2) * m)[..., None] * A(.26, .20, .50); tr['rabo'] = np.clip(I, 0, 1)
        d = np.stack([np.linalg.norm(x['p'] - c, axis=1) for c in base_], 1); t = np.argmin(d, 1); b_ = base_[np.minimum(t + 1, 6)] - base_[np.maximum(t - 1, 0)]; T = t + np.einsum('ij,ij->i', x['p'] - base_[t], b_) / np.maximum((b_ ** 2).sum(1), 1e-9) * 2; T = np.clip(T / 6, 0, 1); x['uv'] = np.stack([np.clip(np.arctan2(np.abs(x['p'][:, 0] - base_[t][:, 0]), (x['p'] - base_[t]) @ A(0, .3, -1.)) / np.pi, .02, .98), .02 + .96 * T], 1)
        w1, w2, w3 = ss(.0, .16, T), ss(.36, .56, T), ss(.66, .88, T); x['W'] = dict(head=1 - w1, rabo1=w1 - w2 * w1, rabo2=w1 * w2 * (1 - w3), rabo3=w1 * w2 * w3); x['traco'] = np.full(len(x['p']), .35); x['ao'] = np.clip(.55 + .6 * np.linalg.norm(x['p'] - base_[t], axis=1) / .07, .5, 1); return x
    def pecas(esc, base, tr):
        for b, pai, i in (('rabo1', 'head', 0), ('rabo2', 'rabo1', 2), ('rabo3', 'rabo2', 4)): osso('sig', b, pai, fio_k[i], fio_k[i + 2])
        osso('sig', 'katana', 'root', K0['cabo'], K0['cabo'] + K0['d'] * .6); tr['aco'] = tinta_k; tr['bainha'] = bai_; return [('rabo', rabo(tr), dict())] + [(('bainha' if n == 'bainha' else 'aco'), x, 'hips' if n == 'bainha' else 'katana') for n, x in katana()]
    def balanca(m):
        k = max(1, round(m.dur / 2.2)); v = 1 + 6 * m.vento; f_ = 2 if m.qual in ('anda', 'corre') else k; d = np.gradient(m.d[:, 2]) * m.n / m.dur if not m.ciclo else np.zeros(m.n)
        for i, b in enumerate(('rabo1', 'rabo2', 'rabo3')): m.gira(b, x=(3 + 2.2 * i) * (m.S(f_, -.10 * i) * .5 * v + (1.6 if m.qual == 'corre' else .35 if m.qual == 'anda' else 0)) + np.clip(d * 9, -14, 14), z=(2 + 1.6 * i) * m.S(k if f_ == k else 1, -.12 * i + .2) * v * .7)
    def prende(m, nome): baixa_bracos(m, 14); balanca(m); poe_katana(m, 0.)
    def espada(m, X, D, F, s=1., esq=1.):
        """Duas mãos no cabo. X: guarda, no rumo do peito a partir do meio dele (metros)."""
        G, P = m.fk(); R = G['chest']; X = P['chest'] + ap(R, vec(X, m.n)); D = uni(ap(R, vec(D, m.n))); F = ap(R, vec(F, m.n)); G2, P2 = m.fk(); s = val(s, m.n); casa = P['hips'] + ap(G['hips'], K0['cabo'] - m.pos['hips']); kd = ss(0, 1, s)[:, None]; X_ = casa * (1 - kd) + X * kd; D_ = uni(ap(G['hips'], K0['d']) * (1 - kd) + D * kd)
        m.membro('arm_R', 'fore_R', 'hand_R', X_ - D_ * .06 - D_ * .03, polo=ap(R, vec((-.9, -.7, -.3), m.n)), fim=uni(D_ * .55 + ap(R, vec((.2, -.2, .5), m.n)) * .6)); e = val(esq, m.n)
        if e.max() > 0: r0 = P['arm_L'] + ap(R, vec((.10, -.50, .12), m.n)); m.membro('arm_L', 'fore_L', 'hand_L', r0 * (1 - e[:, None]) + (X_ - D_ * .20) * e[:, None], polo=ap(R, vec((.9, -.7, -.2), m.n)), fim=uni(D_ * .4 * e[:, None] + ap(R, vec((0, -.6, .4), m.n))))
        poe_katana(m, s, X, D, F)
    BASE_R, BASE_L = (-.03, 0, -.14), (.02, 0, .15); GX, GD, GF = A(.0, -.20, .36), A(.05, .42, .90), A(0, .9, -.42)
    def extra(O, V):
        def novo(n, d, c=False): m = Gente('sig', d, c); m.qual = n; return m
        def ok(m): balanca(m); O[m.qual] = m.fim()
        m = novo('guarda', 2.4, True); S = m.S; m.corpo(x=.008 * S(1, .2), y=-.075 + .006 * S(1), giro=-14, incl=1); m.tronco(x=5 + 1.2 * S(1, .1), y=2); m.olha(x=3, y=0); espada(m, GX + np.stack([.004 * S(1), .008 * S(1, .1), 0 * m.u], 1), GD, GF); m.pes(R=BASE_R, L=BASE_L); ok(m)
        # saca: mão no cabo, corpo baixo (aviso até 0,55), um corte só de baixo para cima e para o lado, 0,62 a 0,74
        m = novo('saca', 1.5); e = (0, .20, .37, .42, .49, .72, 1); k = lambda *a: m.K(*a, em=e); ch = lambda *a: m.k(*[(t * m.dur, A(*x)) for t, x in zip(e, a)]); m.corpo(y=k(-.01, -.13, -.15, -.12, -.11, -.09, -.075), z=k(0, -.03, -.05, .12, .16, .10, 0), giro=k(0, 22, 26, -22, -32, -22, -14), incl=k(0, 8, 9, 5, 3, 2, 1)); m.tronco(x=k(1, 13, 15, 5, 0, 3, 5), y=k(0, 18, 22, -20, -30, -10, 2)); m.olha(x=2); s = k(0, 0, 0, .75, 1, 1, 1).clip(0, 1); pre = ss(0, .16, m.u)
        espada(m, ch((.10, -.42, .20), (.10, -.42, .20), (.10, -.40, .22), (.0, -.12, .45), (-.42, .10, .36), (-.22, -.10, .38), GX), ch((-.6, .1, .8), (-.6, .1, .8), (-.6, .1, .8), (.75, .10, .65), (-.75, .42, .50), (-.3, .45, .8), GD), ch((0, 1, 0), (0, 1, 0), (0, 1, 0), (.6, .3, -.7), (.6, .5, .6), (.2, .9, -.3), GF), s, k(0, 0, 0, 0, 0, .3, 1).clip(0, 1)); m.pes(R=np.array(BASE_R) * k(0, 1.2, 1.4, 1.4, 1.4, 1.2, 1)[:, None], L=np.stack([.02 * pre, k(0, .02, .0, .03, 0, 0, 0).clip(0), k(0, .06, .08, .26, .28, .24, .15)], 1)); ok(m)
        m = novo('embainha', 1.7); e = (0, .28, .50, .74, .86, 1); k = lambda *a: m.K(*a, em=e); ch = lambda *a: m.k(*[(t * m.dur, A(*x)) for t, x in zip(e, a)]); m.corpo(y=k(-.075, -.05, -.05, -.05, -.02, -.01), giro=k(-14, 0, 10, 10, 4, 0)); m.tronco(x=k(5, 3, 8, 8, 3, 1), y=k(2, -8, 12, 12, 4, 0)); m.olha(x=k(3, 2, 8, 7, 3, 1), y=k(0, 0, 16, 12, 2, 0)); s = 1 - ss(.50, .80, m.u); fim_ = 1 - ss(.86, 1., m.u); espada(m, ch(GX, (-.32, -.05, .40), (.02, -.24, .42), (.10, -.42, .20), (.10, -.42, .20), (.10, -.42, .20)), ch(GD, (-.5, .3, .8), (.55, -.35, -.75), (.10, -.40, -.91), (.10, -.40, -.91), (.10, -.40, -.91)), ch(GF, (.3, .9, -.2), (.2, .9, -.3), (0, .9, -.4), (0, .9, -.4), (0, .9, -.4)), s, k(1, .1, 0, 0, 0, 0).clip(0, 1)); m.pes(R=np.array(BASE_R) * k(1, 1, .6, .2, 0, 0)[:, None], L=np.array(BASE_L) * k(1, 1, .6, .2, 0, 0)[:, None]); ok(m)
        # luta1: do alto, em diagonal: aviso até 0,42, corta de 0,47 a 0,58
        m = novo('luta1', 1.1); e = (0, .24, .38, .45, .53, .72, 1); k = lambda *a: m.K(*a, em=e); ch = lambda *a: m.k(*[(t * m.dur, A(*x)) for t, x in zip(e, a)]); m.corpo(y=k(-.075, -.05, -.05, -.12, -.15, -.12, -.075), z=k(0, -.05, -.07, .15, .20, .12, 0), giro=k(-14, -26, -30, 10, 18, 4, -14), incl=k(1, -3, -4, 9, 12, 6, 1)); m.tronco(x=k(5, -6, -9, 16, 22, 12, 5), y=k(2, -14, -18, 16, 22, 8, 2)); m.olha(x=2); espada(m, ch(GX, (-.06, .26, .16), (-.10, .32, .08), (.0, .10, .46), (.16, -.30, .36), (.12, -.30, .34), GX), ch(GD, (-.1, .85, -.5), (-.15, .5, -.85), (-.1, .5, .86), (.50, -.60, .62), (.4, -.3, .85), GD), ch(GF, (0, -.5, -.85), (0, -.85, -.5), (0, .86, -.5), (-.2, .62, .75), (0, .9, .3), GF)); m.pes(R=np.array(BASE_R) * 1.1, L=np.stack([.02 + 0 * m.u, k(0, .02, .05, .03, 0, 0, 0).clip(0), k(.15, .12, .16, .34, .36, .28, .15)], 1)); ok(m)
        # luta2: volta de lado, na altura do peito: aviso até 0,46, corta de 0,52 a 0,66
        m = novo('luta2', 1.2); k = lambda *a: m.K(*a, em=e); ch = lambda *a: m.k(*[(t * m.dur, A(*x)) for t, x in zip(e, a)]); m.corpo(y=k(-.075, -.10, -.11, -.10, -.10, -.09, -.075), z=k(0, -.03, -.04, .10, .13, .08, 0), giro=k(-14, 22, 28, -16, -34, -26, -14), incl=k(1, 2, 2, 4, 4, 2, 1)); m.tronco(x=k(5, 7, 7, 6, 5, 5, 5), y=k(2, 20, 26, -14, -32, -14, 2)); m.olha(x=2); espada(m, ch(GX, (.28, -.06, .24), (.32, -.04, .18), (.05, -.04, .46), (-.32, -.02, .34), (-.24, -.10, .36), GX), ch(GD, (.75, .1, -.60), (.60, .1, -.80), (.55, .02, .83), (-.85, .05, .45), (-.5, .3, .8), GD), ch(GF, (-.6, .1, -.75), (-.8, .1, -.6), (.83, .05, -.55), (.45, .1, .85), (.4, .8, .2), GF)); m.pes(R=np.array(BASE_R) * 1.1, L=np.stack([.03 + 0 * m.u, 0 * m.u, k(.15, .13, .13, .24, .26, .22, .15)], 1)); ok(m)
    pecs, im, O, V = MG.morador('sig', dict(calma=.85, passada=.31, dur_anda=1.0, dur_corre=.60, festa=.25, prende=prende), extra, pecas); return pecs, im, O, V, M2.GENTE, None
