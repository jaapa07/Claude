"""Dylan, Sigrid, a mãe do Sakray, o Capitão e o Guardião Rasgado: do desenho ao modelo do jogo.
Receita do Kellan (copista.py): corpo e cabeça são volumes separados tirados do desenho, e a pintura da frente é o próprio desenho.
uso: PASTA=<rascunho> python3 mundo2_gente.py <nome> [malha] [foto] [pinta] [grava]
precisa em PASTA: <peça>_cor.png (desenho recortado), vol/<peça>.npz e vol/<peça>_entrada.png (TripoSG)."""
import os, sys, time, json
import cv2
import numpy as np
from PIL import Image
import copista as K, mundo2 as M2
from mundo2 import Gente, eul, rx, ry, rz, ss, uni, normais, val, vec, T_, ap
A_, E_ = K.A, K.E; K.enfeite = lambda nome, q, n, c: c
A = lambda *x: np.array(x, float)
from mundo2_fichas import FICHA, JUNTAS                          # medidas de cada um
K.FICHA.update({n: f for n, f in FICHA.items()})

def malha(nome):
    r = K.monta(nome); nu = [np.concatenate([a[i] for a in A_.NUVEM]) for i in (0, 1)]; vm, fi, uv, lb = E_.abre(r[0], r[1], r[4]); es = np.zeros(0, int); a = np.where(uv[fi[:, 0], 0] < 0)[0]
    if len(a):
        try: vm, fi, uv, es = K.esconde(r, vm, fi, uv, lb)
        except AssertionError as e: fi = np.delete(fi, a, 0); print('  escondidos demais, saem', e)
    np.savez(K.arq(f'malha_{nome}.npz'), *r, *nu, vm, fi, uv, es); print(nome, len(fi), 'triângulos', flush=True)

def pintura(nome, com):
    d = np.load(K.arq(f'malha_{nome}.npz')); d = [d[f'arr_{i}'] for i in range(11)]; r, nu, (vm, fi, uv, es) = d[:5], d[5:7], d[7:]; K.vistas(nome); img = K.pinta(nome, r, vm, fi, uv, nu, es, com)
    if not com: A_.fotografa(img, uv, (*r, None), vm, fi); os.replace(K.arq('pintor.json'), K.arq(f'pintor_{nome}.json'))
    if FICHA[nome].get('sem_verde'):                              # o pintor às vezes solta uma mancha verde que não é de ninguém
        b = np.ascontiguousarray((np.clip(img, 0, 1) * 255).astype(np.uint8)); l = cv2.cvtColor(b, cv2.COLOR_RGB2LAB).astype(int); m = cv2.dilate(((l[..., 1] < 121) & (l[..., 0] > 60)).astype(np.uint8), np.ones((13, 13))); print('  verde', round(m.mean(), 5)); img = cv2.inpaint(b, m, 9, cv2.INPAINT_TELEA).astype(np.float32) / 255
    img = np.clip(img, 0, 1); Image.fromarray((img * 255).astype('u1')).save(K.arq(f'pele_{nome}.png')); K.foto(nome, r, vm, fi, uv, img); return r, vm, fi, uv, img

def monta(nome):
    """Malha em metros, com pele nos ossos."""
    J = JUNTAS[nome]; d = np.load(K.arq(f'malha_{nome}.npz')); d = [d[f'arr_{i}'] for i in range(11)]; r, (vm, fi, uv) = d[:5], d[7:10]; v, f, q, n, k = r; img = np.asarray(Image.open(K.arq(f'pele_{nome}.png')).convert('RGB')).astype(np.float32) / 255
    def z(a):                                                    # a junta mora no meio do volume, naquele ponto do desenho
        if len(a) > 2: return a[2]
        o = np.argsort((v[:, 0] - a[0])**2 + (v[:, 1] + a[1])**2)[:90]; return (np.percentile(v[o, 2], 8) + np.percentile(v[o, 2], 92)) / 2
    P = lambda a: (a[0], a[1], z(a)); zc = z(J['j'][0][2]); pe = lambda n_, a: (a[0], a[1], z(J['pe'][n_[-1]]) + a[2]) if n_[:4] == 'foot' and len(a) > 2 else P(a)
    p_ = {a: pe(a, c) for a, c in J['p'].items()}; j_ = [(a, pai, P(c)) for a, pai, c in J['j']]
    for a, c in J.get('z', {}).items(): j_ = [(x, y, (b[0], b[1], b[2] + c) if x == a else b) for x, y, b in j_]
    B_ = {a: np.array(c, float) for a, _, c in j_}; alto = J['alt'] / 1.75        # joelho sempre à frente da linha da perna e cotovelo atrás da do braço: senão o membro torce meia volta ao animar
    for a, b, c, s in [('leg_' + l, 'shin_' + l, 'foot_' + l, 1) for l in 'RL'] + [('arm_' + l, 'fore_' + l, 'hand_' + l, -1) for l in 'RL']:
        t = np.clip((B_[b] - B_[a]) @ (B_[c] - B_[a]) / ((B_[c] - B_[a]) @ (B_[c] - B_[a])), 0, 1); r_ = B_[a] + (B_[c] - B_[a]) * t; f_ = .018 * np.linalg.norm(B_[c] - B_[a])
        if s > 0: B_[b][0] = r_[0]; B_[b][2] = max(B_[b][2], r_[2] + 2 * f_)
        elif np.linalg.norm((B_[b] - r_)[:2]) < 3 * f_: B_[b][2] = min(B_[b][2], r_[2] - 2 * f_)
    j_ = [(a, pai, tuple(B_[a])) for a, pai, _ in j_]
    esc, base = M2.esqueleto(nome, J['alt'], j_, {**p_, 'topo': (0, -v[:, 1].max(), 0)}, [(a, pai, P(c), P(e), mole, pern) for a, pai, c, e, mole, pern in J.get('pano', ())], extra={a: [(P(x), P(y)) for x, y in l] for a, l in J.get('extra', {}).items()}, chao=-v[:, 1].min(), meio=(J['j'][0][2][0], J['j'][0][2][1], zc))
    p = (v - base) * esc; cam = K.arq(f'pesos_{nome}.npz')
    if not os.path.exists(cam) or 'malha' in sys.argv or 'pesos' in sys.argv: W = M2.pesos(nome, p, f); W = J['pele'](W, p, q, k, v) if 'pele' in J else W; np.savez(cam, **W)
    W = dict(np.load(cam))
    if (k == 1).any() and not J.get('uma_so'):
        c = k == 1
        for b in W: W[b] = np.where(c, float(b == 'head'), W[b])
    s = sum(W.values()); W = {b: w / np.maximum(s, 1e-6) for b, w in W.items()}
    for a, b in J.get('descola', ()): x, y = sum(W[i] for i in a)[vm], sum(W[i] for i in b)[vm]; ruim = (x[fi].max(1) > .5) & (y[fi].max(1) > .5); fi = fi[~ruim]; print('  descolou', ruim.sum())      # o que o volume fundiu e o corpo separa
    ao = M2.oclui(p, n, f, .55); tr = np.full(len(vm), .35); return r, dict(p=p[vm], n=n[vm], uv=uv, f=fi, W={a: w[vm] for a, w in W.items()}, ao=ao[vm], traco=tr, q=q[vm], k=k[vm], vm=vm), img, esc, base

def passa(W, w, para, de=None):
    """Parte w do peso vai para um osso só."""
    s = 0.
    for b in list(W):
        if b == para or de is not None and b not in de: continue
        s = s + W[b] * w; W[b] = W[b] * (1 - w)
    W[para] = W.get(para, 0.) + s; return W

# ================================================================ caras e cacos
def caras(nome, corpo, img, esc, base):
    """Pálpebra fechada, olho que ri e bocas: retalhos do próprio rosto, 1,2 mm à frente dele, cada um num osso que o jogo liga e desliga. Devolve peças e as tiras de pintura."""
    J = JUNTAS[nome]['cara']; D = np.asarray(Image.open(K.arq(K.FICHA[nome]['pecas'][1]['n'] + '_cor.png')).convert('RGB')).astype(np.float32) / 255; pc = K.FICHA[nome]['pecas'][1]; z = pc['z']; X = lambda p: ((np.array(p, float) - pc['o']) * z); tiras, l = {}, []; pele = K.ponto(D, pc, J['pele']); trac = A(.20, .12, .16)
    def tira(caixa, desenha):
        x0, y0, x1, y1 = caixa; a, b = X((x0, y0)), X((x1, y1)); I = cv2.resize(D[int(a[1]):int(b[1]), int(a[0]):int(b[0])], (128, max(8, int(128 * (y1 - y0) / (x1 - x0)))), interpolation=cv2.INTER_AREA).copy(); s = 128 / (x1 - x0); return desenha(I, lambda x, y: (int(round((x - x0) * s * 8)), int(round((y - y0) * s * 8))), s)
    curva = lambda I, pts, cor, g: cv2.polylines(I, [np.array(pts, np.int32)], False, tuple(map(float, cor)), g, cv2.LINE_AA, 3)
    def olho(tipo):
        def f(I, T, s):
            for (cx, cy, w, h) in J['olhos']:
                cv2.ellipse(I, T(cx, cy), (int((w * 1.16) * s * 8), int(h * 1.22 * s * 8)), 0, 0, 360, tuple(map(float, pele)), -1, cv2.LINE_AA, 3); u = np.linspace(-1, 1, 15); c = (cy + h * .45 - h * .45 * u**2 * (1 if tipo == 'pisca' else 0) - (0 if tipo == 'pisca' else h * .75 * (1 - u**2))); curva(I, [T(cx + a * w * 1.02, b) for a, b in zip(u, np.broadcast_to(c, 15))], trac, max(2, int(h * .30 * s)))
            return cv2.GaussianBlur(I, (0, 0), .6)
        return f
    def boca(tipo):
        def f(I, T, s):
            cx, cy, w = J['boca']; cv2.ellipse(I, T(cx, cy), (int(w * 1.35 * s * 8), int(w * .62 * s * 8)), 0, 0, 360, tuple(map(float, pele)), -1, cv2.LINE_AA, 3); I = cv2.GaussianBlur(I, (0, 0), 1.0)
            if tipo == 'triste': u = np.linspace(-1, 1, 11); curva(I, [T(cx + a * w * .75, cy + w * .32 * a * a - w * .1) for a in u], trac, max(2, int(.16 * w * s)))
            else: ab = dict(fala_a=(.62, .34), fala_b=(.44, .56))[tipo]; cv2.ellipse(I, T(cx, cy), (int(w * ab[0] * s * 8), int(w * ab[1] * s * 8)), 0, 0, 360, (.36, .12, .16), -1, cv2.LINE_AA, 3); cv2.ellipse(I, T(cx, cy + w * ab[1] * .5), (int(w * ab[0] * .6 * s * 8), int(w * ab[1] * .42 * s * 8)), 0, 0, 360, (.80, .42, .42), -1, cv2.LINE_AA, 3); cv2.ellipse(I, T(cx, cy), (int(w * ab[0] * s * 8), int(w * ab[1] * s * 8)), 0, 0, 360, tuple(trac), max(1, int(.10 * w * s)), cv2.LINE_AA, 3)
            return cv2.GaussianBlur(I, (0, 0), .5)
        return f
    q, n, f = corpo['q'], corpo['n'], corpo['f']; ossos = []; fu = J.get('funde')
    def funde(I, cx, tipo):
        """Olho fechado feito do próprio rosto já pintado: apaga o olho, preenche com a pele em volta e risca por cima. Sem emenda."""
        from pincel import raster
        x0, y0, x1, y1 = cx; s = 4 * 128 / (x1 - x0); lw, lh = 512, int((y1 - y0) * s); _, tt, w = raster((q[:, 0] - x0) * s, (q[:, 1] - y0) * s, corpo['p'][:, 2], f, lh, lw); ok = tt >= 0; uv = (corpo['uv'][f[np.maximum(tt, 0)]] * w[..., None]).sum(2); h_, w_ = img.shape[:2]; F = cv2.remap(img.astype(np.float32), (uv[..., 0] * w_ - .5).astype(np.float32), (uv[..., 1] * h_ - .5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); F = F[..., :3].clip(0, 1); m = np.zeros((lh, lw), np.uint8)
        for (a, b, c, d) in J['olhos']: cv2.ellipse(m, (int((a - x0) * s), int((b - y0) * s)), (int(c * fu[0] * s), int(d * fu[1] * s)), 0, 0, 360, 255, -1)
        g = cv2.inpaint((F * 255).astype(np.uint8), (~ok).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255; yy = np.mgrid[0:lh, 0:lw][0]; baixo = np.zeros((lh, lw), bool)
        for (a, b, c, d) in J['olhos']: baixo |= (np.abs(np.arange(lw)[None] / s + x0 - a) < c * .8) & (np.abs(yy / s + y0 - b - d * 1.5) < d * .25)
        cor = np.median(g[baixo & ok], 0); k = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 4)[..., None]; G = np.ascontiguousarray(g * (1 - k) + cor.astype(np.float32) * k)      # a pele é a de baixo do olho: a sobrancelha não escorre para dentro
        for (a, b, c, d) in J['olhos']: u = np.linspace(-1, 1, 25); y = b + d * .45 - d * .45 * u**2 * (tipo == 'pisca') - (tipo == 'ri') * d * .75 * (1 - u**2); cv2.polylines(G, [np.stack([((a + u * c * 1.02) - x0) * s * 8, (y - y0) * s * 8], 1).astype(np.int32)], False, tuple(map(float, trac)), max(2, int(d * .30 * s)), cv2.LINE_AA, 3)
        return cv2.resize(G, (I.shape[1], I.shape[0]), interpolation=cv2.INTER_AREA)
    for t in ('pisca', 'ri', 'fala_a', 'fala_b', 'triste'):
        ossos.append('r_' + t); ex, ey = (1.28, 1.60) if fu else (1.25, 1.35); ob = [(x - w * ex, y - h * ey, x + w * ex, y + h * ey) for x, y, w, h in J['olhos']] if t in ('pisca', 'ri') else [(J['boca'][0] - J['boca'][2] * 1.6, J['boca'][1] - J['boca'][2] * .95, J['boca'][0] + J['boca'][2] * 1.6, J['boca'][1] + J['boca'][2] * .95)] if 'boca' in J else []
        if not ob: continue
        cx = (min(o[0] for o in ob), min(o[1] for o in ob), max(o[2] for o in ob), max(o[3] for o in ob)); I = tira(cx, olho(t) if t in ('pisca', 'ri') else boca(t)); I = funde(I, cx, t) if fu and t in ('pisca', 'ri') else I; tiras[t] = I
        # o retalho assenta sobre o que se vê de frente (rosto e franja), medido num mapa de profundidade: a borda cai exata
        from pincel import raster
        from scipy.ndimage import map_coordinates
        PP, NN, UV, FF = [], [], [], []; base_ = 0; e_ = 4.
        for o in ob:
            X0, Y0 = o[0] - 3, o[1] - 3; lw, lh = int((o[2] - o[0] + 6) * e_), int((o[3] - o[1] + 6) * e_); zt, tt, _ = raster((q[:, 0] - X0) * e_, (q[:, 1] - Y0) * e_, corpo['p'][:, 2], f, lh, lw); cheio = tt >= 0; zt = np.where(cheio, zt, np.median(zt[cheio])).astype(np.float32); zt = cv2.GaussianBlur(cv2.medianBlur(zt, 5), (0, 0), 2.); M_ = np.linalg.lstsq(np.c_[q, np.ones(len(q))], corpo['p'][:, :2], rcond=None)[0]
            nx, ny = 13, 8; g = np.stack(np.meshgrid(np.linspace(o[0], o[2], nx), np.linspace(o[1], o[3], ny)), -1).reshape(-1, 2); z_ = map_coordinates(zt, [(g[:, 1] - Y0) * e_, (g[:, 0] - X0) * e_], order=1); p3 = np.c_[np.c_[g, np.ones(len(g))] @ M_, z_]; idx = np.arange(nx * ny).reshape(ny, nx); qd = np.array([x for a in range(ny - 1) for b in range(nx - 1) for x in ((idx[a, b], idx[a + 1, b], idx[a, b + 1]), (idx[a, b + 1], idx[a + 1, b], idx[a + 1, b + 1]))]); n3 = normais(p3, qd); n3 = n3 * np.sign(n3[:, 2:]); PP.append(p3); NN.append(uni(n3 * .5 + A(0, 0, .6))); UV.append(np.stack([(g[:, 0] - cx[0]) / (cx[2] - cx[0]), (g[:, 1] - cx[1]) / (cx[3] - cx[1])], 1)); FF.append(qd + base_); base_ += nx * ny
        P, N = np.concatenate(PP), np.concatenate(NN); FF = np.concatenate(FF)
        if len(FF): FF = FF if normais(P, FF)[np.unique(FF)][:, 2].mean() > 0 else FF[:, ::-1]; us, i = np.unique(FF, return_inverse=True); l.append((t, dict(p=P[us] + N[us] * .0016 + A(0, 0, .0012), n=N[us], uv=np.concatenate(UV)[us], f=i.reshape(-1, 3), W={'r_' + t: np.ones(len(us))}, traco=np.zeros(len(us)), ao=np.ones(len(us)))))
    return l, tiras, ossos

def estilhaca(r, nome, n=74, rosto=None):
    """A pessoa em cacos (quebra.gdshaderinc): cada caco com seu sorteio, seu lado, a distância até a fenda e se é do rosto."""
    from scipy.spatial import cKDTree
    p, f = r['p'], r['f']; c = p[f].mean(1); rg = np.random.default_rng(len(nome) * 7 + 3); s = [c[rg.integers(len(c))]]; d = np.full(len(c), 9.)
    for _ in range(n * 3): d = np.minimum(d, np.linalg.norm(c - s[-1], axis=1)); s.append(c[np.argmax(d + rg.uniform(0, .02, len(d)))])
    s = np.array(s)[rg.permutation(len(s))[:n]]; cel = cKDTree(s).query(c + .012 * np.sin(c[:, [1, 2, 0]] * 55))[1]; ro = np.zeros(len(f), bool) if rosto is None else rosto[f].all(1)
    par = f.ravel() * n * 2 + np.repeat(cel * 2 + ro, 3); q, inv = np.unique(par, return_inverse=True); orig, dono = q // (n * 2), q % (n * 2); dn, _ = cKDTree(s).query(p + .012 * np.sin(p[:, [1, 2, 0]] * 55), k=2); fenda = (dn[:, 1] - dn[:, 0]) / 2; g = lambda a: a[orig] if np.ndim(a) else a; b, a = rg.random(n), rg.random(n); b[np.argsort(b)[:3]] = .3
    o = {k: ({x: g(np.asarray(w)) for x, w in v.items()} if k == 'W' else g(np.asarray(v))) for k, v in r.items() if k not in ('f', 'vm', 'k', 'q')}; o['f'] = inv.reshape(-1, 3); o['solto'] = b[dono // 2]; o['caco'] = a[dono // 2]; o['uv2'] = np.stack([np.clip(fenda[orig] / .04, 0, 1), (dono % 2).astype(float)], 1); return o

# ================================================================ quem é quem
def morador(nome, jeito, extra=None, pecas=None):
    r, corpo, img, esc, base = monta(nome); J = JUNTAS[nome]; l, tiras, os_ = caras(nome, corpo, img, esc, base) if 'cara' in J else ([], {}, ['r_' + t for t in ('pisca', 'ri', 'fala_a', 'fala_b', 'triste')]); cab = dict((a, c) for a, _, c in M2.B.ESQ[nome]['j'])['head']
    if 'cara' in J or J.get('cacos'): [M2.B.ESQ[nome]['j'].append((b, 'head', cab)) for b in os_]; [M2.B.ESQ[nome]['p'].update({b: tuple(A(*cab) + A(0, .05, 0))}) for b in os_]
    tr = {t: cv2.resize(I, (128, 64), interpolation=cv2.INTER_AREA) for t, I in tiras.items()}; tr = {t: cv2.resize(I, (128, 256), interpolation=cv2.INTER_CUBIC) for t, I in tr.items()}; mais = pecas(esc, base, tr) if pecas else []
    img, conta = M2.folha_unica(img, tr) if tr else (cv2.resize(img, (1024, 1024), interpolation=cv2.INTER_AREA), {'corpo': lambda u: u}); corpo['uv'] = conta['corpo'](corpo['uv']); ro = None
    if 'cara' in J: ro = (corpo['k'] == 1) & E_.cv2_dentro(J['cara']['rosto'], corpo['q']) & (corpo['n'][:, 2] > .05)
    todos = [corpo] + [dict(x, uv=conta[t](x['uv'])) for t, x in l] + [M2.rigida(x, o, conta[t], 1., A(0, 0, 0), .3) if isinstance(o, str) else dict(x, uv=conta[t](x['uv'])) for t, x, o in mais]
    ks = ('p', 'n', 'uv', 'f', 'W', 'ao', 'traco'); g = M2.cola(*[{k: x[k] for k in ks} for x in todos])
    if J.get('cacos'): n_ = len(g['p']); m = np.zeros(n_, bool); m[:len(corpo['p'])] = False if ro is None else ro; b0 = len(corpo['p']); m[b0:b0 + sum(len(x['p']) for _, x in l)] = True; g = estilhaca(g, nome, rosto=m)
    O, V = M2.pessoa(nome, jeito)
    if extra: extra(O, V)
    return [('corpo', g)], img, O, V

if __name__ == '__main__':
    t0 = time.time(); nome = sys.argv[1]; E_.ESC.update({('cab', 0): .75, ('tor', 0): FICHA[nome].get('folga', 1.7)}); K.E.ESC.update(E_.ESC)
    if 'malha' in sys.argv: malha(nome); print('malha', round(time.time() - t0), 's', flush=True)
    if 'foto' in sys.argv: pintura(nome, False); print('fotos para o pintor', round(time.time() - t0), 's'); sys.exit()
    if 'pinta' in sys.argv: pintura(nome, True); print('pintado', round(time.time() - t0), 's', flush=True)
    import mundo2_gestos as G
    pecas, img, O, V, onde, brilho = getattr(G, nome)(); print({k: round(v, 2) if not isinstance(v, str) else v for k, v in V.items()}, 'triângulos', sum(len(r['f']) for _, r in pecas), round(time.time() - t0), 's', flush=True)
    sai = dict(cap='capitao', gig='rasgado', dyl='dylan', sig='sigrid').get(nome, nome); M2.B.ESQ[sai] = M2.B.ESQ[nome]
    if 'grava' in sys.argv: M2.grava(sai, onde, pecas, img, O, brilho)
    quais = [(None, 0, 25), (None, 0, 90), (None, 0, 180), (None, 0, -60)] + [(n, u) for n in O if n not in ('fala',) for u in ((.12, .37, .62, .87) if n in ('anda', 'corre', 'morre', 'luta1', 'luta2', 'soco', 'palma', 'golpe', 'gancho', 'saca', 'rasga', 'refaz') else (.45,))]; M2.folha(nome, pecas, img, O, quais, K.arq(f'folha_{nome}.jpg'), W=250, H=360, alt=JUNTAS[nome]['alt'] * 1.25); print(round(time.time() - t0), 's')
