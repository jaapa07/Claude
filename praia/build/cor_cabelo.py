"""Leva as pessoas para web/data e grava a cor média de cada cabelo (tinge o couro cabeludo). uso: cor_cabelo.py <dir de gente.mjs> <web/data>"""
import json,shutil,sys,numpy as np
from PIL import Image
S,W=sys.argv[1:3]; m=json.load(open(S+'/gente.json'))
for c in m['cast']: a=np.array(Image.open(f"{W}/cabelo{c['id']}.webp").convert('RGBA'))/255.; a=a[:a.shape[0]*3//4]; c['hc']=[round(float(v),4) for v in np.median(a[a[...,3]>.6][:,:3],0)**2.2]
json.dump(m,open(W+'/gente.json','w')); shutil.copy(S+'/gente.bin',W+'/gente.bin')
