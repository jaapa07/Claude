# Pack 22: sprites gerados de verdade para os mundos novos e as classes Ninja/Taekwondo.
# Uso: python3 tools/pack22.py <pasta_das_folhas>   (roda na raiz do repositório)
import sys,json,glob
import numpy as np
from PIL import Image
sys.path.insert(0,'tools')
from extract22 import grid_sheet,blob_rows,band_items
U=sys.argv[1].rstrip('/')+'/';SC=float(sys.argv[2]) if len(sys.argv)>2 else 1.5
src=lambda h:glob.glob(U+h+'*')[0]
A=Image.open('atlas.webp').convert('RGBA');F=json.load(open('atlas.json'))
def oldh(k,s):return max(f[3] for f in F[k])*s
AN={}
def ucrop(fr,cx,k,key):
  """Recorta cada quadro justo e guarda a âncora: fração x do centro e px do fundo até a base."""
  out=[];an=[];H=fr[0].height
  for im in fr:
    b=im.getbbox() or (0,0,1,1);c=rs(im.crop(b),k);out.append(c)
    an.append([round((cx-b[0])/(b[2]-b[0]),3),round((H-b[3])*k)])
  AN[key]=an;return out
def charh(fr):
  bb=[im.getbbox() for im in fr];return max(b[3] for b in bb if b)-min(b[1] for b in bb if b)
def rs(im,k):return im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
new={};S={}
# ---- monstros: 12 quadros por linha (andar 4, ataque 4, morte 4); todos olham para a direita
MON={'f1a350ad':[('aslime','slime_walk',.7),('awolf','wolf_walk',.8),('agob','goblin_walk',.84),('askel','skeleton_walk',.84),('aplant','plant_walk',.66)],
     '06a4b20c':[('starbat','bat_walk',.66),('starwolf','wolf_walk',.82),('meteoro','rgolem_walk',.76),('astro','fspirit_walk',.62),('voidgiant','giant_walk',.78)]}
for h,L in MON.items():
  R=grid_sheet(src(h),12)
  for (nm,ok,os),row in zip(L,R):
    ims=[im for k,im in row];cx=ims[0].width/2;g={'walk':ims[0:4],'atk':ims[4:8],'death':ims[8:12]}
    k=oldh(ok,os)*SC/charh(g['walk'])
    for s,fr in g.items():new[f'{nm}_{s}']=ucrop(fr,cx,k,f'{nm}_{s}')
    S[nm]=round(1/SC,3)
# ---- chefes: 4 linhas (andar, ataque, especial, morte)
def bosses():
  out={}
  for f,pan,names,cen in[('843ef045',[(0,372),(372,732),(732,1086)],['reflexo','reiav','astrologo'],[632,835,1055,1275]),('6100125f',[(0,362),(362,722),(722,1086)],['colosso','guardv','devorador'],[550,800,1050,1300])]:
    for j,(y0,y1) in enumerate(pan):
      Image.open(src(f)).crop((0,y0+4,1448,y1-4)).save('/tmp/_p22.png')
      out[names[j]]=grid_sheet('/tmp/_p22.png',4,xmin=530,centers=cen,rowgap=30,minh=22)
  return out
BO={'reflexo':('dk_walk',1.3),'reiav':('ogre_walk',1.9),'astrologo':('nec_walk',1.45),'colosso':('cgolem_walk',1.35),'guardv':('golem_walk',1.45),'devorador':('dragon_walk',1.05)}
BSC=SC
for nm,R in bosses().items():
  ok,os=BO[nm];rows=[[im for k,im in r] for r in R];k=None
  for s,fr in zip(['walk','atk','sp','death'],rows):
    if k is None:k=oldh(ok,os)*BSC/charh(fr)
    new[f'{nm}_{s}']=ucrop(fr,fr[0].width/2,k,f'{nm}_{s}')
  S[nm]=round(1/BSC,3)
# ---- classes
def fit(im,m):k=m/max(im.size);return rs(im,k) if k<1 else im
def portraits(fr,h=80):
  fr=[rs(im,h/im.height) for im in fr];W=max(i.width for i in fr);H=max(i.height for i in fr);out=[]
  for im in fr:c=Image.new('RGBA',(W,H));c.paste(im,((W-im.width)//2,H-im.height));out.append(c)
  return out
N=[[im for k,im in r] for r in blob_rows(src('212e05da'))]
assert [len(r) for r in N]==[6,8,4,8,4,9],[len(r) for r in N]
new['cp_ninja']=portraits(N[0][:3]);new['cp_kage']=portraits(N[0][3:])
for line,a,b in[('ninja',N[1],N[2]),('kage',N[3],N[4])]:
  for r in range(4):new[f'ce_{line}_0{r}']=[fit(a[r],44)];new[f'ce_{line}_1{r}']=[fit(a[4+r],44)];new[f'ce_{line}_2{r}']=[fit(b[r],44)]
new['fx_shuriken']=[fit(im,22) for im in N[5][:4]];new['fx_nsmoke']=[fit(im,70) for im in N[5][4:]]
TK=[band_items(src('f2b0aa22'),y0,y1) for y0,y1 in[(0,202),(300,401),(486,583),(666,787),(838,1012)]]
assert [len(r) for r in TK]==[6,12,12,5,7],[len(r) for r in TK]
new['cp_lutador']=portraits(TK[0][:3]);new['cp_faixapreta']=portraits(TK[0][3:])
for line,a in[('lutador',TK[1]),('faixapreta',TK[2])]:
  for row in range(3):
    for r in range(4):new[f'ce_{line}_{row}{r}']=[fit(a[row*4+r],44)]
new['fx_kick']=[fit(im,72) for im in TK[3]];new['fx_whirl']=[fit(im,84) for im in TK[4]]
# ---- inimigos vão para atlas2 (prateleiras); itens/retratos/efeitos de classe para os buracos do atlas principal
EN={k:v for k,v in new.items() if k in AN};CL={k:v for k,v in new.items() if k not in AN}
F2={};x=0;y=0;rh=0;P2=[]
for k,fr in sorted(EN.items(),key=lambda kv:-max(i.height for i in kv[1])):
  F2[k]=[]
  for j,im in enumerate(fr):
    if x+im.width>2048:x=0;y+=rh+2;rh=0
    P2.append((im,x,y));F2[k].append([x,y,im.width,im.height]+AN[k][j]+[2]);x+=im.width+2;rh=max(rh,im.height)
B2=Image.new('RGBA',(2048,y+rh+2),(0,0,0,0))
for im,x,y in P2:B2.paste(im,(x,y))
assert B2.height<=8192,B2.height
B2.save('atlas2.webp',quality=95,method=6,alpha_quality=100);json.dump(F2,open('atlas2.json','w'),separators=(',',':'))
old=set(F)&set(CL);C=4;HM=8192//C;occ=np.zeros((HM,2048//C),bool)
for k,v in F.items():
  if k in old:continue
  for f in v:occ[f[1]//C:-(-(f[1]+f[3]+1)//C),f[0]//C:-(-(f[0]+f[2]+1)//C)]=1
items=sorted(((im,k,j) for k,fr in CL.items() for j,im in enumerate(fr)),key=lambda t:-t[0].width*t[0].height);pos={}
for im,k,j in items:
  w=-(-(im.width+1)//C);h=-(-(im.height+1)//C);I=np.zeros((HM+1,occ.shape[1]+1),np.int32);I[1:,1:]=occ.cumsum(0).cumsum(1)
  S2=I[h:,w:]-I[:-h,w:]-I[h:,:-w]+I[:-h,:-w];yy,xx=np.nonzero(S2==0)
  i=np.lexsort((xx,yy))[0];y,x=yy[i],xx[i];occ[y:y+h,x:x+w]=1;pos.setdefault(k,{})[j]=(im,int(x*C),int(y*C))
Hn=max(y+im.height for L in pos.values() for im,x,y in L.values())+2
B=Image.new('RGBA',(A.width,max(Hn,A.height)),(0,0,0,0));B.paste(A,(0,0))
for k,D in pos.items():
  L=[D[j] for j in range(len(D))];F[k]=[[x,y,im.width,im.height] for im,x,y in L]
  for im,x,y in L:B.paste(im,(x,y))
B.save('atlas.webp',quality=95,method=6,alpha_quality=100);json.dump(F,open('atlas.json','w'),separators=(',',':'))
print('atlas',B.size,'atlas2',B2.size,len(new),S)
