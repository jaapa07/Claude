"""A pelagem da raposa branca: a pintura do Lobo de Tinta refeita em branco, com os veios em laranja. Saída: assets/creatures/raposa_cor.webp (512).
uso: python3 raposa_branca.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
AQUI = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(AQUI, '../../assets/creatures/')
a = np.asarray(Image.open(D + 'lobo_cor.png').convert('RGBA')).astype(float) / 255.; lum = a[..., :3] @ [.25, .35, .40]; veio = np.clip((a[..., 1] - .42) / .30, 0, 1)
t = np.clip(nd.gaussian_filter(lum, 1.2) / .34, 0, 1)**.75; c = np.array([.74, .81, .93]) * (1 - t[..., None]) + np.array([1., 1., 1.]) * t[..., None]; v = np.clip(nd.gaussian_filter(veio, 1.5) * 1.3, 0, 1)[..., None]; c = c * (1 - v) + np.array([1., .52, .16]) * v
Image.fromarray((c * 255).round().astype('u1')).resize((512, 512), Image.LANCZOS).save(D + 'raposa_cor.webp', quality=86, method=6)
