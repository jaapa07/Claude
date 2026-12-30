"""Os segredos de giz do capítulo 2: cinco desenhos de criança no chão, que só a luz mostra. Saída: assets/story/giz_noite.webp (5 colunas). Uso: python3 tools/ui/giz.py"""
import os
import numpy as np, cv2
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); N, E = 256, 4
g = np.random.default_rng(3)


def arco(cx, cy, rx, ry, a=0, b=360): return [(cx + rx * np.cos(np.deg2rad(t)), cy + ry * np.sin(np.deg2rad(t))) for t in np.linspace(a, b, 24)]


D = [  # gato, peixe, barco, casa com fumaça, duas mãos dadas
    [arco(128, 140, 58, 50), [(76, 118), (78, 62), (112, 94)], [(144, 94), (178, 62), (180, 118)], arco(108, 132, 5, 7), arco(148, 132, 5, 7), [(114, 158), (128, 166), (142, 158)], [(60, 146), (22, 138)], [(60, 158), (24, 166)], [(196, 146), (234, 138)], [(196, 158), (232, 166)]],
    [arco(112, 128, 72, 42), [(180, 122), (228, 84), (226, 172), (180, 136)], arco(76, 118, 6, 7), arco(100, 128, 18, 30, -70, 70), arco(128, 128, 18, 30, -70, 70), arco(40, 66, 9, 9), arco(58, 40, 6, 6)],
    [[(38, 156), (218, 156), (184, 206), (72, 206), (38, 156)], [(128, 154), (128, 40)], [(134, 48), (198, 138), (134, 138), (134, 48)], [(120, 66), (72, 138), (120, 138), (120, 66)], [(20, 224), (52, 212), (84, 226), (116, 212), (148, 226), (180, 212), (212, 226), (238, 214)]],
    [[(56, 122), (56, 216), (188, 216), (188, 122)], [(38, 128), (122, 56), (206, 128)], [(104, 216), (104, 164), (140, 164), (140, 216)], arco(82, 150, 11, 11), arco(162, 150, 11, 11), [(164, 88), (164, 54), (184, 54), (184, 104)], arco(188, 34, 12, 8), arco(212, 20, 15, 9)],
    [arco(78, 74, 26, 26), [(78, 102), (78, 168), (56, 220)], [(78, 168), (100, 220)], [(78, 124), (44, 152)], [(78, 124), (126, 146), (172, 134)], arco(176, 92, 22, 22), [(176, 116), (176, 176), (158, 222)], [(176, 176), (194, 222)], [(176, 134), (210, 152)]],
]
folha = np.zeros((N, N * 5), 'f4')
for i, d in enumerate(D):
    a = np.zeros((N * E, N * E), 'u1')
    for l in d: p = np.array(l, 'f4') + g.normal(0, 1.2, (len(l), 2)); cv2.polylines(a, [np.int32(p * E)], False, 255, 8 * E, cv2.LINE_AA)
    m = cv2.resize(a, (N, N), interpolation=cv2.INTER_AREA).astype('f4') / 255; gr = cv2.GaussianBlur(g.random((N, N)).astype('f4'), (0, 0), .9); gr = (gr - gr.mean()) / gr.std(); folha[:, i * N:(i + 1) * N] = np.clip(m * np.clip(.74 + .30 * gr, 0, 1) + cv2.GaussianBlur(m, (0, 0), 6) * .28 * (1 - m), 0, 1)
im = np.dstack([np.full(folha.shape, .97), np.full(folha.shape, .98), np.ones(folha.shape), folha]); Image.fromarray((im * 255).astype('u1')).save(os.path.join(RAIZ, 'assets', 'story', 'giz_noite.webp'), quality=88)
