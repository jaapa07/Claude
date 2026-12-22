"""Leva o resultado para web/data. uso: python pack.py <trabalho> <web>"""
import sys,os,json,shutil,numpy as np,bpy
from PIL import Image,ImageDraw
W,O=map(os.path.abspath,sys.argv[1:3]); D=O+'/data'; os.makedirs(D,exist_ok=True)
def giro(a,n): a=np.roll(a,-a.shape[1]//4,1); h,w=a.shape[:2]; o=bpy.data.images.new(n,w,h,float_buffer=True); o.colorspace_settings.name='Non-Color'; o.pixels.foreach_set(np.ascontiguousarray(a,'f').ravel()); o.file_format='HDR'; o.filepath_raw=f'{D}/{n}.hdr'; o.save()
def ler(f): im=bpy.data.images.load(f); im.colorspace_settings.name='Non-Color'; w,h=im.size; a=np.empty(w*h*4,'f'); im.pixels.foreach_get(a); return a.reshape(h,w,4)
if os.path.exists(W+'/pano.hdr'): giro(ler(W+'/pano.hdr'),'pano')
# céu visível: foto 4k com nuvens (Poly Haven, CC0), só a metade de cima, em raiz quadrada, com o sol no azimute do parque
CEU=sys.argv[3] if len(sys.argv)>3 else None
if CEU:
    SUN=(-.50,-.46,.734); a=ler(CEU)[...,:3]; l=a.sum(2); h,w=l.shape; y,x=np.unravel_index(l.argmax(),l.shape); u=(np.arctan2(-SUN[1],SUN[0])/(2*np.pi)+.5)%1
    print('sol na foto: elevacao',(y/h-.5)*180,'mediana',np.median(a[h//2:],axis=(0,1)),'p99',np.percentile(a[h//2:],99)); a=np.roll(a,int(round(u*w))-x,1)[h//2:]
    Image.fromarray((np.sqrt(np.clip(a/4,0,1))*255+.5).astype('u1')[::-1]).save(D+'/ceu.webp',quality=90,method=5)
J=json.load(open(W+'/park.json')); X0,Z0,PW,PH,NX,NY=-58,-38,100,72,1000,720; S=np.full((NY,NX),1e9); xs=X0+(np.arange(NX)+.5)*PW/NX; zs=Z0+(np.arange(NY)+.5)*PH/NY; gx,gz=np.meshgrid(xs,zs); G=np.stack([gx,gz],-1)
for k in('lag','ro','ri'):
    P=np.array(J[k])*[1,-1]
    for a_,b in zip(P,np.roll(P,-1,0)): d=b-a_; t=np.clip(((G-a_)@d)/(d@d),0,1); S=np.minimum(S,((G-a_-t[...,None]*d)**2).sum(-1))
S=np.sqrt(S); im=Image.new('L',(NX,NY)); dr=ImageDraw.Draw(im)
for k,f in(('lag',1),('ro',1),('ri',0)): dr.polygon([((p[0]-X0)/PW*NX-.5,(-p[1]-Z0)/PH*NY-.5) for p in J[k]],fill=f)
S=np.where(np.array(im)>0,S,-S); np.clip(S/6*127.5+127.5,0,255).astype('u1').tofile(D+'/sdf.bin')
for f in('park.glb','props.glb','lm.webp','sol.webp','light.json'):
    if os.path.exists(W+'/'+f): shutil.copy(W+'/'+f,D)
J.pop('deck'); json.dump(J,open(D+'/park.json','w'),separators=(',',':')); print('ok',os.listdir(D)[:4])
