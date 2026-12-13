# Pack 24: recorte de folhas com rótulos em "pílula" embaixo de cada grupo de quadros
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def mask(path,strict=True):
  a=np.asarray(Image.open(path).convert('RGB')).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
  if strict:
    bg=(r<50)&(b<50)&(g>r+70)&(g>b+70);fg=~nd.binary_opening(bg,iterations=1)
    return a,nd.binary_opening(fg,iterations=1)
  bg=((g>120)&(g-r>45)&(g-b>45))|((g-r>30)&(g-b>30)&(r+b<170));return a,~bg
def objs(fg,dil=2,minpx=30):
  l,k=nd.label(nd.binary_dilation(fg,iterations=dil) if dil else fg,structure=np.ones((3,3)));out=[]
  for i,sl in enumerate(nd.find_objects(l)):
    m=(l[sl]==i+1)&fg[sl];n=int(m.sum())
    if n<minpx:continue
    out.append(dict(id=i+1,x0=sl[1].start,x1=sl[1].stop,y0=sl[0].start,y1=sl[0].stop,n=n,w=sl[1].stop-sl[1].start,h=sl[0].stop-sl[0].start,cx=(sl[1].start+sl[1].stop)/2))
  return l,out
def ispill(a,c):
  if not(c['w']>2.0*c['h'] and 14<=c['h']<=40):return False
  p=a[c['y0']:c['y1'],c['x0']:c['x1']];return (p.max(-1)<90).mean()>.3
def groups(path,dil=2,maxdx=150):
  a,fg=mask(path);l,C=objs(fg,dil)
  C=[c for c in C if not(c['w']>8*c['h'] and c['h']<12) and not(c['h']>8*c['w'] and c['w']<12)]
  pills=[c for c in C if ispill(a,c)];spr=[c for c in C if c not in pills and c['h']>=12]
  G={id(p):[] for p in pills}
  for s in spr:
    cand=[p for p in pills if p['y0']>=s['y1']-6 and p['y0']-s['y1']<70 and abs(p['cx']-s['cx'])<maxdx+p['w']/2]
    if not cand:continue
    p=min(cand,key=lambda p:(p['y0']-s['y1'])+abs(p['cx']-s['cx'])*.3);G[id(p)].append(s)
  out=[]
  for p in sorted(pills,key=lambda p:(p['y0']//60,p['x0'])):
    ss=sorted(G[id(p)],key=lambda s:s['cx'])
    if ss:out.append((p,ss))
  return a,fg,l,out
def cut(a,fg,l,s,pad=0):
  y0,y1,x0,x1=s['y0'],s['y1'],s['x0'],s['x1'];m=(l[y0:y1,x0:x1]==s['id'])&fg[y0:y1,x0:x1];sub=a[y0:y1,x0:x1].copy()
  g=sub[...,1];mx=np.maximum(sub[...,0],sub[...,2]);sp=m&(g>mx+20);sub[...,1]=np.where(sp,mx+10,g)
  rgba=np.zeros(m.shape+(4,),np.uint8);rgba[...,:3]=np.clip(sub,0,255);rgba[...,3]=np.where(m,255,0)
  im=Image.fromarray(rgba);return im.crop(im.getbbox())
def clean(path):
  """máscara sem linhas de painel e sem pílulas de rótulo; devolve (a, fg, pílulas)"""
  a,fg=mask(path,False);_,fs=mask(path,True)
  ln=nd.binary_opening(fg,structure=np.ones((1,400)))|nd.binary_opening(fg,structure=np.ones((250,1)))
  fg=fg&~nd.binary_dilation(ln,iterations=2)
  l,C=objs(fg,0);pills=[c for c in C if ispill(a,c)]
  cut=~nd.binary_dilation(ln,iterations=2)
  for p in pills:cut[max(0,p['y0']-3):p['y1']+3,max(0,p['x0']-3):p['x1']+3]=False
  return a,(fg&cut,fs&cut),pills
def segs(col,gap=1,minw=4):
  on=col>gap;out=[];i=0;n=len(col)
  while i<n:
    if on[i]:
      j=i
      while j<n and on[j]:j+=1
      if j-i>=minw:out.append([i,j])
      i=j
    else:i+=1
  return out
def fixn(S,col,N):
  S=[list(s) for s in S];
  if S:
    u=(S[-1][1]-S[0][0])/N;T=[]
    for x0,x1 in S:
      k=max(1,round((x1-x0)/u))
      cut=[x0]
      for j in range(1,k):
        c=x0+(x1-x0)*j/k;lo=int(c-u*.25);hi=int(c+u*.25);cut.append(lo+int(np.argmin(col[lo:hi])))
      cut.append(x1);T+=[[cut[j],cut[j+1]] for j in range(k)]
    S=T
  while len(S)>N:
    k=min(range(len(S)),key=lambda i:S[i][1]-S[i][0])
    if k==0:S[1][0]=S[0][0];del S[0]
    elif k==len(S)-1:S[-2][1]=S[-1][1];del S[-1]
    else:
      if S[k][0]-S[k-1][1]<S[k+1][0]-S[k][1]:S[k-1][1]=S[k][1]
      else:S[k+1][0]=S[k][0]
      del S[k]
  while len(S)<N:
    k=max(range(len(S)),key=lambda i:S[i][1]-S[i][0]);x0,x1=S[k];w=x1-x0
    m=x0+int(w*.3)+int(np.argmin(col[x0+int(w*.3):x0+int(w*.7)]));S[k:k+1]=[[x0,m],[m,x1]]
  return S
def frames(a,fg,box,N):
  x0,y0,x1,y1=box;sub=fg[y0:y1,x0:x1];col=sub.sum(0);S=fixn(segs(col),col,N);out=[]
  for s0,s1 in S:
    m=sub[:,s0:s1];p=a[y0:y1,x0+s0:x0+s1].copy();g=p[...,1];mx=np.maximum(p[...,0],p[...,2]);ed=m&nd.binary_dilation(~m,iterations=2);p[...,1]=np.where(ed&(g>mx+30),mx+10,g)
    rgba=np.zeros(m.shape+(4,),np.uint8);rgba[...,:3]=np.clip(p,0,255);rgba[...,3]=np.where(m,255,0)
    out.append(Image.fromarray(rgba))
  return out  # mesma altura (base comum)
def grid(path,xmin,ymin,ncol,rowgap=3,strict=True):
  a,fg=mask(path,strict);fg=fg.copy();fg[:,:xmin]=False;fg[:ymin]=False
  ln=nd.binary_opening(fg,structure=np.ones((1,400)))|nd.binary_opening(fg,structure=np.ones((250,1)));fg&=~nd.binary_dilation(ln,iterations=2)
  rows=segs(fg.sum(1),gap=rowgap,minw=30);col=fg.sum(0);C=fixn(segs(col,gap=1),col,ncol);out=[]
  for y0,y1 in rows:
    r=[]
    for x0,x1 in C:
      m=fg[y0:y1,x0:x1];p=a[y0:y1,x0:x1].copy();g=p[...,1];mx=np.maximum(p[...,0],p[...,2]);ed=m&nd.binary_dilation(~m,iterations=2);p[...,1]=np.where(ed&(g>mx+30),mx+10,g)
      rgba=np.zeros(m.shape+(4,),np.uint8);rgba[...,:3]=np.clip(p,0,255);rgba[...,3]=np.where(m,255,0);r.append(Image.fromarray(rgba))
    out.append(r)
  return rows,C,out
