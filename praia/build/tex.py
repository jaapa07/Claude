"""Texturas próprias da praia (Poly Haven, CC0). uso: python tex.py <tex1k> <web/tex>"""
import sys,glob,numpy as np
from PIL import Image
S,D=sys.argv[1:3]
for a,b in(('dense_sand','areia'),('aerial_sand','pisada'),('rock_boulder_dry','granito'),('forest_leaves_03','chao'),('weathered_planks','tabua'),('grass_ground','relva')):
    f=lambda k:Image.open(glob.glob(f'{S}/{a}__{k}.*')[0]); 
    if b!='pisada': f('baseColor').convert('RGB').save(f'{D}/{b}_c.webp',quality=88,method=5)
    f('normalOpenGL').convert('RGB').save(f'{D}/{b}_n.webp',quality=90,method=5); print(b,np.array(f('baseColor').convert('RGB')).mean((0,1)))
