"""A Ragna de boca fechada (capítulo 27): o mesmo retrato de avo.webp, com o riso trocado por um quase sorriso.   uso: python3 avo_calma.py"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/retratos/'); E = 8; OX, OY = 90, 60          # pontos medidos no recorte de 4x a partir de (90, 60)
im = Image.open(P + 'avo.webp').convert('RGBA'); g = im.resize((im.width * E, im.height * E), Image.LANCZOS); T = lambda l: [((x / 4 + OX) * E, (y / 4 + OY) * E) for x, y in l]
def curva(l, n=24):                                                            # passa por todos os pontos (Catmull-Rom)
    p = np.array([l[0]] + list(l) + [l[-1]], float); o = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = p[i - 1:i + 3]; o.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - 3 * c + d - a) * t ** 3)))
    return o + [tuple(l[-1])]
def camada(f, borra=0):
    c = Image.new('RGBA', g.size, (0, 0, 0, 0)); f(ImageDraw.Draw(c)); n = np.asarray(c); cor = tuple(int(v) for v in n[n[..., 3] > 0][0][:3]); a = c.getchannel('A').filter(ImageFilter.GaussianBlur(borra)) if borra else c.getchannel('A')
    c = Image.new('RGBA', g.size, cor + (255,)); c.putalpha(a); g.alpha_composite(c)          # só a transparência borra: a cor fica limpa na beira
def traco(l, larg, cor):                                                       # linha que afina nas pontas
    def f(d):
        q = T(curva(l)); n = len(q)
        for i, (x, y) in enumerate(q): r = larg * E / 8 * (.25 + .75 * np.sin(np.pi * i / (n - 1)) ** .6); d.ellipse((x - r, y - r, x + r, y + r), fill=cor)
    camada(f)
PELE = (246, 222, 197, 255); SOMBRA = (232, 199, 172, 255)
camada(lambda d: d.polygon(T(curva([(206, 606), (250, 588), (330, 572), (420, 560), (482, 566), (486, 604), (468, 650), (424, 704), (370, 736), (300, 738), (262, 716), (236, 664), (206, 606)])), fill=PELE), 7)
camada(lambda d: d.polygon(T(curva([(262, 704), (310, 716), (372, 706), (408, 684), (396, 712), (350, 728), (296, 726), (262, 704)])), fill=SOMBRA), 9)          # a sombra embaixo do lábio
camada(lambda d: d.polygon(T(curva([(250, 648), (300, 640), (330, 644), (366, 634), (446, 616), (420, 652), (366, 680), (316, 684), (274, 672), (250, 648)])), fill=(226, 158, 142, 255)), 5)
camada(lambda d: d.polygon(T(curva([(290, 672), (330, 676), (372, 664), (350, 674), (318, 680), (290, 672)])), fill=(242, 188, 172, 255)), 5)
traco([(232, 634), (262, 650), (306, 657), (334, 660), (372, 652), (424, 632), (464, 602)], 15, (70, 40, 48, 255))
traco([(456, 594), (468, 602), (474, 616)], 9, (92, 58, 60, 255)); traco([(226, 624), (230, 636), (240, 644)], 8, (92, 58, 60, 255)); traco([(300, 708), (334, 713), (372, 702)], 7, (176, 132, 116, 255))
traco([(318, 600), (326, 612), (330, 624)], 5, (205, 165, 142, 255)); traco([(352, 594), (354, 608), (354, 620)], 5, (205, 165, 142, 255))
a = np.asarray(g.resize(im.size, Image.LANCZOS)).copy(); a[..., 3] = np.asarray(im)[..., 3]; Image.fromarray(a).save(P + 'avo_calma.webp', quality=92)
