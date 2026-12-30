"""Os três retratos do Mascareiro para a caixa de fala, tirados do desenho aprovado: a mesma figura, com uma máscara de cada vez.
Saída: assets/ui/retratos/mascareiro.webp (riso), mascareiro_furia.webp e mascareiro_choro.webp. uso: DESENHO=pasta python3 mascareiro_retratos.py"""
import os
import cv2
import numpy as np
from PIL import Image
D = os.environ.get('DESENHO', '.'); SAI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'ui', 'retratos'); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
f = np.load(os.path.join(D, 'fin_b.npy')).astype(np.float32); H, W = f.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / 2; X0, X1, Y0 = 270., 560., 6.; L = 420
for cara in ('riso', 'furia', 'choro'):
    m = np.load(os.path.join(D, f'm_2_{cara}.npy')).astype(np.float32); s = 120 * 2 / 960; q = m.copy(); q[..., :3] *= q[..., 3:]; q = cv2.warpAffine(cv2.GaussianBlur(q, (0, 0), .42 / s), np.array([[s, 0, 414 * 2 - 450 * s], [0, s, 150 * 2 - 535 * s]]), (W, H), flags=cv2.INTER_LINEAR); o = f.copy()
    if cara != 'riso': k = ss(126.5, 128, yy)[..., None]; tom = (.70 + .30 * ss(127, 142, yy))[..., None] * np.array([1, .985, .95]); a = q[..., 3:] * k; o[..., :3] = o[..., :3] * (1 - a) + (q[..., :3] * tom).clip(0, 1) * k
    # a aba do chapéu é larga demais para o quadro: encolhe só nela, das têmporas para fora
    lado = L * 2; u, v = np.meshgrid((np.arange(lado) + .5) / lado, (np.arange(lado) + .5) / lado); x = X0 + u * (X1 - X0); y = Y0 + v * (X1 - X0); d = x - 419; ch = ss(158, 148, y); e = np.abs(d); aba = np.where(e > 62, 62 + (e - 62) * (122 / 76.), e) * np.sign(d); x = np.where(y < 153, 419 + aba, x); p = o.copy(); p[..., :3] *= p[..., 3:]
    r = cv2.remap(p, (x * 2).astype(np.float32), (y * 2).astype(np.float32), cv2.INTER_CUBIC, borderValue=(0, 0, 0, 0)); r = cv2.resize(r, (L, L), interpolation=cv2.INTER_AREA).clip(0, 1); n = cv2.GaussianBlur(np.repeat(np.random.default_rng(4).random((1, L)), L, 0).astype(np.float32), (0, 0), 5); n = (n - n.min()) / (n.max() - n.min()); vv = np.repeat(np.linspace(0, 1, L)[:, None], L, 1); r *= ss(1.0, .90, vv + .10 * (n - .5) * 2 * ss(.8, 1, vv))[..., None]
    a = r[..., 3:]; r[..., :3] = np.where(a > .003, r[..., :3] / np.maximum(a, .003), 0); Image.fromarray((r.clip(0, 1) * 255).round().astype('u1'), 'RGBA').save(os.path.join(SAI, 'mascareiro' + ('' if cara == 'riso' else '_' + cara) + '.webp'), quality=90, method=6)
