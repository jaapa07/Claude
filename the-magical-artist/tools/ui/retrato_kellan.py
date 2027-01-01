"""Retratos do Kellan depois que a máscara quebra: a mesma pintura dele, cabelo branco e, no lugar do rosto, a caveira do Copiador.
uso: PASTA=<rascunho com kellan2_cor.png e copiador2_cor.png> python3 retrato_kellan.py   -> kellan_quebrado.webp"""
import os, sys, numpy as np, cv2
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = os.environ['PASTA']; SAI = os.environ.get('SAI', os.path.join(RAIZ, 'assets/ui/retratos')); E = 4
le = lambda a: np.asarray(Image.open(a).convert('RGBA')).astype(np.float32) / 255
def amplia(n): a = Image.open(os.path.join(P, n)).convert('RGBA'); return np.asarray(a.crop((0, 0, a.width, a.width * 320 // 832)).resize((832 * E, 320 * E), Image.LANCZOS)).astype(np.float32) / 255
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def poli(pts, forma, borra): m = np.zeros(forma, np.uint8); cv2.fillPoly(m, [np.int32(np.array(pts) * 16)], 255, cv2.LINE_AA, 4); return cv2.GaussianBlur(m, (0, 0), borra).astype(np.float32) / 255
k = amplia('kellan2_cor.png')[:, :]; c = amplia('copiador2_cor.png')
def q(pts, ox=320): return [((x / 3.63636 + ox) * E, y / 3.63636 * E) for x, y in pts]
H, W = k.shape[:2]; rgb = k[..., :3].copy(); al = k[..., 3]
rgb0 = rgb.copy()
hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
# a pele: tudo que é quente dentro da cabeça
face = poli(q([(430, 275), (470, 290), (500, 375), (545, 415), (530, 470), (505, 520), (470, 575), (385, 625), (330, 585), (300, 535), (275, 470), (262, 420), (300, 380), (370, 372), (395, 320)]), (H, W), 2)
cabeca = poli(q([(60, 20), (740, 20), (740, 420), (610, 600), (520, 560), (505, 610), (400, 640), (300, 590), (290, 640), (200, 560), (60, 420)]), (H, W), 3)
azul = ss(200, 212, h) * (1 - ss(262, 272, h)) * ss(.16, .28, s); cab = azul * cabeca
olhos = np.maximum(poli(q([(272, 395), (345, 392), (350, 450), (272, 455)]), (H, W), 2), poli(q([(412, 395), (510, 392), (512, 445), (415, 450)]), (H, W), 2)); cab = cab * (1 - olhos)
# cabelo: o mesmo desenho em prata
lum = rgb @ np.array([.3, .5, .2], np.float32); L = np.clip((lum - .04) / .42, 0, 1) ** .62; prata = np.array([.30, .27, .40]) * (1 - L[..., None]) + np.array([.97, .965, 1.0]) * L[..., None]; prata = np.where(L[..., None] < .22, prata * (.45 + 2.5 * L[..., None]), prata)
rgb = rgb * (1 - cab[..., None]) + prata * cab[..., None]
# fundo do rosto: escuro, para a caveira ficar dentro do cabelo
testa = poli(q([(424, 284), (466, 290), (500, 372), (520, 420), (400, 430), (376, 400), (392, 330)]), (H, W), 2); pele = np.clip(face * (1 - cab) + testa * (1 - ss(.75, .95, cab)), 0, 1); esc = np.array([.075, .05, .13], np.float32); orelha = poli(q([(190, 420), (262, 430), (270, 480), (195, 490)]), (H, W), 2) + poli(q([(525, 415), (585, 410), (575, 480), (520, 480)]), (H, W), 2)
pele = np.clip(pele + np.clip(orelha, 0, 1) * (1 - cab), 0, 1); rgb = rgb * (1 - pele[..., None]) + esc * pele[..., None]
# a caveira do Copiador
cav = poli([((x - 800) / 3.63636 * E + 300 * E, y / 3.63636 * E) for x, y in [(1098, 640), (1108, 606), (1150, 574), (1190, 556), (1232, 550), (1276, 558), (1318, 580), (1354, 612), (1366, 640), (1352, 690), (1318, 712), (1312, 770), (1290, 830), (1262, 862), (1236, 872), (1205, 862), (1182, 830), (1160, 770), (1152, 712), (1112, 690)]], (H, W), 5)
ESC = float(os.environ.get('ESC', '.97')); cx, cy = ((1233 - 800) / 3.63636 + 300) * E, 650 / 3.63636 * E; dx, dy = q([(390, 438)])[0]
M = np.float32([[ESC, 0, dx - cx * ESC], [0, ESC, dy - cy * ESC]]); cr = cv2.warpAffine(c[..., :3], M, (W, H), flags=cv2.INTER_CUBIC); cm = np.clip(cv2.warpAffine(cav, M, (W, H)), 0, 1)
cr = np.clip(cr, 0, 1); cm = cm * (1 - cab * (1 - np.clip(poli(q([(262, 400), (520, 400), (505, 620), (275, 620)]), (H, W), 5), 0, 1)))
base = rgb.copy(); rgb = rgb * (1 - cm[..., None]) + cr * cm[..., None]
# a franja passa na frente da testa
fr = cab * poli(q([(200, 200), (560, 200), (548, 420), (500, 380), (460, 330), (430, 290), (395, 330), (372, 400), (330, 405), (262, 415)]), (H, W), 3); rgb = rgb * (1 - fr[..., None]) + base * fr[..., None]
luz = cv2.GaussianBlur(np.clip(cr[..., 2] - cr[..., 1] - .25, 0, 1) * cm, (0, 0), 26)[..., None] * np.array([.55, .22, .95]); rgb = np.clip(rgb + luz * .9, 0, 1)
K = np.dstack([rgb, al])
def corte(p, x0, y0, lado):     # recorte quadrado, em unidades da folha
    M = np.float32([[420 / (lado * E), 0, -x0 * 420 / lado], [0, 420 / (lado * E), -y0 * 420 / lado]]); return cv2.warpAffine(cv2.GaussianBlur(p, (0, 0), lado * E / 420 * .42), M, (420, 420), flags=cv2.INTER_LINEAR)
X0, Y0, LA = 290.8, 4.7, 280.; velho = le(os.path.join(RAIZ, 'assets/ui/retratos/kellan.webp')); o = corte(rgb, X0, Y0, LA); cru = corte(rgb0, X0, Y0, LA)
# a silhueta é a do retrato de sempre, sem as placas lisas que sobraram do recorte antigo
a = velho[..., 3]; pc = [cru[y, x] for x, y in ((284, 198), (284, 190))]; print('placa', pc); pl = np.max([1 - ss(.05, .11, np.linalg.norm(cru - c_, axis=2)) for c_ in pc], 0); fora = pl > .45; fora[232:] = False; n, lb, st, _ = cv2.connectedComponentsWithStats(fora.astype(np.uint8)); beira = cv2.dilate((a < .5).astype(np.uint8), np.ones((9, 9))) > 0
f = np.zeros_like(a)
for i in range(1, n):
    if st[i, 4] > 30 and (beira & (lb == i)).any() and st[i, 1] < 225: f[lb == i] = 1
f = cv2.dilate(f, np.ones((3, 3))); a = a * (1 - cv2.GaussianBlur(f, (0, 0), .7)); print('placas', int(f.sum()))
g = cv2.morphologyEx((a > .45).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))); n, lb, st, _ = cv2.connectedComponentsWithStats(g); g = cv2.dilate((lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((3, 3))).astype(np.float32); g[236:] = 1; a = a * cv2.GaussianBlur(g, (0, 0), .6)
den = cv2.GaussianBlur(cv2.erode((a > .6).astype(np.float32), np.ones((3, 3))), (0, 0), 1.1); tr = (1 - np.clip(den, 0, 1)) * (np.mgrid[0:420, 0:420][0] < 300); o = o * (1 - tr[..., None]) + np.array([.13, .09, .24]) * tr[..., None]
res = np.clip(np.dstack([o, a]), 0, 1); im = Image.fromarray((res * 255).round().astype(np.uint8)); im.save(os.path.join(SAI, 'kellan_quebrado.webp'), quality=92, method=6)
Image.fromarray((np.hstack([velho, res]) * 255).astype(np.uint8)).save(os.path.join(P, 'prova_q.png'))
