"""Relevo: transforma um desenho recortado em peça sólida. O miolo vira uma abóbada com aro e veios altos; as chamas soltas viram lâminas finas.
uso: python3 relevo.py <pasta dos recortes> escudo escudo2"""
import os, sys
import numpy as np
import fast_simplification
from PIL import Image
from scipy import ndimage as nd
from skimage import measure
from malha import Malha, grava_glb, uni
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def relevo(origem, nome, alt=1.5, fundo=.17, tri=5200, tex=1024):
    im = Image.open(os.path.join(origem, nome + '.png')).convert('RGBA'); L = max(im.size); q = Image.new('RGBA', (L + 16, L + 16), (0, 0, 0, 0)); q.paste(im, ((L + 16 - im.width) // 2, (L + 16 - im.height) // 2)); G = 300; a = np.asarray(q.resize((G, G), Image.LANCZOS)).astype(float) / 255
    al = nd.gaussian_filter(a[..., 3], .8); m = al > .45; d = nd.distance_transform_edt(m); nucleo = d > 9; r, n = nd.label(nucleo); k = 1 + np.argmax(nd.sum(nucleo, r, range(1, n + 1))); nucleo = nd.distance_transform_edt(~(r == k)) <= 9.5; nucleo &= m
    dn = nd.distance_transform_edt(nucleo); D = dn.max(); u = np.clip(dn / D, 0, 1); lu = nd.gaussian_filter(a[..., :3] @ [.3, .5, .2], .9); h = fundo * (1 - (1 - u)**2)**.62 * .72 + fundo * .34 * ss(0, .05, u) * (1 - ss(.10, .17, u)) + .050 * np.clip(lu - .16, 0, .6) * ss(0, .06, u)
    rp, nr = nd.label(m & ~nucleo); tam = nd.sum(m & ~nucleo, rp, range(nr + 1)); ch = (m & ~nucleo) & (tam[rp] > 14); dc = nd.distance_transform_edt(m); h = np.where(nucleo, h, np.where(ch, .010 + .0045 * np.minimum(dc, 6), -.03)); solto = np.where(ch, np.clip(nd.distance_transform_edt(~nucleo) / 26, .15, 1), 0); h = nd.gaussian_filter(h, .7)
    z = np.linspace(-.26, .26, 61); vol = np.abs(z)[None, None] - h[..., None] * np.where(z > 0, 1., .55)[None, None]; V, F, _, _ = measure.marching_cubes(vol, 0, spacing=(1, 1, z[1] - z[0])); V[:, 2] += z[0]
    esc = alt / np.ptp(np.where(nucleo.any(1))[0]); v, f = fast_simplification.simplify(V.astype(np.float32) * [esc, esc, 1], F.astype(np.int32), target_count=tri, agg=5); v = v.astype(float); f = f.astype(np.int64); ii, jj = v[:, 0] / esc, v[:, 1] / esc
    P = np.stack([(jj - G / 2) * esc, (G / 2 - ii) * esc, v[:, 2]], 1); cy = (np.where(nucleo.any(1))[0].min() + np.where(nucleo.any(1))[0].max()) / 2; cx = (np.where(nucleo.any(0))[0].min() + np.where(nucleo.any(0))[0].max()) / 2; P -= [(cx - G / 2) * esc, (G / 2 - cy) * esc, 0]
    T = P[f]; nf = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); N = np.zeros_like(P)
    for c in range(3): np.add.at(N, f[:, c], nf)
    N = uni(N); e2 = alt / np.ptp(P[:, 1]); P = (P - [0, (P[:, 1].max() + P[:, 1].min()) / 2, 0]) * [e2, e2, max(e2, .75)]                                  # a altura inclui as chamas
    if (N[:, 2] * P[:, 2]).sum() < 0: f = f[:, ::-1]; N = -N
    c = np.asarray(q.resize((tex, tex), Image.LANCZOS)).astype(float) / 255; mk = c[..., 3] > .75; idx = nd.distance_transform_edt(~mk, return_distances=False, return_indices=True); rgb = c[..., :3][idx[0], idx[1]]; l = rgb @ [.3, .5, .2]; br = ss(.46, .86, l) * (rgb[..., 2] > .5); rgb = rgb * (1 - .35 * ss(.5, .9, l))[..., None]
    img = (np.clip(np.dstack([rgb, br]), 0, 1) * 255).round(); img[..., 3] = 24 + img[..., 3] * 231 / 255; amo = lambda A: nd.map_coordinates(A, [ii, jj], order=1, mode='nearest'); so = amo(solto.astype(float)); ao = np.where(P[:, 2] > 0, 1, .7) * np.clip(.62 + .5 * amo(u), .5, 1)
    M = Malha(); M.soma(P, f, np.stack([jj / G, ii / G], 1), ao=np.where(so > .1, 1, ao), traco=np.clip(1 - .5 * so, .35, 1), livre=so, N=N); pasta = os.path.join(RAIZ, 'assets', 'weapons'); Image.fromarray(img.astype(np.uint8), 'RGBA').save(os.path.join(pasta, nome + '_cor.png'), optimize=True); grava_glb(os.path.join(pasta, nome + '.glb'), [('tinta', M)], nome=nome.capitalize())

if __name__ == '__main__':
    for n in sys.argv[2:]: relevo(sys.argv[1], n, 1.75)
