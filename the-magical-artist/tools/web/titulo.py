"""Logotipo da página: as mesmas letras, respingo e traço do menu do jogo.  uso: python3 titulo.py <saida.webp>"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); K = 2
fonte = lambda t: ImageFont.truetype(os.path.join(R, 'assets/fonts/titulo.ttf'), t * K)
def pinta(nome, w, h, cor, a=1.):
    im = Image.open(os.path.join(R, 'assets/ui', nome)).convert('RGBA').resize((w * K, h * K), Image.LANCZOS); al = im.split()[3] if im.split()[3].getextrema()[0] < 250 else im.convert('L'); s = Image.new('RGBA', im.size, cor + (0,)); s.putalpha(al.point(lambda v: int(v * a))); return s
T = Image.new('RGBA', (620 * K, 440 * K), (0, 0, 0, 0)); T.alpha_composite(pinta('respingo.png', 440, 440, (28, 70, 200), .95), (0, 0)); d = ImageDraw.Draw(T)
for t, x, y, c in (('The Magical', 128, 78, 74), ('Artist', 150, 126, 154)): d.text((x * K, y * K), t, font=fonte(c), fill=(255, 246, 226), stroke_width=(7 if c < 100 else 10) * K, stroke_fill=(11, 14, 38))
T.alpha_composite(pinta('sublinha.png', 470, 26, (206, 48, 40)), (140 * K, 330 * K)); T = T.crop(T.getbbox()); T.save(sys.argv[1], quality=90, method=6); print(T.size)
