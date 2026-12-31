"""Retoques no Mascareiro e no Torvald, sem mudar o desenho: a caixa ganha madeira de verdade (tábuas, veio fino, cantoneiras), e a faixa da cintura do Torvald deixa de furar o casaco.
Mexe direto nas pinturas e no modelo prontos. uso: python3 mestre_retoques.py"""
import json, os, struct
import numpy as np
from PIL import Image
from scipy import ndimage as nd
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'characters'); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); cor = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
def ruido(sh, s, sem): r = nd.gaussian_filter(np.random.default_rng(sem).standard_normal(sh), s, mode='wrap'); return r / r.std()
def madeira(w, h, k=4):
    """A caixa: 304 x 344 de frente e 116 x 344 de lado, nas medidas de mascareiro.py."""
    U, V = np.meshgrid((np.arange(w * k) + .5) / (w * k), (np.arange(h * k) + .5) / (h * k)); lat = U > .708; l = np.where(lat, 116., 304.); X = np.where(lat, (U - .71) / .28, U / .708) * l; Y = V * 344; bd = np.minimum(np.minimum(X, l - X), np.minimum(Y, 344 - Y)); quadro = bd < 16; gav = (Y > 236) & ~quadro; sh = U.shape; px = w * k / 429.
    # o veio corre em pé nas portas, deitado nas gavetas e na moldura de cima e de baixo
    pe = ruido(sh, (46 * px, 2.0 * px), 3); de = ruido(sh, (2.0 * px, 46 * px), 4); fio = np.where(gav | quadro & (np.minimum(Y, 344 - Y) < np.minimum(X, l - X)), de, pe); onda = np.where(gav, Y, X + 7 * np.sin(Y / 47) + 3 * np.sin(Y / 19 + 1)); anel = np.sin(onda * .62 + 1.1 * ruido(sh, 30 * px, 5))
    porta = np.where(X < 152, 0, 1) + 2 * lat; tom = np.array([1., 1.07, .97, .97])[porta] * np.where(gav, np.array([1.05, .97, 1.03])[np.clip(((X - 8) // 98).astype(int), 0, 2)], 1.); c = cor('8a5836') * (tom * (1 + .045 * fio + .05 * anel))[..., None]; c = np.where(quadro[..., None], cor('a26a40') * (1 + .05 * fio)[..., None], c); c *= (1 - .14 * ss(90, 344, Y))[..., None]
    linha = lambda d, g: ss(g + .9, g - .9, np.abs(d)); dentro = ~quadro; j = np.maximum(linha(bd - 16, 1.5), dentro * np.maximum(linha(Y - 236, 1.7), np.maximum(np.where(~lat & (Y < 236), linha(X - 152, 1.7), 0), np.where(~lat & (Y > 236), np.maximum(linha(X - 104, 1.5), linha(X - 200, 1.5)), 0))))
    ab = lambda f: (f, np.maximum(ss(4.8, 3.2, bd - 16) * (bd > 16), 0)); luz = dentro * np.maximum(ss(3.2, 1.6, np.abs(Y - 20.5)), np.maximum(ss(3.0, 1.4, np.abs(Y - 240.5)), np.where(~lat, np.where(Y < 236, ss(3, 1.4, np.abs(X - 156)), 0), 0))); c = c + (cor('d9a066') - c) * (luz * .55 * (1 - j))[..., None]; c = c + (cor('d9a066') - c) * (ss(2.6, 1.2, np.abs(bd - 3)) * .45)[..., None]; c = c + (cor('2a1512') - c) * (j * .95)[..., None]
    # cantoneiras de latão
    cx, cy = np.minimum(X, l - X), np.minimum(Y, 344 - Y); m = ((cx + cy) < 34) & (bd < 13); b = ss(1.2, -.2, np.minimum(34 - (cx + cy), 13 - bd)); c = np.where(m[..., None], cor('b98a3c') + (cor('e9c878') - cor('b98a3c')) * ss(16, 4, cx + cy)[..., None], c); c = np.where(m[..., None], c + (cor('2a1512') - c) * b[..., None], c); r = np.hypot(cx - 8, cy - 8); c = np.where((m & (r < 2.4))[..., None], cor('5a3a18'), c)
    for x, y, r in ((152, 128, 14), (56, 284, 7), (152, 284, 7), (248, 284, 7)): d = np.hypot(X - x, Y - y); f = ~lat; c = c + (cor('2a1512') - c) * (ss(r + 3, r + 1.6, d) * f)[..., None]; c = c + (cor('b98a3c') - c) * (ss(r + .8, r - .8, d) * f)[..., None]; c = c + (cor('f3dc98') - c) * (ss(r * .45 + .8, r * .45 - .8, np.hypot(X - x + r * .3, Y - y + r * .3)) * f)[..., None]
    return np.clip(c, 0, 255).reshape(h, k, w, k, 3).mean((1, 3)).round().astype('u1')
def caixa(arq, x, y, w, h, **k): im = Image.open(arq); a = np.array(im); a[y:y + h, x:x + w, :3] = madeira(w, h); Image.fromarray(a).save(arq, **k)

def faixa(arq):
    """O casaco do Torvald tem menos lados que o do Mascareiro: a faixa, por baixo, aparecia nos cantos. Do lado e de costas ela recua."""
    b = bytearray(open(arq, 'rb').read()); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(bytes(b[20:20 + n])); q = j['meshes'][0]['primitives'][0]['attributes']; x = j['accessors'][q['POSITION']]; v = j['bufferViews'][x['bufferView']]; o = 28 + n + v.get('byteOffset', 0) + x.get('byteOffset', 0); P = np.frombuffer(b, 'f4', x['count'] * 3, o).reshape(-1, 3).copy()
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    y = j['accessors'][j['meshes'][0]['primitives'][0]['indices']]; w = j['bufferViews'][y['bufferView']]; I = np.frombuffer(b, {5123: 'u2', 5125: 'u4'}[y['componentType']], y['count'], 28 + n + w.get('byteOffset', 0) + y.get('byteOffset', 0)).reshape(-1, 3).astype(int); _, c = connected_components(coo_matrix((np.ones(2 * len(I)), (I[:, [0, 1]].ravel(), I[:, [1, 2]].ravel())), (len(P), len(P))), False)
    for i in np.unique(c):
        m = c == i; a, z = P[m].min(0), P[m].max(0)
        if m.sum() == 27 and abs(a[1] - 1.23) < .02 and abs(z[1] - 1.33) < .02 and z[0] > .13: f = ss(.07, .12, np.abs(P[m, 0])); t = ss(.05, -.02, P[m, 2]); P[m, 0] *= 1 - .24 * f; P[m, 2] *= 1 - .45 * t; b[o:o + P.nbytes] = P.tobytes(); open(arq, 'wb').write(b); print('faixa recuada'); return
    print('faixa já recuada')

if __name__ == '__main__':
    caixa(os.path.join(A, 'mascareiro', 'cor.webp'), 1107, 1129, 268, 218, quality=95, method=6); caixa(os.path.join(A, 'mestre', 'mestre_cor.png'), 654, 671, 152, 122, optimize=True); faixa(os.path.join(A, 'mestre', 'mestre.glb'))
    Image.fromarray(np.hstack([madeira(268, 218)])).resize((1072, 872)).save('/tmp/caixa.png') if os.environ.get('VER') else None
