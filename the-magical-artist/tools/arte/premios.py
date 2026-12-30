"""Desenhos dos prêmios dos baús (gota, coração e pena) e símbolos dos selos de papel, no mesmo traço das páginas do livro:
corpo quase preto, plano de azul onde a luz pega, borda elétrica, veios acesos e respingos.
Saída: assets/parchment/{gota,coracao,pena}.png e assets/environments/selos.png (R = tinta, G = ordem do pincel).
uso: python3 premios.py   (depois: python3 tracos.py, que faz a ordem das pinceladas)"""
import json, os, sys
import numpy as np, cv2
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); PAPEL = os.path.join(RAIZ, 'assets', 'parchment'); N = 1536
R_ = np.random.default_rng


def curva(P, n=200):
    P = np.asarray(P, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(P) - 2): a, b, c, d = P[i - 1:i + 3]; t = np.linspace(0, 1, 40, endpoint=False)[:, None]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    o = np.vstack(o + [P[-2:-1]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]; u = np.linspace(0, s[-1], n); return np.stack([np.interp(u, s, o[:, k]) for k in (0, 1)], 1)


def ruido(h, w, passo, sem, oit=4):
    g = R_(sem); o = np.zeros((h, w), 'f4'); a = 1.; t = 0.
    for k in range(oit): q = max(int(passo / 2**k), 2); m = g.random((h // q + 3, w // q + 3)).astype('f4'); o += a * cv2.resize(m, (w, h), interpolation=cv2.INTER_CUBIC); t += a; a *= .5
    return o / t


def pincelada(img, P, larg, seco=.25, sem=0):
    """Risco de pincel: grosso no meio, seco no fim, com os fios das cerdas aparecendo. Soma em `img` (0..1)."""
    P = curva(P, 420) * N; d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9; n = np.stack([-d[:, 1], d[:, 0]], 1); g = R_(sem); t = np.linspace(0, 1, len(P)); perf = np.clip(np.sin(np.pi * np.clip(t * .94 + .05, 0, 1))**.55, 0, 1) * larg * N
    for f in np.linspace(-1, 1, 41):
        v = g.uniform(0, 1); fim = 1 - seco * g.uniform(0, 1)**1.5; q = P + n * (perf * f * .5)[:, None] + n * (np.sin(t * g.uniform(4, 11) + v * 6) * larg * N * .015)[:, None]; k = int(len(q) * fim); esp = max(int(larg * N / 41 * 1.9), 1); cv2.polylines(img, [np.round(q[:k] * 16).astype('i4')], False, 1. if v > .10 else .45, esp, cv2.LINE_AA, 4)
    return img


def pinta(masc, veias, sem=1, plano=(-.55, -.75), brilhos=(), ouro=None):
    """Máscara (0..1) -> desenho de tinta RGBA."""
    H, W = masc.shape; M = masc > .5; d = cv2.distanceTransform(M.astype('u1'), cv2.DIST_L2, 5); dm = d.max(); alt = np.sqrt(np.clip(d / dm, 0, 1)); alt = cv2.GaussianBlur(alt, (0, 0), N * .012); gy, gx = np.gradient(alt); k = 1 / (np.hypot(gx, gy).max() + 1e-6); luz = (gx * plano[0] + gy * plano[1]) * -k; n1 = ruido(H, W, 220, sem); n2 = ruido(H, W, 60, sem + 5)
    f = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], 'f4') / 255
    c = np.empty((H, W, 3), 'f4'); c[:] = f('070b24'); c += (f('101c5c') - f('070b24')) * np.clip((n1 - .42) * 3, 0, 1)[..., None]
    p = np.clip((luz + (n2 - .5) * .5 - .16) * 9, 0, 1); c += (f('2349d8') - c) * p[..., None] * .85; p = np.clip((luz + (n2 - .5) * .4 - .46) * 9, 0, 1); c += (f('4f9bff') - c) * p[..., None]
    v = np.zeros((H, W), 'f4')
    for q, l in veias: pincelada(v, q, l, .12, sem + len(q))
    v = np.minimum(v, 1) * M; br = cv2.GaussianBlur(v, (0, 0), N * .010) * 1.6 + cv2.GaussianBlur(v, (0, 0), N * .028) * 1.1; c += f('2a78ff') * np.clip(br, 0, 1)[..., None] * M[..., None]; c += (f('c8f6ff') - c) * np.clip(v, 0, 1)[..., None]
    b = np.clip(1 - np.abs(d - N * .010) / (N * .0065), 0, 1) * (n2 > .36); c += (f('3f8cff') - c) * b[..., None] * .95                              # fio elétrico por dentro da borda
    for x, y, r in brilhos: q = np.exp(-((np.arange(W) - x * N)[None]**2 + (np.arange(H) - y * N)[:, None]**2) / (2 * (r * N)**2)); c += (1 - c) * np.clip(q * 1.8 - .35, 0, 1)[..., None]
    if ouro is not None: g = np.clip(ouro, 0, 1); t = np.clip(.5 + luz * 1.6, 0, 1)[..., None]; c = c * (1 - g[..., None]) + (f('8a4a10') * (1 - t) + f('ffd564') * t) * g[..., None]
    beira = (M & (d < N * .0055)); c[beira] = f('04061a'); a = cv2.GaussianBlur(masc.astype('f4'), (0, 0), 1.2); return np.dstack([np.clip(c, 0, 1), a])


def respingos(m, sem, n, centro, r0, r1, tam=.012):
    g = R_(sem)
    for _ in range(n):
        a = g.uniform(0, 2 * np.pi); r = g.uniform(r0, r1); x, y = centro[0] + r * np.cos(a), centro[1] + r * np.sin(a); s = tam * g.uniform(.25, 1.) * N; cv2.ellipse(m, (int(x * N), int(y * N)), (int(s * g.uniform(1, 1.8)) + 1, int(s) + 1), np.degrees(a), 0, 360, 1., -1, cv2.LINE_AA)
        if g.random() < .35: cv2.line(m, (int(x * N), int(y * N)), (int((x + .035 * np.cos(a)) * N), int((y + .035 * np.sin(a)) * N)), .9, max(int(s * .35), 2), cv2.LINE_AA)
    return m


def cheio(P): m = np.zeros((N, N), 'f4'); cv2.fillPoly(m, [np.round(np.asarray(P) * N * 16).astype('i4')], 1., cv2.LINE_AA, 4); return m


def gota():
    a = np.linspace(-np.pi, np.pi, 300); r = .235; x = r * np.sin(a); y = .60 + r * np.cos(a); topo = np.clip(-np.cos(a), 0, 1); x = .50 + x * (1 - topo**1.25 * .985) + .018 * topo**3; y = y - topo**1.7 * .325; m = cheio(np.stack([x, y], 1)); b = np.zeros((N, N), 'f4')
    for P, l, q in (([(.19, .775), (.235, .865), (.36, .925), (.50, .938), (.64, .925), (.765, .865), (.81, .775)], .040, 3), ([(.27, .955), (.40, .982), (.56, .984), (.70, .958)], .016, 4), ([(.215, .80), (.175, .745), (.165, .69)], .020, 6), ([(.79, .80), (.83, .74), (.835, .675)], .020, 7)): pincelada(b, P, l, .15, q)
    m = np.maximum(m, np.clip(b, 0, 1)); respingos(m, 4, 13, (.5, .55), .33, .43, .014)
    v = [([(.40, .76), (.33, .64), (.40, .51), (.52, .52), (.58, .61), (.52, .69), (.45, .65), (.47, .60)], .026), ([(.50, .41), (.51, .33), (.515, .25)], .014), ([(.62, .74), (.67, .66), (.665, .58)], .012)]; return pinta(m, v, 3, brilhos=[(.405, .475, .020), (.440, .423, .010)])


def coracao():
    a = np.linspace(0, 2 * np.pi, 400); x = 16 * np.sin(a)**3; y = -(13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a) - np.cos(4 * a)); P = np.stack([.5 + x / 16 * .315, .475 + y / 16 * .315], 1); P[:, 0] += .018 * np.sin(P[:, 1] * 9); m = cheio(P)
    b = np.zeros((N, N), 'f4'); pincelada(b, [(.50, .84), (.33, .70), (.165, .52), (.155, .34), (.27, .235), (.42, .27), (.50, .37)], .050, .2, 5); pincelada(b, [(.44, .87), (.62, .75), (.80, .58), (.862, .40), (.78, .25), (.62, .225), (.52, .34)], .054, .35, 6); m = np.maximum(m, np.clip(b, 0, 1)); respingos(m, 9, 15, (.5, .52), .40, .47, .014)
    v = [([(.50, .38), (.47, .47), (.53, .55), (.485, .64), (.505, .75)], .020), ([(.50, .50), (.40, .47), (.33, .40)], .013), ([(.515, .56), (.62, .53), (.70, .44)], .013), ([(.49, .65), (.41, .63), (.36, .58)], .009), ([(.70, .44), (.72, .38)], .008), ([(.33, .40), (.31, .34)], .008)]; return pinta(m, v, 8, brilhos=[(.305, .335, .026), (.268, .395, .012), (.66, .325, .014)])


def pena():
    E = curva([(.21, .90), (.33, .70), (.47, .47), (.63, .27), (.83, .10)], 300); d = np.gradient(E, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); n = np.stack([-d[:, 1], d[:, 0]], 1); t = np.linspace(0, 1, 300); g = R_(3)
    m = np.zeros((N, N), 'f4'); larg = np.where(t < .26, 0, np.sin(np.pi * np.clip((t - .24) / .76, 0, 1)**.72)**.62)
    for lado, amp in ((1, .128), (-1, .098)):                                                         # as barbas, penteadas para a ponta, com falhas
        k = 0
        while k < 296:
            if t[k] > .24 and g.random() > .02:
                l = amp * larg[k] * g.uniform(.86, 1.06); b = E[k]; f = b + n[k] * lado * l * .80 + d[k] * l * 1.05; me = b + n[k] * lado * l * .52 + d[k] * l * .34; q = np.stack([(1 - u)**2 * b + 2 * u * (1 - u) * me + u * u * f for u in np.linspace(0, 1, 12)]); cv2.polylines(m, [np.round(q * N * 16).astype('i4')], False, 1., int(N * .0085), cv2.LINE_AA, 4)
            k += 1 if g.random() > .035 else int(g.integers(3, 7))
    haste = np.zeros((N, N), 'f4')
    for i in range(299): cv2.line(haste, tuple(np.round(E[i] * N * 16).astype(int)), tuple(np.round(E[i + 1] * N * 16).astype(int)), 1., max(int(N * (.0175 - .0135 * t[i])), 3), cv2.LINE_AA, 4)
    bico = cheio([(.245, .842), (.190, .862), (.128, .985), (.236, .900), (.272, .868)]); m = np.maximum.reduce([m, haste, bico]); respingos(m, 12, 9, (.16, .93), .05, .13, .012); respingos(m, 2, 6, (.72, .26), .20, .27, .010)
    v = [(E[int(300 * a)::12][:int(26 * (1 - a))], .0075) for a in (.20,)] + [([E[k] + n[k] * s * .018, E[k] + n[k] * s * .055 + d[k] * .055, E[k] + n[k] * s * .082 + d[k] * .115], .0075) for k, s in ((105, 1), (150, -1), (185, 1), (225, -1), (240, 1))]; r = pinta(m, v, 5, ouro=cv2.GaussianBlur(bico, (0, 0), 2)); return r


def grava(nome, r):
    p = r.copy(); p[..., :3] *= p[..., 3:]; p = cv2.resize(p, (560, 560), interpolation=cv2.INTER_AREA); c = p[..., :3] / np.maximum(p[..., 3:], 1e-3); f = (p[..., 3] > .02).astype('u1'); viz = cv2.dilate(c, np.ones((9, 9))); c = np.where(f[..., None] > 0, c, viz * .5); o = np.dstack([c[..., ::-1], p[..., 3:]]); cv2.imwrite(os.path.join(PAPEL, nome + '.png'), (np.clip(o, 0, 1) * 255 + .5).astype('u1')); print(nome, o.shape)


# ---------------------------------------------------------------- selos: um traço no mundo 1, mais traços nos seguintes
circ = lambda x, y, rx, ry, de, voltas, n=24, fim=1.: [(x + rx * (1 + (fim - 1) * i / n) * np.cos(np.radians(de + 360 * voltas * i / n)), y + ry * (1 + (fim - 1) * i / n) * np.sin(np.radians(de + 360 * voltas * i / n))) for i in range(n + 1)]
SELOS = dict(selo_circulo=[circ(.50, .50, .33, .215, 100, .93)], selo_onda=[[(.16, .40), (.27, .30), (.40, .33), (.45, .47), (.36, .57), (.28, .50), (.36, .41), (.55, .43), (.68, .56), (.84, .52)]],
             selo_raio=[[(.66, .17), (.33, .47), (.33, .47), (.67, .49), (.67, .49), (.34, .83)]], selo_folha=[[(.50, .84), (.49, .62), (.36, .52), (.27, .34), (.42, .20), (.50, .13), (.62, .24), (.72, .38), (.62, .54), (.50, .62)]])


def selos():
    from tracos import linha
    global N
    velho, N = N, 768; folha = np.zeros((384, 1024, 3), 'f4'); L = {}
    for k, (nome, tr) in enumerate(SELOS.items()):
        prop = 1.5; T = [linha(t, prop) for t in tr]; L[nome] = T; m = np.zeros((int(N * prop), N), 'f4'); o = np.zeros_like(m); peso = np.full_like(m, 1e9)
        for i, t in enumerate(T):
            q = t * [1, prop]; pincelada(m, q[::6], .085, .10, k + i); yy, xx = np.mgrid[0:m.shape[0]:4, 0:N:4]; d = np.linalg.norm(np.stack([xx, yy], -1)[..., None, :] / N - q[None, None], axis=-1); j = d.argmin(-1); v = (i + j / (len(q) - 1)) / len(T); d = d.min(-1); cor = d < peso[::4, ::4]; big = lambda a: cv2.resize(a.astype('f4'), (N, m.shape[0]), interpolation=cv2.INTER_LINEAR); o = np.where(big(cor) > .5, big(v), o); peso = np.minimum(peso, big(d))
        f = lambda a: cv2.resize(a, (256, 384), interpolation=cv2.INTER_AREA); folha[:, k * 256:(k + 1) * 256] = np.dstack([f(np.clip(m, 0, 1)), f(o), f(np.clip(1 - peso / .02, 0, 1))])
    N = velho; cv2.imwrite(os.path.join(RAIZ, 'assets', 'environments', 'selos.png'), (np.clip(folha, 0, 1)[..., ::-1] * 255 + .5).astype('u1')); return L


if __name__ == '__main__':
    for n in sys.argv[1:] or ('gota', 'coracao', 'pena'): grava(n, globals()[n]())
    selos()
