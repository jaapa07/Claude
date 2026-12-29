"""tinta.png: a textura de ruídos que todos os shaders usam (mancha, hachura, papel, pincel seco)."""
import numpy as np, os
from PIL import Image, ImageFilter
from malha import ruido
N = 512; r = np.random.default_rng(3)
def esc(a): a = a - a.min(); return a / a.max()
mancha = esc(ruido(N, N, 170, 1, 5))
im = Image.new('L', (N * 2, N * 2), 0)
from PIL import ImageDraw
d = ImageDraw.Draw(im); passo = 26                                  # hachura diagonal que se repete
for i in range(-N * 2 // passo, 2 * N * 2 // passo + 2):
    for rep in (-1, 0, 1):
        x = i * passo; g = np.random.default_rng((i % (N * 2 // passo + 0)) + 50); v = int(150 + 105 * g.random()); w = int(4 + 5 * g.random()); d.line([(x + rep * 0, 0), (x - N * 2, N * 2)], fill=v, width=w)
h = np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)).resize((N, N), Image.LANCZOS)) / 255.; h = np.clip(h * (.55 + .8 * ruido(N, N, 40, 9, 3)), 0, 1)
papel = esc(ruido(N, N, 5, 4, 2) * .5 + ruido(N, N, 90, 5, 4) * .5)
pincel = np.zeros((N, N)); linhas = ruido(N, 4, 5, 6, 2)[:, :1]; pincel = esc(np.repeat(linhas, N, 1) * .55 + ruido(N, N, 60, 7, 4) * .75)
Image.fromarray((np.stack([mancha, h, papel, pincel], -1) * 255).astype(np.uint8), 'RGBA').save(os.path.join(os.path.dirname(__file__), '../../assets/environments/tinta.png'))
