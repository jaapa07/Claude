"""Prepara texturas: <origem 1k> <destino>. _c cor, _n normal GL, _r = (AO, rugosidade, 0)"""
import sys,os,glob,json,numpy as np
from PIL import Image
S,D=sys.argv[1:3]; os.makedirs(D,exist_ok=True)
M=dict(floor=dict(tex='damaged_concrete_floor',tint=[1.5,1.5,1.55]),plaster=dict(tex='damaged_plaster',tint=[.92,.92,.92]),green=dict(tex='painted_concrete',tint=[.95,.9,.95]),brick=dict(tex='factory_brick',tint=[.8,.8,.8]),
 concrete=dict(tex='concrete_wall_007'),roof=dict(tex='worn_corrugated_iron',metal=.5,tint=[.8,.75,.7]),steel=dict(tex='rusty_metal_04',metal=.35,tint=[.75,.75,.78]),rust=dict(tex='rusty_metal_04',metal=.2),
 cgreen=dict(tex='green_metal_rust',tint=[1.1,1.1,1]),cblue=dict(tex='blue_metal_plate',tint=[1.2,1.15,1.1]),wood=dict(tex='raw_wooden_floor_01',tint=[.8,.76,.72]),plate=dict(tex='metal_plate',metal=.7),debris=dict(tex='concrete_debris'),
 paint=dict(tex='green_metal_rust',tint=[1.3,.95,.55]),rubber=dict(color=[.025,.025,.027],rough=.85),paper=dict(color=[.62,.58,.5],rough=.95),lamp=dict(color=[1,.8,.5]))
for t in sorted({m['tex'] for m in M.values() if 'tex' in m}):
    g=lambda k: Image.open(glob.glob(f'{S}/{t}__{k}.*')[0])
    g('baseColor').convert('RGB').save(f'{D}/{t}_c.webp',quality=88,method=5); g('normalOpenGL').convert('RGB').save(f'{D}/{t}_n.webp',quality=90,method=5)
    r=np.array(g('roughness').convert('L')); Image.fromarray(np.dstack([r*0+255,r,r*0])).save(f'{D}/{t}_r.webp',quality=82,method=5)
json.dump(M,open(D+'/mats.json','w'))
