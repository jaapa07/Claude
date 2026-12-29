"""Peças do cenário: vila de papiro, floresta de ipês, rio de tinta e ruína.
Cada peça é uma malha só (uma chamada de desenho). COLOR: r = oclusão, g = espessura do contorno, b = balanço ao vento, a = camada da textura.
A segunda superfície, "quadros", mostra os desenhos do autor (mesmo atlas das páginas do livro).
uso: python3 cenario.py [peça...]"""
import json, os, sys, time
import numpy as np
from malha import Malha, caixa, tubo, elipsoide, faces_grade, grava_glb, rot, curva, uni
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); PASTA = os.path.join(RAIZ, 'assets', 'environments', 'pecas')
CAMADAS = ['pedra', 'madeira', 'reboco', 'papiro', 'papiro_azul', 'pano', 'rocha', 'ruina', 'casca', 'laca', 'ouro', 'papel', 'tinta', 'terra', 'grama', 'cera', 'janela', 'lanterna', 'telha', 'caiada', 'tatame']      # janela e lanterna têm luz própria
R_ = np.random.default_rng


from numba import njit, prange
@njit(parallel=True, fastmath=True)
def _oclui(P, N, G, lo, vx, alc, n, chao):
    o = np.zeros(len(P)); pas = int(alc / vx)
    for i in prange(len(P)):
        nx, ny, nz = N[i]; ax, ay, az = (0., 0., 1.) if abs(ny) > .9 else (0., 1., 0.); tx, ty, tz = ay * nz - az * ny, az * nx - ax * nz, ax * ny - ay * nx; l = (tx * tx + ty * ty + tz * tz)**.5 + 1e-9; tx, ty, tz = tx / l, ty / l, tz / l; bx, by, bz = ny * tz - nz * ty, nz * tx - nx * tz, nx * ty - ny * tx; liv = 0.; tot = 0.
        for k in range(n):
            c = 1 - (k + .5) / n; s = (1 - c * c)**.5; a = 2.39996 * k + i * 1.7; u, v = s * np.cos(a), s * np.sin(a); dx, dy, dz = tx * u + nx * c + bx * v, ty * u + ny * c + by * v, tz * u + nz * c + bz * v; bate = 0.
            for q in range(2, pas + 2):
                d = (q + .3) * vx; y = P[i, 1] + ny * vx * .8 + dy * d
                if chao and y < 0: bate = 1 - q / (pas + 2); break
                x = int((P[i, 0] + nx * vx * .8 + dx * d - lo[0]) / vx); yy = int((y - lo[1]) / vx); z = int((P[i, 2] + nz * vx * .8 + dz * d - lo[2]) / vx)
                if x < 0 or yy < 0 or z < 0 or x >= G.shape[0] or yy >= G.shape[1] or z >= G.shape[2]: break
                if G[x, yy, z]: bate = 1 - q / (pas + 2); break
            liv += (1 - bate) * c; tot += c
        o[i] = liv / tot
    return o


LUZES = {}
class Peca:
    def __init__(s): s.M, s.Q, s.L = Malha(), Malha(), []

    def soma(s, mat, P, F, uv, ao=1., traco=1., liv=0., orienta=None, N=None):
        s.M.soma(P, F, uv, ao=ao, traco=traco, livre=liv, orienta=orienta, N=N); s.M.c[-1][:, 3] = (CAMADAS.index(mat) * 12 + 6) / 255

    def bloco(s, mat, c, tam, r=None, ch=.12, ao=1., liv=0., traco=1.):
        """Caixa chanfrada com a textura em metros; o veio da madeira segue o lado mais comprido."""
        P, F, _ = caixa((0, 0, 0), tam, None, ch); k = np.arange(len(P)) % 3; e = int(np.argmax(tam)); uv = np.zeros((len(P), 2)); c = np.asarray(c, float); d = c.sum() * .37
        for a in range(3): o = [i for i in range(3) if i != a]; v = e if e in o else (1 if 1 in o else 2); u = [i for i in o if i != v][0]; uv[k == a] = np.stack([P[k == a, u] + d, -P[k == a, v] + d * 1.7], 1)
        s.soma(mat, (P @ np.asarray(r).T if r is not None else P) + c, F, uv, ao, traco, liv)

    def tub(s, mat, pts, r, seg=10, pontas=True, ao=1., liv=0., traco=1., quina=2., frente=(0, 0, 1), rb=None):
        C = np.array(pts, float); r = np.broadcast_to(np.asarray(r, float), len(C)); P, uv, ce = tubo(C, r, rb, seg, frente, quina); comp = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; uv = np.stack([uv[..., 0] * 2 * np.pi * max(r.max(), .02), np.repeat(comp[:, None], seg + 1, 1)], -1)
        s.soma(mat, P.reshape(-1, 3), faces_grade(len(C), seg + 1), uv.reshape(-1, 2), ao, traco, liv, orienta=ce.reshape(-1, 3))
        if pontas:
            for i, o in ((0, 1), (-1, -2)): q = P[i, :-1]; m = C[i]; X = np.vstack([[m], q]); f = [[0, a + 1, (a + 1) % seg + 1] for a in range(seg)]; k = np.delete(np.arange(3), np.argmax(np.abs(np.cross(X[1] - m, X[1 + seg // 4] - m)))); s.soma(mat, X, f, (X - m)[:, k] + m.sum(), ao, traco, liv, orienta=C[o])

    def bola(s, mat, c, r, seg=12, an=8, ao=1., liv=0., traco=1., rt=None): P, uv = elipsoide(c, np.broadcast_to(r, 3), seg, an, rt); s.soma(mat, P.reshape(-1, 3), faces_grade(an + 1, seg + 1), (uv * [2 * np.pi * np.max(r), np.pi * np.max(r)]).reshape(-1, 2), ao, traco, liv, orienta=np.asarray(c, float))

    def grade(s, mat, P, uv, orienta=None, ao=1., liv=0., traco=1.): n, m = P.shape[:2]; s.soma(mat, P.reshape(-1, 3), faces_grade(n, m), np.asarray(uv).reshape(-1, 2), ao, traco, liv, orienta=orienta)

    def parede(s, mat, o, u, v, nu=6, nv=5, traco=1.):
        """Retângulo a partir do canto `o`, com subdivisões para a sombra de contato."""
        o, u, v = (np.asarray(x, float) for x in (o, u, v)); a, b = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); P = o + a[..., None] * u + b[..., None] * v; n = np.cross(u, v); s.grade(mat, P, np.stack([a * np.linalg.norm(u) + o.sum(), -b * np.linalg.norm(v)], -1), orienta=(P - uni(n) * .1).reshape(-1, 3), traco=traco)

    def quadro(s, k, c, w, h, r=None, liv=.35, vara=True):
        """Desenho do autor pendurado em papiro, com varas."""
        r = np.eye(3) if r is None else np.asarray(r); u, v = np.meshgrid(np.linspace(0, 1, 5), np.linspace(0, 1, 7)); P = np.stack([(u - .5) * w, (.5 - v) * h, .03 * np.sin(v * 5) * v], -1); uv = np.stack([(k % 4 + u * .99 + .005) / 4, (k // 4 + v * .99 + .005) / 3], -1)
        for z in (1, -1): s.Q.soma(((P + [0, 0, .006 * z]).reshape(-1, 3)) @ r.T + c, faces_grade(7, 5), uv.reshape(-1, 2), livre=(v * liv).ravel(), traco=.6, orienta=((P - [0, 0, z * .5]).reshape(-1, 3)) @ r.T + c)
        if vara:
            for y, li in ((h / 2, 0.), (-h / 2, liv)): s.tub('madeira', (np.array([[-w / 2 - .07, y, 0], [w / 2 + .07, y, 0]]) @ r.T) + c, .026, 6, liv=li, frente=(0, 1, 0)); [s.bola('ouro', np.array([x, y, 0]) @ r.T + c, .038, 7, 5, liv=li) for x in (-w / 2 - .08, w / 2 + .08)]

    def lanterna(s, c, r=.17, corda=.25, liv=.5):
        s.L.append([*np.round(np.asarray(c, float), 2).tolist(), round(r * 6.5, 2)]); c = np.asarray(c, float); s.tub('madeira', [c + [0, r * 1.25 + corda, 0], c + [0, r * 1.2, 0]], .009, 5, liv=liv * .6, traco=.4)
        a = np.linspace(0, np.pi, 9); p = np.stack([np.sin(a)**.75 * r * (1 + .05 * np.cos(a * 16)), np.cos(a) * r * 1.22], 1); h = np.linspace(0, 2 * np.pi, 13); P = c + np.stack([p[:, None, 0] * np.sin(h), np.repeat(p[:, None, 1], 13, 1), p[:, None, 0] * np.cos(h)], -1); s.grade('lanterna', P, np.stack(np.broadcast_arrays(h[None] / 6.283, a[:, None] / np.pi), -1), orienta=c, liv=liv)
        for y, k in ((r * 1.14, .62), (-r * 1.14, .62)): s.tub('laca', [c + [0, y - .025, 0], c + [0, y + .025, 0]], r * k, 10, liv=liv, frente=(1, 0, 0))
        s.tub('pano', [c + [0, -r * 1.2, 0], c + [0, -r * 1.9, 0]], [.014, .035], 6, liv=liv * 1.3, traco=.6, frente=(1, 0, 0))

    def sombra(s, chao=True, alc=1.1, n=30):
        """Oclusão real da peça toda, caminhando numa grade de cubinhos (rápido também no castelo)."""
        g = s.M.junta(); P, N_, F = g['p'], g['n'], g['f']; vx = float(np.clip(np.ptp(P, 0).max() / 170, .035, .13)); lo = P.min(0) - 3 * vx; dim = np.ceil(np.ptp(P, 0) / vx).astype(int) + 7; grade = np.zeros(dim, np.uint8); T = P[F]
        lado = np.linalg.norm(np.stack([T[:, 1] - T[:, 0], T[:, 2] - T[:, 1], T[:, 0] - T[:, 2]], 1), axis=-1).max(1); k = np.ceil(lado / vx * 1.6).astype(int) + 1
        for q in np.unique(k): a, b = np.meshgrid(np.linspace(0, 1, q + 1), np.linspace(0, 1, q + 1)); m = a + b <= 1.0001; a, b = a[m], b[m]; t = T[k == q]; X = t[:, None, 0] + a[None, :, None] * (t[:, None, 1] - t[:, None, 0]) + b[None, :, None] * (t[:, None, 2] - t[:, None, 0]); I = ((X.reshape(-1, 3) - lo) / vx).astype(int); grade[I[:, 0], I[:, 1], I[:, 2]] = 1
        o = _oclui(P, N_, grade, lo, vx, max(alc, vx * 9), n, chao); o = np.clip((o - .12) / .80, 0, 1)**.9; i = 0
        for c in s.M.c: c[:, 0] *= .30 + .70 * o[i:i + len(c)]; i += len(c)

    def grava(s, nome, chao=True, alc=1.1):
        LUZES[nome] = s.L; s.sombra(chao, alc); os.makedirs(PASTA, exist_ok=True); grava_glb(os.path.join(PASTA, nome + '.glb'), [('mundo', s.M)] + ([('quadros', s.Q)] if s.Q.nv else []), nome=nome)


# ================================================================ telhado: folhas de papiro sobrepostas, cumeeira em rolo
def telhado(p, w, d, sobe, y0, mat='papiro', fil=6, larg=.85, sem=1, cx=0., cz=0., rolo=True, bico=.24):
    r = R_(sem); base = lambda t, x, s: np.stack([x + cx, y0 + sobe * np.maximum(1 - t, 0)**1.28 + bico * np.abs(2 * x / w)**3 * (.35 + .65 * t), s * t * d / 2 + cz], -1); nc = max(3, int(round(w / larg)))
    for s in (1, -1):
        for j in range(fil - 1, -1, -1):
            t0, t1 = j / fil, (j + 1) / fil + .045; X = np.linspace(-w / 2, w / 2, nc + 1) + r.uniform(-.09, .09, nc + 1) * np.r_[0, np.ones(nc - 1), 0]
            for i in range(nc):
                a, b = np.meshgrid(np.linspace(X[i] - .02, X[i + 1] + .02, 4), np.linspace(0, 1, 4)); t = t0 + b * (t1 - t0) + r.uniform(-.012, .012) * b + .010 * np.sin(a * 7 + j) * b; e = .020 + .075 * b**1.5 + r.uniform(0, .018); P = base(np.clip(t, 0, 1.03), a, s) + np.stack([0 * a, e, 0 * a + s * e * .3], -1); du = r.random() * 3
                s_o = P - np.array([0, .4, s * .2]); p.grade(mat, P, np.stack([a + du, b * d / 2 / fil * 1.2 + j * .43 + du], -1), orienta=s_o.reshape(-1, 3), ao=(.42 + .58 * np.clip(b / .45, 0, 1) - .12 * r.random() * (i % 2)).ravel()); q = np.stack([P[-1], P[-1] - [0, .050, 0]]); p.grade(mat, q, np.stack([np.tile(a[-1] + du, (2, 1)), [[.9] * 4, [.96] * 4]], -1), orienta=(q - [0, 0, s * .5]).reshape(-1, 3), ao=.72)
        a, b = np.meshgrid(np.linspace(-w / 2, w / 2, 9), np.linspace(0, 1, 7)); P = base(b, a, s) - [0, .045, 0]; p.grade('madeira', P, np.stack([b * d / 2, a], -1), orienta=(P + [0, .5, 0]).reshape(-1, 3), ao=.80)                       # forro
        for x in np.linspace(-w / 2 + .12, w / 2 - .12, nc): q = base(np.linspace(.05, .99, 6), np.full(6, x), s) - [0, .095, 0]; p.tub('madeira', q, .038, 6, quina=4, traco=.7)                                  # caibros
    if rolo:
        y = y0 + sobe + .13; x = np.linspace(-w / 2 - .28, w / 2 + .28, 9); q = np.stack([x + cx, y + bico * .35 * np.abs(2 * x / w)**3, 0 * x + cz], -1); p.tub('papel', q, .165, 12, frente=(0, 1, 0)); p.tub('laca', [q[0] - [.24, -.02, 0], q[0]], [.06, .075], 8, frente=(0, 1, 0)); p.tub('laca', [q[-1], q[-1] + [.24, .02, 0]], [.075, .06], 8, frente=(0, 1, 0))
        for e, s in ((q[0], -1), (q[-1], 1)): p.bola('ouro', e + [s * .29, .02, 0], .085, 9, 7); [p.tub('ouro', [e + [s * -.10 - s * .03, 0, 0], e + [s * -.10 + s * .03, 0, 0]], .180, 12, frente=(0, 1, 0))]
        for k in np.linspace(-.32, .32, 3): p.tub('pano', [(k * w + cx - .05, y, cz), (k * w + cx + .05, y, cz)], .176, 12, frente=(0, 1, 0))

def janela(p, c, w, h, n=(0, 0, 1), cols=3, lins=3, redonda=False):
    n = np.asarray(n, float); u = np.cross([0, 1, 0], n); R = np.stack([u, [0, 1, 0], n], 1); c = np.asarray(c, float); X = lambda x, y, z: R @ np.array([x, y, z]) + c
    if redonda:
        p.L.append([*np.round(X(0, 0, .25), 2).tolist(), round(w * 1.25, 2)])
        a = np.linspace(0, 2 * np.pi, 25); r0 = w / 2; P = np.stack([np.stack([k * r0 * np.cos(a), k * r0 * np.sin(a), 0 * a + .02], -1) for k in (.001, .5, 1)]) @ R.T + c; p.grade('janela', P, np.stack([P @ u, P[..., 1]], -1), orienta=(P - n * .3).reshape(-1, 3)); p.tub('madeira', np.stack([r0 * np.cos(a), r0 * np.sin(a), 0 * a + .03], -1) @ R.T + c, .055, 6, False, frente=n)
        for x in np.linspace(-.5, .5, 3) * r0: y = np.sqrt(r0 * r0 - x * x); p.tub('madeira', [X(x, -y, .045), X(x, y, .045)], .018, 5, False, traco=.4, frente=n)
        for y in np.linspace(-.5, .5, 3) * r0: x = np.sqrt(r0 * r0 - y * y); p.tub('madeira', [X(-x, y, .045), X(x, y, .045)], .018, 5, False, traco=.4, frente=(0, 1, 0))
        return
    p.L.append([*np.round(X(0, 0, .25), 2).tolist(), round(float(max(w, h)) * 1.25, 2)]); p.parede('janela', X(-w / 2, -h / 2, .02), u * w, [0, h, 0], 2, 2); f = .055
    for y in (-h / 2, h / 2): p.bloco('madeira', X(0, y, .04), (w + 2 * f, 2 * f, .10), R)
    for x in (-w / 2, w / 2): p.bloco('madeira', X(x, 0, .04), (2 * f, h, .10), R)
    for i in range(1, cols): p.bloco('madeira', X(-w / 2 + w * i / cols, 0, .035), (.028, h, .03), R, traco=.4)
    for i in range(1, lins): p.bloco('madeira', X(0, -h / 2 + h * i / lins, .035), (w, .028, .03), R, traco=.4)

def corpo_casa(p, w, d, y0, h, vaos=(), lados=True, mat='reboco'):
    """Paredes com esqueleto de madeira. `vaos` são os x dos postes da fachada."""
    for o, u in (((-w / 2, y0, d / 2), (w, 0, 0)), ((w / 2, y0, -d / 2), (-w, 0, 0)), ((w / 2, y0, d / 2), (0, 0, -d)), ((-w / 2, y0, -d / 2), (0, 0, d))): p.parede(mat, o, u, (0, h, 0), 8, 6)
    for x in sorted({-w / 2, w / 2, *vaos}): [p.bloco('madeira', (x, y0 + h / 2, z), (.17, h, .17)) for z in (d / 2, -d / 2)]
    for y in (y0 + .09, y0 + h - .09): [p.bloco('madeira', (0, y, z), (w + .28, .17, .15)) for z in (d / 2, -d / 2)]; [p.bloco('madeira', (x, y, 0), (.15, .17, d + .28)) for x in (w / 2, -w / 2)]
    if lados: [p.bloco('madeira', (x, y0 + h * .5, 0), (.12, h, .13)) for x in (w / 2, -w / 2)]

def oitao(p, w, d, y0, sobe, mat='reboco'):
    """Triângulo que fecha o telhado nas laterais."""
    for s in (1, -1):
        t = np.linspace(-1, 1, 11); b = np.linspace(0, 1, 5); T, B = np.meshgrid(t, b); P = np.stack([0 * T + s * w / 2, y0 + B * (sobe * (1 - np.abs(T))**1.28 - .02), T * d / 2], -1); p.grade(mat, P, np.stack([P[..., 2], -P[..., 1]], -1), orienta=(P - [s * .3, 0, 0]).reshape(-1, 3)); p.bloco('madeira', (s * (w / 2 + .02), y0 + sobe * .42, 0), (.09, sobe * .84, .12)); janela(p, (s * (w / 2 + .01), y0 + sobe * .30, 0), .42, .42, (s, 0, 0), redonda=True) if sobe > 1.1 else None

def noren(p, c, w, h, n=3, mat='pano'):
    """Cortina de entrada, em faixas."""
    c = np.asarray(c, float); p.tub('madeira', [c + [-w / 2 - .1, 0, 0], c + [w / 2 + .1, 0, 0]], .024, 6, frente=(0, 1, 0))
    for i in range(n):
        u, v = np.meshgrid(np.linspace(0, 1, 4), np.linspace(0, 1, 5)); x = -w / 2 + (i + .02 + u * .96) * w / n; P = c + np.stack([x, -v * h, .02 + .025 * np.sin(u * 6 + i) * v], -1)
        for z in (1, -1): p.grade(mat, P + [0, 0, .006 * z], np.stack([x * .8 + .5, v * h * .8], -1), orienta=(P - [0, 0, z * .5]).reshape(-1, 3), liv=(v * .5).ravel(), traco=.6)


# ================================================================ casas
def casa_a():
    p = Peca(); w, d, h = 4.4, 3.4, 2.35; p.bloco('pedra', (0, .17, 0), (w + .7, .42, d + .7), ch=.2); corpo_casa(p, w, d, .36, h, (-.75, .75)); oitao(p, w, d, .36 + h, 1.35); telhado(p, w + 1.3, d + 1.7, 1.55, .36 + h - .20, sem=1)
    janela(p, (-1.48, 1.62, d / 2), 1.0, 1.05); janela(p, (1.48, 1.62, d / 2), .98, .98, redonda=True); p.parede('papel', (-.66, .40, d / 2 + .02), (1.32, 0, 0), (0, 1.95, 0), 2, 3); [p.bloco('madeira', (x, 1.38, d / 2 + .05), (.045, 1.96, .05)) for x in (-.64, 0, .64)]; [p.bloco('madeira', (0, y, d / 2 + .05), (1.3, .04, .04), traco=.5) for y in (.75, 1.15, 1.55, 1.95)]
    noren(p, (0, 2.42, d / 2 + .20), 1.5, .72); p.lanterna((-2.35, 2.12, d / 2 + .52)); p.lanterna((2.35, 2.12, d / 2 + .52)); p.quadro(3, np.array([.0, 1.55, d / 2 + .9]) * [0, 0, 0] + [-2.9, 1.45, d / 2 + .34], .62, .86, rot(0, 20, 0)); [p.bloco('pedra', (0, .06 + .0 * k, d / 2 + .55 + .0 * k), (1.6, .20, .5), ch=.25) for k in range(1)]; return p
def casa_b():                                                                                       # ateliê de dois andares, com sacada e pinturas secando
    p = Peca(); w, d, h = 5.0, 3.8, 2.5; p.bloco('pedra', (0, .20, 0), (w + .7, .48, d + .7), ch=.2); corpo_casa(p, w, d, .42, h, (-1.6, 0, 1.6)); janela(p, (-.8, 1.62, d / 2), 1.3, 1.15, cols=4); janela(p, (.8, 1.62, d / 2), 1.3, 1.15, cols=4); p.parede('papel', (-2.42, .46, d / 2 + .02), (.74, 0, 0), (0, 2.0, 0), 2, 3); noren(p, (-2.05, 2.55, d / 2 + .16), .95, .62, 2); p.quadro(1, (2.05, 1.62, d / 2 + .14), .66, .92)
    y1 = .42 + h; telhado(p, w + 1.2, d + 1.9, .55, y1 - .22, sem=5, fil=3, rolo=False, bico=.18); w2, d2, h2 = 3.7, 2.7, 2.0; yb = y1 + .20
    p.bloco('madeira', (0, yb + .02, .35), (w2 + .9, .14, d2 + 1.4)); [p.bloco('madeira', (x, yb + .42, d2 / 2 + .92), (.09, .78, .09)) for x in np.linspace(-w2 / 2 - .35, w2 / 2 + .35, 6)]; [p.bloco('laca', (0, yb + y, d2 / 2 + .92), (w2 + .9, .08, .09)) for y in (.42, .80)]
    g = Peca(); corpo_casa(g, w2, d2, yb + .08, h2, (-.6, .6)); oitao(g, w2, d2, yb + .08 + h2, 1.25); telhado(g, w2 + 1.3, d2 + 1.7, 1.45, yb + .08 + h2 - .2, 'papiro_azul', sem=9); janela(g, (0, yb + 1.15, d2 / 2), 1.0, 1.0, redonda=True); janela(g, (-1.25, yb + 1.1, d2 / 2), .7, 1.0, cols=2); janela(g, (1.25, yb + 1.1, d2 / 2), .7, 1.0, cols=2)
    for q in range(len(g.M.p)): p.M.soma(g.M.p[q], g.M.f[q] - (0 if q == 0 else sum(len(k) for k in g.M.p[:q])), g.M.uv[q], ao=g.M.c[q][:, 0], traco=g.M.c[q][:, 1], livre=g.M.c[q][:, 2], N=g.M.n[q]); p.M.c[-1][:, 3] = g.M.c[q][:, 3]
    [p.lanterna((x, y1 - .42, d / 2 + .72)) for x in (-2.6, -.0, 2.6)]; p.quadro(6, (-1.15, yb + .05, d2 / 2 + 1.0), .60, .80, liv=.6); p.quadro(7, (1.15, yb + .05, d2 / 2 + 1.0), .60, .80, liv=.6); return p
def casa_c():                                                                                       # loja de tintas, frente aberta
    p = Peca(); w, d, h = 4.0, 3.0, 2.3; p.bloco('pedra', (0, .15, 0), (w + .6, .36, d + .8), ch=.2); y = .32
    p.parede('reboco', (w / 2, y, -d / 2), (-w, 0, 0), (0, h, 0), 6, 5); p.parede('reboco', (-w / 2, y, -d / 2), (0, 0, d), (0, h, 0), 5, 5); p.parede('reboco', (w / 2, y, d / 2), (0, 0, -d), (0, h, 0), 5, 5); p.parede('madeira', (-w / 2, y, -d / 2 + .05), (w, 0, 0), (0, h, 0), 6, 4); [p.parede('madeira', o, u, (0, h, 0), 4, 4) for o, u in (((-w / 2 + .05, y, d / 2), (0, 0, -d)), ((w / 2 - .05, y, -d / 2), (0, 0, d)))]
    [p.bloco('madeira', (x, y + h / 2, z), (.17, h, .17)) for x in (-w / 2, w / 2) for z in (-d / 2, d / 2)]; p.bloco('madeira', (0, y + h - .1, d / 2), (w + .3, .2, .17)); oitao(p, w, d, y + h, 1.1); telhado(p, w + 1.2, d + 1.6, 1.30, y + h - .2, 'papiro_azul', sem=3)
    p.bloco('madeira', (0, .98, d / 2 - .15), (w - .4, .10, .75)); p.bloco('laca', (0, .66, d / 2 + .12), (w - .5, .62, .08)); r = R_(4)
    for i, x in enumerate(np.linspace(-1.55, 1.55, 8)): a = r.uniform(.10, .15); p.tub(('cera', 'laca', 'papiro_azul')[i % 3], [(x, 1.03, d / 2 - .12), (x, 1.03 + a, d / 2 - .12), (x, 1.03 + a * 1.9, d / 2 - .12), (x, 1.03 + a * 2.2, d / 2 - .12)], [a * .8, a, a * .7, a * .45], 9, frente=(1, 0, 0)); p.tub('tinta', [(x, 1.03 + a * 2.2, d / 2 - .12), (x, 1.05 + a * 2.2, d / 2 - .12)], a * .40, 8, frente=(1, 0, 0))
    for k in range(2): p.bloco('madeira', (0, 1.45 + k * .52, -d / 2 + .28), (w - .4, .05, .38)); [p.tub(('papel', 'papiro')[j % 2], [(x - .16, 1.56 + k * .52 + (j % 3 == 1) * .0, -d / 2 + .28), (x + .16, 1.56 + k * .52, -d / 2 + .28)], .075, 8, frente=(0, 1, 0)) for j, x in enumerate(np.linspace(-1.5, 1.5, 8))]
    p.lanterna((0, 2.0, d / 2 - .4), .20); p.quadro(8, (-1.35, 2.02, d / 2 + .35), .55, .78); p.quadro(2, (1.35, 2.02, d / 2 + .35), .55, .78); return p

def torre():                                                                                        # torre do pincel: a vila inteira se orienta por ela
    p = Peca(); y = np.array([0, .5, 1.1, 1.25]); p.tub('pedra', np.stack([0 * y, y, 0 * y], -1), [1.75, 1.60, 1.50, 1.42], 18, frente=(1, 0, 0)); y = np.linspace(1.2, 6.4, 9); R = np.interp(y, [1.2, 2.4, 4.6, 6.4], [1.02, 1.16, 1.08, .90]); p.tub('laca', np.stack([0 * y, y, 0 * y], -1), R, 18, frente=(1, 0, 0))
    for k, r in ((1.28, 1.14), (2.6, 1.22), (4.7, 1.14), (6.2, 1.0), (6.55, 1.02)): p.tub('ouro', [(0, k - .07, 0), (0, k + .07, 0)], r, 18, frente=(1, 0, 0))
    y = np.array([6.45, 6.9, 7.6, 8.4, 9.2, 9.9, 10.5]); x = .10 * ((y - 6.45) / 4)**2 * 3; p.tub('papel', np.stack([x, y, 0 * y], -1)[:4], [.92, 1.18, 1.30, 1.12], 16, False, frente=(1, 0, 0)); p.tub('tinta', np.stack([x, y, 0 * y], -1)[2:], [1.31, 1.13, .78, .36, .02], 16, False, frente=(1, 0, 0))
    for a, yy in ((0, 3.4), (-.9, 4.0), (.9, 2.9), (0, 5.4)): n = np.array([np.sin(a), 0, np.cos(a)]); janela(p, n * np.interp(yy, [1.2, 2.4, 4.6, 6.4], [1.02, 1.16, 1.08, .90]) + [0, yy, 0], .62, .62, n, redonda=True)
    p.parede('papel', (-.45, 1.25, 1.12), (.9, 0, 0), (0, 1.25, 0), 2, 3); noren(p, (0, 2.42, 1.28), 1.1, .5, 2); [p.bloco('pedra', (0, .12 + .24 * k, 2.35 - .38 * k), (1.7, .24, .42), ch=.2) for k in range(4)]
    [p.lanterna((1.32 * np.sin(a), 2.05, 1.32 * np.cos(a)), .15, .2) for a in (-1.0, 1.0)]; return p


# ================================================================ castelo, torre de vigia, muralha e pagode
def base_pedra(p, w, d, h, abre=.30, y0=0., mat='pedra', n=7):
    """Base de pedra com as faces curvas (ishigaki)."""
    v = np.linspace(0, 1, n); e = abre * h * (1 - v)**1.8
    for ax, s_ in ((0, 1), (0, -1), (1, 1), (1, -1)):
        u = np.linspace(-1, 1, 9); U, V = np.meshgrid(u, np.arange(n)); a = (w if ax == 0 else d) / 2 + e[V]; b = (d if ax == 0 else w) / 2 + e[V]; y = y0 + h * v[V]; P = np.stack([U * a, y, s_ * b] if ax == 0 else [s_ * b, y, U * a], -1); p.grade(mat, P, np.stack([U * a * .55 + ax * 3, -y * .55], -1), orienta=(P * [.8, 1, .8]).reshape(-1, 3))
    p.bloco('pedra', (0, y0 + h - .05, 0), (w + .12, .16, d + .12), ch=.2)

def saia(p, w, d, e, sobe, y0, mat='telha', canto=.55, lados=(0, 1, 2, 3), n=11, m=7):
    """Telhado em volta de um andar, com os cantos virados para cima. w, d = tamanho das paredes; e = beiral."""
    for q in lados:
        s_ = 1 if q < 2 else -1; ax = q % 2; a, b = (w, d) if ax == 0 else (d, w); u = np.linspace(-1, 1, n); v = np.linspace(0, 1, m); U, V = np.meshgrid(u, v); A = U * (a / 2 + e * V); B = s_ * (b / 2 + e * V); Y = y0 + sobe * (1 - V)**1.45 + canto * np.abs(U)**5 * V**2; mk = lambda dy: np.stack([A, Y + dy, B] if ax == 0 else [B, Y + dy, A], -1); comp = np.hypot(e, sobe); P = mk(0.); p.grade(mat, P, np.stack([A, V * comp], -1), orienta=(P - [0, 2, 0]).reshape(-1, 3), ao=(.55 + .45 * np.clip(V * 3, 0, 1)).ravel())
        G = mk(-.17); p.grade('madeira', G, np.stack([V * comp, A], -1), orienta=(G + [0, 2, 0]).reshape(-1, 3), ao=.66); F = np.stack([P[-1], G[-1]]); c = np.array([0, F[..., 1].mean(), 0]); p.grade('caiada', F, np.stack([np.tile(A[-1], (2, 1)), [[0.] * n, [.17] * n]], -1), orienta=(F * [.5, 1, .5]).reshape(-1, 3))
        k = P[:, -1]; p.tub('telha', k + [0, .06, 0], np.linspace(.12, .15, m), 7, frente=(0, 1, 0)); p.bola('ouro', k[-1] + [0, .10, 0], .17, 8, 6)
        for x in np.linspace(-.86, .86, max(3, int(a / 1.1))): g = np.stack([np.interp(x, u, r) for r in G.transpose(2, 0, 1).reshape(-1, n)]).reshape(3, m).T; p.tub('madeira', g[1:] - [0, .05, 0], .05, 5, quina=4, traco=.5)

def empena(p, c, w, h, prof, dir_=0, mat='telha'):
    """Frontão triangular no meio do telhado."""
    r = rot(0, dir_, 0); c = np.asarray(c, float)
    for s_ in (1, -1):
        t = np.linspace(0, 1, 6); z = np.linspace(-prof, .28, 4); T, Z = np.meshgrid(t, z); P = np.stack([s_ * T * (w / 2 + .22), h * (1 - T)**1.25 + .10 * T**4 + .06, Z], -1) @ r.T + c; p.grade(mat, P, np.stack([Z, T * w * .6], -1), orienta=(P - [0, 1, 0]).reshape(-1, 3)); q = np.stack([s_ * t * (w / 2 + .22), h * (1 - t)**1.25 + .10 * t**4 + .03, 0 * t + .28], -1) @ r.T + c; p.tub('ouro', q, .055, 6)
    t = np.linspace(-1, 1, 11); b = np.linspace(0, 1, 4); T, B = np.meshgrid(t, b); P = np.stack([T * w / 2, B * (h * (1 - np.abs(T))**1.25), 0 * T], -1) @ r.T + c; p.grade('caiada', P, np.stack([T * w / 2, -B * h], -1), orienta=(P - r @ [0, 0, .4]).reshape(-1, 3)); p.bola('ouro', c + r @ np.array([0, h * .36, .04]), (.17, .17, .06), 10, 6, rt=r); p.tub('telha', [c + r @ np.array([0, h + .12, -prof]), c + r @ np.array([0, h + .12, .34])], .11, 7, frente=(0, 1, 0))

def andar(p, w, d, h, y0, vaos=4, fresta=True):
    """Paredes caiadas com saia de madeira escura e janelas de ripas."""
    for o, u in (((-w / 2, y0, d / 2), (w, 0, 0)), ((w / 2, y0, -d / 2), (-w, 0, 0)), ((w / 2, y0, d / 2), (0, 0, -d)), ((-w / 2, y0, -d / 2), (0, 0, d))): p.parede('caiada', o, u, (0, h, 0), 8, 4)
    p.bloco('madeira', (0, y0 + h * .17, 0), (w + .10, h * .34, d + .10)); p.bloco('madeira', (0, y0 + h - .08, 0), (w + .14, .16, d + .14)); [p.bloco('madeira', (x, y0 + h / 2, z), (.16, h, .16)) for x in (-w / 2, w / 2) for z in (-d / 2, d / 2)]
    for ax in range(4):
        r = rot(0, 90 * ax, 0); a, b = (w, d) if ax % 2 == 0 else (d, w); k = max(2, int(round(vaos * a / w)))
        for x in (np.arange(k) + .5) / k * a - a / 2:
            c = r @ np.array([x, y0 + h * .60, b / 2 + .02]); g = min(.62, a / k * .55); p.parede('janela', c - r @ np.array([g / 2, h * .17, -.02]), r @ np.array([g, 0, 0]), (0, h * .34, 0), 1, 1); [p.bloco('madeira', c + r @ np.array([i * g / 4, 0, .05]), (.05, h * .36, .06), r, traco=.4) for i in (-1.6, -.55, .55, 1.6)]; [p.bloco('madeira', c + r @ np.array([0, j * h * .18, .05]), (g + .16, .07, .10), r) for j in (-1, 1)]

def carpa(p, c, s_, k=1.):
    """Peixe dourado da cumeeira."""
    q = np.array([(0, 0, 0), (.05, .32, 0), (-.05, .66, 0), (-.30, .92, 0), (-.62, .98, 0)]) * [s_ * k, k, k] + c; q = curva(q, 9); p.tub('ouro', q, np.interp(np.linspace(0, 1, 9), [0, .3, .8, 1], [.20, .24, .11, .05]) * k, 9, rb=np.interp(np.linspace(0, 1, 9), [0, .3, .8, 1], [.15, .16, .07, .03]) * k); f = q[-1]; [p.tub('ouro', [f, f + np.array([-s_ * .20 * k, dy * k, 0]), f + np.array([-s_ * .42 * k, dy * 2.1 * k, 0])], [.05 * k, .11 * k, .01], 6, rb=np.array([.02, .03, .01]) * k) for dy in (.16, -.10)]

def cumeeira(p, w, d, e, y0, sobe, mat='telha', enfeite=1.):
    """Telhado de duas águas com frontões, em cima da saia (irimoya)."""
    for s_ in (1, -1):
        t = np.linspace(0, 1, 7); x = np.linspace(-w / 2 - e, w / 2 + e, 9); X, T = np.meshgrid(x, t); P = np.stack([X, y0 + sobe * (1 - T)**1.3 + .06 + .16 * np.abs(X / x[-1])**4 * (1 - T), s_ * T * d / 2], -1); p.grade(mat, P, np.stack([X, T * np.hypot(d / 2, sobe)], -1), orienta=(P - [0, 1.5, 0]).reshape(-1, 3)); [p.tub('ouro', P[:, j] + [0, .02, 0], .07, 6) for j in (0, -1)]
        t = np.linspace(-1, 1, 11); b = np.linspace(0, 1, 5); T, B = np.meshgrid(t, b); P = np.stack([0 * T + s_ * w / 2, y0 + B * sobe * (1 - np.abs(T))**1.3, T * d / 2], -1); p.grade('caiada', P, np.stack([P[..., 2], -P[..., 1]], -1), orienta=(P - [s_ * .4, 0, 0]).reshape(-1, 3)); p.bola('ouro', (s_ * (w / 2 + .05), y0 + sobe * .40, 0), (.06, .24, .24), 10, 6)
    x = np.linspace(-w / 2 - e, w / 2 + e, 7); q = np.stack([x, y0 + sobe + .20 + .16 * np.abs(x / x[-1])**4, 0 * x], -1); p.tub('telha', q, .20, 8, quina=3, frente=(0, 1, 0)); [carpa(p, q[i] + [0, .12, 0], s_, enfeite) for i, s_ in ((0, 1), (-1, -1))] if enfeite else None

def castelo():
    p = Peca(); base_pedra(p, 11.5, 9.5, 3.2, .42); y = 3.2; T = ((10.2, 8.2, 2.7, 6, 1.75), (8.0, 6.3, 2.4, 5, 1.55), (6.0, 4.7, 2.2, 4, 1.40), (4.3, 3.4, 2.1, 3, 1.25))
    for i, (w, d, h, v, e) in enumerate(T):
        andar(p, w, d, h, y, v); topo = i == 3; prox = T[i + 1][:2] if not topo else (w * .74, d * .62); s_ = 1.05 if not topo else .80; a, b = prox; esp = (e + (w - a) / 2, e + (d - b) / 2); saia(p, a, b, (esp[0] + esp[1]) / 2, s_ + .35, y + h - .30, canto=.75 if not topo else .85)
        if i == 0: [empena(p, (x, y + h + .05, d / 2 + .55), 2.7, 1.45, 2.0) for x in (-2.7, 2.7)]; [empena(p, (s2 * (w / 2 + .55), y + h + .05, 0), 2.9, 1.5, 2.0, s2 * 90) for s2 in (1, -1)]
        if i == 1: empena(p, (0, y + h + .05, d / 2 + .50), 3.5, 1.75, 2.1)
        if i == 2: [p.bloco('laca', (0, y + h + s_ + yy, z), (5.3, .09, .09)) for yy in (.42, .80) for z in (2.25, -2.25)]; [p.bloco('laca', (x, y + h + s_ + yy, 0), (.09, .09, 4.5)) for yy in (.42, .80) for x in (2.65, -2.65)]; [p.bloco('laca', (x, y + h + s_ + .45, z), (.10, .84, .10)) for x in np.linspace(-2.65, 2.65, 7) for z in (2.25, -2.25)]; p.bloco('madeira', (0, y + h + s_ + .02, 0), (5.4, .14, 4.6))
        y += h + s_ - .02
    cumeeira(p, prox[0] + .3, prox[1] + .5, .55, y - .10, 1.55, enfeite=1.25)
    [p.bloco('ruina', (0, .20 + .40 * k, 8.4 - .50 * k), (3.4, .42, .56), ch=.12) for k in range(8)]; [p.bloco('pedra', (s2 * 1.95, 1.0, 6.9), (.5, 2.4, 4.4), ch=.15) for s2 in (1, -1)]; p.parede('madeira', (-1.05, 3.25, 4.16), (2.1, 0, 0), (0, 2.1, 0), 3, 3); [p.bloco('ouro', (x, 4.3, 4.2), (.14, .14, .06)) for x in (-.7, -.25, .25, .7)]; [p.lanterna((x, 5.0, 4.75), .26, .3) for x in (-1.6, 1.6)]; return p
def torre_canto():
    p = Peca(); base_pedra(p, 4.8, 4.4, 2.6, .38); andar(p, 4.2, 3.8, 2.3, 2.6, 3); saia(p, 3.3, 2.9, 1.60, 1.15, 4.6, canto=.6); empena(p, (0, 5.0, 2.25), 2.0, 1.1, 1.4); andar(p, 3.2, 2.8, 1.9, 5.6, 2); saia(p, 2.5, 1.9, 1.45, .95, 7.2, canto=.7); cumeeira(p, 2.7, 2.2, .45, 8.05, 1.15, enfeite=.8); return p
def muralha():                                                                                      # trecho de 8 m
    p = Peca(); v = np.linspace(0, 1, 5); x = np.linspace(-4, 4, 11); X, V = np.meshgrid(x, v); e = .9 * (1 - V)**1.8
    for s_ in (1, -1): P = np.stack([X, 2.3 * V, s_ * (.62 + e)], -1); p.grade('pedra', P, np.stack([X * .55, -P[..., 1] * .55], -1), orienta=(P * [1, 1, .6]).reshape(-1, 3)); p.parede('caiada', (-4 if s_ > 0 else 4, 2.3, .34 * s_), (8 * s_, 0, 0), (0, 1.35, 0), 8, 3); [p.bloco('madeira', (a, 3.05, s_ * .36), (.20, .42, .06), traco=.6) for a in (-3, -1, 1, 3)]; p.bloco('madeira', (0, 2.42, s_ * .36), (8, .22, .10)); t = np.linspace(0, 1, 5); X2, T = np.meshgrid(x, t); P = np.stack([X2, 4.15 - .62 * T**.8, s_ * T * .95], -1); p.grade('telha', P, np.stack([X2, T * 1.1], -1), orienta=(P - [0, 1, 0]).reshape(-1, 3)); F = np.stack([P[-1], P[-1] - [0, .12, 0]]); p.grade('madeira', F, np.stack([np.tile(x, (2, 1)), [[0.] * 11, [.12] * 11]], -1), orienta=(F - [0, 0, s_ * .5]).reshape(-1, 3))
    p.bloco('pedra', (0, 2.27, 0), (8, .12, 1.3), ch=.2); p.tub('telha', [(-4, 4.22, 0), (4, 4.22, 0)], .15, 8, frente=(0, 1, 0))
    for s_ in (1, -1):                                                                              # pontas fechadas, para os trechos que ficam de lado
        T, V2 = np.meshgrid(np.linspace(-1, 1, 5), v); P = np.stack([0 * T + 4 * s_, 2.3 * V2, T * (.62 + .9 * (1 - V2)**1.8)], -1); p.grade('pedra', P, np.stack([P[..., 2] * .55, -P[..., 1] * .55], -1), orienta=(P * [1, 0, 0]).reshape(-1, 3)); p.parede('caiada', (4 * s_, 2.3, .34 * s_), (0, 0, -.68 * s_), (0, 1.35, 0), 2, 3); T, V2 = np.meshgrid(np.linspace(-1, 1, 5), np.linspace(0, 1, 3)); P = np.stack([0 * T + 4 * s_, 3.5 + V2 * (.62 * (1 - np.abs(T)**.8)), T * .95], -1); p.grade('madeira', P, np.stack([P[..., 2], -P[..., 1]], -1), orienta=(P * [1, 0, 0]).reshape(-1, 3))
    return p
def pagode():
    p = Peca(); base_pedra(p, 5.2, 5.2, 1.0, .3); y = 1.0
    for i in range(5):
        w = 3.9 - .46 * i; h = 1.75 - .12 * i; [p.parede('caiada', o, u, (0, h, 0), 4, 3) for o, u in (((-w / 2, y, w / 2), (w, 0, 0)), ((w / 2, y, -w / 2), (-w, 0, 0)), ((w / 2, y, w / 2), (0, 0, -w)), ((-w / 2, y, -w / 2), (0, 0, w)))]; [p.bloco('laca', (x, y + h / 2, z), (.18, h, .18)) for x in (-w / 2, -w / 6, w / 6, w / 2) for z in (-w / 2, w / 2)]; [p.bloco('laca', (x, y + h / 2, z), (.18, h, .18)) for z in (-w / 6, w / 6) for x in (-w / 2, w / 2)]; [p.bloco('laca', (0, y + yy, 0), (w + .2, .14, w + .2)) for yy in (.07, h - .1)]
        for ax in range(4): r = rot(0, 90 * ax, 0); p.parede('janela', r @ np.array([-w / 9, y + .35, w / 2 + .03]), r @ np.array([w / 4.5, 0, 0]), (0, h * .52, 0), 1, 1); [p.bloco('laca', r @ np.array([k * w / 18, y + .35 + h * .26, w / 2 + .06]), (.045, h * .54, .05), r, traco=.4) for k in (-2, -.7, .7, 2)]
        saia(p, *((w - .55, w - .55, 1.42 - .08 * i, .85) if i < 4 else (.30, .30, 2.15, 1.35)), y + h - .16, 'telha', .50); y += h + .60
    p.tub('ouro', [(0, y - .2, 0), (0, y + 2.6, 0)], [.10, .05], 8, frente=(1, 0, 0)); [p.tub('ouro', [(0, y + .3 + .34 * k, 0), (0, y + .40 + .34 * k, 0)], .36 - .04 * k, 10, frente=(1, 0, 0)) for k in range(6)]; p.bola('ouro', (0, y + 2.7, 0), .16, 9, 7); return p


# ================================================================ peças pequenas
def poste(): p = Peca(); p.bloco('pedra', (0, .12, 0), (.46, .26, .46), ch=.3); p.bloco('laca', (0, 1.5, 0), (.13, 2.6, .13)); p.tub('madeira', curva(np.array([(0, 2.55, 0), (.25, 2.78, 0), (.62, 2.72, 0)], float), 8), .045, 7); p.bola('ouro', (0, 2.86, 0), .085, 8, 6); p.lanterna((.60, 2.28, 0), .20, .20); return p
def varal():                                                                                        # pinturas secando entre dois postes
    p = Peca(); [p.bloco('madeira', (x, 1.25, 0), (.11, 2.5, .11)) for x in (-1.9, 1.9)]; [p.bloco('pedra', (x, .08, 0), (.4, .2, .4), ch=.3) for x in (-1.9, 1.9)]; t = np.linspace(0, 1, 13); c = np.stack([-1.9 + 3.8 * t, 2.40 - .22 * np.sin(np.pi * t), 0 * t], -1); p.tub('casca', c, .014, 5, False, traco=.4)
    for x, k, w in ((-1.15, 0, .78), (-.05, 5, .80), (1.08, 9, .78)): y = 2.40 - .22 * np.sin(np.pi * (x + 1.9) / 3.8); p.quadro(k, (x, y - .60, .02), w, 1.06, liv=.7)
    return p
def cerca(): p = Peca(); r = R_(2); [p.bloco('madeira', (x, .48 + r.uniform(-.03, .03), 0), (.12, .98, .12), rot(0, r.uniform(-9, 9), r.uniform(-2, 2))) for x in (-1.2, 0, 1.2)]; [p.bloco('madeira', (0, y, .0), (2.62, .09, .07), rot(0, 0, r.uniform(-1.2, 1.2))) for y in (.42, .78)]; return p
def banca():
    p = Peca(); [p.bloco('madeira', (x, 1.1, z), (.10, 2.2, .10)) for x in (-1.2, 1.2) for z in (-.6, .6)]; p.bloco('madeira', (0, .86, .1), (2.6, .08, 1.25)); p.bloco('pano', (0, .52, .72), (2.5, .62, .03), liv=.1); u, v = np.meshgrid(np.linspace(0, 1, 13), np.linspace(0, 1, 7)); P = np.stack([(u - .5) * 3.0, 2.45 - .55 * v + .05 * np.sin(u * 19), -.85 + 2.0 * v], -1)
    for z in (1, -1): p.grade('pano', P + [0, .008 * z, 0], np.stack([u * 2.4, v * 1.6], -1), orienta=(P - [0, z * .5, 0]).reshape(-1, 3), liv=(v * .25).ravel())
    r = R_(6)
    for i, x in enumerate(np.linspace(-1.05, 1.05, 6)): a = r.uniform(.09, .14); p.tub(('cera', 'papiro_azul', 'laca')[i % 3], [(x, .90, .35), (x, .90 + a, .35), (x, .90 + 2 * a, .35)], [a * .8, a, a * .5], 9, frente=(1, 0, 0))
    for i in range(5): p.tub('papel', [(-.9 + i * .42, .97, -.25), (-.60 + i * .42, .97, -.18)], .065, 8, frente=(0, 1, 0))
    p.lanterna((0, 1.86, .5), .15); return p
def pote(): p = Peca(); y = np.array([0, .08, .32, .58, .70, .78]); p.tub('cera', np.stack([0 * y, y, 0 * y], -1), [.22, .31, .37, .27, .17, .21], 14, frente=(1, 0, 0)); p.tub('tinta', [(0, .775, 0), (0, .79, 0)], .17, 12, frente=(1, 0, 0)); p.tub('pano', [(0, .60, 0), (0, .68, 0)], [.27, .20], 14, frente=(1, 0, 0)); [p.tub('laca', [(x, .5, z), (x * 2.2, 1.18 + a, z * 2.2)], [.022, .016], 6, frente=(0, 0, 1)) for x, z, a in ((.05, .02, .1), (-.06, .03, .02), (.01, -.06, .16))]; [p.tub('tinta', [(x * 2.2, 1.18 + a, z * 2.2), (x * 2.35, 1.26 + a, z * 2.35), (x * 2.6, 1.42 + a, z * 2.6)], [.020, .034, .003], 7) for x, z, a in ((.05, .02, .1), (-.06, .03, .02), (.01, -.06, .16))]; return p
def caixote(): p = Peca(); p.bloco('madeira', (0, .33, 0), (.74, .62, .74)); [p.bloco('madeira', (x, .33, z), (.10, .68, .10)) for x in (-.36, .36) for z in (-.36, .36)]; [p.bloco('madeira', (0, y, z), (.80, .09, .09)) for y in (.06, .61) for z in (-.36, .36)]; r = R_(8); [p.tub(('papel', 'papiro')[i % 2], [(-.34 + r.uniform(-.1, .1), .72 + (i // 3) * .12, -.22 + (i % 3) * .2), (.36 + r.uniform(-.1, .1), .72 + (i // 3) * .12, -.22 + (i % 3) * .2 + r.uniform(-.05, .05))], .068, 9, frente=(0, 1, 0)) for i in range(5)]; return p
def rolos(): p = Peca(); r = R_(12); [p.tub(('papel', 'papiro', 'papiro_azul')[i % 3], [(x - .55 + r.uniform(-.1, .1), y, z), (x + .55 + r.uniform(-.1, .1), y, z + r.uniform(-.12, .12))], .10, 10, frente=(0, 1, 0)) for i, (x, y, z) in enumerate(((0, .10, -.2), (0, .10, .02), (0, .10, .24), (.05, .28, -.09), (-.04, .28, .13), (0, .46, .02)))]; return p
def portico():                                                                                      # moldura do portão; o papiro é do jogo. Plano XY, frente +Z
    p = Peca(); L, H = 3.05, 5.7
    for s in (-1, 1): p.bloco('pedra', (s * L, .35, 0), (.95, .72, .95), ch=.18); p.bloco('pedra', (s * L, .80, 0), (.74, .22, .74), ch=.25); y = np.array([.85, 1.6, 4.6, H + .3]); p.tub('laca', np.stack([0 * y + s * L, y, 0 * y], -1), [.27, .25, .235, .23], 14, frente=(1, 0, 0)); [p.tub('ouro', [(s * L, k - .06, 0), (s * L, k + .06, 0)], .285, 14, frente=(1, 0, 0)) for k in (1.05, 5.3)]; p.lanterna((s * (L + .62), 4.15, .1), .24, .5); p.bloco('madeira', (s * (L + .35), 5.0, .1), (.8, .09, .10))
    x = np.linspace(-4.25, 4.25, 15); q = np.stack([x, H + .42 + .34 * np.abs(x / 4.25)**2.6, 0 * x], -1); p.tub('laca', q, .25, 8, quina=5, frente=(0, 1, 0), rb=np.full(15, .22)); p.tub('papiro_azul', q + [0, .27, 0], .36, 8, quina=5, frente=(0, 1, 0), rb=np.full(15, .10)); p.bloco('madeira', (0, H - .20, 0), (6.9, .26, .22)); p.bloco('ouro', (0, H + .10, .13), (.92, .62, .10)); p.tub('tinta', curva(np.array([(-.22, H - .05, .2), (0, H + .30, .2), (.22, H - .02, .2)], float), 12), .035, 6)
    for s in (-1, 1): p.bola('ouro', (s * 4.32, H + .82, 0), .15, 9, 7)
    return p
def pedra_tinta():                                                                                  # pedra de tinta flutuante: plataforma do rio
    p = Peca(); p.bloco('cera', (0, -.26, 0), (2.7, .52, 1.9), ch=.22); [p.bloco('cera', c, t, ch=.3) for c, t in (((0, .04, .84), (2.6, .12, .16)), ((0, .04, -.84), (2.6, .12, .16)), ((1.22, .04, 0), (.16, .12, 1.7)), ((-1.22, .04, 0), (.16, .12, 1.7)))]; p.bloco('tinta', (.62, .012, 0), (.95, .03, 1.4), ch=.4, traco=0); p.bloco('ouro', (-.65, .012, 0), (.5, .03, .5), rot(0, 45, 0), ch=.3, traco=.5); return p
def ponte():
    p = Peca(); n = 13; t = np.linspace(-1, 1, n); y = .55 * (1 - t * t)
    for i in range(n): p.bloco('madeira', (t[i] * 2.8, y[i], 0), (.42, .10, 2.7), rot(0, 0, np.degrees(np.arctan2(-1.1 * t[i], 2.8)) ))
    for z in (-1.30, 1.30): p.tub('laca', np.stack([t * 2.9, y + .78, 0 * t + z], -1), .06, 8, frente=(0, 0, 1)); [p.bloco('laca', (t[i] * 2.8, y[i] + .38, z), (.09, .82, .09)) for i in range(0, n, 3)]; [p.bola('ouro', (s * 2.95, .86, z), .10, 8, 6) for s in (-1, 1)]
    return p


# ================================================================ pedra bruta e ruína
def pedra_solta(p, mat, c, r, sem, det=16, corta=9):
    g = R_(sem); P, uv = elipsoide((0, 0, 0), (1, 1, 1), det * 2, det); n = P.copy(); D = uni(g.normal(size=(corta, 3))); D[:, 1] = np.abs(D[:, 1]) * .8; h = g.uniform(.62, .92, corta); k = np.ones(P.shape[:2])
    for d, a in zip(uni(D), h): q = n @ d; k = np.minimum(k, np.where(q > a, a / np.maximum(q, 1e-6), 1.))
    k = k * (1 + .05 * np.sin(n[..., 0] * 7 + sem) * np.sin(n[..., 1] * 6 + 1) + .03 * np.sin(n[..., 2] * 13 + sem * 2)); P = n * k[..., None] * np.asarray(r); P[:, -1] = P[:, 0]; ax = np.argmax(np.abs(n), -1); U = np.where(ax == 0, P[..., 2], P[..., 0]); V = np.where(ax == 1, P[..., 2], -P[..., 1]); p.grade(mat, P + c, np.stack([U + sem, V + sem * .3], -1), orienta=np.asarray(c, float))
def rocha_a(): p = Peca(); pedra_solta(p, 'rocha', (0, .55, 0), (1.25, 1.0, .95), 3); pedra_solta(p, 'rocha', (1.25, .22, .35), (.55, .42, .5), 5, 11); return p
def rocha_b(): p = Peca(); pedra_solta(p, 'rocha', (0, 1.3, 0), (1.0, 1.9, .9), 8); pedra_solta(p, 'rocha', (-1.0, .5, .2), (.8, .8, .7), 11, 12); pedra_solta(p, 'rocha', (.95, .3, .5), (.5, .5, .5), 13, 10); return p
def rocha_c(): p = Peca(); pedra_solta(p, 'rocha', (0, .16, 0), (.55, .32, .42), 21, 10); pedra_solta(p, 'rocha', (.55, .08, .2), (.25, .18, .22), 23, 8); return p
def coluna_a(): p = Peca(); p.bloco('ruina', (0, .2, 0), (1.3, .42, 1.3), ch=.15); y = np.linspace(.4, 4.6, 8); g = R_(1); [p.tub('ruina', [(g.uniform(-.03, .03), a, g.uniform(-.03, .03)), (g.uniform(-.03, .03), b - .025, 0)], [.47, .455], 14, frente=(1, 0, 0)) for a, b in zip(y[:-1], y[1:])]; p.bloco('ruina', (0, 4.74, 0), (1.15, .3, 1.15), ch=.2); p.bloco('ruina', (0, 5.02, 0), (1.35, .3, 1.35), ch=.2); return p
def coluna_b(): p = Peca(); p.bloco('ruina', (0, .2, 0), (1.3, .42, 1.3), ch=.15); g = R_(3); y = np.linspace(.4, 2.2, 4); [p.tub('ruina', [(g.uniform(-.05, .05), a, g.uniform(-.05, .05)), (g.uniform(-.05, .05), b - .025, 0)], [.47, .455], 14, frente=(1, 0, 0)) for a, b in zip(y[:-1], y[1:])]; pedra_solta(p, 'ruina', (.02, 2.25, 0), (.46, .32, .45), 33, 10); p.tub('ruina', [(1.25, .42, .5), (1.95, .42, .9)], .44, 14, frente=(0, 1, 0)); pedra_solta(p, 'ruina', (-1.0, .2, .6), (.42, .3, .34), 35, 9); return p
def arco():
    p = Peca(); g = R_(5); L = 1.75
    for s in (-1, 1): [p.bloco('ruina', (s * L + g.uniform(-.03, .03), .3 + .58 * k, 0), (.92 + g.uniform(-.04, .04), .56, 1.0), rot(0, g.uniform(-3, 3), 0), ch=.12) for k in range(6)]
    a = np.linspace(0, np.pi, 11); [p.bloco('ruina', (L * np.cos(m), 3.75 + L * .92 * np.sin(m), 0), (.62, .92, 1.0), rot(0, 0, np.degrees(m) - 90), ch=.12) for m in (a[:-1] + a[1:]) / 2 if not 2.0 < m < 2.4]; [p.tub('tinta', [(s * L, 1.0 + .7 * k, .52), (s * L + .16, 1.25 + .7 * k, .52), (s * L - .1, 1.4 + .7 * k, .52)], .03, 5, traco=.3) for s in (-1, 1) for k in range(3)]; return p
def parede_ruina():
    p = Peca(); g = R_(9); alt = [5, 5, 4, 3, 3, 4, 2]
    for k in range(6):
        x = -2.8 + (k % 2) * .4
        for i in range(7):
            if k < alt[i] and not (k == 2 and i == 3): p.bloco('ruina', (x + .4 + g.uniform(-.02, .02), .30 + .56 * k, g.uniform(-.05, .05)), (.78, .54, .62), rot(0, g.uniform(-3, 3), g.uniform(-1, 1)), ch=.14)
            x += .80
    pedra_solta(p, 'ruina', (2.7, .22, .8), (.4, .3, .36), 41, 9); pedra_solta(p, 'ruina', (1.6, .18, .95), (.32, .25, .3), 43, 9); return p
def altar():
    p = Peca(); [p.tub('ruina', [(0, a, 0), (0, b, 0)], r, 8, frente=(1, 0, 0)) for a, b, r in ((0, .32, 2.2), (.30, .62, 1.65), (.60, .92, 1.1))]; p.tub('laca', [(0, .9, 0), (0, 1.25, 0), (0, 1.55, 0)], [.42, .30, .52], 12, frente=(1, 0, 0)); p.tub('ouro', [(0, 1.53, 0), (0, 1.63, 0)], .56, 12, frente=(1, 0, 0)); a = np.linspace(0, 2 * np.pi, 9)[:-1]; [p.bloco('tinta', (1.93 * np.cos(k), .325, 1.93 * np.sin(k)), (.30, .02, .12), rot(0, -np.degrees(k), 0), traco=0) for k in a]; return p
def laje(): p = Peca(); g = R_(4); [p.bloco('ruina', (x + g.uniform(-.03, .03), -.10 + g.uniform(-.03, .03), z), (1.42, .30, 1.30), rot(g.uniform(-1.5, 1.5), g.uniform(-3, 3), g.uniform(-1.5, 1.5)), ch=.12) for x in (-1.5, 0, 1.5) for z in (-1.4, 0, 1.4)]; return p


# ================================================================ ipê: tronco com galhos; as copas (flores) são colocadas pelo jogo nas pontas
COPAS = {}
def ipe(nome, sem, alt, incl):
    p = Peca(); g = R_(sem); pontas = []
    def galho(a, d, comp, r, n):
        m = 7; t = np.linspace(0, 1, m); lado = uni(np.cross(d, [g.normal(), .3, g.normal()])); c = a + d * comp * t[:, None] + lado * comp * .16 * np.sin(t * np.pi)[:, None] + np.array([0, 1, 0]) * comp * .10 * (t**2)[:, None]; p.tub('casca', c, r * (1 - .42 * t), 9 if n > 1 else 6, n < 1); fim = c[-1]; dd = uni(c[-1] - c[-2])
        if n == 0: pontas.append([*fim, comp * g.uniform(.80, 1.05)]); return
        k = 3 if n > 1 else 2
        for i in range(k): an = 2 * np.pi * (i + g.uniform(-.2, .2)) / k + sem; e = uni(np.cross(dd, [.2, .1, 1.])); f = np.cross(dd, e); ab = g.uniform(.55, .85); galho(fim - dd * r * .3, uni(dd * np.cos(ab) + (e * np.cos(an) + f * np.sin(an) * .75) * np.sin(ab) + [0, .16, 0]), comp * g.uniform(.62, .76), r * .60, n - 1)
        if n == 2: pontas.append([*(c[-2] + [0, .5, 0]), comp * .55])
    t = np.linspace(0, 1, 6); galho(np.array([0, -.1, 0]), uni(np.array([incl, 1, .05])), alt * .42, .30 * alt / 6, 2)
    for i in range(6): a = 2 * np.pi * i / 6 + sem; p.tub('casca', curva(np.array([(np.cos(a) * .12, .55, np.sin(a) * .12), (np.cos(a) * .34, .16, np.sin(a) * .34), (np.cos(a) * .85, -.06, np.sin(a) * .85)], float), 6), [.16, .15, .12, .09, .06, .02], 7, False)
    COPAS[nome] = np.round(pontas, 3).tolist(); return p
ipe_a = lambda: ipe('ipe_a', 3, 6.6, .10)
ipe_b = lambda: ipe('ipe_b', 7, 5.4, -.16)
ipe_c = lambda: ipe('ipe_c', 12, 7.6, .05)
def pinheiro(nome, sem, alt, tomba):
    """Pinheiro japonês: tronco torcido e copas achatadas como nuvens."""
    p = Peca(); g = R_(sem); t = np.linspace(0, 1, 9); c = np.stack([tomba * alt * t**1.3 + .32 * np.sin(t * 6 + sem), alt * t - .1, .22 * np.sin(t * 5 + 1 + sem)], -1); c = curva(c, 26); r = .27 * alt / 5 * (1 - .72 * np.linspace(0, 1, 26)); p.tub('casca', c, r, 9); pads = [[*(c[-1] + [0, .15, 0]), alt * .25, .42]]
    for k, u in enumerate(np.linspace(.36, .90, 5)):
        i = int(u * 25); a = (0 if k % 2 else np.pi) + g.uniform(-.55, .55); L = alt * (.44 - .22 * u) * g.uniform(.85, 1.15); d = np.array([np.cos(a), .0, np.sin(a) * .7]); q = c[i] + np.array([[0, 0, 0], *(d * L * .5 + [0, -.05 * L, 0],), *(d * L + [0, .12 * L, 0],)]).reshape(-1, 3) if False else np.stack([c[i], c[i] + d * L * .5 - [0, .06 * L, 0], c[i] + d * L + [0, .10 * L, 0]]); q = curva(q, 7); p.tub('casca', q, np.linspace(r[i] * .6, .03, 7), 6); pads.append([*(q[-1] + [0, .10, 0]), L * .62, .38]); pads.append([*(q[4] + [0, .22, 0]), L * .40, .40])
    for i in range(5): a = 2 * np.pi * i / 5 + sem; p.tub('casca', curva(np.array([(np.cos(a) * .10, .4, np.sin(a) * .10), (np.cos(a) * .30, .10, np.sin(a) * .30), (np.cos(a) * .66, -.06, np.sin(a) * .66)], float), 5), [.13, .12, .09, .05, .02], 6, False)
    COPAS[nome] = np.round(pads, 3).tolist(); return p
pinheiro_a = lambda: pinheiro('pinheiro_a', 2, 5.6, .16)
pinheiro_b = lambda: pinheiro('pinheiro_b', 5, 4.4, -.28)
def bambu():
    p = Peca(); g = R_(17); fol = []
    for k in range(9):
        x, z = g.uniform(-1.1, 1.1), g.uniform(-.6, .6); h = g.uniform(4.8, 7.2); t = np.linspace(0, 1, 12); inc = g.uniform(-.10, .10); c = np.stack([x + inc * h * t**2, h * t, z + .05 * h * t**2 * g.uniform(-1, 1)], -1); p.tub('tatame', c, .075 * (1 - .55 * t), 7); [p.tub('ouro', [c[i] - [0, .018, 0], c[i] + [0, .018, 0]], .088 * (1 - .55 * t[i]), 7, traco=.3, frente=(1, 0, 0)) for i in range(1, 11)]
        for i in (5, 7, 8, 9, 10, 11): fol.append([*np.round(c[i] + [g.uniform(-.3, .3), .05, g.uniform(-.2, .2)], 3), .55, 1.])
    COPAS['bambu'] = [[float(v) for v in f] for f in fol]; return p


# ================================================================ interiores: uma peça só, aberta para a câmera (+Z)
def shoji(p, o, u, h, folhas=4, acesa=True, mat=None):
    """Portas de correr de papel, com ripas."""
    o, u = np.asarray(o, float), np.asarray(u, float); L = np.linalg.norm(u); e = u / L; n = np.cross(e, [0, 1, 0]); r = np.stack([e, [0, 1, 0], np.cross(e, [0, 1, 0])], 1); w = L / folhas
    p.parede(mat or ('janela' if acesa else 'papel'), o + [0, .32, 0] + n * .0, u, (0, h - .32, 0), folhas * 2, 3); p.parede('madeira', o + n * .012, u, (0, .32, 0), folhas, 1)
    for i in range(folhas + 1): p.bloco('madeira', o + e * w * i + [0, h / 2, 0] + n * .03, (.09, h, .08), r)
    for i in range(folhas):
        for k in range(1, 4): p.bloco('madeira', o + e * w * (i + k / 4) + [0, .32 + (h - .32) / 2, 0] + n * .025, (.025, h - .32, .03), r, traco=.35)
        for k in range(1, 6): p.bloco('madeira', o + e * w * (i + .5) + [0, .32 + (h - .32) * k / 6, 0] + n * .025, (w, .025, .03), r, traco=.35)
    for y in (.03, .33, h - .03): p.bloco('madeira', o + u / 2 + [0, y, 0] + n * .03, (L, .08, .09), r)

def piso_tatame(p, x0, x1, z0, z1):
    """Tatames de 1,8 x 0,9 com borda de pano."""
    nx = int(round((x1 - x0) / 1.8)); nz = int(round((z1 - z0) / .9)); a, b = (x1 - x0) / nx, (z1 - z0) / nz
    for i in range(nx):
        for j in range(nz): x = x0 + a * (i + .5) + (a / 2 if j % 2 else 0); w = a if x + a / 2 <= x1 + .01 else a / 2; x = x if w == a else x1 - a / 4; p.bloco('tatame', (x, -.04, z0 + b * (j + .5)), (w - .02, .09, b - .02), ch=.05, traco=.6); [p.bloco('papiro_azul', (x, .008, z0 + b * (j + .5) + s_ * (b / 2 - .05)), (w - .03, .01, .07), ch=.05, traco=0) for s_ in (-1, 1)]
        p.bloco('tatame', (x0 + a / 4, -.04, z0 + b * 1.5), (a / 2 - .02, .09, b - .02), ch=.05, traco=.6) if i == 0 else None
    [p.bloco('tatame', (x0 + a / 4, -.04, z0 + b * (j + .5)), (a / 2 - .02, .09, b - .02), ch=.05, traco=.6) for j in range(1, nz, 2)]

def interior_casa():
    """A casa azul: ateliê e quarto dos pais. 12 x 6 m, x de -6 a 6, z de -3.4 a 2.6."""
    p = Peca(); piso_tatame(p, -5.4, 5.4, -3.4, 2.0); p.bloco('madeira', (0, -.10, 2.5), (12.6, .2, 1.0)); h = 3.0; z = -3.4
    p.parede('reboco', (-6, 0, z), (4.1, 0, 0), (0, h, 0), 8, 6); shoji(p, (-1.9, 0, z + .02), (3.8, 0, 0), 2.35, 4); p.parede('reboco', (-1.9, 2.35, z), (3.8, 0, 0), (0, h - 2.35, 0), 5, 2); p.parede('reboco', (1.9, 0, z), (4.1, 0, 0), (0, h, 0), 8, 6); p.parede('reboco', (-6, 0, 2.0), (0, 0, -5.4), (0, h, 0), 7, 5); p.parede('reboco', (6, 0, z), (0, 0, 5.4), (0, h, 0), 7, 5)
    [p.bloco('madeira', (x, h / 2, z + .06), (.18, h, .18)) for x in (-6, -4.0, -1.95, 1.95, 4.0, 6)]; [p.bloco('madeira', (x, h / 2, 2.0), (.20, h, .20)) for x in (-6, 6)]; [p.bloco('madeira', (0, y, z + .07), (12.1, .17, .16)) for y in (2.42, h - .05)]; [p.bloco('madeira', (x, h - .02, -.7), (.16, .22, 5.6)) for x in (-6, -3, 0, 3, 6)]
    # nicho com pintura, mesa baixa, pincéis, estante de rolos, baú e lanternas de chão
    p.bloco('laca', (-5.0, .12, z + .42), (1.7, .24, .8)); p.quadro(4, (-5.0, 1.55, z + .14), .92, 1.30, liv=.2); p.tub('cera', [(-4.45, .24, z + .45), (-4.45, .42, z + .45), (-4.45, .62, z + .45)], [.10, .14, .06], 10, frente=(1, 0, 0)); [p.tub('casca', curva(np.array([(-4.45, .60, z + .45), (-4.45 + a, .95, z + .45), (-4.45 + a * 2.1, 1.22 + b, z + .47)], float), 6), .014, 5) for a, b in ((-.10, .1), (.06, .16), (.14, 0))]
    p.bloco('madeira', (.0, .38, -.9), (2.3, .08, 1.05)); [p.bloco('madeira', (x, .18, zz), (.10, .36, .10)) for x in (-1.0, 1.0) for zz in (-1.3, -.5)]; p.bloco('papel', (-.15, .425, -.85), (1.35, .012, .72), rot(0, 6, 0), ch=.02); p.tub('cera', [(.82, .42, -.72), (.82, .50, -.72), (.82, .56, -.72)], [.09, .11, .08], 9, frente=(1, 0, 0)); p.tub('tinta', [(.82, .555, -.72), (.82, .565, -.72)], .07, 8, frente=(1, 0, 0)); [p.tub('laca', [(.62 + .05 * k, .44, -1.15), (.95 + .05 * k, .44, -1.02)], .014, 6, frente=(0, 1, 0)) for k in range(3)]; [p.bloco('pano', (x, .05, -.05), (.75, .12, .70), ch=.35) for x in (-.55, .55)]
    [p.bloco('madeira', (4.95, .30 + .52 * k, z + .30), (1.6, .05, .46)) for k in range(5)]; [p.bloco('madeira', (x, 1.25, z + .30), (.07, 2.4, .46)) for x in (4.15, 5.75)]; g = R_(8)
    for k in range(4): [p.tub(('papel', 'papiro', 'papiro_azul')[(i + k) % 3], [(4.32 + i * .26, .42 + .52 * k, z + .12), (4.32 + i * .26, .42 + .52 * k, z + .48)], .085, 8, frente=(1, 0, 0)) for i in range(6) if g.random() < .85]
    p.bloco('laca', (3.05, .30, z + .42), (1.25, .56, .62)); p.bloco('madeira', (3.05, .62, z + .42), (1.32, .12, .70)); p.bloco('ouro', (3.05, .46, z + .75), (.18, .20, .05)); [p.bloco('ouro', (x, .32, z + .745), (.07, .58, .03)) for x in (2.6, 3.5)]
    for x, zz in ((-3.2, -2.7), (2.2, -2.6), (5.2, 1.0)): p.bloco('madeira', (x, .04, zz), (.44, .08, .44)); p.bloco('lanterna', (x, .40, zz), (.32, .62, .32), ch=.05); [p.bloco('madeira', (x + a, .40, zz + b), (.035, .70, .035), traco=.4) for a in (-.17, .17) for b in (-.17, .17)]; p.bloco('madeira', (x, .76, zz), (.42, .05, .42))
    p.quadro(0, (2.98, 1.75, z + .12), .80, 1.05, liv=.2); p.quadro(7, (-3.0, 1.85, z + .12), .74, .98, liv=.2); p.lanterna((0, 2.45, -.9), .24, .3); return p

def interior_salao():
    """Salão do castelo. 26 x 9 m, x de -13 a 13, z de -6 a 3."""
    p = Peca(); p.bloco('madeira', (0, -.10, 2.6), (27, .2, 1.4)); [p.bloco('madeira', (0, -.06, zz), (26, .12, .58), ch=.08) for zz in np.arange(-5.7, 2.1, .6)]; h = 5.2; z = -6.0
    [p.bloco('pano', (x, .012, -1.6), (5.1, .03, 1.7), ch=.02, traco=.4) for x in (-10.2, -5.1, 0, 5.1, 10.2)]; [p.bloco('ouro', (0, .015, -1.6 + s_ * .86), (25.6, .03, .06), ch=.02, traco=0) for s_ in (-1, 1)]
    for i, x in enumerate((-10.4, -5.2, 0, 5.2, 10.4)): shoji(p, (x - 2.35, 0, z), (4.7, 0, 0), 3.5, 4)
    p.parede('caiada', (-13, 3.5, z - .02), (26, 0, 0), (0, h - 3.5, 0), 16, 3); [p.bloco('ouro', (x, 4.35, z + .06), (.5, .5, .05), rot(0, 0, 45), traco=.6) for x in (-10.4, -5.2, 0, 5.2, 10.4)]
    for x in (-13, -7.8, -2.6, 2.6, 7.8, 13): p.tub('laca', [(x, 0, z + .25), (x, h, z + .25)], .26, 12, frente=(1, 0, 0)); [p.tub('ouro', [(x, y - .08, z + .25), (x, y + .08, z + .25)], .285, 12, frente=(1, 0, 0)) for y in (.3, 3.6)]; p.bloco('madeira', (x, h - .15, -1.6), (.30, .34, 9.0)); p.bloco('pedra', (x, .10, z + .25), (.8, .22, .8), ch=.25)
    [p.bloco('madeira', (0, y, z + .20), (26.4, .28, .24)) for y in (3.62, h - .1)]; [p.parede('caiada', (s_ * 13, 0, z if s_ > 0 else 2.2), (0, 0, 8.2 * s_), (0, h, 0), 8, 5) for s_ in (-1, 1)]; [p.bloco('madeira', (s_ * 12.95, .5, -1.9), (.12, 1.0, 8.2)) for s_ in (-1, 1)]
    for x in (-7.8, -2.6, 2.6, 7.8): p.lanterna((x, 3.55, -1.6), .34, 1.1)
    [p.bloco('ruina', (9.6, .16 + .28 * k, -3.6), (3.6 - .8 * k, .30, 2.6 - .6 * k), ch=.12) for k in range(3)]; p.tub('laca', [(9.6, .85, -3.6), (9.6, 1.15, -3.6), (9.6, 1.45, -3.6)], [.36, .26, .46], 12, frente=(1, 0, 0)); p.tub('ouro', [(9.6, 1.43, -3.6), (9.6, 1.52, -3.6)], .50, 12, frente=(1, 0, 0)); [p.quadro(k, (x, 1.75, z + .60), 1.0, 1.4, liv=.2) for x, k in ((-7.8, 6), (7.8, 7))]; return p

SOLTAS = ('pedra_tinta',)
TODAS = ['castelo', 'torre_canto', 'muralha', 'pagode', 'casa_a', 'casa_b', 'casa_c', 'torre', 'poste', 'varal', 'cerca', 'banca', 'pote', 'caixote', 'rolos', 'portico', 'pedra_tinta', 'ponte', 'rocha_a', 'rocha_b', 'rocha_c', 'coluna_a', 'coluna_b', 'arco', 'parede_ruina', 'altar', 'laje', 'ipe_a', 'ipe_b', 'ipe_c', 'pinheiro_a', 'pinheiro_b', 'bambu', 'interior_casa', 'interior_salao']

if __name__ == '__main__':
    for n in sys.argv[1:] or TODAS: t0 = time.time(); globals()[n]().grava(n, n not in SOLTAS)
    arq = os.path.join(RAIZ, 'data', 'luzes.json'); d = json.load(open(arq)) if os.path.exists(arq) else {}; d.update({k: v for k, v in LUZES.items() if v}); json.dump(d, open(arq, 'w'))
    if COPAS:
        arq = os.path.join(RAIZ, 'data', 'copas.json'); d = json.load(open(arq)) if os.path.exists(arq) else {}; d.update(COPAS); json.dump(d, open(arq, 'w'))
