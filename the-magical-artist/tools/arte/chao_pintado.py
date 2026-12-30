"""Chão pintado: faixas de 16 m que se repetem de lado sem emenda. Monta um relevo simples (caminho, pedras, tufos, lajes),
fotografa de cima para baixo na inclinação VISTA e entrega para ser pintado; depois junta as faixas prontas em um arquivo só para o jogo.
uso: python3 chao_pintado.py foto <pasta do pintor>   |   python3 chao_pintado.py junta <pasta das pinturas> [zona=arquivo ...]"""
import os, sys
import numpy as np
from numba import njit
from PIL import Image
from scipy import ndimage as nd
from malha import ruido
from pincel import guarda
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..')
L, Z0, Z1, VISTA, PX, W, H = 16., -7., 6.5, np.radians(24.), 96., 1536, 640                              # metros de lado, fundo, frente, inclinação, pontos por metro
hexa = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float) / 255
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * (t[..., None] if np.ndim(t) == 2 else t)
FAIXAS = ('vila_a', 'vila_b', 'mata_a', 'mata_b', 'serra_a', 'serra_b', 'laje_a', 'laje_b'); D = .0208                                    # tamanho de cada ponto do relevo


@njit(fastmath=True)
def _olha(h, cor, W, H, topo, px, sen, cos, d, z0):
    """Vista de cima em ângulo: anda de perto para longe e só pinta o que ainda não foi coberto."""
    nz, nx = h.shape; im = np.zeros((H, W, 3)); pr = np.full((H, W), -1.); y = np.full(W, H, np.int64)
    for i in range(nz - 1, -1, -1):
        z = z0 + (i + .5) * d
        for x in range(W):
            j = int((x + .5) / px / d) % nx; v = int((z * sen - h[i, j] * cos) * px + topo)
            if v < y[x]:
                for q in range(max(v, 0), min(y[x], H)): im[q, x] = cor[i, j]; pr[q, x] = z * cos + h[i, j] * sen
                y[x] = max(v, 0)
    return im, pr


def relevo(zona, sem):
    """Altura, cor e aresta (para o traço) de uma faixa, numa grade que se repete em x."""
    g = np.random.default_rng(sem); nx, nz = int(round(L / D)), int(round((Z1 - Z0) / D)); x = (np.arange(nx) + .5) * L / nx; z = Z0 + (np.arange(nz) + .5) * D; X, Z = np.meshgrid(x, z)
    R = lambda c, s, o=4: np.asarray(ruido(nz, nx, c, sem * 37 + s, o)); w = 2 * np.pi / L; a1, a2, a3 = g.uniform(0, 6.28, 3); meio = .30 * np.sin(w * X + a1) + .16 * np.sin(2 * w * X + a2); larg = 1.55 + .22 * np.sin(3 * w * X + a3) + (R(40, 1) - .5) * .8; q = np.abs(Z - meio) - larg
    cam = 1 - suave(-.10, .16, q); m = R(150, 2); n = R(26, 3); f = R(7, 4, 2); borda = np.zeros_like(X); h = np.zeros_like(X)
    P = dict(vila=('3f7d4c', '86b356', 'c3c866', 'b98d6c', 'dcb48c', '9b7363'), mata=('4a6b3c', '93974a', 'd8a63f', '86604f', 'b98a63', '5f4148'), serra=('3d6b66', '6f9a80', '8d74ae', '8d7c8e', 'c3adb2', '5d5072'), laje=('4c7a5c', '86a96a', 'a9b66d', '7f7894', 'b7a9b8', '473f63'))[zona]; esc, med, cla, t1, t2, t3 = [hexa(c) for c in P]
    capim = mix(mix(esc, med, suave(.25, .62, m * .55 + n * .45)), cla, suave(.60, .86, n * .6 + f * .4)); terra = mix(mix(t1, t2, suave(.30, .72, R(60, 5) * .6 + n * .4)), t3, suave(.62, .80, R(34, 6)) * .5)
    cor = mix(capim, terra, cam); h = h + (1 - cam) * (.05 + .10 * n + .05 * f) + cam * (.02 * n)
    def bola(px, pz, r, alt, c, achat=1., giro=0.):
        """Pedra meio enterrada (ou tufo redondo), com luz de cima à direita."""
        nonlocal h, cor, borda
        dx = (X - px + L / 2) % L - L / 2; dz = Z - pz; k = (np.abs(dx) < r * 1.6) & (np.abs(dz) < r * 1.6)
        if not k.any(): return
        u, v = dx[k], dz[k]; ca, sa = np.cos(giro), np.sin(giro); u, v = u * ca + v * sa, (-u * sa + v * ca) / achat; d = np.hypot(u, v) / r * (1 + .10 * np.sin(3 * np.arctan2(v, u) + giro * 5) + .06 * np.sin(5 * np.arctan2(v, u) + giro * 9)); e = d < 1
        hh = alt * np.sqrt(np.clip(1 - d * d, 0, 1))**.7; l = np.clip(.62 + .42 * (-v / r) + .34 * (u / r) , 0, 1); cc = c * (.62 + .62 * l)[:, None]; H0 = h[k]; C0 = cor[k]; B0 = borda[k]; s = (~e) & (d < 1.35) ; C0[s] *= (.72 + .28 * ((d[s] - 1) / .35))[:, None]; H0[e] = np.maximum(H0[e], hh[e]); C0[e] = cc[e]; B0[e & (d > .90)] = 1; h[k] = H0; cor[k] = C0; borda[k] = B0
    if zona in ('vila', 'mata', 'serra'):
        n_p = dict(vila=34, mata=22, serra=46)[zona]
        for i in range(n_p):                                                                                                      # pedras acompanhando as beiras do caminho
            px = g.uniform(0, L); lado = 1 if i % 2 else -1; c = .30 * np.sin(w * px + a1) + .16 * np.sin(2 * w * px + a2); r = g.uniform(.07, .24) * (1.35 if zona == 'serra' else 1.); bola(px, c + lado * (1.62 + g.normal(0, .16)), r, r * g.uniform(.45, .8), hexa(g.choice(['a89cb4', '8b84a4', 'c1b0b5', '9a94a0'])), g.uniform(.65, .9), g.uniform(0, 3))
        for i in range(dict(vila=16, mata=8, serra=34)[zona]): r = g.uniform(.03, .08); bola(g.uniform(0, L), g.uniform(-1.2, 1.2), r, r * .5, hexa('b5a2a4'), .8, g.uniform(0, 3))
        for i in range(dict(vila=15, mata=20, serra=15)[zona]):                                                                   # moitas baixas e tufos
            pz = g.choice([g.uniform(-6.6, -2.4), g.uniform(2.3, 6.2)]); r = g.uniform(.22, .52); c = hexa(g.choice(dict(vila=['4f8f4d', '6da552', '3f7f59'], mata=['5b7a3b', '8a8a3c', 'c08a35'], serra=['8a6fb0', '4d7d74', 'a184bd'])[zona]))
            for _ in range(7): bola(g.normal(0, r * .55) + (px0 := g.uniform(0, L) if _ == 0 else px0), pz + g.normal(0, r * .28), r * g.uniform(.4, .7), r * g.uniform(.55, .95), c * g.uniform(.85, 1.15), .8, g.uniform(0, 3))
    if zona == 'mata':                                                                                                            # raízes atravessando
        for i in range(5):
            px, pz, a = g.uniform(0, L), g.choice([-2.6, 2.4]) + g.normal(0, .5), g.uniform(-.5, .5)
            for t in np.linspace(0, 1, 46): bola(px + t * 2.6 * np.cos(a), pz + t * 1.5 * np.sin(a) * 2 + .16 * np.sin(t * 9 + i), .10 * (1.15 - t), .12 * (1.1 - t), hexa('7a5342'), 1.)
    if zona == 'serra':                                                                                                           # chapas de pedra no caminho
        for i in range(11): px = (i + g.uniform(.2, .8)) * L / 11; r = g.uniform(.45, .72); bola(px, g.uniform(-.75, .75), r, .05, hexa(g.choice(['a99bb0', 'b9a6ae', '968ba8'])), g.uniform(.55, .75), g.uniform(-.4, .4))
    if zona == 'laje':
        from texturas import celulas
        from scipy.spatial import cKDTree
        N_ = 150; p = np.stack([g.random(N_) * L, Z0 + g.random(N_) * (Z1 - Z0)], 1); Q = np.stack([(X + (R(60, 8, 3) - .5) * .35).ravel(), (Z + (R(60, 9, 3) - .5) * .35).ravel()], 1)
        for _ in range(4):
            pp = np.concatenate([p + [k * L, 0] for k in (-1, 0, 1)]); i = cKDTree(pp * [1, 1.25]).query(Q * [1, 1.25])[1]; b = i % N_; dd = Q - pp[i]; c_ = np.maximum(np.bincount(b, minlength=N_), 1); p = p + np.stack([np.bincount(b, dd[:, k], N_) / c_ for k in (0, 1)], 1); p[:, 0] %= L
        pp = np.concatenate([p + [k * L, 0] for k in (-1, 0, 1)]); d, i = cKDTree(pp * [1, 1.25]).query(Q * [1, 1.25], k=2); b = (d[:, 1] - d[:, 0]).reshape(X.shape); k = (i[:, 0] % N_).reshape(X.shape); tons = np.array([hexa(c) for c in ('8f86a3', 'a497ad', 'b8a7b2', '7d7898', '9c9aa8', 'a893a6')])[g.integers(0, 6, N_)] * g.uniform(.88, 1.1, (N_, 1)); junta = 1 - suave(.03, .10, b)
        falta = suave(.60, .66, R(120, 10) - .22 * (1 - suave(.7, 2.4, np.abs(Z + .3 * np.sin(2 * w * X + a1))))); lj = tons[k] * (.86 + .28 * R(46, 11))[..., None]; cor = mix(mix(lj, capim * .8, np.maximum(junta * .9, falta)), lj * 1.12, (suave(.10, .13, b) * (1 - suave(.15, .20, b))) * .5 * (1 - falta)); h = .05 * (1 - junta) * (1 - falta) + falta * (.06 + .10 * n) + junta * .02; borda = np.maximum(borda, ((b > .035) & (b < .06) & (falta < .5)).astype(float))
    pts = dict(vila=(['ffffff', 'ffd9e6', 'ffe28a', 'f7a6c4'], 520), mata=(['f2b63c', 'e2772f', 'c9432f', '6ea0ff'], 760), serra=(['b48ae0', 'f2e6ff', 'e8c86a'], 420), laje=(['d2412f', 'e9772f', 'f0b040'], 230))[zona]                      # flores, pétalas e folhas caídas
    for i in range(pts[1]):
        px, pz = g.uniform(0, L), g.uniform(Z0 + .2, Z1 - .2)
        if zona in ('vila', 'serra') and abs(pz) < 1.9 and g.random() > .18: continue
        r = g.uniform(.028, .062); dx = (X[0] - px + L / 2) % L - L / 2; ix = np.where(np.abs(dx) < r)[0]; iz = np.where(np.abs(z - pz) < r * 1.6)[0]
        if len(ix) and len(iz): s = np.ix_(iz, ix); e = np.hypot(dx[ix][None], (z[iz][:, None] - pz) / 1.6) < r; C = cor[s]; C[e] = hexa(pts[0][g.integers(len(pts[0]))]); cor[s] = C; Hh = h[s]; Hh[e] += .05; h[s] = Hh
    gy, gx = np.gradient(nd.gaussian_filter(h, 1.2, mode=('nearest', 'wrap')), D); luz = np.clip(.88 + (gy * -.35 + gx * -.30), .58, 1.22); return h, np.clip(cor * luz[..., None], 0, 1), borda, cam


def foto(pasta):
    for i, nome in enumerate(FAIXAS):
        zona = nome[:-2]; h, cor, borda, cam = relevo(zona, 11 + i * 5); sen, cos = np.sin(VISTA), np.cos(VISTA); topo = H - Z1 * sen * PX; im, pr = _olha(h, cor, W, H, topo, PX, sen, cos, D, Z0); bo, _ = _olha(h, np.repeat(borda[..., None], 3, -1), W, H, topo, PX, sen, cos, D, Z0)
        f = Image.open(os.path.join(RAIZ, 'assets/environments/fundos', dict(vila='bg_vila', mata='bg_floresta', serra='bg_serra', laje='bg_castelo')[zona] + '.webp')).convert('RGB').resize((W, H)); vazio = im.sum(-1) == 0; alt = max(int(vazio.any(1).sum()), 1); fu = np.asarray(f.crop((0, int(H * .62), W, H)).resize((W, alt)), float) / 255; im[:alt] = np.where(vazio[:alt, :, None], fu, im[:alt])
        z = np.where(vazio, 0, .16 + .84 * np.clip((pr - (Z0 * cos)) / ((Z1 - Z0) * cos), 0, 1)); guarda(pasta, 'chao_' + nome, im, z, (bo[..., 0] > .3) & ~vazio); print('chao_' + nome, 'topo', round(topo, 1), 'fundo', alt, flush=True)

TOPO, ALTO = 112, 512                                                                                     # primeira linha só de chão e altura de cada faixa no arquivo
def v_de(z, y): return ((z * np.sin(VISTA) - y * np.cos(VISTA)) * PX + H - Z1 * np.sin(VISTA) * PX - TOPO) / (H - TOPO)              # onde um ponto do terreno cai na faixa pintada (nivel.py usa)

def petalas(o, faixas=(6, 7)):
    """As pinceladas vermelhas do calçamento pareciam sangue: a pedra é refeita por baixo e no lugar caem pétalas de ipê-rosa."""
    import cv2
    a = np.asarray(o).copy(); g = np.random.default_rng(11)
    for i in faixas:
        f = a[i * ALTO:(i + 1) * ALTO]; h, s, v = cv2.split(cv2.cvtColor(f, cv2.COLOR_RGB2HSV)); m = (((h < 11) | (h > 171)) & (s > 105) & (v > 95)).astype('u1'); n, _, st, ce = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((3, 3), 'u1'))); f[:] = cv2.inpaint(f, cv2.dilate(m, np.ones((5, 5), 'u1')) * 255, 5, cv2.INPAINT_TELEA); q = cv2.resize(f, None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC)
        for k in range(1, n):
            if st[k, 4] < 14: continue
            for _ in range(1 + (st[k, 4] > 60) + (st[k, 4] > 130)):
                c = (ce[k] + g.normal(0, 4.2, 2)) * 4; r, t = g.uniform(17, 25), g.uniform(0, 6.28); u = np.linspace(0, 2 * np.pi, 26); x = np.sin(u) * .58 * (1 + .22 * np.cos(u)); y = np.cos(u) - .30 * np.exp(-(np.minimum(u, 2 * np.pi - u) / .34)**2); w = np.stack([x * np.cos(t) - y * np.sin(t), (x * np.sin(t) + y * np.cos(t)) * .62], 1) * r
                cor = np.array([[250, 196, 214], [244, 168, 196], [255, 222, 230]][g.integers(3)]) * g.uniform(.86, 1.); cv2.fillPoly(q, [np.round((c + w + [2.5, 4.5]) * 16).astype(int)], tuple(int(x) for x in q[int(np.clip(c[1], 0, q.shape[0] - 1)), int(np.clip(c[0], 0, q.shape[1] - 1))] * .62), cv2.LINE_AA, 4); cv2.fillPoly(q, [np.round((c + w) * 16).astype(int)], tuple(int(x) for x in cor), cv2.LINE_AA, 4)
        f[:] = cv2.resize(q, (f.shape[1], f.shape[0]), interpolation=cv2.INTER_AREA)
    return Image.fromarray(a)

def junta(pasta, usa):
    """Empilha as oito faixas pintadas em um arquivo só (lista de camadas do jogo)."""
    o = Image.new('RGB', (W, ALTO * len(FAIXAS)))
    for i, n in enumerate(FAIXAS):
        a = os.path.join(pasta, 'chao_' + usa.get(n, n + '_1') + '.png'); a = a if os.path.exists(a) else os.path.join(pasta, f'chao_{n[:-1]}a_1.png'); o.paste(Image.open(a).convert('RGB').crop((0, TOPO, W, H)).resize((W, ALTO), Image.LANCZOS), (0, i * ALTO)); print(n, os.path.basename(a))
    petalas(o).save(os.path.join(RAIZ, 'assets/environments/faixas.webp'), quality=92, method=6)

if __name__ == '__main__':
    if sys.argv[1] == 'foto': foto(sys.argv[2])
    else: junta(sys.argv[2], dict(a.split('=') for a in sys.argv[3:]))
