# Pack 24: correção de arte (monstros/chefes com o design certo), NPCs animados e heróis de frente.
import sys,json
import numpy as np
from PIL import Image
sys.path.insert(0,'tools')
from sheet24 import clean,frames
U=sys.argv[1].rstrip('/')+'/'
S2=U+'0ff230f0-image.png'
L2={125:[None,None,None,None,('reflexo',4),('reiav',4)],
 260:[('aslime',4),('awolf',4),('agob',3),('askel',4),('aplant',3),('astrologo',4),('colosso',4)],
 402:[('starbat',3),('starwolf',4),('meteoro',3),('astro',3),('voidgiant',3),('guardv',4),('devorador',4)],
 538:[('vshade',3),('vknight',3),('vrogue',3),('vcaster',3),('vgolem',3),('rainha',4),('entpodre',4)],
 670:[('bogslime',3),('bogling',3),('mistwolf',3),('swamplant',3),('bogmush',3),('alfa',4),('gelgig',4)],
 806:[('snowwolf',3),('igolem',3),('ispirit',3),('frostgiant',3),('sentA',4),('gglacial',4)],
 960:[('eskel',4),('cultist',4),('shade',4),('ecaster',4),('arauto',4),('vesper',2),('ecav',3),('eclipse',2)]}
GREEN={'bogslime','bogling','swamplant','entpodre','rainha'}
def sheet2():
  a,FG,P=clean(S2);out={};fg=FG[0]
  def band(y):return sorted([p for p in P if abs(p['y0']-y)<12 and p['x1']-p['x0']<230],key=lambda p:p['x0'])
  prevy={'L':48,'R':48}
  for y,L in L2.items():
    ps=band(y);assert len(ps)==len(L),(y,len(ps))
    split=752 if y==960 else 865
    for side in 'LR':
      sp=[(p,t) for p,t in zip(ps,L) if (p['x0']<split)==(side=='L')]
      if not sp:continue
      y0=prevy[side];y1=sp[0][0]['y0']-1
      # cabeçalho logo acima? começa depois dele
      hd=[p for p in P if p['y1']<y1 and p['y1']>y0 and (p['x0']<split)==(side=='L')]
      if hd:y0=max(p['y1'] for p in hd)+2
      X0=0 if side=='L' else split;X1=split if side=='L' else a.shape[1]
      cx=[(p['x0']+p['x1'])/2 for p,t in sp];bnd=[X0]+[int((cx[i]+cx[i+1])/2) for i in range(len(cx)-1)]+[X1]
      # fronteira entre grupos: coluna vazia mais próxima do ponto médio
      col=fg[y0:y1].sum(0)
      for i in range(1,len(bnd)-1):
        m=bnd[i];c=[x for x in range(m-40,m+41) if col[x]==0]
        if c:bnd[i]=min(c,key=lambda x:abs(x-m))
      for i,(p,t) in enumerate(sp):
        if t:out[t[0]]=frames(a,FG[t[0] in GREEN],(bnd[i],y0,bnd[i+1],y1),t[1])
      prevy[side]=max(p['y1'] for p,t in sp)+2
  return out

S3=U+'59ebaa1b-image.png';S1=U+'5ed46b87-image.png'
from sheet24 import grid
MIRROR={'starwolf','mistwolf','snowwolf','alfa','devorador','awolf'}
NORM={'arauto','ecav','eclipse','vesper'}
def anchor(fr,ref=0):
  """fr: quadros com mesma altura (base comum). Recorta e devolve (imgs, anchors[ax,db])"""
  bbs=[f.getbbox() or (0,0,1,1) for f in fr];H=fr[0].height
  base=int(np.median([b[3] for b in bbs[:max(1,len(bbs)-1)]]))
  a0=np.asarray(fr[ref])[...,3]>0;b=bbs[ref];rows=a0[b[1]+int((b[3]-b[1])*.6):b[3]]
  ys,xs=np.nonzero(rows);off=(xs.mean() if len(xs) else fr[ref].width/2)-fr[ref].width/2
  out=[];an=[]
  for f,b in zip(fr,bbs):
    c=f.crop(b);cx=f.width/2+off;out.append(c);an.append([round((cx-b[0])/c.width,3),base-b[3]])
  return out,an
def death(im,an):
  out=[];A=[]
  for k,(sy,al) in enumerate([(.85,1),(.62,.8),(.38,.55),(.16,.3)]):
    h=max(2,int(im.height*sy));d=im.resize((im.width,h),Image.LANCZOS);a=np.asarray(d).copy();a[...,3]=(a[...,3]*al).astype(np.uint8);out.append(Image.fromarray(a));A.append([an[0],an[1]])
  return out,A
def main():
  F=json.load(open('atlas.json'));F2=json.load(open('atlas2.json'));A2=Image.open('atlas2.webp').convert('RGBA')
  S23=json.load(open('tools/pack23_scale.json'))
  new={};AN={};SC={}
  R=sheet2()
  for t,fr in R.items():
    if t in MIRROR:fr=[f.transpose(Image.FLIP_LEFT_RIGHT) for f in fr]
    im,an=anchor(fr)
    if t in NORM:
      h0=im[0].height;im2=[im[0]];an2=[an[0]]
      for c,(ax,db) in zip(im[1:],an[1:]):
        k=min(1.6,max(1,h0*.92/c.height));im2.append(c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS));an2.append([ax,round(db*k)])
      im,an=im2,an2
    N=len(im)
    if t in('vesper','eclipse'):walk=[0];atk=[0,min(1,N-1)];sp=[min(1,N-1)]
    else:walk=list(range(max(1,N-1)));atk=list(range(max(0,N-2),N));sp=[N-1]
    for g,ix in(('walk',walk),('atk',atk),('sp',sp)):new[f'{t}_{g}']=[im[i] for i in ix];AN[f'{t}_{g}']=[an[i] for i in ix]
    new[t+'_death'],AN[t+'_death']=death(im[0],an[0])
    olds=S23.get(t,1/1.5);oldh=max(f[3]+max(0,f[5] if len(f)>5 else 0) for f in F2[t+'_walk'])*olds
    SC[t]=round(oldh/max(c.height+max(0,a[1]) for c,a in zip(new[t+'_walk'],AN[t+'_walk'])),3)
  # heróis (folha 3): 0-2 parado, 3-6 andar, 7-10 ataque, 11-14 habilidade, 15-16 dano, 17-20 morte
  WHO3=['kai','ninja','kage','lutador','faixapreta','nima','rurik','joana','ezio','hilda','corvo','tomas']
  G3={'idle':(0,3),'walk':(3,7),'atk':(7,11),'sk':(11,15),'hurt':(15,17),'die':(17,21)}
  rows,C,out=grid(S3,225,45,21);assert len(out)==12
  for w,r in zip(WHO3,out):
    im,an=anchor(r)
    for g,(i0,i1) in G3.items():new[f'h24_{w}_{g}']=im[i0:i1];AN[f'h24_{w}_{g}']=an[i0:i1]
  # NPCs (folha 1): 12 quadros
  rows,C,out=grid(S1,265,0,12);assert len(out)==7
  for w,r in zip(['nima','rurik','joana','ezio','hilda','corvo','tomas'],out):
    im,an=anchor(r);new['n24_'+w]=im;AN['n24_'+w]=an
  # remonta o atlas2 sem os quadros substituídos
  drop={k for k in F2 if k.rsplit('_',1)[0] in R or k.startswith('sentB_')}
  keep={}
  for k,fr in F2.items():
    if k in drop:continue
    keep[k]=[(A2.crop((f[0],f[1],f[0]+f[2],f[1]+f[3])),f[4:6]) for f in fr]
  for k,fr in new.items():keep[k]=[(im,a) for im,a in zip(fr,AN[k])]
  W=2048;x=0;y=0;rh=0;out={};pos=[]
  for k,fr in sorted(keep.items(),key=lambda kv:-max(i.height for i,a in kv[1])):
    out[k]=[]
    for im,a in fr:
      if x+im.width>W:x=0;y+=rh+1;rh=0
      pos.append((im,x,y));out[k].append([x,y,im.width,im.height]+list(a)+[2]);x+=im.width+1;rh=max(rh,im.height)
  H=y+rh+1;assert H<8192,H
  At=Image.new('RGBA',(W,H))
  for im,x,y in pos:At.paste(im,(x,y))
  for k in list(out):
    if k.startswith('sentA_'):out['sentB_'+k[6:]]=out[k]
  At.save('atlas2.webp',quality=95,method=6,alpha_quality=100);json.dump(out,open('atlas2.json','w'),separators=(',',':'))
  SC['sentB']=SC['sentA'];json.dump(SC,open('tools/pack24_scale.json','w'))
  print('atlas2',W,H,len(out),'chaves')
if __name__=='__main__':main()
