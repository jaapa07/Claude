"""Braços soltos para quem saiu do desenho com os braços colados no corpo: braço, antebraço, mão com dedos que fecham e manga de pano, feitos por
fórmula (união suave de cápsulas) no espaço do próprio braço: ombro na origem, dedos para baixo (-Y), polegar para a frente (+Z), palma para +X (braço direito).
Tudo em metros. Quem chama escolhe comprimento e grossura; espelhar em X dá o braço esquerdo."""
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification
from malha import uni

def capsula(P, a, b, ra, rb):
    a, b = np.array(a, float), np.array(b, float); t = np.clip((P - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(P - a - t[:, None] * (b - a), axis=1) - (ra + (rb - ra) * t)
def junta(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def caixa(P, c, r, borda): q = np.abs(P - np.array(c)) - (np.array(r) - borda); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - borda

def malha_de(sdf, lo, hi, g, alvo):
    n = np.ceil((np.array(hi) - lo) / g).astype(int) + 1; G = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3) * g + lo; d = sdf(G).reshape(n); v, f, _, _ = marching_cubes(d, 0.); v = v * g + lo; v0, f0 = v, f
    for agg in (3, 5, 7, 8, 9):
        v, f = fast_simplification.simplify((v0 * 100).astype(np.float32), f0.astype(np.int32), target_count=alvo, agg=agg)
        if len(f) < alvo * 1.25: break
    v = v.astype(float) / 100; f = f.astype(int)
    N = np.zeros_like(v); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    c = v[f].mean(1); e = 1e-3; g_ = np.stack([sdf(c + np.eye(3)[i] * e) - sdf(c - np.eye(3)[i] * e) for i in range(3)], 1); f = np.where((np.einsum('ij,ij->i', fn, g_) < 0)[:, None], f[:, ::-1], f)
    N = uni(np.stack([sdf(v + np.eye(3)[i] * e) - sdf(v - np.eye(3)[i] * e) for i in range(3)], 1)); return v, f, N

class Braco:
    """la, lf: do ombro ao cotovelo e do cotovelo ao punho; m: tamanho da mão (1 = 8,5 cm); r: grossura."""
    def __init__(s, la=.130, lf=.135, m=1., r=1.):
        s.la, s.lf, s.m, s.r = la, lf, m, r; s.cot = np.array([0, -la, 0]); s.pun = np.array([0, -la - lf, .0]); Y = -la - lf; q = lambda x, y, z: (x * m, Y + y * m, z * m)
        s.base = [q(.002, -.050, z) for z in (.0195, .0068, -.0062, -.0185)]; s.no2 = [q(.004, -.050 - l * .5, z) for l, z in zip((.034, .038, .036, .030), (.0205, .0070, -.0066, -.0198))]; s.pt = [q(.010, -.050 - l, z) for l, z in zip((.034, .038, .036, .030), (.0205, .0068, -.0068, -.0202))]
        s.pol = [q(.004, -.014, .016), q(.008, -.034, .034), q(.012, -.054, .037)]
    def sdf(s, P):
        r, m = s.r, s.m; Y = s.pun; d = capsula(P, (0, .0, 0), s.cot, .031 * r, .028 * r); d = junta(d, capsula(P, s.cot, s.cot * .55 + Y * .45, .028 * r, .0305 * r), .012); d = junta(d, capsula(P, s.cot * .6 + Y * .4, Y, .0305 * r, .0185 * r), .012)
        d = junta(d, caixa(P, Y + np.array([.001, -.030, 0]) * m, np.array([.0135, .031, .0275]) * m, .0128 * m), .014 * m)
        for b, n, p in zip(s.base, s.no2, s.pt): d = junta(d, np.minimum(capsula(P, np.array(b) + [0, .012 * m, 0], n, .0082 * m, .0076 * m), capsula(P, n, p, .0076 * m, .0066 * m)), .0028 * m)
        return junta(d, np.minimum(capsula(P, s.pol[0], s.pol[1], .0115 * m, .0098 * m), capsula(P, s.pol[1], s.pol[2], .0098 * m, .0078 * m)), .006 * m)
    def pele(s, n_mao=420, n_braco=150):
        corte = s.pun[1] + .012; c0 = s.pun[1] - .004 * s.m; e = max(1., s.m); lo = np.array([-.045 * e, s.pun[1] - .105 * s.m, -.050 * e]); mao = malha_de(lambda P: np.maximum(s.sdf(P), P[:, 1] - c0), lo, np.array([.05 * e, c0 + .004, .06 * e]), .0016 * e, n_mao); v, f, n = mao; f = f[v[f][:, :, 1].min(1) < c0 - .0012]
        y = np.r_[.022, np.linspace(-.02, s.cot[1] + .03, 3), s.cot[1] + [.012, 0, -.012], np.linspace(s.cot[1] - .035, s.pun[1] + .03, 3), s.pun[1] + [.012, -.006 * s.m]]; m = 11; a = np.arange(m) * 2 * np.pi / m; V = []
        for h in y:                                              # raio em cada direção: onde a fórmula cruza zero
            d = np.stack([np.cos(a), 0 * a, np.sin(a)], 1); lo_, hi_ = np.zeros(m), np.full(m, .06)
            for _ in range(22): x = (lo_ + hi_) / 2; den = s.sdf(d * x[:, None] + [0, h, 0]) < 0; lo_, hi_ = np.where(den, x, lo_), np.where(den, hi_, x)
            V.append(d * lo_[:, None] + [0, h, 0])
        V = np.concatenate(V); F = np.array([q for i in range(len(y) - 1) for j in range(m) for q in ([i * m + j, i * m + m + j, i * m + (j + 1) % m], [i * m + (j + 1) % m, i * m + m + j, i * m + m + (j + 1) % m])]); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); F = F if np.einsum('ij,ij->', fn, V[F].mean(1) * [1, 0, 1]) > 0 else F[:, ::-1]; e = 1e-3; N = uni(np.stack([s.sdf(V + np.eye(3)[i] * e) - s.sdf(V - np.eye(3)[i] * e) for i in range(3)], 1)); return (v, f, n), (V, F, N)
    def pesos(s, v, kind):
        """ombro, antebraço, mão, indicador (2), dedos (2)."""
        y = v[:, 1]; k = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); W = np.zeros((len(v), 7)); a = k(.022, -.022, y - s.cot[1]); h = k(.012, -.012, y - s.pun[1]); W[:, 0] = 1 - a; W[:, 1] = a * (1 - h); W[:, 2] = a * h
        if kind != 'mao': return W
        D = np.stack([capsula(v, np.array(b) + [0, .004, 0], p, .0, .0) for b, p in zip(s.base, s.pt)], 1); pol = np.minimum(capsula(v, s.pol[0], s.pol[1], 0, 0), capsula(v, s.pol[1], s.pol[2], 0, 0)); i = D.argmin(1); d = D.min(1); de = k(.006 * s.m, -.008 * s.m, y - s.base[0][1]) * (pol > d + .001); d2 = k(.005 * s.m, -.006 * s.m, y - np.array([q[1] for q in s.no2])[i]); W[:, 2] *= 1 - de
        ind = i == 0; W[:, 3] = de * ind * (1 - d2); W[:, 4] = de * ind * d2; W[:, 5] = de * ~ind * (1 - d2); W[:, 6] = de * ~ind * d2; return W

def manga(comp=.112, r0=.047, r1=.062, prega=.0035, n=18, sem=1, achata=.86):
    """Manga curta e larga: a cabeça fecha no ombro, a boca abre e volta para dentro. Devolve v, f, e s (0 no ombro, 1 na barra, > 1 por dentro)."""
    g = np.random.default_rng(sem); a = np.arange(n) * 2 * np.pi / n; fi = g.uniform(0, 6.28, 3); L = [(-.46, .30), (-.36, .66), (-.15, .95), (.10, 1.), (.38, 1.), (.66, 1.), (.84, 1.), (.86, 1.05), (1., 1.08), (1.0, .93), (.72, .78)]; V, S = [], []
    for i, (t, k) in enumerate(L):
        r = np.interp(t, [-.46, 0, 1], [r0, r0, r1]) * k + prega * max(t, 0) * (np.sin(3 * a + fi[0]) + .6 * np.sin(5 * a + fi[1])) * (i < 9); y = -t * comp - .010 * max(t, 0) * np.cos(a - .6); V.append(np.stack([np.cos(a) * r * achata, y, np.sin(a) * r], 1)); S.append(np.full(n, 1. if i == 8 else t if i < 9 else 1.05 + .3 * (i - 9)))
    V = np.concatenate(V + [[[0, .56 * comp, 0]]]); S = np.r_[np.concatenate(S), -.6]; m = len(L); F = [q for i in range(m - 1) for j in range(n) for q in ([i * n + j, i * n + (j + 1) % n, i * n + n + j], [i * n + (j + 1) % n, i * n + n + (j + 1) % n, i * n + n + j])] + [[(j + 1) % n, j, m * n] for j in range(n)]; F = np.array(F); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); c = V[F].mean(1); F = F if np.einsum('ij,ij->', fn[:n * 4], (c * [1, 0, 1])[:n * 4]) > 0 else F[:, ::-1]; return V, F, S
