"""O homem da festa ganha cabelo debaixo da faixa: enquanto estava de máscara, a tinta cobria a cabeça inteira e ninguém via que faltava.
Mexe só em festeiro_mapa.png (g e b dos pontos da cabeça que não são rosto nem faixa). uso: python3 festeiro_cabelo.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from pincel import raster
from retrato import le_glb
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/characters/festa/'); T = np.array(Image.open(A + 'festeiro_mapa.png')).copy(); H, W = T.shape[:2]; g = le_glb(A + 'festeiro.glb')[0][1]
_, tri, ba = raster(g['uv'][:, 0] * W, g['uv'][:, 1] * H, np.zeros(len(g['p'])), g['f'], H, W); ok = tri >= 0; p = np.zeros((H, W, 3)); p[ok] = np.einsum('nij,ni->nj', g['p'][g['f'][tri[ok]]], ba[ok])
perto = nd.distance_transform_edt(~ok, return_distances=True, return_indices=True); i = perto[1]; p = p[i[0], i[1]]; ok = perto[0] < 4
x, y, z = p[..., 0], p[..., 1], p[..., 2]; o = np.sin(np.arctan2(x, z - .03) * 17); cab = ok & (y > 1.50) & (np.abs(x) < .12); faixa = cab & (T[..., 2] < 128)
topo = y > 1.632; nuca = (z < .045 + .006 * o) & (y > 1.520 + .006 * o) & (y < 1.632)   # atrás das orelhas, com as pontas soltas
c = cab & ~faixa & (topo | nuca); T[c, 1] = 255; T[c, 2] = 255; T[c, 0] = np.clip(90 + 90 * np.abs(o[c]) + 60 * (y[c] - 1.6) / .1, 40, 230)
Image.fromarray(T).save(A + 'festeiro_mapa.png', optimize=True); print('cabelo em', int(c.sum()), 'pontos')
