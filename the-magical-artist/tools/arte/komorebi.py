"""A luz do sol filtrada pelas folhas: manchas redondas e macias que se juntam, sem emenda. Saída: assets/environments/luz_folhas.png"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
T, g = 512, np.random.default_rng(21); Y, X = np.mgrid[0:T, 0:T]; L = np.zeros((T, T))
lento = lambda s, sem: (lambda a: (a - a.min()) / np.ptp(a))(nd.gaussian_filter(np.random.default_rng(sem).normal(size=(T, T)), s, mode='wrap'))
onde = lento(40, 4)
for _ in range(1150):
    x, y = g.uniform(0, T, 2); d = onde[int(y), int(x)]
    if g.random() > np.clip((d - .34) * 2.4, 0.03, 1): continue
    r = g.uniform(5, 15) * (.6 + 1.5 * d); dx = np.abs(X - x); dy = np.abs(Y - y); q = np.hypot(np.minimum(dx, T - dx), np.minimum(dy, T - dy) * g.uniform(.8, 1.3)); b = np.clip((r - q) / (r * .55) + .1, 0, 1); L = 1 - (1 - L) * (1 - b * b * (3 - 2 * b) * g.uniform(.65, 1))
L = nd.gaussian_filter(L, 2.2, mode='wrap')**.9; im = Image.fromarray((np.clip(L, 0, 1) * 255).round().astype('u1')); im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'environments', 'luz_folhas.png')); print('media', L.mean())
