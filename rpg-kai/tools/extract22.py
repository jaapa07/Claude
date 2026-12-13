# Pack 22: recorta folhas com fundo verde chapado (#00FF00)
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def load(path,detext=True):
  a=np.asarray(Image.open(path).convert('RGB')).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
  bg=((g>120)&(g-r>45)&(g-b>45))|((g-r>30)&(g-b>30)&(r+b<170));fg=~bg
  if detext:
    mx=a.max(-1);mn=a.min(-1);tl=fg&((mx<75)|((mn>215)&(mx-mn<25)))
    col=fg&~tl;near=nd.binary_dilation(col,iterations=2);T=tl&~near
    l,k=nd.label(T,structure=np.ones((3,3)))
    for i,sl in enumerate(nd.find_objects(l)):
      h=sl[0].stop-sl[0].start
      if h<=26:fg[sl]&=~(l[sl]==i+1)
    fg=nd.binary_opening(fg,iterations=1)|(fg&nd.binary_dilation(col,iterations=1))
  return a,fg
def comps(fg,minpx=12):
  l,k=nd.label(fg,structure=np.ones((3,3)));out=[]
  for i,sl in enumerate(nd.find_objects(l)):
    m=l[sl]==i+1;n=int(m.sum())
    if n<minpx:continue
    ys,xs=np.nonzero(m);out.append(dict(id=i+1,x0=sl[1].start,x1=sl[1].stop,y0=sl[0].start,y1=sl[0].stop,cx=sl[1].start+xs.mean(),cy=sl[0].start+ys.mean(),n=n,h=sl[0].stop-sl[0].start,w=sl[1].stop-sl[1].start))
  return l,out
def texty(a,l,c):
  m=l[c['y0']:c['y1'],c['x0']:c['x1']]==c['id'];p=a[c['y0']:c['y1'],c['x0']:c['x1']][m]
  wh=(p.min(-1)>225).mean();bk=(p.max(-1)<60).mean();return wh+bk
def crop(a,l,ids,box,pad=1,full=0):
  x0,y0,x1,y1=box;m=np.isin(l[y0:y1,x0:x1],ids);sub=a[y0:y1,x0:x1].copy()
  # remove reflexo verde nas bordas
  g=sub[...,1];mx=np.maximum(sub[...,0],sub[...,2]);sp=m&(g>mx+20);sub[...,1]=np.where(sp,mx+10,g)
  rgba=np.zeros(m.shape+(4,),np.uint8);rgba[...,:3]=np.clip(sub,0,255);rgba[...,3]=np.where(m,255,0)
  im=Image.fromarray(rgba)
  if full:return im
  bb=im.getbbox();return im.crop(bb) if bb else im
def grid_sheet(path,ncol,xmin=0,xmax=None,centers=None,minh=26,rowgap=40):
  """Devolve linhas de quadros: lista de listas de imagens (ordenadas por x)."""
  a,fg=load(path);H,W=fg.shape;xmax=xmax or W;l,C=comps(fg)
  C=[c for c in C if xmin<=c['cx']<xmax and c['w']<400 and not(c['w']>6*c['h'] and c['h']<10) and not(c['h']>6*c['w'] and c['w']<10)]
  big=[c for c in C if c['h']>=minh];big.sort(key=lambda c:c['cy'])
  rows=[]
  for c in big:
    if rows and c['cy']-rows[-1][-1]['cy']<rowgap:rows[-1].append(c)
    else:rows.append([c])
  cw=(xmax-xmin)/ncol
  colof=(lambda cx:min(range(len(centers)),key=lambda i:abs(centers[i]-cx))) if centers else (lambda cx:int((cx-xmin)//cw))
  out=[]
  for r in rows:
    cells={}
    for c in r:cells.setdefault(colof(c['cx']),[]).append(c)
    items=[]
    for k in sorted(cells):
      bs=cells[k];ids=[c['id'] for c in bs];y0=min(c['y0'] for c in bs);y1=max(c['y1'] for c in bs);x0=min(c['x0'] for c in bs);x1=max(c['x1'] for c in bs)
      for c in C:
        if c in bs or c['h']>=minh:continue
        if colof(c['cx'])==k and y0-30<=c['cy']<=y1-2 and c['x1']>x0-40 and c['x0']<x1+40:ids.append(c['id'])
      sel=[c for c in C if c['id'] in ids];X0=min(c['x0'] for c in sel);X1=max(c['x1'] for c in sel);Y0=min(c['y0'] for c in sel);Y1=max(c['y1'] for c in sel)
      cc=centers[k] if centers else xmin+(k+.5)*cw
      items.append((k,ids,X0,X1,Y0,Y1,cc))
    half=int(max(max(cc-X0,X1-cc) for k,ids,X0,X1,Y0,Y1,cc in items))+1;base=max(i[5] for i in items);top=min(i[4] for i in items)
    line=[]
    for k,ids,X0,X1,Y0,Y1,cc in items:
      bx0=int(cc-half);im=crop(a,l,ids,(max(0,bx0),top,min(W,bx0+2*half),base),full=1)
      if bx0<0:
        im2=Image.new('RGBA',(2*half,base-top));im2.paste(im,(-bx0,0));im=im2
      line.append((k,im))
    out.append(line)
  return out
def preview(rows,path,cell=130,bgc=(40,50,60,255)):
  W=max(len(r) for r in rows)*cell;o=Image.new('RGBA',(W,len(rows)*cell),bgc)
  for j,r in enumerate(rows):
    for i,(k,im) in enumerate(r):
      s=min(1,(cell-6)/max(im.size));im2=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))));o.paste(im2,(i*cell+3,j*cell+3),im2)
  o.save(path)
def blob_rows(path,minh=18,rowgap=45,xgap=14,minn=150):
  a,fg=load(path);l,C=comps(fg);big=[c for c in C if c['h']>=minh or c['n']>=minn];big.sort(key=lambda c:c['cy']);rows=[]
  for c in big:
    if rows and c['cy']-rows[-1][-1]['cy']<rowgap:rows[-1].append(c)
    else:rows.append([c])
  out=[]
  for r in rows:
    r.sort(key=lambda c:c['x0']);G=[]
    for c in r:
      if G and c['x0']<G[-1]['x1']+xgap:g=G[-1];g['x1']=max(g['x1'],c['x1']);g['y0']=min(g['y0'],c['y0']);g['y1']=max(g['y1'],c['y1']);g['ids'].append(c['id'])
      else:G.append(dict(x0=c['x0'],x1=c['x1'],y0=c['y0'],y1=c['y1'],ids=[c['id']]))
    out.append([(i,crop(a,l,g['ids'],(g['x0'],g['y0'],g['x1'],g['y1']))) for i,g in enumerate(G)])
  return out
def band_items(path,y0,y1,xgap=10,minw=8):
  a=np.asarray(Image.open(path).convert('RGB')).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
  bg=((g>120)&(g-r>45)&(g-b>45))|((g-r>30)&(g-b>30)&(r+b<170));fg=~bg;fg[:y0]=0;fg[y1:]=0
  fg=nd.binary_opening(fg,iterations=1)|(fg&nd.binary_dilation(nd.binary_opening(fg,iterations=1),iterations=1))
  colsum=fg[y0:y1].sum(0)>0;segs=[];x=0;W=len(colsum)
  while x<W:
    if colsum[x]:
      s=x
      while x<W and (colsum[x] or (x+xgap<W and colsum[x:x+xgap].any())):x+=1
      if x-s>=minw:segs.append((s,x))
    x+=1
  l,k=nd.label(fg,structure=np.ones((3,3)));out=[]
  for s,e in segs:
    ids=[i for i in np.unique(l[y0:y1,s:e]) if i];out.append(crop(a,l,ids,(s,y0,e,y1)))
  return out
def grid_auto(path,N,xmin=0,y0=0,y1=None,minh=26,rowgap=40,pad=14):
  """Linhas de N quadros; o centro de cada quadro é o corpo principal (maior componente) daquela coluna."""
  a,fg=load(path);H,W=fg.shape;y1=y1 or H;fg[:y0]=0;fg[y1:]=0;l,C=comps(fg)
  C=[c for c in C if c['cx']>=xmin and c['w']<400 and not(c['w']>6*c['h'] and c['h']<10) and not(c['h']>6*c['w'] and c['w']<10)];big=sorted([c for c in C if c['h']>=minh],key=lambda c:c['cy']);rows=[]
  for c in big:
    if rows and c['cy']-rows[-1][-1]['cy']<rowgap:rows[-1].append(c)
    else:rows.append([c])
  out=[]
  for r in rows:
    if len(r)<N//2:continue
    ry0=max(0,min(c['y0'] for c in r)-pad);ry1=min(H,max(c['y1'] for c in r)+4)
    # 1º: centros pelas legendas escuras logo abaixo dos quadros
    lab=(a[ry1+1:ry1+40].max(-1)<80);lab[:,:int(xmin)]=0;col=lab.sum(0)>0;segs=[];x=0
    while x<W:
      if col[x]:
        s0=x
        while x<W and (col[x] or col[x:x+10].any()):x+=1
        if x-s0>14:segs.append((s0+x)/2)
      x+=1
    if len(segs)==N:
      cen=segs;im=a.astype(np.uint8)[ry0:ry1].copy();st=(cen[-1]-cen[0])/(N-1)
      for c in C:
        if ry0<=c['cy']<=ry1 and c['w']>1.5*st:
          for i in range(N-1):
            m=int((cen[i]+cen[i+1])/2)
            if c['x0']<m-8 and c['x1']>m+8:im[:,m-1:m+1]=(0,255,0)
      Image.fromarray(im).save('/tmp/_ga.png')
      R=grid_sheet('/tmp/_ga.png',N,xmin=xmin,centers=cen,minh=5,rowgap=10**4);out.append(R[0] if R else []);continue
    band=[c for c in C if ry0<=c['cy']<=ry1 and c['n']>=30]
    lo=min(c['cx'] for c in band);hi=max(c['cx'] for c in band);step=(hi-lo)/max(1,N-1);cen=[]
    for c in sorted(band,key=lambda c:-c['n']):
      if all(abs(c['cx']-x)>step*.55 for x in cen):cen.append(c['cx'])
      if len(cen)==N:break
    cen.sort()
    while len(cen)<N:
      g=[(cen[i+1]-cen[i],i) for i in range(len(cen)-1)];d,i=max(g) if g else (0,0)
      if d>1.5*step:cen.insert(i+1,cen[i]+step)
      elif cen[-1]+step<=W:cen.append(cen[-1]+step)
      else:break
    cen.sort();Image.fromarray(a.astype(np.uint8)).crop((0,ry0,W,ry1)).save('/tmp/_ga.png')
    R=grid_sheet('/tmp/_ga.png',len(cen),xmin=xmin,centers=cen,minh=5,rowgap=10**4)
    out.append(R[0] if R else [])
  return out
def band_items2(path,y0,y1,xmin=0,xgap=10,minw=8):
  """Como band_items, mas sem o texto escuro das legendas (usa load com detext)."""
  a,fg=load(path);fg=fg.copy();fg[:y0]=0;fg[y1:]=0;fg[:,:xmin]=0
  colsum=fg[y0:y1].sum(0)>0;segs=[];x=0;W=len(colsum)
  while x<W:
    if colsum[x]:
      s=x
      while x<W and (colsum[x] or (x+xgap<W and colsum[x:x+xgap].any())):x+=1
      if x-s>=minw:segs.append((s,x))
    x+=1
  l,k=nd.label(fg,structure=np.ones((3,3)));out=[]
  for s,e in segs:
    ids=[i for i in np.unique(l[y0:y1,s:e]) if i];out.append(crop(a,l,ids,(s,y0,e,y1)))
  return out
