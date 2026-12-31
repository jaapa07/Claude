"""A máscara de raposa do Kellan rachando (prova para o capítulo 18): as rachaduras acendem, os cacos voam e a caveira do Copiador aparece.
uso: PASTA=<rascunho> python3 racha.py <tempos separados por vírgula, de 0 a 1> [lado]"""
import sys, os; sys.path.insert(0, '/home/user/Claude/the-magical-artist/tools/arte')
import numpy as np, cv2, copista as K, copista_pecas as Q
from copista import ss, uni, normais, E
from retrato import Modelo, Janela
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
tempos = [float(a) for a in sys.argv[1].split(',')]; W = H = int(sys.argv[2]) if len(sys.argv) > 2 else 900
def le(n): d = np.load(K.arq(f'malha_{n}.npz')); d = [d[f'arr_{i}'] for i in range(11)]; return d[:5], d[7:10], np.asarray(Image.open(K.arq(f'pele_{n}.png')).convert('RGB')).astype(np.float32) / 255
def aceso(img): h, s, b = [cv2.cvtColor(img, cv2.COLOR_RGB2HSV)[..., i] for i in range(3)]; g = ss(262, 274, h) * ss(312, 298, h) * ss(.45, .62, s) * ss(.52, .72, b); return np.maximum(g, ss(.80, .92, b) * (img[..., 2] > .92) * (h > 250))
R3 = lambda g: np.repeat(g[..., None], 3, 2)

# ---------------- Kellan sem a pele do rosto, e a caveira no lugar dela
r, (vm, fi, uv), pk = le('kellan'); v, f, q, n, k = r; ALVO = np.array([429., -121.])
pol = [(388, 113), (468, 113), (468, 140), (458, 160), (430, 178), (404, 162), (392, 140)]; pele = E.cv2_dentro(pol, q) & (k == 1) & (v[:, 2] > 62); fk = fi[~pele[vm[fi]].any(1)]
rc, (vc, fc, uc), pc = le('copiador'); w, _, qc, nc, kc = rc; cav = E.cv2_dentro([(388, 164), (400, 150), (438, 150), (450, 164), (453, 184), (446, 206), (436, 224), (428, 234), (409, 234), (401, 224), (391, 206), (385, 184)], qc) & (kc == 1); z = w[cav, 2]; cav &= (w[:, 2] > np.percentile(z, 97) - 46) & (nc[:, 2] > -.2); f_c = fc[cav[vc[fc]].all(1)]
m = w[vc].copy(); m[:, 0] = (m[:, 0] - 418.7) * .95 + ALVO[0]; m[:, 1] = (m[:, 1] + 178) * .92 + ALVO[1]; m[:, 2] = (m[:, 2] - np.percentile(w[cav, 2], 98)) * .95 + 137
yy, xx = np.mgrid[-1:1:14j, -1:1:14j]; fun = np.stack([ALVO[0] + xx * 39, -128 - yy * 46, 92 - 34 * (xx ** 2 + .6 * yy ** 2)], -1); fp, _, ff = Q.grade(fun, 0, 0, 1, 1); ff = ff if normais(fp, ff)[:, 2].mean() > 0 else ff[:, ::-1]

# ---------------- a máscara em cacos
Q.np  # a mesma forma da máscara, com a grade bem mais fina
fonte = open(Q.__file__).read(); a = fonte.index('def mascara('); b = fonte.index('def tinta_mascara('); g_ = dict(Q.__dict__); exec(fonte[a:b].replace('np.pi, 49)', 'np.pi, 241)').replace('1, 15)', '1, 90)').replace('n0 - 49', 'n0 - 241').replace('m = 49', 'm = 241').replace('return junta(l)', 'return l'), g_); L = g_['mascara'](True)
MP, MU, MF = L[0]; rg = np.random.default_rng(12); sem = np.c_[rg.uniform(-40, 40, 400), rg.uniform(-40, 54, 400)]; ok = []
for s in sem:
    if all(np.hypot(*(s - o)) > 10.5 for o in ok) and (s[0] / 43) ** 2 + (s[1] / 54) ** 2 < 1.: ok.append(s)
S = np.array(ok); ORI = np.array([19., -4.])                                    # a primeira rachadura nasce no olho
ru = [cv2.GaussianBlur(np.random.default_rng(i).normal(size=(256, 256)).astype(np.float32), (0, 0), 7) for i in (3, 4)]; ru = [a / a.std() * 2.3 for a in ru]
def torto(xy): c = np.clip((xy + 60) / 125 * 255, 0, 255); return xy + np.stack([nd.map_coordinates(a, [c[..., 1], c[..., 0]], order=1) for a in ru], -1)
T = cKDTree(S); rel = lambda p: np.c_[p[:, 0] - Q.CX, -p[:, 1] - 126]; cel = T.query(torto(rel(MP[MF].mean(1))))[1]; ordem = np.hypot(*(S - ORI).T); solta = .40 + .30 * ordem / ordem.max() + rg.uniform(-.02, .02, len(S))
cacos = []
for c in range(len(S)):
    F = MF[cel == c]
    if not len(F): continue
    u, i = np.unique(F, return_inverse=True); i = i.reshape(-1, 3); p = MP[u]; no = normais(p, i); e = np.concatenate([i[:, [0, 1]], i[:, [1, 2]], i[:, [2, 0]]]); ch = {tuple(x) for x in e}; bo = np.array([x for x in ch if (x[1], x[0]) not in ch]); N = len(p); tr = p - [0, 0, 4.]; lado = np.concatenate([np.stack([bo[:, 1], bo[:, 0], bo[:, 0] + N], 1), np.stack([bo[:, 1], bo[:, 0] + N, bo[:, 1] + N], 1)]) + 2 * N
    P = np.concatenate([p, tr, p, tr]); G = np.concatenate([i, i[:, ::-1] + N, lado]); U = np.concatenate([MU[u], np.full((N, 2), .985), np.full((2 * N, 2), .985)]); NO = np.concatenate([no, -no, normais(P, G)[2 * N:]]); d = uni(np.array([p[:, 0].mean() - Q.CX, p[:, 1].mean() + 126, 34.])); cacos.append((P, NO, U, G, p.mean(0), d * rg.uniform(120, 230) + [0, 60, 60], uni(rg.normal(size=3)), rg.uniform(3, 9), solta[c]))
for s in (0, 1):                                                                # as duas orelhas
    l = L[3 + 4 * s:7 + 4 * s]; o = Q.junta(l); cacos.append((o['p'], o['n'], o['uv'], o['f'], o['p'].mean(0), np.array([(-1, 1)[s] * 130., 150, 60]), uni(np.array([.3, 1, (-1, 1)[s]])), 4., .66 + .03 * s))
TM, GM = Q.tinta_mascara('raposa'); n_ = len(TM); yy, xx = np.mgrid[0:n_, 0:n_] / n_ * Q.TS; X = np.stack([xx + Q.TX - Q.CX, yy + Q.TY - 126], -1); dd, _ = T.query(torto(X), k=2, workers=4); fenda = dd[..., 1] - dd[..., 0]; daqui = np.hypot(X[..., 0] - ORI[0], X[..., 1] - ORI[1]) + ru[0][:1, :1] * 0
dentro = np.zeros((n_, n_), np.float32); cv2.ellipse(dentro, (int((Q.CX - Q.TX) / Q.TS * n_), int((128 - Q.TY) / Q.TS * n_)), (int(42 / Q.TS * n_), int(55 / Q.TS * n_)), 0, 0, 360, 1., -1); corda = Q.cordao(v, k)

def quadro(t):
    ra = 100 * ss(.04, .40, t) ** 1.3; viva = ss(ra, ra - 14, daqui) * dentro; risco = ss(1.1, .25, fenda) * viva; luz = ss(1.5, .1, fenda) * viva * (.55 + .45 * ss(.25, .5, t)); tm = TM * (1 - .9 * risco[..., None]); gota = np.zeros((n_, n_), np.float32); px = n_ / Q.TS
    for x, y0, c, w_ in ((-22, -3, 34, 1.5), (-15, -2, 20, 1.), (15, -2, 27, 1.2), (21, -3, 44, 1.7), (26, -4, 16, .9), (0, 21, 24, 1.)):
        y = y0 + c * ss(.10, .46, t); x_ = int((x + Q.CX - Q.TX) * px)
        if t > .11: cv2.line(gota, (x_, int((y0 + 126 - Q.TY) * px)), (x_, int((y + 126 - Q.TY) * px)), 1., max(1, int(w_ * px)), cv2.LINE_AA); cv2.circle(gota, (x_, int((y + 126 - Q.TY) * px)), int(w_ * 1.05 * px), 1., -1, cv2.LINE_AA)
    tm = tm * (1 - gota[..., None]) + np.array([.07, .04, .13]) * gota[..., None]; gm = np.clip(np.maximum(GM * (1 + t), luz), 0, 1); tm = tm * (1 - luz[..., None] * .7) + np.array([.80, .48, 1.]) * luz[..., None] * .7
    P, N, U, G, b = [], [], [], [], 0
    for p, no, u, g, c, vel, eixo, w_, s in cacos:
        a = max(0., (t - s) / .55); x = p; m_ = no
        if a > .75: continue
        if a > 0: an = a * w_; M, _ = cv2.Rodrigues(eixo * an); x = (p - c) @ M.T * (1 - ss(.45, .75, a) * .6) + c + vel * a - np.array([0, 420, 0]) * a * a; m_ = no @ M.T
        elif t > .3: x = p + (c - [Q.CX, -126, 100]) * .035 * ss(.3, .42, t)                                # antes de voar, os cacos se afastam um pouco
        P.append(x); N.append(m_); U.append(u); G.append(g + b); b += len(p)
    um = lambda n: np.ones((n, 4)); tr = np.random.default_rng(int(t * 1000)).normal(size=2) * .9 * ss(.2, .4, t) * ss(.75, .5, t); pt = [('k', dict(p=v[vm], n=n[vm], uv=uv, c=um(len(vm)), f=fk)), ('c', dict(p=m - [0, 0, 26 * ss(.52, .42, t)], n=nc[vc], uv=uc, c=um(len(vc)), f=f_c)), ('f', dict(p=fp, n=normais(fp, ff), uv=np.full((len(fp), 2), .5), c=um(len(fp)), f=ff))]; tx = [(pk, np.zeros((8, 8), np.float32)), (pc, aceso(pc)), (np.full((8, 8, 3), (.05, .03, .09), np.float32), np.zeros((8, 8), np.float32))]
    if P: pt.append(('m', dict(p=np.concatenate(P), n=np.concatenate(N), uv=np.concatenate(U), c=um(b), f=np.concatenate(G)))); tx.append((tm.astype(np.float32), gm.astype(np.float32)))
    if t < .56: pt.append(('l', dict(p=corda['p'], n=corda['n'], uv=corda['uv'], c=um(len(corda['p'])), f=corda['f']))); tx.append((np.full((8, 8, 3), (.60, .10, .14), np.float32), np.zeros((8, 8), np.float32)))
    j = Janela(16 - 22 * ss(0, 1, t), 4, np.array([427. + tr[0], -122. + tr[1], 75.]), 238 - 34 * ss(.1, .9, t), W, H); x = Modelo(pt, [a[0] for a in tx]).foto(j); e = Modelo(pt, [R3(a[1]) for a in tx]).foto(j)['cor'][..., :1]; M = x['M'][..., None]; l = np.clip(x['n'][..., :1] * .35 + x['n'][..., 1:2] * .45 + x['n'][..., 2:3] * .5, 0, 1); esc = 1 - .38 * ss(.3, .6, t); y = np.linspace(0, 1, H)[:, None, None]
    bg = np.ones((H, W, 1)) * ((1 - y) * np.array([.16, .13, .27]) + y * np.array([.52, .40, .42])) * esc; bo = np.clip(1 - x['n'][..., 2:3], 0, 1) ** 3 * np.array([.42, .24, .75]) * (.5 + .6 * ss(.3, .6, t)); o = bg * (1 - M) + x['cor'] * (.62 + .55 * l) * (1 - e) * (esc * .75 + .25) + x['cor'].clip(.1) * e * 1.15 + bo * M * (M > .5); h_ = (e * np.array([.62, .25, 1.])).astype(np.float32); es = W / 900
    o = o + sum(cv2.GaussianBlur(h_, (0, 0), s_ * es) * p_ for s_, p_ in ((5, .6), (18, .8), (55, .9))) * (.8 + .5 * ss(.3, .9, t)) + np.array([.55, .35, .9]) * .55 * np.exp(-((t - .43) / .022) ** 2)
    os.makedirs('racha', exist_ok=True); cv2.imwrite(f'racha/{int(round(t * 1000)):04d}.png', (np.clip(o, 0, 1)[..., ::-1] * 255).astype('u1'))
for t in tempos: quadro(t)
