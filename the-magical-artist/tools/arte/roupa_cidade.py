"""O que o padeiro, o tocador e a menina da bola vestem por cima do corpo da festa (capítulo 23), para baterem com os retratos.
Peças rígidas presas aos ossos `head`, `chest` e `hips`; quem prende é scripts/npc/city_wear.gd. Saída: assets/characters/festa/adornos.glb e adornos_cor.png
uso: python3 roupa_cidade.py"""
import json, struct, os
import cv2
import numpy as np
from scipy import ndimage as nd
PASTA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/characters/festa/'); A = lambda *x: np.array(x, float)
CORES = dict(branco='f4f6fb', dobra='c9d2e4', azul='3a5796', cinza='a9adb9', cinza2='8b90a0', vermelho='c8303a', touca='3f83bb', touca2='2f6496', bordado='f0e6d8', faixa='f6f2ee'); NOMES = list(CORES)
uni = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

def le(q):
    b = open(PASTA + q + '.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); D = b[28 + n:]
    def ac(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: 'u1'}[a['componentType']]; k = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4, MAT4=16)[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride', 0) or np.dtype(t).itemsize * k
        x = np.stack([np.frombuffer(D, t, k, o + i * s) for i in range(a['count'])]).astype(float); return x / {'<u2': 65535, 'u1': 255}.get(t, 1) if a.get('normalized') else x
    at = j['meshes'][0]['primitives'][0]['attributes']; sk = j['skins'][0]; no = [j['nodes'][i]['name'] for i in sk['joints']]; J, W = ac(at['JOINTS_0']).astype(int), ac(at['WEIGHTS_0']); w = np.zeros((len(J), len(no))); [np.add.at(w, (np.arange(len(J)), J[:, c]), W[:, c]) for c in range(4)]
    return ac(at['POSITION']), {n: w[:, i] for i, n in enumerate(no)}, {n: np.linalg.inv(ac(sk['inverseBindMatrices'])[i].reshape(4, 4).T)[:3, 3] for i, n in enumerate(no)}

class Peca:
    """Grades de pontos pintadas por cor da paleta."""
    def __init__(s, nome, osso): s.nome, s.osso, s.P, s.N, s.U, s.F = nome, osso, [], [], [], []
    def grade(s, P, cor, fora=None, dupla=False):
        P = np.array(P, float); m, n = P.shape[:2]; p = P.reshape(-1, 3); i = (np.arange(m - 1)[:, None] * n + np.arange(n - 1)[None]).ravel(); f = np.concatenate([np.stack([i, i + 1, i + n + 1], 1), np.stack([i, i + n + 1, i + n], 1)]); fn = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); k = np.linalg.norm(fn, axis=1) > 1e-10; f, fn = f[k], fn[k]; c = p.mean(0) if fora is None else np.array(fora, float); d = (fn * (p[f].mean(1) - c)).sum()
        if d < 0: f = f[:, ::-1]; fn = -fn
        N = np.zeros_like(p); [np.add.at(N, f[:, a], fn) for a in range(3)]; N = s.costura(p, N); cs = np.broadcast_to(np.array(cor, object), (m, n)).ravel(); u = A(*[(NOMES.index(x) + .5) / len(NOMES) for x in cs]); u = np.stack([u, 0 * u + .5], 1); s.poe(p, N, u, f)
        if dupla: s.poe(p - N * .004, -N, u, f[:, ::-1])
    def costura(s, p, N): _, w = np.unique(np.round(p, 4), axis=0, return_inverse=True); w = w.ravel(); Z = np.zeros((w.max() + 1, 3)); np.add.at(Z, w, N); return uni(Z[w])
    def poe(s, p, n, u, f): b = sum(len(x) for x in s.P); s.P.append(p); s.N.append(n); s.U.append(u); s.F.append(f + b)
    def faixas(s, P, cores, fora=None):
        """Uma grade cortada em tiras, cada uma com a cor dela: cor chapada, sem borrão entre elas."""
        for i, c in enumerate(cores): s.grade(P[i:i + 2], c, fora)
    def tubo(s, C, r, cores, n=7, e_=1.):
        C = np.array(C, float); t = uni(np.gradient(C, axis=0)); up = np.where(np.abs(t[:, 1:2]) > .9, A(1, 0, 0), A(0, 1, 0)); a = uni(np.cross(t, up)); b = np.cross(t, a); g = np.linspace(0, 2 * np.pi, n + 1); r = np.broadcast_to(np.array(r, float), len(C)); P = C[:, None] + a[:, None] * (r[:, None] * np.cos(g))[..., None] * e_ + b[:, None] * (r[:, None] * np.sin(g))[..., None]
        for i in range(len(C) - 1): s.grade(P[i:i + 2], cores[i % len(cores)], C[i:i + 2].mean(0))

def capa(p, w, c, abre=.42):
    """Distância do centro da cabeça até o cabelo em qualquer rumo, já alisada: o que se veste por cima nunca fura."""
    h = p[w['head'] + w['rosto'] > .5] - c; az = np.linspace(-np.pi, np.pi, 33); el = np.linspace(-np.pi / 2, np.pi / 2, 17); D = np.stack([np.cos(el)[:, None] * np.sin(az), np.sin(el)[:, None] * np.ones_like(az), np.cos(el)[:, None] * np.cos(az)], -1); l = np.linalg.norm(h, axis=1); x = (D[:, :, None] * (h / l[:, None])).sum(-1); R = np.where(x > np.cos(abre), l * np.sqrt(np.clip(x, 0, 1)), 0).max(-1); R = nd.gaussian_filter(np.maximum(R, .08), (1.0, 1.4), mode=('nearest', 'wrap')); R[:, -1] = R[:, 0]
    def le_(a, e): a, e = np.broadcast_arrays(np.atleast_1d(a), np.atleast_1d(e)); return nd.map_coordinates(R, [(np.asarray(e) + np.pi / 2) / np.pi * 16, (np.mod(np.asarray(a) + np.pi, 2 * np.pi)) / 2 / np.pi * 32], order=1, mode='nearest')
    return le_
def rumo(a, e): return np.stack(np.broadcast_arrays(np.cos(e) * np.sin(a), np.sin(e), np.cos(e) * np.cos(a)), -1)

def homem():
    p, w, J = le('festeiro'); c = A(0, 1.585, .018); R = capa(p, w, c); az = np.linspace(-np.pi, np.pi, 25)[None]; rim = lambda a: np.radians(8 + 9 * np.cos(a) - 6 * (1 - np.cos(a)) / 2)       # da testa (17 graus) à nuca (-7)
    g = Peca('padeiro_gorro', 'head'); h = np.linspace(0, 1, 2)[:, None]; B = c + rumo(az, rim(az) + np.radians(15) * h) * (R(az, rim(az) + np.radians(15) * h) + .014)[..., None]; g.grade(B, 'azul', c)
    t = np.linspace(0, 1, 9)[:, None]; e = (rim(az) + np.radians(14)) * (1 - t) + np.radians(90) * t; r = R(az, e) + .012 + .042 * np.sin(np.pi * np.clip(t * .95, 0, 1)) ** .7 + .005 * np.cos(az * 7) * np.sin(np.pi * t); C = c + rumo(az, e) * r[..., None]; C[..., 1] = np.minimum(C[..., 1], 1.768 + .018 * np.cos(az + .9)); C[-1] = C[-1].mean(0); cor = np.where(np.cos(az * 7) * np.ones_like(t) < -.8, 'branco', 'branco'); g.grade(C, 'branco', c)
    f = Peca('tocador_faixa', 'head'); a = np.linspace(-np.pi, np.pi, 41); e = np.radians(9 + 8 * np.cos(a)); K = c + rumo(a, e) * (R(a, e) + .004)[..., None]; f.tubo(K, .0135, ['faixa', 'faixa', 'vermelho'], 7); n = K[0]; [f.tubo([n + A(0, 0, .004), n + A(.030 * s, .012, -.018), n + A(.062 * s, -.020 - .01 * s, -.026), n + A(.078 * s, -.070, -.020)], [.010, .015, .013, .007], ['faixa', 'vermelho', 'faixa'], 6, .6) for s in (-1, 1)]; f.tubo([n + A(-.018, 0, -.010), n + A(.018, 0, -.010)], [.018, .018], ['faixa'])
    # o avental: peito no osso do peito, saia no quadril, alças por cima dos ombros
    corpo = w['chest'] + w['spine'] + w['hips'] + w['leg_L'] + w['leg_R'] + w['shin_L'] + w['shin_R'] + w['neck'] > .6
    def frente(X, Y, lado=1):
        q = p[corpo]; z = np.zeros(X.shape)
        for i in np.ndindex(X.shape): m = (np.abs(q[:, 0] - X[i]) < .06) & (np.abs(q[:, 1] - Y[i]) < .06); z[i] = (q[m, 2] * lado).max() if m.any() else .10
        return nd.gaussian_filter(z, .8, mode='nearest') * lado
    b = Peca('padeiro_peito', 'chest'); x = np.linspace(-1, 1, 7)[None]; y = np.linspace(0, 1, 5)[:, None]; X = x * (.125 - .025 * y); Y = .96 + .27 * y * np.ones_like(x); P = np.stack([X, Y, frente(X, Y) + .012], -1); b.grade(P, 'cinza', A(0, 1.05, -.3), False); b.grade(np.stack([X[-1:], Y[-1:] - .0, P[-1:, :, 2] + .002], -1).repeat(2, 0) + A(0, .016, 0) * np.array([-1, 1]).reshape(2, 1, 1), 'azul', A(0, 1.05, -.3))
    for s in (-1, 1):
        q = [(s * .098, 1.225), (s * .098, 1.285), (s * .092, 1.345)]; ft = [A(x_, y_, frente(np.array([[x_]]), np.array([[y_]]))[0, 0] + .012) for x_, y_ in q]; tr = [A(s * u_, v_, frente(np.array([[s * u_]]), np.array([[v_]]), -1)[0, 0] - .012) for u_, v_ in ((.088, 1.345), (.070, 1.22), (.040, 1.08), (.0, .97))]; topo = (ft[-1] + tr[0]) / 2 + A(0, .050, 0); L = np.array(ft + [topo] + tr); G = np.stack([L - A(.017, 0, 0), L + A(.017, 0, 0)], 1); d = np.gradient(L, axis=0); b.grade(G, 'azul', A(0, 1.15, .01), False)
    s_ = Peca('padeiro_saia', 'hips'); x = np.linspace(-1, 1, 11)[None]; y = np.linspace(0, 1, 6)[:, None]; X = x * (.150 + .035 * y); Y = .985 - .44 * y * np.ones_like(x); Z = frente(X * .9, Y) + .020 + .045 * y ** 1.5 - .020 * np.abs(x) ** 3 + .006 * np.cos(x * 9) * y; P = np.stack([X, Y, Z], -1); s_.faixas(P, ['azul'] + ['cinza'] * 4, A(0, .75, -.4)); bo = np.stack([X[1:3, 3:8] * .8, Y[1:3, 3:8] - .01, Z[1:3, 3:8] + .007], -1); s_.grade(bo, 'cinza2', A(0, .75, -.4))
    a = np.linspace(np.pi * .30, np.pi * 1.70, 13)[None]; h = np.linspace(-1, 1, 2)[:, None]; q = p[corpo & (np.abs(p[:, 1] - .965) < .06)]; rx, rz0, rz1 = np.abs(q[:, 0]).max() * .96, q[:, 2].min(), q[:, 2].max(); s_.grade(np.stack(np.broadcast_arrays((min(rx, .19) + .012) * np.sin(a), .968 + .020 * h, (rz0 + rz1) / 2 + ((rz1 - rz0) / 2 + .014) * np.cos(a)), -1), 'azul', A(0, .968, .03)); return [(g, J), (f, J), (b, J), (s_, J)]
def menina():
    p, w, J = le('festeira'); c = A(0, 1.455, -.006); R = capa(p, w, c, .50); t_ = Peca('menina_touca', 'head'); az = np.linspace(-np.pi, np.pi, 29)[None]; rim = lambda a: np.radians(-2 + 20 * np.cos(a) - 7 * np.sin(a) ** 2); r0 = lambda a, e: R(a, e) + .012; h = np.linspace(0, 1, 5)[:, None]; e = rim(az) + np.radians(25) * h; P = c + rumo(az, e) * (r0(az, e) + .010)[..., None]; t_.faixas(P, ['vermelho', 'bordado', 'vermelho', 'vermelho'], c)
    for k in range(29): a = -np.pi + 2 * np.pi * k / 29; e1 = rim(a) + np.radians(25) * np.array([.40, .58, .76, .58]); a1 = a + np.array([0, .055, 0, -.055]); q = c + rumo(a1, e1) * (r0(a1, e1) + .0125)[..., None]; t_.grade(q[[0, 1, 3, 2]].reshape(2, 2, 3), 'bordado', c)      # o bordado em losangos
    u = np.linspace(0, 1, 8)[:, None]; e0 = rim(az) + np.radians(24); e = e0 * (1 - u) + np.radians(90) * u; P = c + rumo(az, e) * (r0(az, e) + .012 * np.sin(np.pi * u))[..., None]; P[-1] = P[-1].mean(0); t_.faixas(P, ['touca'] * 7, c)
    # pompom vermelho, de um lado, e as abas das orelhas
    o = c + rumo(.95, np.radians(64)) * (R(A(.95), A(np.radians(64)))[0] + .050); a = np.linspace(-np.pi, np.pi, 15)[None]; e = np.linspace(-np.pi / 2, np.pi / 2, 9)[:, None]; t_.grade(o + rumo(a, e) * (.058 + .009 * np.cos(a * 7) * np.cos(e) * np.cos(e * 5))[..., None], 'vermelho', o)
    for s in (-1, 1): a0 = s * 1.50; x = np.linspace(-1, 1, 5)[None]; y = np.linspace(0, 1, 5)[:, None]; a1 = a0 + x * .30 * (1 - .55 * y ** 2); e1 = rim(a0) + np.radians(4) - np.radians(30) * y; q = c + rumo(a1, e1 * np.ones_like(x)) * (np.maximum(R(a1, e1 * np.ones_like(x)), .118) + .016)[..., None]; t_.grade(q, 'vermelho', c, False); t_.grade(q - rumo(a1, e1 * np.ones_like(x)) * .008, 'vermelho', c + A(s * .6, 0, 0))
    return [(t_, J)]

if __name__ == '__main__':
    I = np.zeros((4, 8 * len(CORES), 3), np.uint8)
    for i, h in enumerate(CORES.values()): I[:, 8 * i:8 * i + 8] = [int(h[k:k + 2], 16) for k in (4, 2, 0)]
    cv2.imwrite(PASTA + 'adornos_cor.png', I); j = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], accessors=[], bufferViews=[], buffers=[]); bb = b''
    def poe(x, tipo, alvo, **k):
        global bb; bb += b'\0' * (-len(bb) % 4); j['bufferViews'].append(dict(buffer=0, byteOffset=len(bb), byteLength=x.nbytes, target=alvo)); bb += x.tobytes(); j['accessors'].append(dict(bufferView=len(j['bufferViews']) - 1, componentType={'f': 5126, 'H': 5123}[x.dtype.char], count=len(x) if x.ndim > 1 else x.size, type=tipo, **k)); return len(j['accessors']) - 1
    for q, J in homem() + menina():
        p = (np.concatenate(q.P) - J[q.osso]).astype(np.float32); f = np.concatenate(q.F); n = np.concatenate(q.N).astype(np.float32); u = np.concatenate(q.U).astype(np.float32); assert np.isfinite(p).all() and np.isfinite(n).all(); at = dict(POSITION=poe(p, 'VEC3', 34962, min=p.min(0).tolist(), max=p.max(0).tolist()), NORMAL=poe(n, 'VEC3', 34962), TEXCOORD_0=poe(u, 'VEC2', 34962)); j['meshes'].append(dict(name=q.nome, primitives=[dict(attributes=at, indices=poe(f.astype(np.uint16).ravel(), 'SCALAR', 34963))])); j['nodes'].append(dict(name=q.nome, mesh=len(j['meshes']) - 1)); j['scenes'][0]['nodes'].append(len(j['nodes']) - 1); print(q.nome, len(f))
    j['buffers'] = [dict(byteLength=len(bb))]; t = json.dumps(j).encode(); t += b' ' * (-len(t) % 4); bb += b'\0' * (-len(bb) % 4); open(PASTA + 'adornos.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(bb)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(bb), b'BIN\0') + bb)
