"""Árvores, moitas e camadas distantes pintadas: tira o fundo branco, limpa as bordas e guarda para o jogo.
uso: python3 recortes.py [nome...]     (lista em recortes.json: {nome: {de: pintura, alt: metros, ...}}; pinturas em $PINTURAS)"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); DE = os.environ.get('PINTURAS', '/tmp/claude-0/s/288039608917/scratchpad/sdxl/saida'); PARA = os.path.join(RAIZ, 'assets/environments/recortes')
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def recorta(arq, sat=.17, luz=.60, liso=.030, faixa=0, corta=None, vao=26, cx=None, entra=.12, branco=None):
    """O fundo é o que é liso, claro e quase sem cor e encosta na borda, mais os vãos parecidos com ele entre os galhos. A borda sai por mistura entre a cor
    do fundo e a da folha ali do lado. `faixa`: some aos poucos embaixo (camadas distantes). `corta`: tira tudo abaixo dessa altura (0..1). `cx`: só esta faixa em x."""
    im = np.asarray(Image.open(arq).convert('RGB')).astype(float) / 255
    if cx: im = im[:, int(cx[0] * im.shape[1]):int(cx[1] * im.shape[1])]
    H, W = im.shape[:2]; s = im.max(-1) - im.min(-1); v = im.max(-1); g = lambda x, q: nd.gaussian_filter(x, q)
    dp = np.sqrt(np.maximum(sum(g(im[..., i]**2, 1.3) - g(im[..., i], 1.3)**2 for i in range(3)), 0)); cand = (g(s, .8) < sat) & (g(v, .8) > luz) & (dp < liso)
    l, n = nd.label(cand); bd = [l[0], l[: int(H * .9), 0], l[: int(H * .9), -1]] + ([] if faixa else [l[-1]]); fora = np.isin(l, np.setdiff1d(np.unique(np.concatenate(bd)), 0))
    m = im[fora].mean(0); dv = im[fora].std(0) + .02; par = (np.abs((np.stack([g(im[..., i], 1.) for i in range(3)], -1) - m) / dv) < 3.2).all(-1); l, n = nd.label(cand & par & ~fora); t = np.bincount(l.ravel()); t[0] = 0; fora |= (t > vao)[l]
    if branco: l, n = nd.label((g(im.min(-1), .7) > branco) & (dp < liso * 1.6)); t = np.bincount(l.ravel()); t[0] = 0; fora |= (t > 60)[l]                                      # nuvens que a pintura inventou
    fora = nd.binary_dilation(fora, iterations=1) & (dp < liso * 3.2) | fora
    med = lambda k, q: np.stack([g(im[..., i] * k, q) for i in range(3)], -1) / np.maximum(g(k.astype(float), q), 1e-5)[..., None]
    for q in (5., 9.):                                                                                      # entra pelos vãos estreitos, onde a cor ainda é a do fundo ali do lado
        B = med(fora, q); i = nd.distance_transform_edt(g(fora.astype(float), q) < 1e-3, return_distances=False, return_indices=True); B = B[i[0], i[1]]; l, n = nd.label((np.linalg.norm(im - B, axis=-1) < entra) | fora); fora |= np.isin(l, np.setdiff1d(np.unique(l[fora]), 0)) & (nd.distance_transform_edt(~fora) < 14)
    l, n = nd.label((np.linalg.norm(im - B, axis=-1) < .11) & ~fora); t = np.bincount(l.ravel()); t[0] = 0; fora |= (t > 9)[l]                                    # e nos vãos fechados
    if corta: fora[int(corta * H):] = True
    dentro = ~nd.binary_dilation(fora, iterations=4); band = ~fora & ~dentro
    B = med(fora, 6.); i = nd.distance_transform_edt(g(fora.astype(float), 6.) < 1e-3, return_distances=False, return_indices=True); B = B[i[0], i[1]]
    fo = ~nd.binary_dilation(fora, iterations=2) & (np.linalg.norm(im - B, axis=-1) > .16); i = nd.distance_transform_edt(~fo, return_distances=False, return_indices=True); F_ = im[i[0], i[1]]
    d = F_ - B; a = np.clip((np.einsum('...i,...i', im - B, d) / np.maximum(np.einsum('...i,...i', d, d), .01) - .06) / .84, 0, 1); a = np.where(fora, 0, np.where(band, a, 1.)); l, n = nd.label(a > .5); t = np.bincount(l.ravel()); t[0] = 0; a = a * ((t > max(30, t.max() * .0001))[l] | (nd.maximum_filter(l == t.argmax(), 7)))
    c = np.where(a[..., None] > .97, im, np.clip((im - (1 - a[..., None]) * B) / np.maximum(a[..., None], .3), 0, 1)); c = np.where(band[..., None], .5 * c + .5 * F_, c); i = nd.distance_transform_edt(a < .45, return_distances=False, return_indices=True); c = c[i[0], i[1]]
    if faixa: a = a * ss(1., 1. - faixa, (np.arange(H) + .5) / H)[:, None]
    ys, xs = np.where(a > .4); y0, y1, x0, x1 = ys.min(), ys.max() + 1, (0 if faixa else xs.min()), (W if faixa else xs.max() + 1); c, a = c[y0:y1, x0:x1], a[y0:y1, x0:x1]; h = a.shape[0]; pe = np.where(a[int(h * .70):int(h * .80)] > .5)[1]; return c, a, float(np.median(pe) / a.shape[1]) if len(pe) else .5


if __name__ == '__main__':
    L = json.load(open(os.path.join(AQUI, 'recortes.json'))); arq = os.path.join(RAIZ, 'data/recortes.json'); D = json.load(open(arq)) if os.path.exists(arq) else {}; os.makedirs(PARA, exist_ok=True)
    for n in sys.argv[1:] or list(L):
        q = L[n]
        if not os.path.exists(os.path.join(DE, q['de'] + '.png')): print('falta a pintura', q['de']); continue
        c, a, pe = recorta(os.path.join(DE, q['de'] + '.png'), **{k: q[k] for k in ('sat', 'luz', 'liso', 'faixa', 'corta', 'vao', 'cx', 'entra', 'branco') if k in q})
        if q.get('espelha'): c, a, pe = c[:, ::-1], a[:, ::-1], 1 - pe
        im = Image.fromarray((np.dstack([c, a]) * 255).round().astype('u1')); m = q.get('lado', 1024); im.thumbnail((m, m), Image.LANCZOS); im.save(os.path.join(PARA, n + '.webp'), quality=88, alpha_quality=95, method=6, exact=True); D[n] = dict(prop=round(a.shape[1] / a.shape[0], 4), pe=round(pe, 4), alt=q['alt'], tipo=q.get('tipo', 'arvore'), **({'afunda': q['afunda']} if 'afunda' in q else {})); print(n, im.size, D[n])
    json.dump(D, open(arq, 'w'), separators=(',', ':'))
