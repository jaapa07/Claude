"""Moldura (capítulo 23): o quadro vazio que anda nas quinas de baixo e quer um instante para guardar. Talha de madeira dourada tirada da pintura, pés de leão, tinta roxa que escorre, um olho no alto.
uso: PASTA=<rascunho> python3 moldura.py [grava] [vistas]      precisa em PASTA: moldura.png (o desenho de frente, 832 x 1216)
A tela é a malha `tela` (UV 0 a 1, 1,14 x 1,46 m). Os movimentos só dobram a talha, a tela e os pés: o pulo de quina em quina é do script (scripts/enemy_ai/frame_enemy.gd)."""
import os, sys, time
import cv2
import numpy as np
from scipy import ndimage as nd
import mundo2 as M2, mundo2_gente as MG
from mundo2 import ss, uni, normais
from mundo2_escorpiao import fio, smin, casca
from mundo2_gestos import esculpida, osso
K = MG.K; A = lambda *x: np.array(x, float); N = 'moldura'
TX, TY, CY = .57, .73, 1.02                                      # meia tela e a altura do meio dela
B_ = .225; X1, Y1 = TX + B_, TY + B_                             # a talha em volta
W_, H_ = 768, 896                                                # a folha; as peças soltas ficam no vão da tela

def pintura():
    """O desenho com o vão da tela nas medidas do jogo: as quinas não esticam, só o meio das réguas."""
    i = cv2.imread(K.arq('moldura.png'))[..., ::-1].astype(np.float32) / 255; x = np.interp(np.linspace(-X1, X1, W_), [-X1, -TX, TX, X1], [34, 180, 650, 801]); y = np.interp(np.linspace(-Y1, Y1, H_), [-Y1, -TY, TY, Y1], [42, 210, 1027, 1187]); X, Y = np.meshgrid(x.astype(np.float32), y.astype(np.float32)); o = cv2.remap(i, X, Y, cv2.INTER_AREA)
    hsv = cv2.cvtColor(o, cv2.COLOR_RGB2HSV); h, s, v = [hsv[..., k] for k in range(3)]; yy, xx = np.mgrid[0:H_, 0:W_]; wx, wy = (xx / (W_ - 1) * 2 - 1) * X1, (yy / (H_ - 1) * 2 - 1) * Y1; vao = (np.abs(wx) < TX) & (np.abs(wy) < TY)
    cheio = ((s > .30) & ((h < 70) | (v < .35)) | (h > 262) & (s > .42)); cheio = nd.binary_closing(cheio, iterations=5) | (np.abs(wx) < TX + B_ * .60) & (np.abs(wy) < TY + B_ * .60); cheio = nd.binary_opening(nd.binary_fill_holes(cheio), iterations=4); l, n = nd.label(cheio); cheio = l == 1 + np.argmax(nd.sum(cheio, l, range(1, n + 1)))
    L = cv2.GaussianBlur(v, (0, 0), 2.2); g = cv2.GaussianBlur(v, (0, 0), 22); rel = np.clip((L - g) * 1.6, -.5, .6); ix = nd.distance_transform_edt(~nd.binary_erosion(cheio, iterations=3), return_distances=False, return_indices=True); o = o[ix[0], ix[1]]
    fino = cv2.bilateralFilter(o, 7, .10, 5); o = np.clip(fino * 1.35 - cv2.GaussianBlur(fino, (0, 0), 2.5) * .35, 0, 1); roxo = ss(255, 268, h) * ss(.35, .5, s); o = np.clip(o * (.92 + .18 * ss(.35, .75, o.mean(2)))[..., None], 0, 1)                                       # sombra mais funda e brilho mais seco: gravura, não foto
    q = np.round(o.mean(2) * 7) / 7; o = o * (.55 + .45 * (q / np.maximum(o.mean(2), .05)))[..., None]; return np.clip(o, 0, 1).astype(np.float32), cheio & ~vao, rel, roxo

def pecas():
    img, cheio, rel, roxo = pintura(); dist = nd.distance_transform_edt(cheio) - nd.distance_transform_edt(~cheio); px = W_ / (2 * X1); dist = nd.gaussian_filter(dist, 1.5) / px
    def le(M, P): return nd.map_coordinates(M, [(Y1 - (P[..., 1] - CY)) / (2 * Y1) * (H_ - 1), (P[..., 0] + X1) / (2 * X1) * (W_ - 1)], order=1, mode='nearest')
    def talha(P):
        x, y = np.abs(P[..., 0]), np.abs(P[..., 1] - CY); d = np.maximum(x - TX, y - TY); u = np.clip(d / B_, 0, 1); perfil = .050 + .050 * np.exp(-((u - .72) / .20)**2) + .030 * np.exp(-((u - .10) / .07)**2) - .020 * np.exp(-((u - .36) / .14)**2) + .085 * le(rel, P); s = le(dist, P); beira = np.clip(s / .035, 0, 1)**.5
        frente = P[..., 2] - perfil * (.35 + .65 * beira); tras = -P[..., 2] - .055 * (.4 + .6 * beira); return np.maximum(np.maximum(-s, -d), np.maximum(frente, tras))
    lo, hi = A(-X1 - .03, CY - Y1 - .03, -.09), A(X1 + .03, CY + Y1 + .03, .26); t = esculpida(talha, lo, hi, 5200); p = t['p']; t['uv'] = np.stack([np.clip((p[:, 0] + X1) / (2 * X1), .004, .996), np.clip((Y1 - (p[:, 1] - CY)) / (2 * Y1), .004, .996)], 1); t['ao'] = np.where(p[:, 2] < -.03, .55, np.clip(.86 + 1.2 * le(rel, p), .55, 1)); t['traco'] = np.full(len(p), .45)
    def sw(x0, y0): return lambda u, v: np.stack([(190 + x0 + 90 * np.clip(u, .03, .97)) / W_, (210 + y0 + 200 * np.clip(v, .02, .98)) / H_], 1)
    def tinge(x0, y0, f): yy = np.linspace(0, 1, 200)[:, None]; xx = np.linspace(0, 1, 90)[None]; img[210 + y0:410 + y0, 190 + x0:280 + x0] = np.clip(f(xx, yy), 0, 1)
    ouro, tin, olho, cz = sw(0, 0), sw(100, 0), sw(200, 0), sw(0, 210); esc, cl = A(.36, .20, .09), A(.98, .78, .36)
    tinge(0, 0, lambda x, y: esc + (cl - esc) * (ss(1., .0, y) * (.70 + .3 * np.sin(x * 19)))[..., None]); tinge(100, 0, lambda x, y: A(.13, .05, .30) + A(.44, .20, .62) * (np.exp(-((x - .32) / .10)**2) * ss(1, .3, y))[..., None] + 0 * y[..., None]); tinge(0, 210, lambda x, y: np.broadcast_to(A(.95, .92, .86)[None, None], (200, 90, 3)) * (1 - .45 * y[..., None]))
    tinge(200, 0, lambda x, y: np.where((np.hypot((x - .5) * 1., (y - .5) * 1.) < .13)[..., None], A(.10, .01, .03), A(.95, .13, .20) + A(.05, .55, .30) * ss(.42, .16, np.hypot(x - .5, y - .5))[..., None] - A(.55, .08, .10) * ss(.40, .50, np.hypot(x - .5, y - .5))[..., None]))
    l = [(t, 'dobra')]
    for s, L in ((1, 'L'), (-1, 'R')):                           # pé de leão: três dedos de ouro, garra de osso
        o = A(.62 * s, 0, .02); D = [[o + A((-.02 + a) * s, .15, .0), o + A((a * 1.5) * s, .105, .09 + f), o + A(a * 1.9 * s, .050, .165 + f)] for a, f in ((-.060, 0), (.0, .035), (.060, 0))]
        def pe(P, D=D, o=o):
            q = fio(P, [o + A(0, .24, -.02), o + A(0, .13, -.01)], [.085, .092], .03)
            for d in D: q = smin(q, fio(P, d, [.060, .058, .046], .01), .016)
            return np.maximum(q, .004 - P[..., 1])
        x = esculpida(pe, o - A(.22, .02, .18), o + A(.22, .34, .32), 420); x['uv'] = ouro(.5 + (x['p'][:, 0] - o[0]) * 2, 1 - x['p'][:, 1] / .30); x['traco'] = np.full(len(x['p']), .5); x['ao'] = .7 + .3 * ss(.0, .08, x['p'][:, 1]); l.append((x, 'pe_' + L))
        for d in D: e = d[2]; g = [e + A(0, .004, .030), e + A(0, .010, .070), e + A(0, -.044, .105)]; x = esculpida(lambda P: fio(P, g, [.024, .018, .002], .01), np.min(g, 0) - .03, np.max(g, 0) + .03, 50); x['uv'] = cz(np.full(len(x['p']), .5), (e[1] + .03 - x['p'][:, 1]) / .09); l.append((x, 'pe_' + L))
    rg = np.random.default_rng(4)                                # a tinta do que já foi guardado escorre da régua de cima e das quinas
    for x0, c, r in ((-.50, .34, .030), (-.38, .17, .022), (.30, .14, .020), (.43, .26, .027), (.52, .42, .032), (-.57, .55, .026)):
        g = [A(x0, CY + TY + .03, .050), A(x0 + rg.uniform(-.01, .01), CY + TY - c * .5, .052), A(x0 + rg.uniform(-.012, .012), CY + TY - c, .050)]; x = esculpida(lambda P: smin(fio(P, g, [r * 1.3, r * .55, r * .45], .01), np.linalg.norm((P - g[2]) / A(1, 1.3, .8), axis=-1) - r, .02), np.min(g, 0) - .07, np.max(g, 0) + .07, 110); x['uv'] = tin(.5 + (x['p'][:, 0] - x0) * 9, (g[0][1] - x['p'][:, 1]) / (c + .06)); x['traco'] = np.full(len(x['p']), .3); l.append((x, 'dobra'))
    o = A(0, CY + TY + B_ * .56, .125); x = esculpida(lambda P: np.linalg.norm((P - o) / A(1.25, .85, .6), axis=-1) - .070, o - .11, o + .11, 220); x['uv'] = olho(.5 + (x['p'][:, 0] - o[0]) / .185, .5 - (x['p'][:, 1] - o[1]) / .125); l.append((x, 'dobra'))          # o olho do brasão
    for r, _ in l: r.setdefault('ao', np.ones(len(r['p']))); r.setdefault('traco', np.full(len(r['p']), .35))
    def dobra(p): k = ss(.35, 1.85, p[:, 1]); return dict(base=1 - k, alto=k)
    for r, o_ in l: r['W'] = dobra(r['p']) if o_ == 'dobra' else {o_: np.ones(len(r['p']))}
    nx, ny = 6, 10; u, v = np.meshgrid(np.linspace(0, 1, nx + 1), np.linspace(0, 1, ny + 1)); f = [(j * (nx + 1) + i, (j + 1) * (nx + 1) + i, j * (nx + 1) + i + 1) for j in range(ny) for i in range(nx)] + [(j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i, (j + 1) * (nx + 1) + i + 1) for j in range(ny) for i in range(nx)]
    p = np.stack([(u.ravel() - .5) * 2 * TX, CY + (.5 - v.ravel()) * 2 * TY, np.full(u.size, .030)], 1); tela = dict(p=p, n=np.tile(A(0, 0, 1.), (len(p), 1)), uv=np.stack([u.ravel(), v.ravel()], 1), f=np.array(f), W=dobra(p), ao=np.ones(len(p)), traco=np.zeros(len(p)))
    return [('corpo', M2.cola(*[r for r, _ in l])), ('tela', tela)], img

def brilho(img): b = np.zeros(img.shape[:2]); b[210:410, 390:480] = .55 * (img[210:410, 390:480, 0] > .7); return b      # só o olho acende
class Quadro(M2.Gente):
    def __init__(s, nome, dur, ciclo=False): M2.B.Bicho.__init__(s, nome, dur, ciclo); s.nome = nome; s.h = 1.; s.u = s.t / s.dur; s.db = {}; s.vento = 0.
def movimentos():
    """Nada aqui sai do lugar: a talha dobra, o alto se inclina e os pés agarram."""
    O = {}
    def novo(d, c=False): return Quadro(N, d, c)
    def poe(m, x=0, z=0, y=0, pR=0, pL=0, bx=0): m.gira('base', x=bx, y=y, z=z); m.gira('alto', x=x, y=y, z=z); m.gira('pe_R', x=pR); m.gira('pe_L', x=pL); return m.fim()
    m = novo(2.4, True); S = m.S; O['parado'] = poe(m, x=2.2 * S(1), z=1.2 * S(1, .25), y=1.5 * S(1, .1), pR=3 * S(2), pL=3 * S(2, .3))
    m = novo(.98, True); S = m.S; O['anda'] = poe(m, x=3 + 2.5 * S(2), z=-4.5 * S(1, .08), y=5 * S(1, .2), pR=16 * np.clip(S(1), 0, 1) - 6 * np.clip(-S(1), 0, 1), pL=16 * np.clip(-S(1), 0, 1) - 6 * np.clip(S(1), 0, 1))
    m = novo(1.5); k = lambda *a: m.K(*a, em=(0, .33, .43, .51, .67, .93, 1)); O['morde'] = poe(m, x=k(0, -16, -18, 26, 22, 2, 0), pR=k(0, 10, 12, -14, -12, 0, 0), pL=k(0, 10, 12, -14, -12, 0, 0))
    m = novo(.9); k = lambda *a: m.K(*a, em=(0, .12, .35, .62, 1)); O['engole'] = poe(m, x=k(0, -14, 9, -4, 0), z=k(0, 3, -3, 1, 0), pR=k(0, 8, -4, 0, 0), pL=k(0, 8, -4, 0, 0))
    m = novo(1.35); k = lambda *a: m.K(*a, em=(0, .30, .60, .68, .80, 1)); O['cospe'] = poe(m, x=k(0, -10, -20, 18, 12, 0) + 1.2 * m.S(20) * k(0, 1, 1, 0, 0, 0), pR=k(0, 6, 12, -10, -6, 0), pL=k(0, 6, 12, -10, -6, 0))
    m = novo(.6); k = lambda *a: m.K(*a, em=(0, .2, .55, 1)); O['dano'] = poe(m, x=k(0, -12, 6, 0), y=k(0, 8, -3, 0), z=k(0, -5, 2, 0), pR=k(0, 14, 0, 0), pL=k(0, 6, 0, 0))
    m = novo(2.6, True); S = m.S; O['tonta'] = poe(m, x=-5 + 3 * S(2), z=7 * S(1), y=6 * S(1, .25), pR=8 * S(2), pL=8 * S(2, .5))
    m = novo(.9); k = lambda *a: m.K(*a, em=(0, .45, .72, 1)); O['nasce'] = poe(m, x=k(30, 18, -10, 0), z=k(0, 4, -2, 0), pR=k(-30, -20, 8, 0), pL=k(-30, -20, 8, 0))
    m = novo(1.1); k = lambda *a: m.K(*a, em=(0, .18, .5, 1)); O['morre'] = poe(m, x=k(0, 14, -24, -38), z=k(0, -6, 10, 14), y=k(0, 4, -8, -12), pR=k(0, 20, 40, 46), pL=k(0, 10, 34, 46)); return O

if __name__ == '__main__':
    t0 = time.time(); J = [('root', None, (0., 0., 0.)), ('hips', 'root', (0., .06, 0.)), ('base', 'hips', (0., .10, 0.)), ('alto', 'base', (0., .55, 0.)), ('pe_R', 'hips', (-.62, .17, 0.)), ('pe_L', 'hips', (.62, .17, 0.))]
    M2.B.ESQ[N] = dict(desl=(0, 0, 0), j=J, p=dict(root=(0, .05, 0), hips=(0, .1, 0), base=(0, .5, 0), alto=(0, 1.9, 0), pe_R=(-.62, .02, .15), pe_L=(.62, .02, .15)), extra={}); M2.SOLO[N] = dict(esc=1., base=A(0, 0, 0), pano=[], alt=1.95); M2.C.PECAS[N] = dict(alt=1.95, giro=0, vol=N)
    P, img = pecas(); O = movimentos(); print({n: len(r['f']) for n, r in P}, round(time.time() - t0), 's')
    if 'grava' in sys.argv: M2.grava(N, M2.BICHOS, P, img, O, brilho(img))
    if 'vistas' in sys.argv: P[1][1]['uv'] = np.full_like(P[1][1]['uv'], 0) + [(190 + 145) / W_, 380 / H_];          # na folha a tela fica escura: a cara é do jogo
    M2.folha(N, P, img, O, [(None, 0, 0), (None, 0, 40), (None, 0, 90), (None, 0, 180), ('morde', .43, 50), ('morde', .55, 50)], K.arq('vistas_moldura.jpg'), W=760, H=800, alt=2.3, cols=3)
