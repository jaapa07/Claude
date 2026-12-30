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
             menino=((13, 14, 38), (24, 27, 60), (38, 47, 92), (58, 80, 134), (128, 170, 216)),
             mapeiro=((36, 18, 30), (62, 34, 40), (92, 54, 50), (128, 80, 66), (208, 154, 126)),
             guardiao=((112, 102, 128), (176, 168, 184), (224, 219, 224), (245, 242, 243), (255, 255, 255)))
PELE = dict(menina=(255, 221, 199), menino=(250, 206, 176), mapeiro=(252, 216, 192), guardiao=(236, 186, 152))
#   pontas de mecha que tinham ficado cor de pele: (vista, caixa x0 y0 x1 y1)
E_CABELO = dict(menina=[('rosto', (850, -60, 1100, 425)), ('cab_d', (410, 470, 560, 640))],
                menino=[('rosto', (280, 320, 412, 580), .02), ('rosto', (340, 190, 436, 345), .02), ('rosto', (928, 320, 1012, 530), .02), ('cab_d', (555, 420, 648, 625), .02), ('cab_e', (565, 500, 612, 625), .02)],
                mapeiro=[('cab_e', (622, 430, 692, 600), .02), ('cab_d', (335, 430, 388, 580), .02)])
PESCOCO = dict(menina=[('cab_e', (560, 585, 705, 730))])                 # pele lisa, na sombra do queixo
BASE = dict(guardiao=.60)                                              # tom do meio; os outros usam .47
E_PELE = dict(menina=[('rosto', (300, 455, 560, 720))])
#   recuo da franja, na foto de frente: até onde vai (cima, plena, barra) e a janela de lado (x)
RECUA = dict(menina=(-200, 190, 290, 300, 430, 800, 900), menino=(-160, 170, 330, 400, 500, 850, 940), mapeiro=(-160, 170, 380, 250, 340, 650, 740),
             guardiao=(380, 0, 960, 200, 0, 0, 760))                     # Sten não tem franja: aqui é só a barba que ganha mais pontos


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
    co = J['accessors'][at['COLOR_0']]; cv = J['bufferViews'][co['bufferView']]; tp = {5121: 'u1', 5123: '<u2', 5126: '<f4'}[co['componentType']]; nc = int(co['type'][-1]); oc = 28 + nj + cv.get('byteOffset', 0) + co.get('byteOffset', 0); assert cv.get('byteStride', nc * np.dtype(tp).itemsize) == nc * np.dtype(tp).itemsize; C = np.frombuffer(bytes(b[oc:oc + len(P) * nc * np.dtype(tp).itemsize]), tp).reshape(-1, nc).copy(); cheio = 1. if tp == '<f4' else np.iinfo(np.dtype(tp)).max; C[:, 0] = (C[:, 0] * (1 - k[:, 0]) + cheio * .45 * k[:, 0]).astype(C.dtype); b[oc:oc + C.nbytes] = C.tobytes()          # a testa que estava debaixo da franja agora pega luz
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
    ([(610, -325), (578, -90), (562, 30), (560, 150), (574, 236), (612, 326)], [70, 114, 120, 96, 54, 1], .07)]),
    menino=dict(testa=[(430, 400), (440, 260), (500, 170), (570, 110), (650, 140), (720, 60), (800, 100), (870, 200), (905, 300), (910, 400)], fecha=[(910, 440), (430, 440)], anel=-20, mechas=[
    ([(420, -320), (330, -150), (330, 20), (360, 160), (380, 280), (430, 420)], [130, 160, 150, 120, 76, 1], -.10),
    ([(960, -320), (1000, -150), (990, 20), (960, 160), (935, 290), (890, 420)], [130, 160, 150, 116, 72, 1], -.12),
    ([(500, -330), (420, -170), (410, 0), (430, 130), (455, 220), (500, 318)], [100, 130, 130, 100, 62, 1], .02),
    ([(900, -330), (920, -170), (910, 0), (890, 130), (865, 220), (822, 300)], [100, 130, 130, 98, 58, 1], -.02),
    ([(580, -330), (520, -180), (510, -10), (530, 120), (560, 220), (618, 310)], [80, 120, 124, 100, 60, 1], .06),
    ([(820, -330), (836, -180), (826, -10), (800, 110), (770, 190), (725, 262)], [80, 120, 124, 96, 54, 1], .03),
    ([(770, -330), (760, -180), (745, 0), (738, 110), (735, 200), (764, 292)], [80, 110, 116, 90, 50, 1], -.03),
    ([(700, -330), (660, -180), (640, -10), (640, 140), (650, 250), (690, 372)], [80, 124, 130, 108, 66, 1], .08)]),
    mapeiro=dict(testa=[(290, 380), (300, 260), (350, 170), (420, 110), (480, 150), (540, 80), (600, 130), (660, 230), (690, 380)], fecha=[(690, 420), (290, 420)], anel=-20, mechas=[
    ([(330, -300), (230, -150), (220, 20), (240, 150), (255, 260), (300, 400)], [110, 140, 130, 104, 66, 1], -.10),
    ([(660, -300), (760, -150), (770, 20), (750, 150), (725, 270), (680, 400)], [110, 140, 130, 104, 66, 1], -.12),
    ([(390, -310), (310, -170), (290, 0), (300, 130), (315, 220), (350, 300)], [90, 112, 112, 86, 52, 1], .02),
    ([(610, -310), (680, -170), (692, 0), (680, 130), (660, 220), (620, 300)], [90, 112, 112, 86, 52, 1], -.02),
    ([(440, -310), (390, -180), (375, -10), (385, 110), (405, 180), (440, 250)], [70, 104, 108, 84, 48, 1], .06),
    ([(560, -310), (600, -180), (612, -10), (600, 110), (578, 200), (535, 276)], [70, 104, 108, 84, 48, 1], .03),
    ([(500, -310), (480, -180), (470, -10), (474, 120), (486, 210), (512, 318)], [70, 108, 114, 92, 54, 1], .07)]),
    guardiao=dict(testa=None, anel=None, mechas=[                          # a barba, de fora para dentro, e o bigode por cima
    ([(745, 400), (785, 540), (800, 700), (770, 840), (690, 940)], [8, 110, 140, 100, 20], -.16),
    ([(228, 200), (208, 380), (205, 540), (225, 700), (270, 860), (320, 1020)], [16, 70, 124, 140, 104, 30], -.12),
    ([(728, 200), (730, 380), (724, 540), (700, 700), (650, 860), (600, 1020)], [16, 70, 124, 140, 104, 30], -.12),
    ([(262, 385), (280, 560), (310, 720), (350, 880), (390, 1030)], [10, 130, 130, 100, 30], -.02),
    ([(664, 385), (640, 560), (612, 720), (570, 880), (530, 1030)], [10, 130, 130, 100, 30], -.05),
    ([(345, 470), (360, 600), (390, 760), (420, 900), (440, 1040)], [90, 124, 124, 90, 30], .06),
    ([(580, 470), (565, 600), (535, 760), (505, 900), (480, 1040)], [90, 124, 124, 90, 30], .03),
    ([(461, 520), (455, 640), (462, 780), (470, 920), (460, 1045)], [80, 120, 120, 90, 30], .10)],
    cima=[([(452, 470), (400, 468), (335, 508), (290, 590), (262, 690)], [44, 84, 90, 60, 2], .12), ([(470, 470), (522, 468), (587, 508), (632, 590), (660, 690)], [44, 84, 90, 60, 2], .08)]))

def franja(F, nome, desenha_rosto, pele, sobra=0):
    """Testa, rosto e franja (ou barba) numa folha só; sobra = quanto a folha passa acima da foto do rosto. -> onde mandar (alfa) e onde é cabelo"""
    Q = FRANJA[nome]; em = lambda p: [(x, y + sobra) for x, y in p]; p = pele
    if Q['testa']: p = np.maximum(p, F.mascara(np.vstack([curva(em(Q['testa'])), em(Q.get('fecha', [(850, 400), (372, 400)]))])))
    G = Folha(np.zeros_like(F.o)); m = np.zeros((F.h, F.w), np.float32); anel = (-1, .3) if Q['anel'] is None else (Q['anel'] + sobra, .30)
    for k, (pts, larg, tom) in enumerate(Q['mechas']): m = np.maximum(m, mecha(G, nome, em(pts), larg, k + 11, tom, anel))
    if 'cima' in Q:                                                       # bigode: sombra dele na barba e a boca no meio
        b = np.zeros_like(m); H = Folha(np.zeros_like(F.o))
        for k, (pts, larg, tom) in enumerate(Q['cima']): b = np.maximum(b, mecha(H, nome, em(pts), larg, k + 61, tom, (-1, .3)))
        R = np.array(RAMPA[nome], np.float32); G.pinta(cv2.GaussianBlur(cv2.warpAffine(b, np.float32([[1, 0, -4], [0, 1, 26]]), (F.w, F.h)), (0, 0), 3) * m, R[1], .85); G.pinta(G.mascara(np.array(em([(424, 520), (461, 500), (498, 520), (478, 540), (461, 545), (444, 540)]))), (112, 58, 66)); G.pinta(G.mascara(np.array(em([(440, 538), (461, 533), (482, 538), (461, 552)])), 1.), (214, 132, 116)); G.o = G.o * (1 - b[..., None]) + H.o * b[..., None]; m = np.maximum(m, b)
    B = Folha(F.o[sobra:]); desenha_rosto(B, p[sobra:], m[sobra:]); F.o[sobra:] = B.o; F.o = F.o * (1 - m[..., None]) + G.o * m[..., None]; a = m * ss(sobra - 245, sobra - 100, np.arange(F.h))[:, None]; return np.maximum(p * (1 - m), a), m

LADO = dict(menina=dict(cab_e=(330, [([(770, 175), (772, 300), (762, 400), (752, 500)], [60, 74, 74, 50], -.04), ([(600, 215), (572, 300), (566, 400), (586, 520)], [50, 70, 70, 40], -.08), ([(720, 180), (716, 300), (712, 400), (716, 510)], [52, 72, 74, 44], .04), ([(630, 205), (614, 300), (612, 400), (628, 515)], [46, 70, 72, 40], .02), ([(676, 190), (664, 300), (660, 400), (672, 515)], [44, 70, 74, 36], .06)]),
                          cab_d=(330, [([(300, 170), (292, 300), (306, 400), (322, 500)], [60, 74, 74, 50], -.04), ([(560, 250), (566, 340), (556, 420), (540, 520)], [50, 74, 72, 40], -.10), ([(350, 180), (344, 300), (352, 400), (362, 505)], [52, 72, 74, 44], .04), ([(500, 235), (512, 330), (506, 420), (492, 515)], [46, 72, 72, 40], -.02), ([(400, 190), (398, 300), (402, 400), (410, 510)], [48, 72, 74, 44], .06), ([(450, 215), (456, 320), (454, 410), (450, 512)], [44, 72, 74, 36], .02)])),
    menino=dict(cab_e=(296, [([(740, 110), (750, 220), (740, 350), (730, 500)], [50, 100, 110, 50], 0.04), ([(700, 110), (670, 220), (650, 360), (655, 545)], [50, 100, 110, 50], -0.04), ([(670, 110), (590, 220), (565, 360), (590, 530)], [50, 100, 110, 50], 0.02), ([(640, 110), (520, 220), (480, 360), (480, 520)], [50, 100, 110, 50], -0.06)]),
                cab_d=(296, [([(430, 130), (400, 240), (410, 360), (440, 500)], [50, 100, 110, 50], 0.04), ([(460, 130), (480, 240), (490, 360), (510, 510)], [50, 100, 110, 50], -0.04), ([(490, 130), (560, 240), (575, 360), (580, 480)], [50, 100, 110, 50], 0.02), ([(520, 130), (640, 230), (660, 340), (670, 460)], [50, 100, 110, 50], -0.06)])),
    mapeiro=dict(cab_e=(293, [([(750, 160), (790, 260), (790, 370), (770, 500)], [44, 84, 92, 40], 0.04), ([(715, 160), (715, 260), (712, 370), (705, 530)], [44, 84, 92, 40], -0.04), ([(690, 165), (645, 260), (632, 370), (640, 500)], [44, 84, 92, 40], 0.02), ([(660, 170), (570, 260), (550, 360), (570, 470)], [44, 84, 92, 40], -0.06)]),
                 cab_d=(293, [([(250, 180), (210, 270), (205, 380), (220, 510)], [44, 84, 92, 40], 0.04), ([(285, 160), (290, 270), (290, 380), (300, 540)], [44, 84, 92, 40], -0.04), ([(320, 155), (370, 270), (375, 380), (375, 530)], [44, 84, 92, 40], 0.02), ([(350, 155), (450, 270), (460, 380), (455, 510)], [44, 84, 92, 40], -0.06)])))

def lado(nome, n):
    """As mechas do lado da cabeça, na vista cab_e ou cab_d com o dobro de pontos."""
    if n not in LADO.get(nome, {}): return None, None
    anel, l = LADO[nome][n]; F = Folha(np.zeros((2048, 2048, 3), np.float32)); m = np.zeros((2048, 2048), np.float32)
    for k, (p, w, tom) in enumerate(l): m = np.maximum(m, mecha(F, nome, [(x * 2, y * 2) for x, y in p], [2 * x for x in w], k + 41 + len(n) + ord(n[-1]), tom, (anel * 2, .34)))
    e = cv2.erode(np.pad(m, 1), np.ones((3, 3), np.uint8))[1:-1, 1:-1]; return F.o, cv2.GaussianBlur(e, (0, 0), 1.5) * (m > .5)

ORELHA = dict(menina=dict(cab_e=(640, 508, 30, 50)), menino=dict(cab_d=(700, 495, 34, 52), cab_e=(540, 580, 32, 48)), mapeiro=dict(cab_e=(590, 520, 32, 46), cab_d=(425, 510, 28, 44)), guardiao=dict(rosto=(826, 272, 44, 80)))
def orelha(nome, n):
    if n not in ORELHA.get(nome, {}): return None, None
    x, y, a, b = [2 * v for v in ORELHA[nome][n]]; a = -a if n != 'cab_e' else a; pl = np.array(PELE[nome], np.float32) / 255; F = Folha(np.ones((2048, 2048, 3), np.float32) * pl); F.pinta(F.mascara(np.stack([x + a * .62 * np.cos(np.linspace(0, 6.28, 40)), y - b * .06 + b * .66 * np.sin(np.linspace(0, 6.28, 40))], 1), 3.), pl * np.array((.90, .70, .68), np.float32), .8)
    F.traco([(x + a * .55, y - b * .55), (x, y - b * .72), (x - a * .60, y - b * .25), (x - a * .42, y + b * .35), (x + a * .05, y + b * .62)], [2, 6, 7, 6, 2], (150, 74, 66), .9); F.traco([(x + a * .40, y - b * .15), (x - a * .05, y - b * .02), (x + a * .12, y + b * .28)], [2, 5, 2], (150, 74, 66), .7); return F.o, F.mascara(np.stack([x + abs(a) * 1.15 * np.cos(np.linspace(0, 6.28, 40)), y + b * 1.1 * np.sin(np.linspace(0, 6.28, 40))], 1), 2.)
