"""Movimento de gente de verdade no corpo do Sakray: lê uma captura (BVH), acha uma passada inteira que se repete e a transfere osso a osso.
Os pés seguem o caminho real, no tamanho da perna dele, e nunca atravessam nem escorregam no chão.
Capturas: mocap.cs.cmu.edu, uso livre (créditos em docs/CREDITOS.md)."""
import re
import numpy as np
from scipy.signal import savgol_filter
from scipy.ndimage import gaussian_filter1d
import animar as A
from animar import Mov, FPS, eul, uni

U = .0254 / .45                                                        # a unidade do acervo, em metros
rot = {'X': A.rx, 'Y': A.ry, 'Z': A.rz}
DE = dict(hips='Hips', spine='Spine', chest='Spine1', neck='Neck1', head='Head', clav_L='LeftShoulder', arm_L='LeftArm', fore_L='LeftForeArm', hand_L='LeftHand', clav_R='RightShoulder', arm_R='RightArm', fore_R='RightForeArm', hand_R='RightHand', leg_L='LeftUpLeg', shin_L='LeftLeg', foot_L='LeftFoot', toe_L='LeftToeBase', leg_R='RightUpLeg', shin_R='RightLeg', foot_R='RightFoot', toe_R='RightToeBase')

def le(arq):
    """Rotação e posição de cada junta no mundo. O quadro 0 é a pessoa em T, olhando para +Z."""
    L = open(arq).read().split('\n'); nome, pai, off, can, pilha, fim = [], [], [], [], [], False
    for i, l in enumerate(L):
        w = l.split()
        if not w: continue
        if w[0] in ('ROOT', 'JOINT'): nome.append(w[1]); pai.append(pilha[-1] if pilha else -1); off.append(None); can.append([])
        elif w[0] == 'End': fim = True
        elif w[0] == '{': pilha.append(-9 if fim else len(nome) - 1)
        elif w[0] == '}':
            if pilha.pop() == -9: fim = False
        elif w[0] == 'OFFSET' and not fim: off[-1] = np.array(w[1:4], float) * U
        elif w[0] == 'CHANNELS': can[-1] = w[2:]
        elif w[0] == 'Frame' and w[1] == 'Time:': dt = float(w[2]); D = np.array([x.split() for x in L[i + 1:] if x.strip()], float); break
    G, P, c = {}, {}, 0
    for j, n in enumerate(nome):
        R = np.repeat(np.eye(3)[None], len(D), 0); t = np.repeat(off[j][None], len(D), 0)
        for q in can[j]:
            if 'position' in q: t[:, 'XYZ'.index(q[0])] += D[:, c] * U
            else: R = R @ rot[q[0]](D[:, c])
            c += 1
        if pai[j] < 0: G[n], P[n] = R, t
        else: a = nome[pai[j]]; G[n] = G[a] @ R; P[n] = P[a] + np.einsum('nij,nj->ni', G[a], t)
    for n in ('Left', 'Right'): _conserta(G, P, n)
    return dt, G, P

def _conserta(G, P, n):
    """O sensor do pé às vezes falha com o pé no ar, e o pé vira de um quadro para o outro. Refaz esses instantes entre o último quadro bom e o seguinte."""
    from scipy.spatial.transform import Rotation as Ro, Slerp
    leva = np.swapaxes(G[n + 'Foot'][:1], 1, 2) @ (P[n + 'ToeBase'] - P[n + 'Foot'])[:1, :, None]
    dedo = np.swapaxes(G[n + 'Foot'], 1, 2) @ G[n + 'ToeBase']; pe = np.swapaxes(G[n + 'Leg'], 1, 2) @ G[n + 'Foot']; rep = pe[0].T; feito = []
    for R, lim in ((pe, 58), (dedo, 62)):
        r = Ro.from_matrix(R); passo = np.degrees((r[:-1].inv() * r[1:]).magnitude()); ruim = np.degrees((r * r[0].inv()).magnitude()) > lim; ruim[1:] |= passo > 14; ruim[:-1] |= passo > 14; ruim[:2] = False
        ruim = np.convolve(ruim, np.ones(5), 'same') > 0; ruim[:2] = False; bom = np.where(~ruim)[0][1:]; i = np.arange(1, len(R)); R[1:] = Slerp(bom, r[bom])(np.clip(i, bom[0], bom[-1])).as_matrix(); feito.append(int(ruim.sum()))
    G[n + 'Foot'] = G[n + 'Leg'] @ pe; G[n + 'ToeBase'] = G[n + 'Foot'] @ dedo; P[n + 'ToeBase'] = P[n + 'Foot'] + (G[n + 'Foot'] @ leva)[..., 0]
    P[n + 'Consertos'] = feito

def passada(arq):
    """Uma passada inteira, do toque do pé direito ao toque seguinte: (início, fim, m/s, metros, erro da emenda)."""
    dt, G, P = le(arq); s = slice(1, None); q = P['Hips'][s]; d = q[-1] - q[0]; g = np.arctan2(d[0], d[2]); M = A.ry(-np.degrees(g))[0]; ch = {}
    for l, n in (('R', 'Right'), ('L', 'Left')):
        z = (P[n + 'ToeBase'][s] - q) @ M.T; y = np.minimum(P[n + 'ToeBase'][s, 1], P[n + 'Foot'][s, 1] - .05); v = np.gradient(savgol_filter((P[n + 'ToeBase'][s] @ M.T)[:, 2], 7, 2), dt); vm = np.linalg.norm(d) / (len(q) * dt)
        no = (v < .35 * vm) & (y < y.min() + .06); ch[l] = [i for i in range(2, len(no)) if no[i] and not no[i - 1] and not no[i - 2]]
    r = []
    for a in ch['R']:
        for b in ch['R']:
            if not .45 < (b - a) * dt < 1.5: continue
            e = sum(np.arccos(np.clip((np.trace(G[n][1 + a].T @ G[n][1 + b]) - 1) / 2, -1, 1)) for n in DE.values()) / len(DE); m = np.linalg.norm((q[b] - q[a])[[0, 2]]); r.append((round(float(np.degrees(e)), 1), a + 1, b + 1, round(m / ((b - a) * dt), 2), round(float(m), 2), round((b - a) * dt, 3)))
    return sorted(r), ch

def emenda(arq, dur=(.55, .95)):
    """O trecho de uma passada, em qualquer fase, que melhor emenda com ele mesmo: (início, fim, toque do pé direito, erro)."""
    dt, G, P = le(arq); r, ch = passada(arq); R = np.stack([G[v] for v in DE.values()], 1); best = (99,)
    for a in range(1, len(R)):
        for b in range(a + int(dur[0] / dt), min(len(R), a + int(dur[1] / dt))):
            c = [x + 1 for x in ch['R'] if a <= x + 1 < b]
            if len(c) != 1 or not any(a <= x + 1 < b for x in ch['L']): continue
            tr = np.einsum('jki,jki->j', R[a], R[b]); e = np.degrees(np.arccos(np.clip((tr - 1) / 2, -1, 1))).mean()
            if e < best[0]: best = (e, a, b, c[0])
    return best[1:] + (round(float(best[0]), 1),)

def transfere(E, arq, a, b, toque=None, voltas=1, largo=1.0, braco=1.0, tronco=1.0, incl=0.0, solto=1.0, jogo=None, sobe=0.0, vario=(), dedos=(26, 38, 32, 46, 18, 12, 16)):
    """A passada [a, b] do arquivo vira um ciclo do Sakray. `largo` alonga a passada; `braco` e `tronco` exageram o que a pessoa fez (1 = igual).
    `incl` inclina o corpo para a frente, em graus; `solto` é a folga do pé no chão (1.03 = 3% de deslize, que o olho não vê). `sobe` levanta o quadril (metros): na hora do empurrão a perna estica toda.
    `jogo` é a velocidade em que o jogo usa este ritmo.
    `voltas`: quantas passadas o trecho tem. `vario`: outras tomadas (arquivo, início, fim) de um mesmo corredor; a diferença entre elas entra por cima, e nenhuma passada sai igual à outra."""
    from scipy.spatial.transform import Rotation as Ro, Slerp
    def abre(arq, a, b, n, toque):
        dt, G, P = le(arq); N = b - a + 1; t = (np.linspace(0, N - 1, n) + ((toque or a) - a)) % (N - 1); rest = {k: G[v][0] for k, v in DE.items()}; d = P['Hips'][b] - P['Hips'][a]; M = A.ry(-np.degrees(np.arctan2(d[0], d[2])))[0]
        def giro(k):
            R = np.einsum('ij,njk,kl->nil', M, G[DE[k]][a:b + 1], rest[k].T); f = Ro.from_matrix(R[0] @ R[-1].T).as_rotvec(); R = Ro.from_rotvec(f[None] * np.linspace(0, 1, N)[:, None]).as_matrix() @ R      # a emenda se dilui na passada toda
            md = Ro.from_matrix(R).mean(); x = gaussian_filter1d((md.inv() * Ro.from_matrix(R[:-1])).as_rotvec(), 5.5 if k == 'hips' else 1.5, axis=0, mode='wrap'); R = (md * Ro.from_rotvec(np.concatenate([x, x[:1]]))).as_matrix()      # tira o tremido dos sensores; o quadril é o que mais treme
            return Slerp(np.arange(N), Ro.from_matrix(R))(t).as_matrix()
        dq = (P['Hips'][b] - P['Hips'][a]) @ M.T
        def lugar(v): q = P[v][a:b + 1] @ M.T; u = np.linspace(0, 1, N)[:, None]; e = q[-1] - q[0] - dq; q = q - u * (dq + e) - (P['Hips'][a] @ M.T) * [1, 0, 1]; return np.stack([np.interp(t, np.arange(N), q[:, i]) for i in range(3)], 1)
        return dt, G, P, {k: giro(k) for k in DE}, {k: lugar(v) for k, v in DE.items()}
    dt = le(arq)[0]; dur = round((b - a) * dt * FPS) / FPS; n1 = int(round(dur * FPS)) + 1; dt, G, P, D, q = abre(arq, a, b, n1, toque); f = np.fft.rfft(q['hips'][:-1, 2]); f[0] = 0; f[2 * voltas:] = 0; f = np.fft.irfft(f, n1 - 1); f = np.append(f, f[0])[:, None] * [0, 0, 1]; q = {k: x - f for k, x in q.items()}; # f: a pessoa ganhando velocidade na gravação; fica só o vai e vem do passo
    V = max(1, len(vario))
    if V > 1: D = {k: np.concatenate([x[:-1]] * V + [x[-1:]]) for k, x in D.items()}; q = {k: np.concatenate([x[:-1]] * V + [x[-1:]]) for k, x in q.items()}; dur *= V; voltas *= V
    m = Mov(E, dur, True); n = m.n; assert n == len(D['hips']), (n, len(D['hips']))
    perna = lambda f: sum(np.linalg.norm(f(x) - f(y)) for x, y in (('leg_L', 'shin_L'), ('shin_L', 'foot_L'))); k = perna(lambda x: m.pos[x]) / perna(lambda x: P[DE[x]][0])
    # direção de cada osso do braço em repouso, na pessoa e nele
    filho = dict(arm='fore', fore='hand'); alinha = {}
    for L in 'LR':
        for o, f in filho.items():
            x = uni(m.pos[f'{f}_{L}'] - m.pos[f'{o}_{L}']); y = uni(P[DE[f'{f}_{L}']][0] - P[DE[f'{o}_{L}']][0]); c = np.cross(x, y); alinha[f'{o}_{L}'] = Ro.from_rotvec(c / np.linalg.norm(c) * np.arccos(x @ y)).as_matrix()
        alinha[f'hand_{L}'] = alinha[f'fore_{L}']
    T = {o: D[o] @ alinha.get(o, np.eye(3)) for o in D}
    def mais(o, pai, v):                                                                         # exagera em volta da média, sem mudar o jeito
        R = np.swapaxes(T[pai], 1, 2) @ T[o]; md = Ro.from_matrix(R).mean().as_matrix(); x = Ro.from_matrix(md.T @ R).as_rotvec(); return md @ Ro.from_rotvec(x * v).as_matrix()
    m.r['hips'] = T['hips']; pai = dict(spine='hips', chest='spine', neck='chest', head='neck')
    for o in ('spine', 'chest'): m.r[o] = mais(o, pai[o], tronco)
    for o in ('neck', 'head'): m.r[o] = np.swapaxes(T[pai[o]], 1, 2) @ T[o]
    for L in 'LR':
        for o, p in (('clav', 'chest'), ('arm', f'clav_{L}'), ('fore', f'arm_{L}'), ('hand', f'fore_{L}')): m.r[f'{o}_{L}'] = mais(f'{o}_{L}', p, 1.0 if o == 'hand' else braco)
        m.dedos(L, dedos)
    if V > 1:
        cima = dict(pai, **{f'{o}_{L}': (p if p == 'chest' else f'{p}_{L}') for L in 'LR' for o, p in (('clav', 'chest'), ('arm', 'clav'), ('fore', 'arm'))}); tom = [abre(f, x, y, n1, z)[3] for f, x, y, z in vario]
        for o, p in cima.items():
            R = np.stack([np.swapaxes(d[p], 1, 2) @ d[o] for d in tom]); md = np.stack([Ro.from_matrix(R[:, i]).mean().as_matrix() for i in range(n1)]); x = np.stack([Ro.from_matrix(np.swapaxes(md, 1, 2) @ r).as_rotvec() for r in R]); u = np.linspace(0, 1, n1)[:, None]; fim = np.clip((u - .6) / .4, 0, 1) ** 2; ini = np.clip((.4 - u) / .4, 0, 1) ** 2; y = x.copy()
            for i in range(V): y[i] += fim * (x[(i + 1) % V][:1] - x[i][-1:]) / 2 - ini * (x[i][:1] - x[i - 1][-1:]) / 2
            x = np.concatenate([z[:-1] for z in y] + [y[0][:1]]); x = savgol_filter(np.concatenate([x[-9:-1], x, x[1:9]]), 5, 2, axis=0)[8:-8]; m.r[o] = m.r[o] @ Ro.from_rotvec(x).as_matrix()
    for o, g in (('spine', .55), ('chest', .45), ('neck', -.35), ('head', -.35)): m.r[o] = A.rx(incl * g) @ m.r[o]
    # quadril e pés no tamanho dele; `largo` abre o caminho do pé para a frente e para trás
    pel = {L: q[f'leg_{L}'] for L in 'LR'}; quad = q['hips']; cx = quad[:, 0].mean(); cz = quad[:, 2].mean(); qz = k * largo * (quad[:, 2] - cz); pes = {}; sola = {}      # qz: o corpo adianta e atrasa um pouco a cada passo, e é isso que prende o pé no chão
    for L in 'LR':
        w = np.stack([k * (q[f'foot_{L}'][:, 0] - cx), k * q[f'foot_{L}'][:, 1], k * largo * (q[f'foot_{L}'][:, 2] - cz)], 1); an = m.pos[f'foot_{L}']; tz = m.pos[f'toe_{L}']; F = T[f'foot_{L}']; B = T[f'toe_{L}']
        ap = lambda R, v: np.einsum('nij,j->ni', R, v); bola = ap(F, tz * [1, 0, 1] - an); ponta = bola + ap(B, np.array([0, 0, .075])); talao = ap(F, np.array([an[0], 0, an[2] - .055]) - an); sola[L] = w[:, 1] + np.minimum(np.minimum(bola[:, 1], ponta[:, 1]), talao[:, 1]); pes[L] = w
    for L in 'LR': baixo = np.sort(sola[L])[:max(3, n // 5)].mean(); pes[L][:, 1] -= baixo; pes[L][:, 1] += np.maximum(0, baixo - sola[L]); sola[L] = np.maximum(sola[L] - baixo, 0)
    h = m.pos['hips']; ch = np.mean([np.sort(sola[L])[0] for L in 'LR']); y = k * quad[:, 1]; m.d = np.stack([k * (quad[:, 0] - cx) - h[0], y - y.max(), qz], 1)
    # a altura do quadril é a que deixa a perna de apoio quase esticada, como na pessoa
    def falta(dy):
        m.d[:, 1] = y - y.mean() + dy; _, X = m.fk(); return max(float((np.linalg.norm(pes[L] + [0, 0, h[2]] - X[f'leg_{L}'], axis=1) / perna(lambda x: m.pos[x])).max()) for L in 'LR')
    alvo = max(float((np.linalg.norm(q[f'foot_{L}'] - pel[L], axis=1) / perna(lambda x: P[DE[x]][0])).max()) for L in 'LR'); lo, hi = -.4, .15
    for _ in range(40): mid = (lo + hi) / 2; lo, hi = (mid, hi) if falta(mid) < min(alvo, .985) else (lo, mid)
    m.d[:, 1] = y - y.mean() + lo + sobe
    for L in 'LR':
        jo = q[f'shin_{L}'] - (q[f'leg_{L}'] + q[f'foot_{L}']) / 2; dd = np.swapaxes(T[f'foot_{L}'], 1, 2) @ T[f'toe_{L}']; m.perna(L, pes[L] + [0, 0, h[2]], T[f'foot_{L}'], np.degrees(np.arctan2(dd[:, 2, 1], dd[:, 2, 2])), joelho=uni(jo + [0, 0, .02]))
    # o pé de apoio está preso no chão: ele recua, em relação ao corpo, na velocidade em que a pessoa andou
    ciclo = dur / voltas; vel = k * largo * float(np.linalg.norm((P['Hips'][b] - P['Hips'][a])[[0, 2]])) / (dur / V); patina = []
    for L in 'LR': g = np.gradient(pes[L][:, 2], dur / (n - 1)); patina += list(np.abs(g + vel)[(sola[L] < .015) & (g < 0)])
    m.metros = round(vel * ciclo * solto, 3); m.v = round(jogo or vel, 2); m.voltas = voltas
    print('  escala %.2f  passada %.2f s, %.2f m (x%d)  apoio %.2f m/s (pé desliza %.2f)  no jogo a %.2f m/s: ritmo x%.2f  quadril %.3f a %.3f' % (k, ciclo, m.metros, voltas, vel, np.median(patina), m.v, m.v / vel / solto, m.d[:, 1].min(), m.d[:, 1].max())); return m

if __name__ == '__main__':
    import sys
    for a in sys.argv[1:]: print(a.split('/')[-1], emenda(a))
