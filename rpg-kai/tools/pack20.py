# Pack 20: ícones de itens únicos (anéis, amuletos, escudos, espadas, arcos) e NPCs de loja
import sys,glob,json
sys.path.insert(0,'tools')
from extract20 import *
U=sys.argv[1]
f70=glob.glob(U+'/70cd4d7e*')[0];fe5=glob.glob(U+'/e512a3d9*')[0]
A=Image.open('atlas.webp').convert('RGBA');F=json.load(open('atlas.json'))
NAMES={'ring':'rferro rrubi rsafira resmer rameti rasas rfogo rgelo rflor rlua rsol rarco',
 'amu':'aorbe afogo afolha avazio aestrela aasas adragao aneve aarvore alua atempo atomo',
 'shield':'smadeira scarv scruz sleao sbosque solho sgrifo sdemon sgelo ssol sruna',
 'sword':'wferro waco wazul wouro wchama wgelo wvazio wrei wsangue wnatur wceu warcano',
 'bow':'bmadeira bcaca bvinha bgelo bouro bsombra bfogo bcristal bsol bflor bdragao bvazio'}
TYP={'ring':'ring','amu':'amulet','shield':'shield','sword':'sword','bow':'bow'}
B={'ring':(215,320),'amu':(320,420),'shield':(420,520),'sword':(520,610),'bow':(610,690)}
def fixp(im):
  a=np.array(im);al=a[...,3]>0;rgb=a[...,:3].astype(int)
  light=al&(rgb.min(-1)>200)&(rgb.max(-1)-rgb.min(-1)<30)
  lb,k=nd.label(light)
  for i,s in enumerate(nd.find_objects(lb)):
    m=lb[s]==i+1
    if m.sum()>60:a[s][...,3][m]=0
  return Image.fromarray(a)
def fit(im,M=58):
  r=M/max(im.size);return im.resize((max(1,round(im.width*r)),max(1,round(im.height*r))),Image.LANCZOS)
a,l,C=sheet_comps(f70);new={}
for k,(y0,y1) in B.items():
  ims=[fixp(x) for x in band2(a,l,C,y0,y1)];nm=NAMES[k].split();assert len(ims)==len(nm),(k,len(ims))
  for n,im in zip(nm,ims):new[f'q_u_{n}_{TYP[k]}']=[fit(im)]
for n,im in npcs(fe5).items():
  im2=Image.new('RGBA',(im.width,im.height+1));im2.paste(im,(0,1));im1=Image.new('RGBA',(im.width,im.height+1));im1.paste(im,(0,0))
  new['npc2_'+n]=[im2,im2,im1,im2]
H0=max(f[1]+f[3] for v in F.values() for f in v)+4
x=0;y=H0;rh=0;pos={}
for k,fr in new.items():
  for j,im in enumerate(fr):
    if x+im.width>2048:x=0;y+=rh+2;rh=0
    pos.setdefault(k,[]).append((im,x,y));x+=im.width+2;rh=max(rh,im.height)
H=y+rh+2
Bm=Image.new('RGBA',(A.width,H),(0,0,0,0));Bm.paste(A,(0,0))
for k,L in pos.items():
  F[k]=[]
  for im,x,y in L:Bm.paste(im,(x,y));F[k].append([x,y,im.width,im.height])
Bm.save('atlas.webp',quality=95,method=6,alpha_quality=100);json.dump(F,open('atlas.json','w'),separators=(',',':'))
print(Bm.size,len(new))
