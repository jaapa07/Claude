"""Cabelo de anime dos moradores: a franja desenhada mecha por mecha na foto de frente (com a testa aparecendo entre elas) e, no resto da
cabeça, mechas que correm pela superfície (realca.mechas) com vinco escuro, raiz e barra na sombra e um anel de brilho quebrado.
A franja do volume é um capacete que passa 4 cm à frente da testa: recua() a encosta no rosto antes de pintar."""
import json, os, struct
import cv2
import numpy as np
from scipy.spatial import cKDTree
from malha import uni
from rosto_desenhado import Folha, curva, ss

#            fundo do vinco   sombra          cor             luz             brilho
RAMPA = dict(menina=((40, 17, 32), (70, 32, 42), (106, 54, 52), (146, 82, 66), (222, 156, 122)),
             menino=((20, 20, 52), (34, 38, 84), (52, 64, 126), (78, 104, 172), (140, 184, 232)),
             mapeiro=((44, 22, 32), (76, 40, 40), (114, 66, 50), (154, 96, 64), (224, 166, 116)),
             guardiao=((122, 114, 146), (172, 166, 190), (214, 210, 222), (238, 236, 242), (255, 255, 255)))
PELE = dict(menina=(255, 221, 199), menino=(250, 206, 176), mapeiro=(252, 216, 192), guardiao=(236, 186, 152))
#   pontas de mecha que tinham ficado cor de pele: (vista, caixa x0 y0 x1 y1)
E_CABELO = dict(menina=[('rosto', (850, -60, 1100, 425)), ('cab_d', (410, 470, 560, 640))])
E_PELE = dict(menina=[('rosto', (300, 455, 560, 720))])
#   recuo da franja, na foto de frente: até onde vai (cima, plena, barra) e a janela de lado (x)
RECUA = dict(menina=(-200, 190, 290, 300, 430, 800, 900), menino=(-160, 170, 330, 440, 540, 800, 900), mapeiro=(-160, 170, 330, 300, 400, 610, 720))


def tinge(nome, t):
    """Tom 0..1 -> cor da rampa, com degraus macios (sombra, cor e luz chapadas, como no herói)."""
    R = np.array(RAMPA[nome], np.float32) / 255; t = np.clip(t, 0, 1) * 4; k = np.floor(t); f = t - k; f = f * .35 + .65 * ss(.30, .70, f); k = np.clip(k.astype(int), 0, 3); return R[k] * (1 - f[..., None]) + R[k + 1] * f[..., None]

def recua(nome, glb, j, face):
    """Encosta a franja na testa. j: câmera de frente; face(x): profundidade do rosto logo abaixo da franja."""
    b = bytearray(open(glb, 'rb').read()); nj = struct.unpack('<I', b[12:16])[0]; J = json.loads(bytes(b[20:20 + nj])); at = J['meshes'][0]['primitives'][0]['attributes']
    def le(i, tp='<f4'): A = J['accessors'][i]; V = J['bufferViews'][A['bufferView']]; assert A['componentType'] == 5126 and not V.get('byteStride'); return 28 + nj + V.get('byteOffset', 0) + A.get('byteOffset', 0), A
    o, A = le(at['POSITION']); P = np.frombuffer(bytes(b[o:o + A['count'] * 12]), '<f4').reshape(-1, 3).astype(float); I = J['accessors'][J['meshes'][0]['primitives'][0]['indices']]; V = J['bufferViews'][I['bufferView']]; F = np.frombuffer(bytes(b), {5125: '<u4', 5123: '<u2'}[I['componentType']], I['count'], 28 + nj + V.get('byteOffset', 0) + I.get('byteOffset', 0)).reshape(-1, 3).astype(int)
    y0, y1, y2, x0, x1, x2, x3 = RECUA[nome]; X, Y, Z = j.tela(P); alvo = face(X) + .004; w = .90 * ss(y0, y1, Y) * ss(y2 + 60, y2, Y) * ss(x0, x1, X) * ss(x3, x2, X) * (Z > alvo); d = np.maximum(Z - alvo, 0) * w; Q = P - d[:, None] * j.d
    A['min'], A['max'] = Q.min(0).tolist(), Q.max(0).tolist(); b[o:o + len(P) * 12] = Q.astype('<f4').tobytes(); _, inv = np.unique(P.round(6), axis=0, return_inverse=True); inv = inv.ravel(); fn = np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]]); N = np.zeros((inv.max() + 1, 3)); [np.add.at(N, inv[F[:, i]], fn) for i in range(3)]; N = uni(N)[inv]
    o, A = le(at['NORMAL']); n = np.frombuffer(bytes(b[o:o + len(P) * 12]), '<f4').reshape(-1, 3).astype(float); k = ss(.002, .008, d)[:, None]; passo = .5; inc = (face(X + passo) - face(X - passo)) / (2 * passo) * j.k; NF = uni(j.d[None] - inc[:, None] * j.r[None] + .10 * j.c[None]); lisa = (ss(y0 - 60, y1, Y) * ss(y2 + 75, y2 + 35, Y) * ss(x0, x1, X) * ss(x3, x2, X) * (Z > alvo - .02))[:, None]; N = uni(N * (1 - lisa) + NF * lisa); k = np.maximum(k, lisa); b[o:o + len(P) * 12] = uni(n * (1 - k) + N * k).astype('<f4').tobytes()
    co = J['accessors'][at['COLOR_0']]; cv = J['bufferViews'][co['bufferView']]; tp = {5121: 'u1', 5123: '<u2', 5126: '<f4'}[co['componentType']]; nc = int(co['type'][-1]); oc = 28 + nj + cv.get('byteOffset', 0) + co.get('byteOffset', 0); assert cv.get('byteStride', nc * np.dtype(tp).itemsize) == nc * np.dtype(tp).itemsize; C = np.frombuffer(bytes(b[oc:oc + len(P) * nc * np.dtype(tp).itemsize]), tp).reshape(-1, nc).copy(); cheio = 1. if tp == '<f4' else np.iinfo(np.dtype(tp)).max; C[:, 0] = (C[:, 0] * (1 - k[:, 0]) + cheio * .55 * k[:, 0]).astype(C.dtype); b[oc:oc + C.nbytes] = C.tobytes()          # a testa que estava debaixo da franja agora pega luz
    open(glb, 'wb').write(b); print(nome, 'franja recuada', round(d.max() * 100, 1), 'cm em', int((d > .002).sum()), 'pontos')

def mecha(F, nome, pts, larg, sem=0, tom=0., anel=(-1, .1), riscos=5):
    """Uma mecha: pts = eixo da raiz à ponta; larg = largura ao longo do eixo (em pontos iguais). Devolve a máscara."""
    c = curva(pts, 40); d = np.gradient(c, axis=0); n = np.stack([-d[:, 1], d[:, 0]], 1); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; s /= s[-1]; l = np.interp(s, np.linspace(0, 1, len(larg)), larg) / 2; m = F.mascara(np.vstack([c - n * l[:, None], (c + n * l[:, None])[::-1]]))
    ys, xs = np.where(cv2.dilate((m > 0).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0); i = cKDTree(c).query(np.c_[xs + .5, ys + .5])[1]; u = ((np.c_[xs + .5, ys + .5] - c[i]) * n[i]).sum(1) / np.maximum(l[i], 1.5); u = np.clip(u, -1, 1); v = s[i]; g = np.random.default_rng(sem); k = g.random(riscos * 2 + 4); fio = np.interp(u, np.linspace(-1, 1, len(k)), k) - .5
    t = .50 + tom + .30 * fio - .10 * u - .16 * ss(.55, 1., v) - .20 * ss(.30, .05, v); y = ys + .5; t += .42 * ss(-.08, .22, fio) * np.exp(-((y - anel[0] - 26 * fio * 2) / (abs(anel[1]) * 100))**2) if anel[0] > 0 else 0
    t -= .30 * ss(.62, .95, np.abs(u)) * (u > 0) + .12 * ss(.75, .98, np.abs(u)) * (u < 0); cor = tinge(nome, t); mm = m[ys, xs][:, None]; F.o[ys, xs] = F.o[ys, xs] * (1 - mm) + cor * mm
    for q in np.linspace(-.45, .5, max(riscos - 3, 0)):                               # fios soltos dentro da mecha
        q += g.uniform(-.12, .12); a, z = g.uniform(.25, .45), g.uniform(.80, .97); e = (s > a) & (s < z); p = (c + n * (l * q)[:, None])[e]
        if len(p) > 8: F.traco(p[::max(len(p) // 8, 1)], [.8, 3.2, 2.4, .8], RAMPA[nome][0], .55)
    b = c + n * l[:, None]; F.traco(b[int(len(b) * .12)::max(len(b) // 12, 1)].tolist() + [c[-1]], [1.5, 5., 5.5, 5., 3.], RAMPA[nome][0], .85); b = c - n * l[:, None]; F.traco(b[int(len(b) * .3)::max(len(b) // 12, 1)].tolist() + [c[-1]], [.8, 2.5, 3., 2.5], RAMPA[nome][0], .6)
    return m


# ================================================================ franjas: (eixo da raiz à ponta, larguras, tom), de trás para a frente
FRANJA = dict(menina=dict(testa=[(372, 330), (380, 215), (430, 150), (500, 84), (560, 110), (690, 66), (740, 120), (800, 200), (850, 300), (850, 330)], anel=10, mechas=[
    ([(330, -300), (300, -40), (330, 100), (344, 220), (352, 330), (392, 452)], [130, 150, 140, 108, 70, 1], -.10),
    ([(860, -300), (930, -40), (916, 100), (902, 220), (886, 330), (838, 448)], [120, 150, 140, 106, 68, 1], -.12),
    ([(420, -310), (380, -80), (388, 50), (394, 150), (408, 232), (438, 290)], [90, 124, 124, 96, 58, 1], .02),
    ([(800, -310), (850, -80), (848, 50), (840, 150), (822, 222), (790, 282)], [90, 124, 124, 96, 56, 1], -.02),
    ([(520, -320), (478, -90), (468, 30), (464, 130), (476, 190), (500, 238)], [70, 110, 116, 88, 48, 1], .06),
    ([(730, -320), (766, -90), (770, 20), (762, 110), (748, 176), (722, 232)], [70, 110, 114, 84, 46, 1], .03),
    ([(670, -325), (684, -90), (690, 30), (680, 150), (654, 220), (622, 296)], [60, 96, 104, 82, 46, 1], -.03),
    ([(610, -325), (578, -90), (562, 30), (560, 150), (574, 236), (612, 326)], [70, 114, 120, 96, 54, 1], .07)]))

def franja(F, nome, desenha_rosto, pele, sobra=0):
    """Testa, rosto e franja numa folha só; sobra = quanto a folha passa acima da foto do rosto. -> onde mandar (alfa) e onde é cabelo"""
    Q = FRANJA[nome]; em = lambda p: [(x, y + sobra) for x, y in p]; testa = F.mascara(np.vstack([curva(em(Q['testa'])), em(Q.get('fecha', [(850, 400), (372, 400)]))])); p = np.maximum(pele, testa)
    G = Folha(np.zeros_like(F.o)); m = np.zeros((F.h, F.w), np.float32)
    for k, (pts, larg, tom) in enumerate(Q['mechas']): m = np.maximum(m, mecha(G, nome, em(pts), larg, k + 11, tom, (Q['anel'] + sobra, .30)))
    B = Folha(F.o[sobra:]); desenha_rosto(B, p[sobra:], m[sobra:]); F.o[sobra:] = B.o; F.o = F.o * (1 - m[..., None]) + G.o * m[..., None]; a = m * ss(sobra - 245, sobra - 100, np.arange(F.h))[:, None]; return np.maximum(p * (1 - m), a), m

LADO = dict(menina=dict(cab_e=(330, [([(770, 175), (772, 300), (762, 400), (752, 500)], [60, 74, 74, 50], -.04), ([(600, 215), (572, 300), (566, 400), (586, 520)], [50, 70, 70, 40], -.08), ([(720, 180), (716, 300), (712, 400), (716, 510)], [52, 72, 74, 44], .04), ([(630, 205), (614, 300), (612, 400), (628, 515)], [46, 70, 72, 40], .02), ([(676, 190), (664, 300), (660, 400), (672, 515)], [44, 70, 74, 36], .06)]),
                          cab_d=(330, [([(300, 170), (292, 300), (306, 400), (322, 500)], [60, 74, 74, 50], -.04), ([(560, 250), (566, 340), (556, 420), (540, 520)], [50, 74, 72, 40], -.10), ([(350, 180), (344, 300), (352, 400), (362, 505)], [52, 72, 74, 44], .04), ([(500, 235), (512, 330), (506, 420), (492, 515)], [46, 72, 72, 40], -.02), ([(400, 190), (398, 300), (402, 400), (410, 510)], [48, 72, 74, 44], .06), ([(450, 215), (456, 320), (454, 410), (450, 512)], [44, 72, 74, 36], .02)])))

def lado(nome, n):
    """As mechas do lado da cabeça, na vista cab_e ou cab_d com o dobro de pontos."""
    if n not in LADO.get(nome, {}): return None, None
    anel, l = LADO[nome][n]; F = Folha(np.zeros((2048, 2048, 3), np.float32)); m = np.zeros((2048, 2048), np.float32)
    for k, (p, w, tom) in enumerate(l): m = np.maximum(m, mecha(F, nome, [(x * 2, y * 2) for x, y in p], [2 * x for x in w], k + 41 + len(n) + ord(n[-1]), tom, (anel * 2, .34)))
    e = cv2.erode(np.pad(m, 1), np.ones((3, 3), np.uint8))[1:-1, 1:-1]; return F.o, cv2.GaussianBlur(e, (0, 0), 1.5) * (m > .5)

ORELHA = dict(menina=dict(cab_e=(640, 508, 30, 50)))
def orelha(nome, n):
    if n not in ORELHA.get(nome, {}): return None, None
    x, y, a, b = [2 * v for v in ORELHA[nome][n]]; pl = np.array(PELE[nome], np.float32) / 255; F = Folha(np.ones((2048, 2048, 3), np.float32) * pl); F.pinta(F.mascara(np.stack([x + a * .62 * np.cos(np.linspace(0, 6.28, 40)), y - b * .06 + b * .66 * np.sin(np.linspace(0, 6.28, 40))], 1), 3.), pl * np.array((.90, .70, .68), np.float32), .8)
    F.traco([(x + a * .55, y - b * .55), (x, y - b * .72), (x - a * .60, y - b * .25), (x - a * .42, y + b * .35), (x + a * .05, y + b * .62)], [2, 6, 7, 6, 2], (150, 74, 66), .9); F.traco([(x + a * .40, y - b * .15), (x - a * .05, y - b * .02), (x + a * .12, y + b * .28)], [2, 5, 2], (150, 74, 66), .7); return F.o, F.mascara(np.stack([x + a * 1.15 * np.cos(np.linspace(0, 6.28, 40)), y + b * 1.1 * np.sin(np.linspace(0, 6.28, 40))], 1), 2.)
