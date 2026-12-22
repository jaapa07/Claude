"""Leva o resultado do bake para web/data. uso: python pack.py <trabalho> <web>"""
import sys,os,json,shutil,numpy as np,bpy
from PIL import Image
W,O=map(os.path.abspath,sys.argv[1:3]); D=O+'/data'; os.makedirs(D,exist_ok=True)
for n in('pano','sky360'):   # gira 90°: centro do Blender = -Z do three
    im=bpy.data.images.load(f'{W}/{n}.hdr'); w,h=im.size; a=np.empty(w*h*4,'f'); im.pixels.foreach_get(a); a=np.roll(a.reshape(h,w,4),-w//4,1)
    if n=='sky360': y,x=np.unravel_index(a[...,:3].sum(2).argmax(),(h,w)); th=(x/w-.5)*2*np.pi; el=(y/h-.5)*180; print('ceu mais claro: dir',np.cos(th),np.sin(th),'elev',el,'max',a[y,x,:3])
    o=bpy.data.images.new(n+'o',w,h,float_buffer=True); o.colorspace_settings.name=im.colorspace_settings.name; o.pixels.foreach_set(a.ravel()); o.file_format='HDR'; o.filepath_raw=f'{D}/{n}.hdr'; o.save()
for n in('gun','arm','drone','shot','props'):
    if not os.path.exists(f'{W}/{n}_n.png'): print('falta',n); continue
    for k,q in(('c',90),('n',93),('r',88)): Image.open(f'{W}/{n}_{k}.png').convert('RGB').save(f'{D}/{n}_{k}.webp',quality=q,method=5)
    shutil.copy(f'{W}/{n}.glb',D)
shutil.copy(W+'/level.glb',D); shutil.copy(W+'/lm.webp',D)
l=json.load(open(W+'/light.json')); l['avg']=.55; json.dump(l,open(D+'/light.json','w'))
c=json.load(open(W+'/col.json')); json.dump(json.loads(json.dumps(c),parse_float=lambda s:round(float(s),4)),open(D+'/col.json','w'),separators=(',',':'))
