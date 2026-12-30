"""Retratos da caixa de fala para quem ganha rosto no capítulo 9 (pai, filha, povo): tira o fundo do quadro pintado, enquadra o busto e esfuma a barra.
uso: python3 retratos_da_vila.py <pasta dos quadros>   (pai.png, filha.png, povo.png)   Saída: assets/ui/retratos/<nome>.webp, 420 x 420"""
import os, sys
import cv2
import numpy as np
from PIL import Image
SAI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/retratos'); L = 420; ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
Q = dict(pai=(.02, .02, .96), filha=(.0, .0, 1.), povo=(.08, .0, .92))                       # canto e lado do recorte
for n, (x0, y0, l) in Q.items():
    arq = os.path.join(sys.argv[1], n + '.png')
    if not os.path.exists(arq): print('sem', n); continue
    a = cv2.imread(arq); H, W = a.shape[:2]; m = np.full((H, W), cv2.GC_PR_FGD, np.uint8); yy, xx = np.mgrid[0:H, 0:W] / H
    m[(yy < .62) & ((xx < .03) | (xx > .97))] = cv2.GC_BGD; m[yy < .012] = cv2.GC_PR_BGD; m[((xx - .5) / .5)**2 + ((yy - .5) / .55)**2 > 1.05] = cv2.GC_PR_BGD; m[(np.abs(xx - (.44 if n == 'pai' else .5)) < .05) & (yy > .25) & (yy < .95)] = cv2.GC_FGD; m[(yy > .85) & (np.abs(xx - .5) < .22)] = cv2.GC_FGD; 
    if n == 'pai': m[((yy < .46) & ((xx < .24) | (xx > .67))) | ((yy > .46) & (yy < .54) & ((xx < .20) | (xx > .80))) | ((yy > .33) & (yy < .42) & (xx > .64))] = cv2.GC_BGD; m[(yy > .40) & (yy < .52) & (xx < .36)] = cv2.GC_PR_BGD; m[(yy > .43) & (yy < .497) & (xx < .418)] = cv2.GC_BGD; m[((xx - .49) / .11)**2 + ((yy - .16) / .07)**2 < 1] = cv2.GC_FGD
    cv2.grabCut(a, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 9, cv2.GC_INIT_WITH_MASK); k = ((m == 1) | (m == 3)).astype(np.uint8); nn, lab, st, _ = cv2.connectedComponentsWithStats(k); k = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
    fu, lf, sf, _ = cv2.connectedComponentsWithStats(1 - k); [k.__setitem__(lf == i, 1) for i in range(1, fu) if sf[i, 4] < 900]
    al = cv2.GaussianBlur(cv2.erode(k, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.1); r = np.dstack([a[..., ::-1].astype(np.float32) / 255 * al[..., None], al]); u = int(l * H); r = r[int(y0 * H):int(y0 * H) + u, int(x0 * W):int(x0 * W) + u]; r = cv2.resize(r, (L, L), interpolation=cv2.INTER_AREA)
    if n == 'filha': d = np.zeros((L, L), np.float32); cv2.fillPoly(d, [np.array([[224, 209], [231, 210], [230, 219], [225, 219]])], 1.); d = cv2.GaussianBlur(d, (0, 0), .7)[..., None]; r[..., :3] = r[..., :3] * (1 - d) + np.array([.40, .13, .16]) * d      # o dente que falta
    g = cv2.GaussianBlur(np.repeat(np.random.default_rng(4).random((1, L)), L, 0).astype(np.float32), (0, 0), 5); g = (g - g.mean()) / g.std(); y = np.mgrid[0:L, 0:L][0] / L; r *= (1 - ss(.80, .97, y + g * .012))[..., None]; al = r[..., 3:]; r[..., :3] = np.where(al > .003, r[..., :3] / np.maximum(al, .003), 0)
    Image.fromarray((r.clip(0, 1) * 255).round().astype('u1'), 'RGBA').save(os.path.join(SAI, n + '.webp'), quality=90, method=6); print(n, round(float((al > .5).mean()), 2))
