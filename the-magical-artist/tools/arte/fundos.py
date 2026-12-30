"""Pinturas do horizonte (assets/environments/fundos). uso: python3 fundos.py [pasta com as pinturas novas]
Remenda o que atrapalha no jogo (a borda é espelhada, então nada claro pode encostar nela) e grava em 1536x640."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); D = os.path.join(RAIZ, 'assets/environments/fundos')
# remendos: (x0, y0, x1, y1, 'claro' = só o que é mais claro que a vizinhança | 'tudo')
REMENDOS = {'bg_castelo': [(1440, 20, 1536, 100, 'claro'), (246, 538, 288, 628, 'tudo'), (1500, 180, 1536, 330, 'claro')], 'bg_serra': [(0, 606, 250, 640, 'tudo')]}
NOVAS = {'bg_vila': 'lg_vila_2.png', 'bg_floresta': 'lg_mata_1.png', 'bg_serra': 'lg_serra_1.png'}
# céu cinza da pintura -> cores do fim de tarde (alto, meio, horizonte)
CEU = {'bg_serra': ((.42, .40, .66), (.80, .62, .74), (1., .83, .70), .62)}

def remenda(im, x0, y0, x1, y1, modo):
    h, w = im.shape[:2]; m = np.zeros((h, w), bool); m[y0:y1, x0:x1] = True
    if modo == 'claro':
        l = im.mean(2); ref = np.percentile(l[y0:y1, x0:x1], 45); m &= l > ref + .05; m = nd.binary_dilation(m, iterations=5); m[:y0] = False; m[y1:] = False; m[:, :x0] = False
    ok = ~m; r = im.copy(); peso = np.zeros((h, w)); soma = np.zeros_like(im)
    for s in (3, 7, 16, 34):                                       # preenche de fora para dentro, em escalas
        p = nd.gaussian_filter(ok.astype(float), s, mode='nearest'); v = np.stack([nd.gaussian_filter(im[..., c] * ok, s, mode='nearest') for c in range(3)], -1); k = (1. / s) * (p > 1e-3); soma += v / np.maximum(p, 1e-3)[..., None] * k[..., None]; peso += k
    f = soma / np.maximum(peso, 1e-6)[..., None]; gr = im - nd.gaussian_filter(im, (4, 4, 0)); f += np.roll(gr, 46, 1) * .8                                   # devolve o grão da pintura
    a = nd.gaussian_filter(m.astype(float), 2.2)[..., None]; r = im * (1 - a) + f * a; return np.clip(r, 0, 1)

def ceu(a, alto, meio, baixo, linha):
    h, w = a.shape[:2]; y = np.linspace(0, 1, h)[:, None] / linha; g = np.where((y < .55)[..., None], np.array(alto) + (np.array(meio) - alto) * np.clip(y / .55, 0, 1)[..., None], np.array(meio) + (np.array(baixo) - meio) * np.clip((y - .55) / .45, 0, 1)[..., None])
    l = a.mean(2); sat = a.max(2) - a.min(2); m = np.clip((.10 - sat) / .05, 0, 1) * np.clip((l - .52) / .10, 0, 1) * np.clip((linha + .16 - y * linha) / .10, 0, 1); m = nd.gaussian_filter(m, .8)[..., None]
    base = np.percentile(l[:h // 4], 40); k = l / base; claro = np.clip((k - 1.02) / .30, 0, 1)[..., None]; nuvem = np.array((1., .95, .92)) * .72 + g * .28
    return np.clip(a * (1 - m) + (g * np.minimum(k, 1.02)[..., None] * (1 - claro) + nuvem * claro) * m, 0, 1)

if __name__ == '__main__':
    orig = sys.argv[1] if len(sys.argv) > 1 else ''
    for n in list(REMENDOS) + list(NOVAS):
        dst = os.path.join(D, n + '.webp'); src = os.path.join(orig, NOVAS[n]) if n in NOVAS else dst
        if not os.path.exists(src): print(n, 'falta', src); continue
        im = Image.open(src).convert('RGB')
        if n in NOVAS: k = max(1536 / im.width, 640 / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); im = im.crop(((im.width - 1536) // 2, (im.height - 640) // 2, (im.width - 1536) // 2 + 1536, (im.height - 640) // 2 + 640))
        a = np.asarray(im, np.float32) / 255
        if n in CEU: a = ceu(a, *CEU[n])
        for q in REMENDOS.get(n, []): a = remenda(a, *q)
        Image.fromarray((a * 255 + .5).astype(np.uint8)).save(dst, quality=90, method=6); print(n, 'ok')
