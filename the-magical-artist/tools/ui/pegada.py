"""A pegada de giz do capítulo 2: um par de solas riscadas com giz branco. Saída: assets/story/pegada.webp. Uso: python3 tools/ui/pegada.py"""
import os
import numpy as np, cv2
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); N = 256; E = 4
g = np.random.default_rng(7); a = np.zeros((N * E, N * E), 'u1')


def sola(cx, cy, giro):
    r = np.deg2rad(giro)
    def p(x, y): return (int((cx + x * np.cos(r) - y * np.sin(r)) * E), int((cy + x * np.sin(r) + y * np.cos(r)) * E))
    cv2.ellipse(a, p(0, -20), (25 * E, 37 * E), giro, 0, 360, 255, -1); cv2.ellipse(a, p(2, 40), (18 * E, 20 * E), giro, 0, 360, 255, -1)
    cv2.ellipse(a, p(0, 14), (30 * E, 5 * E), giro, 0, 360, 0, -1)                                          # o vão entre a sola e o calcanhar
    for y in (-38, -22, -6): cv2.line(a, p(-22, y + 4), p(22, y - 4), 0, 3 * E)


sola(84, 152, -7); sola(172, 98, 7); m = cv2.resize(a, (N, N), interpolation=cv2.INTER_AREA).astype('f4') / 255
gr = cv2.GaussianBlur(g.random((N, N)).astype('f4'), (0, 0), .9); gr = (gr - gr.mean()) / gr.std(); risco = cv2.GaussianBlur(g.random((N, N)).astype('f4'), (0, 0), sigmaX=7, sigmaY=.8); risco = (risco - risco.mean()) / risco.std()
giz = np.clip(.74 + .24 * gr + .20 * risco, 0, 1); po = cv2.GaussianBlur(m, (0, 0), 7) * .30 * np.clip(.6 + .5 * gr, 0, 1); al = np.clip(m * giz + po * (1 - m), 0, 1)
im = np.dstack([np.full((N, N), .97), np.full((N, N), .98), np.ones((N, N)), al]); Image.fromarray((im * 255).astype('u1')).save(os.path.join(RAIZ, 'assets', 'story', 'pegada.webp'), quality=90)
