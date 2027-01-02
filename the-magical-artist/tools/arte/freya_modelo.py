"""A raposa de nove caudas a partir do modelo pronto do autor: a malha e a pintura são dele. Entram as regiões, os cortes onde o pano estava colado, os pesos, as caudas com ossos, a nona cauda e os retoques das manchas.
uso: PASTA=<pasta com autor/freya.glb> python3 freya_modelo.py [grava] [foto]      depois: leve.py --sombra e --lod"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import autor as A_, gente_autor as GA
from autor import ss, uni, topo, vizin, regioes, corfaces, normais_de, tampa, solda_cantos
A = lambda *x: np.array(x, float); ALT, DZ = 1.85, .15
TR, CB, SA, MR, ML, BR, BL, CA = range(8)                              # tronco, cabelo e cabeça, saia, mangas, pernas, caudas
CAUDA = dict(b=[(0, 1.28, -.08), (.10, 1.36, -.20), (.24, 1.50, -.33), (.31, 1.62, -.33), (.40, 1.71, -.30)], d=[(0, 1.27, -.08), (.15, 1.28, -.20), (.38, 1.33, -.32), (.52, 1.42, -.30), (.63, 1.47, -.27)],
             f=[(0, 1.25, -.08), (.15, 1.18, -.18), (.38, 1.08, -.30), (.52, 1.12, -.27), (.63, 1.21, -.24)], h=[(0, 1.23, -.08), (.12, 1.05, -.14), (.33, .85, -.28), (.50, .75, -.29), (.56, .62, -.28)])
CAUDA = {k: np.array(v, float) for k, v in CAUDA.items()}; CAUDA.update({b: CAUDA[a] * [-1, 1, 1] for a, b in zip('bdfh', 'cegi')})       # b d f h de um lado, c e g i do outro, a no meio

def perto(p, pts):
    """Distância ao fio e lugar nele (0 na raiz, 1 na ponta)."""
    l = np.linalg.norm(np.diff(pts, axis=0), axis=1); s0 = np.r_[0, np.cumsum(l)]; D, T = np.full(len(p), 9.), np.zeros(len(p))
    for i in range(len(l)):
        a, b = pts[i], pts[i + 1]; u = ((p - a) @ (b - a) / l[i]**2).clip(0, 1); d = np.linalg.norm(p - a - u[:, None] * (b - a), axis=1); k = d < D; D[k] = d[k]; T[k] = ((s0[i] + u * l[i]) / s0[-1])[k]
    return D, T

def rotula():
    P, N, U, F, img = A_.le('freya', ALT); P = P - [0, 0, DZ]; im = cv2.resize(img, (1024, 1024), interpolation=cv2.INTER_AREA); Pw, G = topo(P, F); C = corfaces(im, U, F); m = Pw[G].mean(1); x, y, z = m.T; ax = np.abs(x); r, g, b = (C / 255).T
    claro = np.minimum(r, g) > .58; azul = (b > r + .16) & ~claro; verm = r > b + .18; I = lambda ys, v: np.interp(y, ys, v)
    s = {BR: (y < .5) & (x < 0) & (np.hypot(ax - I([.05, .3, .5], [.235, .212, .172]), z + .055) < .075) | (y < .2), CA: (z < -.205) & (y > .6) & claro, CB: (y > 1.62) | (y > 1.03) & (y < 1.28) & (z > -.175) & (z < -.09) & (ax > .17) & claro | (y > 1.3) & (y < 1.5) & (z > -.18) & (z < -.105) & (ax > .05) & claro,
         MR: (y < 1.39) & (y > .74) & (ax > I([.74, .8, .9, 1., 1.1, 1.2, 1.27, 1.36], [.315, .30, .285, .262, .20, .15, .135, .117])) & (z > -.09) & ~((y > 1.19) & verm) & ~((y < .86) & (z > .03)), SA: azul & (y < .72) | (y < 1.1) & (ax < .15) & (z > -.16) | azul & (y < 1.1) & (ax < .17) | (y < .6) & (ax > .28), TR: (y > 1.12) & (y < 1.54) & (ax < .09) & (z > -.07)}
    s[BL] = s[BR] & (x > 0); s[BR] &= x < 0; s[ML] = s[MR] & (x > 0); s[MR] &= x < 0; q = np.zeros(len(F), bool)
    for k in (BR, BL, CA, MR, ML, CB, TR, SA): s[k] = s[k] & ~q; q |= s[k]
    lab = regioes(Pw, G, C, s, kc=4., kd=18.); a, b_, _ = vizin(G)
    for _ in range(3):
        k = lab[a] == lab[b_]; _, c = connected_components(coo_matrix((np.ones(k.sum()), (a[k], b_[k])), (len(G),) * 2), False); t = np.bincount(c)
        for i in np.where(t < 22)[0]:
            f = np.where(c == i)[0]; w = np.isin(a, f) ^ np.isin(b_, f); v = np.r_[a[w], b_[w]]; v = v[~np.isin(v, f)]
            if len(v): lab[f] = np.bincount(lab[v]).argmax()
    bx = I([.66, .72, .80, .90, 1.0, 1.12], [.290, .278, .245, .212, .196, .185]); aba = (ax > bx) & (y > .66) & (y < 1.13) & (z < -.03) & (z > -.172) & ~np.isin(lab, (CA, CB)) & (ax < I([.66, .8, .9, 1.13], [.35, .36, .45, .45])); lab[aba & (x < 0)] = MR; lab[aba & (x > 0)] = ML      # a aba de trás da manga, que desce encostada na saia
    lab[np.isin(lab, (MR, ML)) & (y < np.interp(z, [-.175, -.091, -.012, .05], [.640, .775, .860, .930])) & ~(verm & (r > .3)) & ~(aba & (z < -.098) & (y > .655) & (b > .47))] = SA; lab[np.isin(lab, (MR, ML)) & verm & (y > 1.19) & (y < 1.34)] = TR
    lab[(lab == CB) & ((y < 1.04) | (y < 1.16) & ((z < -.162) | (ax < .20)) | (y >= 1.12) & (y < 1.37) & (ax < I([1.12, 1.2, 1.27, 1.35, 1.37], [.20, .165, .115, .05, .03])))] = CA; lab[(lab == TR) & claro & (z < -.070) & (y > 1.13) & (y < 1.34) & ~((y > 1.285) & (ax < .05))] = CA      # a raiz das caudas
    lab[np.isin(lab, (MR, ML)) & (y < .735) & ((z > -.128) | (y < .60) | (ax > .352))] = SA
    fora = np.isin(lab, (SA, TR)) & ~verm & (y > .745) & (y < 1.27) & (z > -.21) & (z < .075) & (ax > I([.745, .80, .90, 1.0, 1.1, 1.18, 1.27], [.345, .305, .258, .222, .188, .165, .150])); lab[fora & (x < 0)] = MR; lab[fora & (x > 0)] = ML      # lascas da manga que ficaram do lado da saia
    return P, N, U, F, Pw, G, C, m, lab, img

# ================================================================ juntas, em metros
DIAG = dict(FR=(-1, 1), FL=(1, 1), BR=(-1, -1), BL=(1, -1)); CINT = 1.08
GA.FICHA['fre'] = GA.par(arq='freya', sai='freya', alt=ALT, abre=3., pe=-.085, anda_x=.095, hips=(0, 1.060, .0), spine=(0, 1.170, .005), chest=(0, 1.290, .005), head=(0, 1.560, -.005), topo=(0, 1.78, 0),
    arm=(.140, 1.435, -.030), fore=(.218, 1.205, -.030), hand=(.318, 1.060, .008), dedo=(.385, .930, .020), leg=(.100, .985, -.010), shin=(.160, .540, -.030), foot=(.222, .130, -.075), ponta=(.235, .030, .060),
    olhos=[(-.0420, 1.639, .0205, .0118), (.0385, 1.641, .0205, .0118)], boca=(.0022, 1.5885, .0165), risco=.0023, rosto=(-.085, .085, 1.530, 1.71), zrosto=.01, dpele=.04, cilio=3.5, em_volta=True)
MANGA = (A(.290, 1.110, -.030), A(.300, .760, -.060)); JUBA = (A(0, 1.57, -.10), A(0, 1.33, -.14), A(0, 1.06, -.14))
def nona(P, G, UV, NC, dono):
    """A cauda do meio: a do alto de um lado, com a pintura dela, endireitada, um pouco mais para trás e mais curta."""
    f = dono == 'b'; v, g = np.unique(G[f], return_inverse=True); g = g.reshape(-1, 3); o = CAUDA['b'][0]; a, t = np.radians(38.), np.radians(13.); Z = np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]); X = np.array([[1, 0, 0], [0, np.cos(t), np.sin(t)], [0, -np.sin(t), np.cos(t)]]); R = X @ Z
    T = perto(P[v], CAUDA['b'])[1]; q = (P[v] - o) @ R.T * .93; q[:, 0] -= .020 * ss(.2, .6, T); q += o + A(0, 0, -.012); return q, g, UV[f], NC[f] @ R.T, T

def prepara():
    P0, N0, U, F, P, G, C, m, lab, img = rotula(); lab0 = lab.copy(); UV, NC = U[F], uni(N0[F]); parte = np.select([lab == MR, lab == ML, lab == CB, lab == CA], [1, 2, 3, 4], 0)
    # de quem é cada triângulo de cauda
    nomes = sorted(CAUDA); D = np.stack([perto(m, CAUDA[n])[0] / (.06 + .07 * np.sin(np.pi * perto(m, CAUDA[n])[1] ** .8)) for n in nomes], 1); dono = np.where(parte == 4, np.array(nomes)[D.argmin(1)], '')
    q9, g9, u9, n9, t9 = nona(P, G, UV, NC, dono); n0 = len(P); nb = [np.zeros(n0, bool) for _ in range(5)]
    for k in range(5): nb[k][G[parte == k]] = True
    ax = np.abs(P[:, 0]); junto = (nb[1] | nb[2]) & nb[0] & (P[:, 1] > 1.375) | nb[3] & nb[0] & (P[:, 1] > 1.50) & (ax < .085) & (P[:, 2] > -.075); pv = np.repeat(parte[:, None], 3, 1); pv = np.where(junto[G], 0, pv)
    ch, inv = np.unique(pv.ravel() * n0 + G.ravel(), return_inverse=True); G = inv.reshape(-1, 3); P = P[ch % n0]; pn = ch // n0
    o = ch % n0; corte = (pn == 0) & np.isin(o, o[(pn == 1) | (pn == 2)]) & ~junto[o] & (P[:, 1] < 1.25) & (P[:, 1] > .70); lim = np.interp(P[:, 1], [.60, .72, .80, .90, 1.0, 1.1, 1.19], [.325, .285, .248, .210, .185, .163, .140]); P[corte, 0] = np.sign(P[corte, 0]) * np.minimum(np.abs(P[corte, 0]), lim[corte])      # onde a manga saiu, a saia volta para a linha dela
    _, cc = connected_components(coo_matrix((np.ones(len(G) * 2), (np.r_[G[:, 0], G[:, 1]], np.r_[G[:, 1], G[:, 2]])), (len(P),) * 2), False); tc = np.bincount(cc[G[:, 0]], minlength=cc.max() + 1); sol = tc[cc[G[:, 0]]] < 12; print('   cacos soltos', sol.sum()); G, UV, lab, NC, parte = G[~sol], UV[~sol], lab[~sol], NC[~sol], parte[~sol]
    n1 = len(P); P = np.vstack([P, q9]); G = np.vstack([G, g9 + n1]); UV = np.concatenate([UV, u9]); NC = np.concatenate([NC, n9]); lab = np.r_[lab, np.full(len(g9), CA)]; parte = np.r_[parte, np.full(len(g9), 5)]; pn = np.r_[pn, np.full(len(q9), 5)]; T9 = np.r_[np.zeros(n1), t9]
    cor = corfaces(cv2.resize(img, (1024, 1024), interpolation=cv2.INTER_AREA), UV.reshape(-1, 2), np.arange(len(UV) * 3).reshape(-1, 3)) / 255; W = pesos(P, G, lab, pn, T9, cor)
    P, G, UV, lab, W = tampa(P, G, UV, lab, W, img, parte);
    H = img.shape[0]; nf = len(NC); cs = lambda u: img[(u[:, 1] * (H - 1)).astype(int), (u[:, 0] * (H - 1)).astype(int), ::-1].astype(float)
    for c in np.unique(G[nf:, 2]):                                        # o lado da saia, atrás do braço: um pano só, do azul dela
        f = np.where(G[nf:, 2] == c)[0] + nf
        if lab[f[0]] == SA and len(f) > 7 and abs(P[c, 0]) > .12: UV[f] = UV[f[np.abs(cs(UV[f, 0]) - [30, 40, 125]).sum(1).argmin()], 0]
    nn = normais_de(P, G); nn[:len(NC)] = NC; part = np.r_[parte, np.full(len(G) - len(parte), 9)]
    d = solda_cantos(P, G, UV, nn, W, np.ones(len(P))); pt = np.zeros(len(d['p'])); pt[d['f'].ravel()] = np.repeat(part, 3); s = np.zeros(len(P)); s[:len(pn)] = pn; k = np.concatenate([G.reshape(-1, 1)]).ravel(); dv = np.zeros(len(d['p'])); dv[d['f'].ravel()] = s[k]
    d['p'] = d['p'] + dv[:, None] * A(.0002, .0003, .0002)      # cada parte um fio para dentro: coladas de novo, as beiradas do corte voltariam a andar juntas
    img = limpa(img, lab0, U, F)
    return d, cv2.cvtColor(img, cv2.COLOR_BGR2RGB).astype(np.float32) / 255

def limpa(img, lab, U, F):
    """Os pingos cinza no cabelo e nas caudas: pontos pequenos bem mais escuros que o branco em volta."""
    H = img.shape[0]; onde = np.zeros((H, H), np.uint8); C = corfaces(cv2.resize(img, (1024, 1024), interpolation=cv2.INTER_AREA), U, F); k = np.isin(lab, (CB, CA)) & (C[:, 2] > C[:, 0] + 8); [cv2.fillConvexPoly(onde, np.round(u * H).astype(np.int32), 1) for u in U[F[k]]]
    med = cv2.medianBlur(img, 61); dif = med.min(2).astype(int) - img.min(2); carne = cv2.dilate((img[..., 2].astype(int) > img[..., 0].astype(int) + 4).astype(np.uint8), np.ones((61, 61))); m = ((dif > 26) & (onde > 0) & (carne == 0) & (med.min(2) > 150)).astype(np.uint8); n, c, s, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((5, 5)))); ruim = np.zeros(n, bool); ruim[1:] = (s[1:, 4] < 1800) & (s[1:, 2:4].max(1) < 70) & (s[1:, 2:4].max(1) < 4 * s[1:, 2:4].min(1)); m = cv2.GaussianBlur((cv2.dilate(ruim[c].astype(np.uint8), np.ones((9, 9))) > 0).astype(np.float32), (0, 0), 2)[..., None]; print('   pingos', ruim.sum())
    return (img * (1 - m) + cv2.GaussianBlur(med, (0, 0), 6) * m).clip(0, 255).astype(np.uint8)

def pesos(P, G, lab, pn, T9, cor):
    x, y, z = P.T; ax = np.abs(x); n = len(P); W = {}; zero = np.zeros(n)
    def mist(s, novo):
        nonlocal W; W = GA.mistura(W, s, novo) if W else {b: np.broadcast_to(w, n).astype(float) for b, w in novo.items()}
    def pele_(q): o = np.zeros(n, bool); o[G[q]] = True; return o
    a, c = ss(1.10, 1.18, y), ss(1.22, 1.34, y); mist(np.ones(n), dict(hips=1 - a, spine=a * (1 - c), chest=a * c)); cab = ss(1.525, 1.585, y); mist(cab * (pn == 0), dict(head=1.))
    # saia: presa na cintura, com um osso em cada canto; a perna empurra o canto do lado dela
    sx, sz = x / .30, (z + .03) / .24; th = np.arctan2(sz, sx); k = ss(CINT, .90, y) * (pn == 0); dw = {}
    for b, (i, j) in DIAG.items(): d = np.abs((th - np.arctan2(j, i) + np.pi) % (2 * np.pi) - np.pi); dw[b] = np.cos(np.clip(d, 0, np.pi / 2)) ** 2
    mist(k, {'saia_' + b: w for b, w in dw.items()})
    for l, s in (('R', -1), ('L', 1)):                                      # o que se vê das pernas: canela e bota
        ex = np.interp(y, [.05, .3, .5, .55], [.235, .212, .172, .165]); r = np.hypot(x * s - ex, z + .055); pe = (pn == 0) & (x * s > 0) & ((y < .2) | (y < .515) & (r < .078)); f = ss(.165, .105, y); mist(pe * 1., {'foot_' + l: f, 'shin_' + l: 1 - f})
    # braços e mangas
    verm = (cor[:, 0] > cor[:, 2] + .18) & (cor[:, 0] < .72); carne = pele_((cor[:, 0] > cor[:, 2] + .05) & (cor[:, 0] > .62) & np.isin(lab, (MR, ML))); O, E_, H_ = [A(*GA.FICHA['fre'][b]) for b in ('arm', 'fore', 'hand')]
    for l, s, q in (('R', -1, 1), ('L', 1, 2)):
        p = P * [s, 1, 1]; no = (pn == q); e = uni(H_ - O); sb = (p - O) @ e; L = np.linalg.norm(H_ - O); f = ss(.50, .66, sb / L); u = ss(-.01, .05, p[:, 0] - .105 - .25 * np.maximum(1.36 - y, 0)) * ss(1.34, 1.38, y) * (pn == 0) * (y < 1.52); mist(np.where(no, 1., u), {'arm_' + l: 1 - f, 'fore_' + l: f})
        mao = no & carne & (y < 1.13) & (np.linalg.norm(p - (H_ + uni(A(.385, .93, .02) - H_) * ((p - H_) @ uni(A(.385, .93, .02) - H_)).clip(0, .2)[:, None]), axis=1) < .075); mist(mao * 1., {'hand_' + l: ss(1.085, 1.045, y), 'fore_' + l: 1 - ss(1.085, 1.045, y)}); mist((no & ~mao) * ss(1.17, 1.02, y), {'manga_' + l: 1.})
    # cabeça e cabelo comprido
    h = pn == 3; rosto = pele_((cor[:, 0] > cor[:, 2] + .04) & np.isin(lab, (CB,))) & (z > -.02); cai = np.maximum(ss(-.03, -.09, z), ss(.10, .13, ax)) * ~rosto; j1, j2 = ss(1.60, 1.50, y) * cai, ss(1.40, 1.22, y); mist(h * 1., {'head': 1 - j1, 'juba1': j1 * (1 - j2), 'juba2': j1 * j2}); mist(h * rosto * ss(1.585, 1.525, y), dict(chest=1.))
    # caudas: cada uma com dois ossos; perto da raiz uma cede à outra, e o pelo estica sem abrir
    t = pn == 4; ns = sorted(CAUDA); DT = [perto(P, CAUDA[b]) for b in ns]; D = np.stack([d for d, _ in DT], 1); w = np.exp(-np.maximum(D - D.min(1, keepdims=True), 0) / .028); w /= w.sum(1, keepdims=True); mist(t * 1., dict(spine=1.))
    nv = {}; r_ = zero.copy()
    for i, b in enumerate(ns): T = DT[i][1]; k1, k2 = ss(.06, .30, T), ss(.42, .74, T); nv['cauda_' + b] = w[:, i] * k1 * (1 - k2); nv['caudb_' + b] = w[:, i] * k1 * k2; r_ += w[:, i] * (1 - k1)
    mist(t * 1., dict(nv, spine=r_)); k1, k2 = ss(.06, .30, T9), ss(.42, .74, T9); mist((pn == 5) * 1., dict(spine=1 - k1, cauda_a=k1 * (1 - k2), caudb_a=k1 * k2)); s = sum(W.values()); return {b: v / s for b, v in W.items()}

_le, _pesos = GA.le, GA.pesos; PRONTA = {}
def le(n):
    if n != 'fre': return _le(n)
    d, im = prepara(); PRONTA['W'] = d['W']; print('   triângulos', len(d['f']), 'pontos', len(d['p'])); return d['p'], d['n'], d['uv'], d['f'], im
def pesa(n, P, U, F, im): return GA.solda(PRONTA['W'], P, F, 3) if n == 'fre' else _pesos(n, P, U, F, im)
GA.le, GA.pesos = le, pesa

# ================================================================ movimentos: os de sempre, com saia que abre caminho para a perna, mangas que pendem e cada cauda no seu tempo
NOMES = 'abcdefghi'
def suave(v, ciclo, s=1.6): from scipy.ndimage import gaussian_filter1d as g, maximum_filter1d as mx; md = 'wrap' if ciclo else 'nearest'; w = np.r_[g(mx(v[:-1], 3, mode=md), s, mode=md), 0] if ciclo else g(mx(v, 3, mode=md), s, mode=md); w[-1] = w[0] if ciclo else w[-1]; return w
def saia(m):
    G, P = m.fk(); R = M2.T_(G['hips']); emp = {b: np.zeros(m.n) for b in DIAG}; lado = {b: np.zeros(m.n) for b in DIAG}; Y = lambda y, v, k: np.interp(y, k, v)
    for l, s in (('R', -1), ('L', 1)):
        a, b, c = P['leg_' + l], P['shin_' + l], P['foot_' + l]; pts = [a + (b - a) * u for u in (.6, .8, 1.)] + [b + (c - b) * u for u in (.15, .3, .45, .6, .75, .9, 1.)]; nu = np.zeros((3, m.n))
        for q in pts:
            q = M2.ap(R, q - P['hips']) + m.pos['hips']; x, y, z = q.T; h = np.maximum(CINT - y, .12); viv = ss(.20, .34, y) * ss(.95, .80, y)
            f = np.degrees(np.arctan2(z + .060 - .12, h) - np.arctan2(Y(y, [.180, .190, .165, .145, .12], [.3, .5, .72, .9, CINT]) - .12, h)); t = np.degrees(np.arctan2(-(z - .065) - .165, h) - np.arctan2(Y(y, [.40, .33, .255, .20, .165], [.25, .5, .72, .9, CINT]) - .165, h)); w = np.degrees(np.arctan2(x * s + .06 - .165, h) - np.arctan2(Y(y, [.36, .33, .29, .22, .165], [.3, .5, .72, .9, CINT]) - .165, h))
            nu = np.maximum(nu, np.stack([f, t, w]) * viv)
        o = 'L' if l == 'R' else 'R'
        for k, v in (('F' + l, nu[0]), ('B' + l, nu[1])): emp[k] = np.maximum(emp[k], v); emp[k[0] + o] = np.maximum(emp[k[0] + o], .55 * v)
        for k in 'FB': lado[k + l] = nu[2]
    for b in DIAG: emp[b] = suave(np.minimum(emp[b], 48), m.ciclo); lado[b] = suave(np.minimum(lado[b], 30), m.ciclo)
    k = max(1, round(m.dur / 2.2)); v = 1 + 2 * m.vento
    for i, (b, (sx, sz)) in enumerate(DIAG.items()): s = -1 if b[0] == 'F' else 1; m.gira('saia_' + b, x=s * (emp[b] + .8 * v * (1 + m.S(k, .21 * i))) + 5 * m.vento, z=sx * (lado[b] + .6 * v * (1 + m.S(k, .13 + .21 * i))))
    return np.maximum(emp['BR'], emp['BL'])
def mangas(m):
    from animar import eixo
    G, P = m.fk()
    for l, s in (('R', -1), ('L', 1)):
        R = G['fore_' + l]; v = M2.ap(R, M2.vec(A(0, -1., 0), m.n)); alvo = uni(v * .25 + A(s * .05, -1., -.05 - .5 * m.vento)); c = np.cross(v, alvo); g = np.degrees(np.arccos(np.clip((v * alvo).sum(1), -1, 1))); m.r['manga_' + l] = M2.T_(R) @ eixo(uni(c + A(1e-7, 0, 0)), g) @ R
def balanca(m):
    k = max(1, round(m.dur / 2.6)); v = 1 + 2.2 * m.vento; tras = saia(m); mangas(m)
    for i, b in enumerate(('juba1', 'juba2')): m.gira(b, x=(1.2 + i) * m.S(k, -.1 * i) * v + 7 * m.vento, z=(1.0 + i) * m.S(k, .25 - .1 * i))
    for i, b in enumerate(NOMES):
        f = (i * .381) % 1; baixo = dict(h=.45, i=.45, f=.15, g=.15).get(b, 0.); k2 = k + (i % 3 == 1) * (m.dur > 2); so = 0 if b == 'a' else (1 if b in 'bdfh' else -1)
        m.gira('cauda_' + b, x=(1.6 * m.S(k, f) + .8) * v + baixo * tras, y=2.6 * m.S(k, f + .25) * v, z=1.8 * m.S(k2, f + .1) * v); m.gira('caudb_' + b, x=3.2 * m.S(k, f - .14) * v + 6 * m.vento, y=4.6 * m.S(k, f + .11) * v, z=3.0 * m.S(k2, f - .06) * v)
def fre():
    import mundo3 as M3; M3.baixa_bracos = GA.G.baixa_bracos; osso, Gente = GA.G.osso, M2.Gente
    def pecas(esc, base, tr):
        for b, (sx, sz) in DIAG.items(): p = A(sx * .11, CINT, sz * .11 - .02); osso('fre', 'saia_' + b, 'hips', p, p + A(sx * .12, -.6, sz * .12))
        osso('fre', 'juba1', 'head', JUBA[0], JUBA[1]); osso('fre', 'juba2', 'juba1', JUBA[1], JUBA[2]); [osso('fre', 'manga_' + l, 'fore_' + l, MANGA[0] * [s, 1, 1], MANGA[1] * [s, 1, 1]) for l, s in (('R', -1), ('L', 1))]
        o, t = CAUDA['b'][0], np.radians(13.); meio = np.array([o, o + .93 * .30 * A(0, np.cos(t), -np.sin(t)) * 1.1, o + .93 * .60 * A(0, np.cos(t), -np.sin(t))])
        for b in NOMES: q = meio if b == 'a' else CAUDA[b][[0, 2, 4]]; osso('fre', 'cauda_' + b, 'spine', q[0], q[1]); osso('fre', 'caudb_' + b, 'cauda_' + b, q[1], q[2])
        return []
    def prende(m, nome): GA.G.baixa_bracos(m, 9); balanca(m)
    def extra(O, V):
        m = Gente('fre', 3.0, True); m.qual = 'aquece'; S = m.S; tr = .5 * S(17) * (.5 + .5 * S(1)); m.corpo(x=.006 * S(1), y=-.085 + .004 * S(2), incl=3); m.tronco(x=15 + tr + 1.2 * S(1)); m.olha(x=14 + 2 * S(1, .2) + tr, y=m.K(0, 3, -3, 0), z=3)       # encolhida, as duas mãos em volta de uma cor pequena
        for la in 'RL': m.mao(la, np.stack([np.full(m.n, -.18), -.34 + .010 * S(1) + .004 * S(17), np.full(m.n, .58)], 1), polo=(.8, -1, -.1), dedo=(-.35, .35, .85))
        m.pes(); balanca(m); O['aquece'] = m.fim()
        m = Gente('fre', 1.4); m.qual = 'repara'; o = m.K(0, 1, .8, 1, em=(0, .18, .4, 1)); m.corpo(y=-.085 + .03 * o, incl=3 - 3 * o); m.tronco(x=15 - 12 * o, y=-8 * o); m.olha(x=14 - 16 * o, y=-14 * o, z=3)                                       # percebe alguém: levanta o rosto de repente
        for la in 'RL': m.mao(la, [(0, (-.18, -.34, .58)), (.3, (-.10, -.20, .48)), (1.4, (-.12, -.24, .48))], polo=(.8, -1, -.1), dedo=(-.35, .5, .75))
        m.pes(); balanca(m); O['repara'] = m.fim()
    import mundo2_gente as MG; pecs, im, O, V = MG.morador('fre', dict(calma=.9, passada=.27, dur_anda=1.04, dur_corre=.60, festa=.5, prende=prende), extra, pecas); return pecs, im, O, V, M2.GENTE, None
import mundo2 as M2
_passo = M2.Gente.passo
def passo(s, meia, apoio, alto, ergue, *a, **k): return _passo(s, meia, apoio, *((alto * .62, ergue) if s.nome == 'fre' else (alto, ergue)), *a, **k)      # de saia comprida o calcanhar não sobe tanto
M2.Gente.passo = passo; GA.G.fre = fre

if __name__ == '__main__':
    import bichos as B; pecas, img, O, V, onde, brilho = fre(); B.ESQ['freya'] = B.ESQ['fre']; print({k: round(v, 3) for k, v in V.items()}, 'triângulos', sum(len(r['f']) for _, r in pecas), 'pontos', len(pecas[0][1]['p']))
    if 'grava' in sys.argv: M2.grava('freya', onde, pecas, img, O, brilho)
    if 'foto' in sys.argv: q = [(None, 0, 25), (None, 0, 90), (None, 0, 180), (None, 0, -60)] + [(a, u, g) for a in O if a != 'fala' for u, g in (((.12, 60), (.37, 60), (.62, 60), (.87, 60), (.2, 150)) if a in ('anda', 'corre') else ((.45, 25),))]; GA.vista(pecas, 'fre', img, O, q, 'folha_fre.jpg', W=300, H=360, alt=ALT * 1.25)
