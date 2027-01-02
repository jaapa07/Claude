"""O garoto do mar e a espadachim a partir dos modelos prontos do autor (GLB sem esqueleto): a malha e a pintura são as dele; aqui entram só os ossos, os pesos, as caras, os cacos e os movimentos de sempre (mundo2_gestos.py).
uso: PASTA=<pasta com autor/<nome>.glb> python3 gente_autor.py dyl|sig [pesos] [grava]      depois: leve.py --sombra e --lod"""
import os, sys
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import autor as A_, bichos as B, mundo2 as M2, mundo2_gente as MG, mundo2_gestos as G
from autor import ss, uni, raster, topo, vizin
from pincel import raster
A = lambda *x: np.array(x, float); arq = lambda n: os.path.join(os.environ['PASTA'], n); L = 2048; FAIXA = 256
rgb = lambda im: cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32) / 255

# ================================================================ medidas de cada um, em metros (x para a esquerda dele, y para cima, z para a frente)
def par(**k): return k
FICHA = dict(
    dyl=par(arq='dylan', sai='dylan', alt=1.45, abre=4., pe=-.045, anda_x=.125, hips=(0, .735, 0), spine=(0, .835, .0), chest=(0, .95, .0), head=(0, 1.150, .022), topo=(0, 1.44, 0),
        arm=(.122, 1.065, -.002), fore=(.196, .895, .000), hand=(.236, .775, .050), dedo=(.250, .655, .062), leg=(.078, .695, .018), shin=(.125, .435, .030), foot=(.172, .125, -.012), ponta=(.215, .035, .110),
        olhos=[(-.0475, 1.2305, .0205, .0155), (.0235, 1.2435, .0215, .0160)], roda=10.4, boca=(-.0080, 1.1915, .0185), rosto=(-.085, .065, 1.150, 1.290), zrosto=.045),
    sig=par(arq='sigrid', sai='sigrid', alt=1.82, dz=.06, abre=7., pe=-.042, anda_x=.090, hips=(0, 1.000, .030), spine=(0, 1.130, .035), chest=(0, 1.270, .020), head=(0, 1.478, .012), topo=(0, 1.71, 0),
        arm=(.137, 1.385, -.010), fore=(.222, 1.155, -.012), hand=(.310, .965, .018), dedo=(.352, .850, .030), leg=(.086, .945, .025), shin=(.150, .560, -.012), foot=(.205, .165, -.052), ponta=(.215, .035, .090),
        olhos=[(-.0340, 1.5530, .0215, .0125), (.0480, 1.5530, .0225, .0125)], rosto=(-.072, .084, 1.505, 1.640), zrosto=.02, dpele=.05, cilio=4., em_volta=True),
)
# o rabo de cavalo da espadachim: o meio dele, da presilha até a ponta, já virado para trás (o do autor cai todo para um lado)
RABO = [A(-.045, 1.725, -.060), A(-.060, 1.800, -.100), A(-.150, 1.720, -.190), A(-.220, 1.500, -.230), A(-.270, 1.250, -.250), A(-.260, 1.050, -.230), A(-.230, .930, -.200)]; VIRA = -36.
def gira_rabo(p, t): a = np.radians(VIRA) * ss(.02, .30, t); c = A(-.045, 0, -.070); x, z = p[:, 0] - c[0], p[:, 2] - c[2]; return np.stack([c[0] + x * np.cos(a) + z * np.sin(a), p[:, 1], c[2] - x * np.sin(a) + z * np.cos(a)], 1)
RABO_V = gira_rabo(np.array(RABO), np.linspace(0, 1, 7))
PONTA = [A(.045, 1.385, -.055), A(.165, 1.000, -.150), A(.285, .610, -.190)]
DEDOS = [A(.346, .916, -.030 + .02), A(.358, .872, -.030 + .02)]; PUNHO = A(.318, .888, -.005)
def no_rabo(p):
    d = np.stack([np.linalg.norm(p - c, axis=1) for c in RABO], 1); t = np.argmin(d, 1); R = np.array(RABO); b = R[np.minimum(t + 1, 6)] - R[np.maximum(t - 1, 0)]; return np.clip((t + np.einsum('ij,ij->i', p - R[t], b) / np.maximum((b**2).sum(1), 1e-9) * (np.minimum(t + 1, 6) - np.maximum(t - 1, 0))) / 6, 0, 1)
def partes_sig(P, U, F, im):
    """0 corpo, 1 rabo de cavalo, 2 pontas do cachecol, 3 saiote, 4 braço: andando pela malha a partir do que é certo."""
    c_ = arq('partes_sig.npy')
    C = cores(im, U, F, 0); m = P[F].mean(1); x, y, z = m.T; r, g, b = C.T; ax = np.abs(x); _, i0, inv = np.unique(np.round(P, 4), axis=0, return_index=True, return_inverse=True); G_ = inv.ravel()[F]
    zl = np.interp(y, [.9, 1.0, 1.2, 1.35, 1.5, 1.7], [-.185, -.175, -.130, -.100, -.095, -.075]); e = uni(A(.310 - .137, .965 - 1.385)); sb = (ax - .137) * e[0] + (y - 1.385) * e[1]; la = (ax - .137) * e[1] - (y - 1.385) * e[0]
    coxa = np.interp(y, [.84, .95], [.110, .086]); fora = np.hypot(ax - coxa, z - .02)
    fita = (y < 1.34) & (y > .56) & (np.abs(z - np.interp(y, [.61, .78, 1.0, 1.2, 1.385], [-.190, -.200, -.150, -.095, -.055])) < .034) & (np.abs(ax - np.interp(y, [.61, 1.0, 1.385], [.285, .165, .045])) < .085) & (r > .15) & (b > r + .08)
    s = {1: ((y > 1.765) | ((z < zl - .02) & (x < .02) & (y > .90))), 2: fita, 3: (y > .885) & (y < 1.07) & (ax < .225) & ((z > .145) | (fora > .115)) & (z > -.10) & ((b > r + .10) | (r > .5)), 4: (sb > .06) & (sb < .62) & (la < .035) & (la > -.05) & (z > -.085) & (ax > .15), 0: ((ax < .10) & (y > 1.10) & (y < 1.70) & (z > -.02)) | (y > 1.50) & (z > -.03) & (y < 1.70) | (y < .84) & (z > -.09) & (ax < .25) | (ax < .12) & (y > 1.40) & (y < 1.46)}
    q = np.zeros(len(F), bool)
    for k in (0, 1, 2, 3, 4): s[k] = s[k] & ~q; q |= s[k]
    lab = A_.regioes(P[i0], G_, C * 255, s, kc=6., kd=20.); lab[(z < zl) & (x < -.06) & (y > .95)] = 1; lab[(lab == 2) & (z > -.10) & ((y < .55) | (ax > .15) & (y > 1.2))] = 0; lab[(lab == 2) & (y > .88) & (y < .95) & (z > -.125)] = 3; lab[(lab == 2) & (y < .55)] = 0; return lab


# ================================================================ pintura: mexer na folha 4096 por meio de uma vista de frente
class Vista:
    """Vista reta de alguns triângulos (giro em graus), para pintar por cima e devolver à folha."""
    def __init__(s, P, U, F, im, cx, cy, larg, alto, k, giro=0, so=None):
        s.F = F if so is None else F[so]; g = np.radians(giro); x = P[:, 0] * np.cos(g) - P[:, 2] * np.sin(g); z = P[:, 0] * np.sin(g) + P[:, 2] * np.cos(g); s.w, s.h = int(larg * k), int(alto * k); s.k = k; s.x0, s.y0 = cx - larg / 2, cy + alto / 2; _, s.t, b = raster((x - s.x0) * k, (s.y0 - P[:, 1]) * k, z, s.F, s.h, s.w); s.ok = s.t >= 0; s.uv = (U[s.F[np.maximum(s.t, 0)]] * b[..., None]).sum(2); H, W = im.shape[:2]; s.im = im; s.I = cv2.remap(im, (s.uv[..., 0] * W - .5).astype(np.float32), (s.uv[..., 1] * H - .5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); s.I[~s.ok] = 0
    def px(s, x, y): return (x - s.x0) * s.k, (s.y0 - y) * s.k
    def grade(s): yy, xx = np.mgrid[0:s.h, 0:s.w]; return s.x0 + (xx + .5) / s.k, s.y0 - (yy + .5) / s.k
    def devolve(s, I, m):
        H, W = s.im.shape[:2]; m = m & s.ok; u = s.uv[m]; x, y = (u[:, 0] * W).astype(int).clip(0, W - 1), (u[:, 1] * H).astype(int).clip(0, H - 1); ac = np.zeros((H, W, 3), np.float32); n = np.zeros((H, W), np.float32); np.add.at(ac, (y, x), I[m]); np.add.at(n, (y, x), 1); q = n > 0; s.im[q] = ac[q] / n[q][:, None]

def limpa_dyl(P, U, F, im):
    """O azul solto no canto do olho, a pontinha no queixo e as beiras comidas do pescoço."""
    pele = lambda I: (I[..., 0] > I[..., 2] + .10) & (I[..., 0] > .55)
    v = Vista(P, U, F, im, .0, 1.238, .030, .030, 9000); X, Y = v.grade(); I = v.I; cab = (I.min(2) > .60) & ~pele(I); m = (X > -.0075) & (X < .0036) & (Y > 1.229) & (Y < 1.2468) & ~cab; cor = np.median(I[(X > .001) & (X < .008) & (Y > 1.226) & (Y < 1.232) & pele(I)], 0); cima = np.median(I[(X > -.004) & (X < .004) & (Y > 1.2455) & (Y < 1.248) & pele(I)], 0); k = ss(1.240, 1.246, Y)[..., None]; v.devolve((cor * (1 - k) + cima * k).astype(np.float32), m)
    # no pescoço, cada triângulo é de pele ou de capuz: a pintura passava de um para o outro em dentes
    C = cores(im, U, F, 0); c = P[F].mean(1); alto = (c[:, 1] > 1.115) & (c[:, 1] < 1.20) & (np.abs(c[:, 0]) < .075) & (c[:, 2] > -.03); de_pele = alto & (C[:, 0] > C[:, 2] + .10) & (C[:, 0] > .5); de_pano = alto & (C[:, 2] > C[:, 0] + .15)
    for giro in (0, -40, 40, -80, 80):
        v = Vista(P, U, F, im, 0., 1.155, .15, .09, 6000, giro); X, Y = v.grade(); I = v.I; tp, tb = de_pele[np.maximum(v.t, 0)] & v.ok, de_pano[np.maximum(v.t, 0)] & v.ok; e = pele(I); escuro = ~e & tp & (Y < 1.180) & ((Y > 1.137) | (I[..., 2] > I[..., 0] + .12)); claro = (I[..., 0] > .36) & tb
        for m, dono in ((escuro, tp), (claro, tb)):
            m = cv2.dilate(m.astype(np.uint8), np.ones((9, 9))).astype(bool) & dono
            if m.any(): bom = dono & ~m; i_ = nd.distance_transform_edt(~bom, return_distances=False, return_indices=True); J = cv2.GaussianBlur(I[i_[0], i_[1]], (0, 0), 4); v.devolve(J, m)
LIMPA = dict(dyl=limpa_dyl)

# ================================================================ ossos e pesos
def le(n):
    f = FICHA[n]; P, N, U, F, im = A_.le(f['arq'], f['alt']); P = P - A(f.get('dx', 0), P[:, 1].min(), f.get('dz', 0)); return P, uni(N), U, F, rgb(im)

def ossos(n):
    f = FICHA[n]; j = [('root', None, A(0, 0, 0))] + [(b, p, A(*f[b])) for b, p in (('hips', 'root'), ('spine', 'hips'), ('chest', 'spine'), ('head', 'chest'))]; p = dict(root=(0, .05, 0), head=f['topo'])
    for l, s in (('R', -1), ('L', 1)):
        m = lambda a: A(f[a][0] * s, *f[a][1:]); q = {a: m(a) for a in ('arm', 'fore', 'hand', 'leg', 'shin', 'foot')}
        for a, b, c, d in (('leg', 'shin', 'foot', 1), ('arm', 'fore', 'hand', -1)): e = q[c] - q[a]; r = q[a] + e * np.clip((q[b] - q[a]) @ e / (e @ e), 0, 1); k = .02 * np.linalg.norm(e); q[b][2] = max(q[b][2], r[2] + 2 * k) if d > 0 else min(q[b][2], r[2] - 2 * k)      # joelho à frente e cotovelo atrás: senão o membro torce ao dobrar
        j += [(a + '_' + l, {'arm': 'chest', 'fore': 'arm_' + l, 'hand': 'fore_' + l, 'leg': 'hips', 'shin': 'leg_' + l, 'foot': 'shin_' + l}[a], q[a]) for a in ('arm', 'fore', 'hand', 'leg', 'shin', 'foot')]; p['hand_' + l] = tuple(m('dedo')); p['foot_' + l] = tuple(m('ponta'))
    o, q = f['arm'], f['leg']; B.ESQ[n] = dict(desl=(0, 0, 0), j=[(a, b, tuple(map(float, c))) for a, b, c in j], p=p, extra=dict(chest=[((-o[0] * .75, o[1], o[2]), (o[0] * .75, o[1], o[2]))], hips=[((-q[0], q[1] + .02, q[2]), (q[0], q[1] + .02, q[2]))])); M2.C.PECAS[n] = dict(alt=f['alt'], giro=0, vol=n); M2.SOLO[n] = dict(esc=1., base=A(0, 0, 0), pano=[], alt=f['alt'])

def mistura(W, k, novo):
    """k do peso passa a ser `novo` ({osso: parte}, somando 1)."""
    k = np.broadcast_to(k, len(next(iter(W.values())))); return {b: W.get(b, 0.) * (1 - k) + k * np.broadcast_to(novo.get(b, 0.), len(k)) for b in set(W) | set(novo)}

def solda(W, P, F, voltas):
    """Alisa andando pela malha soldada, e devolve igual para os pontos repetidos."""
    _, i0, inv = np.unique(np.round(P, 4), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); ks = sorted(W); M = np.stack([W[b] for b in ks], 1)[i0]; V = B.vizinhos(inv[F], len(i0)); g = np.maximum(np.asarray(V.sum(1)), 1)
    for _ in range(voltas): M = .5 * M + .5 * (V @ M) / g
    M /= M.sum(1, keepdims=True); return {b: M[inv, i] for i, b in enumerate(ks)}

def cores(im, U, F, n):
    """Cor de cada ponto soldado: a mediana das faces em volta."""
    return A_.corfaces((im[..., ::-1] * 255).astype(np.uint8), U, F) / 255

def pele_dyl(W, P, U, F, im):
    x, y, z = P.T; C = cores(im, U, F, 0); m = P[F].mean(1); r, g, b = C.T; azul = (b > .42) & (b > r + .30); couro = (r > b + .06) & (r < .62)
    def por_ponto(q): o = np.zeros(len(P)); np.maximum.at(o, F.ravel(), np.repeat(q.astype(float), 3)); return o
    _, i0, inv = np.unique(np.round(P, 4), axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    def solta(v): o = np.zeros(len(i0)); np.maximum.at(o, inv, v); return o[inv]      # o mesmo valor nos pontos repetidos da costura
    # cabeça: tudo que é cabelo, rosto e óculos; o capuz é do peito e não segue a cabeça
    capuz = azul & (m[:, 1] < 1.215) & ~((m[:, 1] > 1.195) & (m[:, 2] > .05)); cap = por_ponto(capuz); claro = (C.min(1) > .50) & (b > r - .02) & (m[:, 1] > 1.13) & ~capuz; cabelo = por_ponto(claro); cab = np.maximum(ss(1.118, 1.172, y) * (1 - cap), cabelo * (y > 1.14) * (1 - cap)); cab = np.where((y > 1.215) & (cap < .5), 1., cab); tr = {k: W[k] for k in W}
    W = mistura(W, (y > 1.10) * (1 - cab) * np.maximum(cap, ss(1.10, 1.13, y) * (np.abs(x) < .09)), dict(chest=1.)); W = mistura(W, cab, dict(head=1.))
    # de quem é cada triângulo, braço ou tronco: anda pela malha, e a dobra entre a manga e a jaqueta custa caro
    G_ = inv[F]; Pw = P[i0]; e = uni(A(.236 - .122, .775 - 1.065)); mx = np.abs(m[:, 0]); msb = (mx - .122) * e[0] + (m[:, 1] - 1.065) * e[1]; mla = (mx - .122) * e[1] - (m[:, 1] - 1.065) * e[0]; longe = np.hypot(mla, m[:, 2] - np.interp(msb, [0, .18, .31], [0, 0, .05])); carne = (r > b + .10) & (r > .62)
    sb_ = {1: (msb > .05) & (msb < .48) & (((mla < -.030) & (longe < .10)) | ((msb > .20) & (longe < .028)) | (msb > .30) & (longe < .06)), 2: (mx < .092) | (m[:, 1] > 1.10) | (m[:, 1] < .60) | (couro & (m[:, 1] < .86) & (m[:, 1] > .70) & (mx < .168))}; lab = A_.regioes(Pw, G_, C * 255, sb_, kc=2., kd=30.) == 1; lab |= (msb > .13) & (msb < .29) & (longe < .068) & (mx > .128) & ~couro; BR = solta(por_ponto(lab)) > .5; TR = ~BR
    # o lado do tronco não vai com o braço
    lado = np.sign(x); fora = np.interp(y, [.62, .80, .855, .885, .95, 1.00, 1.06], [.190, .190, .172, .126, .120, .112, .100]); d = np.abs(x) - fora; den = TR * (y < np.interp(np.abs(x), [.08, .12], [1.10, 1.03])) * (y > .55); br = [k for k in W if k[:3] in ('arm', 'for', 'han')]; t = sum(W[k] for k in br) * den
    for k in br: W[k] = W[k] * (1 - den)
    a = ss(.90, .99, y); c = ss(.80, .86, y); W['chest'] = W['chest'] + t * a; W['spine'] = W['spine'] + t * (1 - a) * c; W['hips'] = W['hips'] + t * (1 - c)
    # a manga arregaçada é um tubo só, do braço: o antebraço sai de dentro dela ao dobrar (misturada, ela achatava num leque)
    lb = np.abs(x); e = uni(A(.236 - .122, .775 - 1.065)); sb = ((lb - .122) * e[0] + (y - 1.065) * e[1]); man = BR & (sb > .05); pl = solta(por_ponto(~((r > b + .10) & (r > .62) & (m[:, 1] < .95)))) < .5; h = ss(.275, .345, sb)
    for l, s in (('L', 1), ('R', -1)):
        q = man & (x * s > 0); W = {a_: np.where(q, 0., w) for a_, w in W.items()}; pano = q & (sb < .262) & ~pl; W['arm_' + l] = np.where(pano, 1., W['arm_' + l]); W['fore_' + l] = np.where(q & ~pano, 1 - h, W['fore_' + l]); W['hand_' + l] = np.where(q & ~pano, h, W['hand_' + l])
    # aba da jaqueta: do quadril, e cede um pouco à coxa do seu lado
    aba = por_ponto((azul | (couro & (r > b + .22))) & (m[:, 1] < .80) & (np.abs(m[:, 0]) < .19) & (m[:, 1] > .60)) * (y < .81) * TR; sl = ss(-.035, .035, x); q = .50 * ss(.79, .66, y); q = q * (1 - .35 * ss(.03, .0, np.abs(x))); W = mistura(W, aba, dict(hips=1 - q, leg_L=q * sl, leg_R=q * (1 - sl)))
    # cinto, bolsas e bússola: peças duras
    cinto = por_ponto(couro & (m[:, 1] < .865) & (m[:, 1] > .715) & (np.abs(m[:, 0]) < .198) & ~(r > b + .30)); lat = (np.abs(x) < .195); bus = ((x - .096)**2 + (y - .738)**2 < .040**2) & (z > .085); W = mistura(W, np.maximum(cinto * lat * TR, bus * 1.), dict(hips=1.))
    return W
def pele_sig(W, P, U, F, im):
    x, y, z = P.T; lab = partes_sig(P0SIG[0], U, F, im); _, i0, inv = np.unique(np.round(P, 4), axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    def solta(v): o = np.zeros(len(i0)); np.maximum.at(o, inv, v); return o[inv]
    def por(q): o = np.zeros(len(P)); np.maximum.at(o, F.ravel(), np.repeat(q.astype(float), 3)); return solta(o) > .5
    rabo, tiras, saia, braco = [por(lab == k) for k in (1, 2, 3, 4)]; corpo = ~(rabo | tiras | saia | braco); br = [k for k in W if k[:3] in ('arm', 'for', 'han')]; pe = [k for k in W if k[:3] in ('leg', 'shi', 'foo')]
    # tronco: o braço e a perna não puxam o lado dele
    t = sum(W[k] for k in br) * (~braco & (y < 1.33)); [W.__setitem__(k, np.where(~braco & (y < 1.33), 0, W[k])) for k in br]; a, c = ss(1.15, 1.25, y), ss(1.03, 1.11, y); W['chest'] = W['chest'] + t * a; W['spine'] = W['spine'] + t * (1 - a) * c; W['hips'] = W['hips'] + t * (1 - c)
    cinto = (y > 1.02) & ~braco; t = sum(W[k] for k in pe) * cinto; [W.__setitem__(k, np.where(cinto, 0, W[k])) for k in pe]; W['hips'] = W['hips'] + t
    # cabeça: rosto, franja, máscara e nuca; a gola do cachecol é do peito
    C = cores(im, U, F, 0); m = P[F].mean(1); gola = por((C[:, 0] > .24) & (C[:, 2] > C[:, 0] + .10) & (m[:, 1] < 1.495) & (m[:, 1] > 1.33)); cab = ss(1.445, 1.500, y) * ~gola; cab = np.where((y > 1.50) & ~gola, 1., cab); W = mistura(W, (y > 1.40) * (np.abs(x) < .135) * (1 - cab), dict(chest=1.)); W = mistura(W, cab * ~braco, dict(head=1.))
    # braço: ombreira presa no alto, braçadeira dura, mão que fecha
    e = uni(A(.310 - .137, .965 - 1.385)); sb = (np.abs(x) - .137) * e[0] + (y - 1.385) * e[1]; f = ss(.205, .285, sb); h = ss(.425, .480, sb); d1, d2 = ss(.925, .906, y), ss(.880, .862, y); ded = (np.abs(x) > .332 - (.93 - y) * .2) & (y < .93) & ~((z > .035) & (np.abs(x) < .335) & (y > .87))
    for l, s in (('L', 1), ('R', -1)): q = braco & (x * s > 0) & (sb > .09); d = np.where(ded, 1., 0.); N_ = {'arm_' + l: 1 - f, 'fore_' + l: f * (1 - h), 'hand_' + l: f * h * (1 - d1 * d), f'dedos_{l}1': f * h * d1 * d * (1 - d2), f'dedos_{l}2': f * h * d1 * d * d2}; W = mistura(W, q * 1., N_)
    # saiote: do quadril em cima, da coxa do seu lado na barra; o painel da frente divide as duas
    sl = ss(-.07, .07, x); q = .72 * ss(1.06, .90, y) * (1 - .30 * ss(.06, .0, np.abs(x))); q = np.where(z < -.02, q * .75, q); W = mistura(W, saia * 1., dict(hips=1 - q, leg_L=q * sl, leg_R=q * (1 - sl)))
    for l, s in (('L', 1), ('R', -1)):
        a, b_, c = [PONTA[i] * [s, 1, 1] for i in range(3)]; p0 = P - a; d = c - a; u = np.clip((p0 @ d) / (d @ d), 0, 1); k1, k2 = ss(.02, .14, u), ss(.40, .62, u); W = mistura(W, tiras & (x * s > 0), {'chest': 1 - k1, f'ponta_{l}1': k1 * (1 - k2), f'ponta_{l}2': k1 * k2})
    T = no_rabo(P0SIG[0]); k1, k2, k3 = ss(.03, .17, T), ss(.36, .56, T), ss(.66, .88, T); return mistura(W, rabo * 1., dict(head=1 - k1, rabo1=k1 * (1 - k2), rabo2=k1 * k2 * (1 - k3), rabo3=k1 * k2 * k3))
P0SIG = [None]
PELE = dict(dyl=pele_dyl, sig=pele_sig)

def vira_sig(P, N, U, F, im):
    """O rabo de cavalo cai mais para trás: gira em volta da presilha, aos poucos."""
    P0SIG[0] = P; lab = partes_sig(P, U, F, im); r = np.zeros(len(P)); np.maximum.at(r, F.ravel(), np.repeat((lab == 1).astype(float), 3)); _, i0, inv = np.unique(np.round(P, 4), axis=0, return_index=True, return_inverse=True); o = np.zeros(len(i0)); np.maximum.at(o, inv.ravel(), r); r = o[inv.ravel()]; T = no_rabo(P); k = (r > .5)[:, None]; Q = np.where(k, gira_rabo(P, T), P); an = np.radians(VIRA) * ss(.02, .30, T); M = np.stack([N[:, 0] * np.cos(an) + N[:, 2] * np.sin(an), N[:, 1], -N[:, 0] * np.sin(an) + N[:, 2] * np.cos(an)], 1); return Q, np.where(k, M, N)
VIRAM = dict(sig=vira_sig)


def pesos(n, P, U, F, im):
    c = arq(f'pesos_{n}.npz')
    if not os.path.exists(c) or 'pesos' in sys.argv: W = M2.pesos(n, P, F); np.savez(c, **W)
    W = dict(np.load(c)); s = sum(W.values()); W = {b: w / s for b, w in W.items()}; W = PELE[n](W, P, U, F, im); W = solda(W, P, F, 2); return W

# ================================================================ rosto, caras e folha
def rosto(n, P, N, U, F, im):
    """Os triângulos da cara (pele, olhos e boca; nada de cabelo) e a janela deles."""
    f = FICHA[n]; x0, x1, y0, y1 = f['rosto']; C = cores(im, U, F, 0); m = P[F].mean(1); nz = uni(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]))[:, 2]; hsv = cv2.cvtColor(C[None].astype(np.float32), cv2.COLOR_RGB2HSV)[0]; olho = np.zeros(len(F), bool)
    for a, b, c, d in f['olhos']: olho |= ((m[:, 0] - a) / c)**2 + ((m[:, 1] - b) / d)**2 < 1.
    pele = (C[:, 0] > C[:, 2] + f.get('dpele', .08)) & (C[:, 0] > .5); cilio = np.zeros(len(F), bool)
    for a, b, c, d in f['olhos']: cilio |= (((m[:, 0] - a) / c)**2 + ((m[:, 1] - b) / d)**2 < f.get('cilio', 2.6)) & (C.max(1) < .45) & (nz > .02)
    V = P[F]; dentro = (V[..., 0].min(1) > x0) & (V[..., 0].max(1) < x1) & (V[..., 1].min(1) > y0) & (V[..., 1].max(1) < y1); T = dentro & (nz > .22) & (m[:, 2] > f['zrosto']) & (pele | olho) | dentro & cilio & (m[:, 2] > f['zrosto'] - .03); return T & (f['filtro'](m, C) if 'filtro' in f else True)

def caras(n, P, N, U, F, im, T):
    f = FICHA[n]; K = 2200; V = P[F[T]]; x0, x1, y0, y1 = V[..., 0].min() - .002, V[..., 0].max() + .002, V[..., 1].min() - .002, V[..., 1].max() + .002; v = Vista(P, U, F, im, (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, K * 4, so=np.where(T)[0]); cheio = lambda I: cv2.inpaint((I * 255).clip(0, 255).astype(np.uint8), (~v.ok).astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
    base = cheio(v.I); X, Y = v.grade(); rr = np.radians(f.get('roda', 0)); dir_ = A(np.cos(rr), np.sin(rr)); cima = A(-np.sin(rr), np.cos(rr)); pele = np.median(v.I[v.ok & (v.I[..., 0] > v.I[..., 2] + .08) & (v.I[..., 0] > .6)], 0); trac = f.get('trac', (.16, .10, .16)); S = 8
    P2 = lambda q: np.stack(v.px(q[:, 0], q[:, 1]), 1); ris = lambda I, q, g, cor=trac: cv2.polylines(I, [np.round(P2(q) * S).astype(np.int32)], False, tuple(map(float, cor)), max(1, int(round(g * v.k))), cv2.LINE_AA, 3)
    def loc(c): d = np.stack([X - c[0], Y - c[1]], -1); return d @ dir_, d @ cima
    if f.get('em_volta'):                                        # a pálpebra com a cor que está em volta do olho
        mm = np.zeros(X.shape, bool)
        for c in f['olhos']: a, b = loc(c); mm |= (a / (c[2] * 1.55))**2 + ((b - c[3] * .1) / (c[3] * 1.45))**2 < 1
        mm |= cv2.dilate((~v.ok | (v.I.max(2) < .80)).astype(np.uint8), np.ones((15, 15))).astype(bool); i_ = nd.distance_transform_edt(mm, return_distances=False, return_indices=True); limpo = cv2.GaussianBlur(base[i_[0], i_[1]], (0, 0), 30)
    def olho(tipo):
        I = base.copy()
        for c in f['olhos']:
            a, b = loc(c); w, h = c[2], c[3]; sg = np.sign(c[0] - np.mean([o[0] for o in f['olhos']])); e = ((a - sg * w * .18) / (w * 1.42))**2 + ((b - h * .08) / (h * 1.22))**2; m = ss(1.0, .80, e); cor = np.median(base[(np.abs(a) < w * .7) & (b < -h * 1.05) & (b > -h * 1.5) & (base[..., 0] > base[..., 2] + .06) & (base[..., 0] > .5)], 0); cor = pele if np.isnan(cor).any() else cor; cor = limpo if f.get('em_volta') else cor.astype(np.float32); I = I * (1 - m[..., None]) + cor * m[..., None]; I = np.ascontiguousarray(I.astype(np.float32)); u = np.linspace(-1, 1, 25)[:, None]; cv = (-.30 * h - .42 * h * (1 - u**2)) if tipo == 'pisca' else (-.35 * h + .80 * h * (1 - u**2)); q = A(c[0], c[1]) + u * w * .98 * dir_ + cv * cima; ris(I, q, f.get('risco', .0030)); s = np.sign(c[0] - np.mean([o[0] for o in f['olhos']])); p0 = q[-1 if s > 0 else 0]; ris(I, np.stack([p0, p0 + dir_ * s * .004 + cima * (.003 if tipo == 'pisca' else -.003)]), .0024)
        return cv2.GaussianBlur(I, (0, 0), 1.4)
    def boca(tipo):
        bx, by, w = f['boca']; a, b = loc((bx, by)); m = ss(1., .72, (a / (w * 1.30))**2 + (b / (w * .55))**2); cor = np.median(base[(np.abs(a) < w * .8) & (np.abs(b + w * .6) < w * .15)], 0); I = np.ascontiguousarray((base * (1 - m[..., None]) + cor * m[..., None]).astype(np.float32)); c = A(bx, by); u = np.linspace(-1, 1, 25)[:, None]
        if tipo == 'triste': ris(I, c + u * w * .62 * dir_ + (-.22 * w * u**2 + .05 * w) * cima, .0017, (.42, .20, .18))
        else:
            ab, al = dict(fala_a=(.56, .34), fala_b=(.42, .50))[tipo]; e = (a / (w * ab))**2 + ((b + w * .05) / (w * al))**2; q = ss(1.05, .95, e)[..., None]; dentro = np.where(((a / (w * ab * .72))**2 + ((b + w * al * .75) / (w * al * .55))**2 < 1)[..., None], A(.80, .42, .42), A(.34, .12, .15)); I = np.ascontiguousarray((I * (1 - q) + dentro * q).astype(np.float32)); th = np.linspace(0, 2 * np.pi, 41)[:, None]; ris(I, c - cima * w * .05 + dir_ * w * ab * np.cos(th) + cima * w * al * np.sin(th), .0012, (.36, .16, .16))
        return cv2.GaussianBlur(I, (0, 0), 1.2)
    tira = {'rosto': (cv2.resize(base, (int((x1 - x0) * K), int((y1 - y0) * K)), interpolation=cv2.INTER_AREA), (x0, x1, y0, y1))}; pecas = []; uvq = lambda p, c: np.stack([(p[:, 0] - c[0]) / (c[1] - c[0]), (c[3] - p[:, 1]) / (c[3] - c[2])], 1); Ft = F[T]
    for t in ('pisca', 'ri') + (('fala_a', 'fala_b', 'triste') if 'boca' in f else ()):
        if t in ('pisca', 'ri'): c = (min(o[0] - o[2] * 1.35 for o in f['olhos']), max(o[0] + o[2] * 1.35 for o in f['olhos']), min(o[1] - o[3] * 1.35 for o in f['olhos']), max(o[1] + o[3] * 1.35 for o in f['olhos'])); I = olho(t)
        else: bx, by, w = f['boca']; c = (bx - w * 1.5, bx + w * 1.5, by - w * .8, by + w * .8); I = boca(t)
        c = (max(c[0], x0), min(c[1], x1), max(c[2], y0), min(c[3], y1)); a, b = v.px(c[0], c[3]); a2, b2 = v.px(c[1], c[2]); J = I[int(b):int(b2), int(a):int(a2)]; tira[t] = (cv2.resize(J, (int((c[1] - c[0]) * K), int((c[3] - c[2]) * K)), interpolation=cv2.INTER_AREA), c)
        # os triângulos da própria cara dentro da janela, cortados nela
        PP, NN, FF = corta(P, N, Ft, c); pecas.append((t, dict(p=PP + NN * .0011 + A(0, 0, .0006), n=NN, uv=uvq(PP, c), f=FF, W={'r_' + t: np.ones(len(PP))}, traco=np.zeros(len(PP)), ao=np.ones(len(PP)))))
    return tira, pecas, uvq

def corta(P, N, F, c):
    """Triângulos recortados por uma janela (x0, x1, y0, y1) vista de frente."""
    o, no, fo = [], [], []
    for t in F:
        pol = [(P[i], N[i]) for i in t]
        for ei, lim, s in ((0, c[0], 1), (0, c[1], -1), (1, c[2], 1), (1, c[3], -1)):
            q = []
            for i in range(len(pol)):
                a, b = pol[i], pol[(i + 1) % len(pol)]; da, db = s * (a[0][ei] - lim), s * (b[0][ei] - lim)
                if da >= 0: q.append(a)
                if da * db < 0: u = da / (da - db); q.append((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u))
            pol = q
            if len(pol) < 3: break
        if len(pol) < 3: continue
        k = len(o); o += [x[0] for x in pol]; no += [x[1] for x in pol]; fo += [(k, k + i, k + i + 1) for i in range(1, len(pol) - 1)]
    p = np.array(o); _, i0, inv = np.unique(np.round(p, 5), axis=0, return_index=True, return_inverse=True); f = inv.ravel()[np.array(fo)]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; return p[i0], uni(np.array(no)[i0]), f

def folha(im, tiras):
    """A pintura do autor em cima e uma faixa embaixo com o rosto em dobro e as caras. Tudo em 2048 x 2048: no celular vira 1024."""
    I = np.zeros((L, L, 3), np.float32); I[:L - FAIXA] = cv2.resize(im, (L, L - FAIXA), interpolation=cv2.INTER_AREA); x, y, larg = 0, 0, 0; conta = {'corpo': lambda u: u * [1, (L - FAIXA) / L]}
    for n, im_ in sorted(tiras.items(), key=lambda a: -a[1].shape[0]):
        h, w = im_.shape[:2]; h_ = min(h, FAIXA); im_ = im_ if h_ == h else cv2.resize(im_, (w, h_), interpolation=cv2.INTER_AREA); h = h_
        if y and y + h > FAIXA: x, y, larg = x + larg, 0, 0
        assert x + w <= L, (n, x, w); I[L - FAIXA + y:L - FAIXA + y + h, x:x + w] = im_; conta[n] = (lambda u, x=x, y=y, w=w, h=h: np.stack([(x + 2 + u[:, 0].clip(0, 1) * (w - 4)) / L, (L - FAIXA + y + 2 + u[:, 1].clip(0, 1) * (h - 4)) / L], 1)); larg = max(larg, w); y += h
    return I.clip(0, 1), conta

def morador(n, jeito, extra=None, pecas=None):
    f = FICHA[n]; ossos(n); P, N, U, F, im = le(n)
    if n in LIMPA: LIMPA[n](P, U, F, im)
    if n in VIRAM: P, N = VIRAM[n](P, N, U, F, im)
    W = pesos(n, P, U, F, im); T = rosto(n, P, N, U, F, im); tira, l, uvq = caras(n, P, N, U, F, im, T); print('rosto', T.sum(), {k: v[0].shape[:2] for k, v in tira.items()})
    cab = dict((a, c) for a, _, c in B.ESQ[n]['j'])['head']; os_ = ['r_' + t for t in ('pisca', 'ri', 'fala_a', 'fala_b', 'triste')]; [B.ESQ[n]['j'].append((b, 'head', cab)) for b in os_]; [B.ESQ[n]['p'].update({b: tuple(A(*cab) + A(0, .05, 0))}) for b in os_]
    tr = {k: v[0] for k, v in tira.items()}; mais = pecas(1., A(0, 0, 0), tr) if pecas else []; I, conta = folha(im, tr); ao = M2.oclui(P, N, F, .62)
    iT, inv = np.unique(F[T], return_inverse=True); k = len(P); p = np.concatenate([P, P[iT]]); uv = np.concatenate([conta['corpo'](U), conta['rosto'](uvq(P[iT], tira['rosto'][1]))]); f2 = F.copy(); f2[T] = inv.reshape(-1, 3) + k; g = lambda a: np.concatenate([a, a[iT]]); corpo = dict(p=p, n=g(N), uv=uv, f=f2, W={b: g(w) for b, w in W.items()}, ao=g(ao), traco=np.full(len(p), .35)); nc = len(p)
    todos = [corpo] + [dict(x, uv=conta[t](x['uv'])) for t, x in l] + [M2.rigida(x, o, conta[t], 1., A(0, 0, 0), .3) if isinstance(o, str) else dict(x, uv=conta[t](x['uv'])) for t, x, o in mais]; ks = ('p', 'n', 'uv', 'f', 'W', 'ao', 'traco'); r = M2.cola(*[{a: x[a] for a in ks} for x in todos]); m = np.zeros(len(r['p']), bool); m[k:nc + sum(len(x['p']) for _, x in l)] = True; r = MG.estilhaca(r, n, rosto=m)
    # os cacos que somem na sombra são os pequenos: um grande levava a canela inteira
    q = np.round(r['solto'] * 1e6).astype(int); u, i_ = np.unique(q, return_inverse=True); ar = np.zeros(len(u)); f_ = r['f']; np.add.at(ar, i_[f_[:, 0]], np.linalg.norm(np.cross(r['p'][f_[:, 1]] - r['p'][f_[:, 0]], r['p'][f_[:, 2]] - r['p'][f_[:, 0]]), axis=1)); val_ = u / 1e6; cy = np.bincount(i_, r['p'][:, 1]) / np.bincount(i_) / f['alt']; gr = (ar > np.median(ar) * .8) | (cy > .06) & (cy < .45); val_ = np.where(gr & (val_ > .76), .30 + .4 * (val_ - .76) / .24, val_); r['solto'] = val_[i_]
    O, V = M2.pessoa(n, jeito)
    if extra: extra(O, V)
    return [('corpo', r)], I, O, V
MG.morador = morador

# ================================================================ o jeito de andar e de ficar em pé de cada corpo
_pes, _passo, _baixa = M2.Gente.pes, M2.Gente.passo, G.baixa_bracos
def pes(s, R=(0, 0, 0), L=(0, 0, 0), **k): d = FICHA[s.nome].get('pe', 0) / s.h; return _pes(s, R=M2.vec(R, s.n) - [d, 0, 0], L=M2.vec(L, s.n) + [d, 0, 0], **k)      # o modelo está de perna aberta: em pé, os pés chegam mais perto
def passo(s, *a, **k): k.setdefault('x', FICHA[s.nome].get('anda_x', .075)); return _passo(s, *a, **k)
M2.Gente.pes, M2.Gente.passo = pes, passo
G.baixa_bracos = lambda m, g: _baixa(m, FICHA[m.nome]['abre'] if g else 0)

def vista(pecas, n, I, O, quais, nome, **k): M2.folha(n, pecas, I, O, quais, arq(nome), **k)

if __name__ == '__main__':
    n = sys.argv[1]; pecas, img, O, V, onde, brilho = getattr(G, n)(); sai = FICHA[n]['sai']; B.ESQ[sai] = B.ESQ[n]; print({k: round(v, 3) for k, v in V.items()}, 'triângulos', sum(len(r['f']) for _, r in pecas), 'pontos', len(pecas[0][1]['p']))
    if 'grava' in sys.argv: M2.grava(sai, onde, pecas, img, O, brilho)
    Image.fromarray((img * 255).astype(np.uint8)).save(arq(f'folha_cor_{n}.png'))
    if 'foto' in sys.argv: q = [(None, 0, 25), (None, 0, 90), (None, 0, 180), (None, 0, -60)] + [(a, u) for a in O if a != 'fala' for u in ((.12, .37, .62, .87) if a in ('anda', 'corre', 'luta1', 'luta2', 'saca') else (.45,))]; vista(pecas, n, img, O, q, f'folha_{n}.jpg', W=250, H=360, alt=FICHA[n]['alt'] * 1.25)
