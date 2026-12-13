# Pack 20: extrai ícones de folhas com fundo claro e NPCs de painel escuro
import numpy as np, json, sys
from PIL import Image
from scipy import ndimage as nd
def light_sheet(path,minarea=500):
  a=np.asarray(Image.open(path).convert('RGB')).astype(int)
  mx=a.max(-1);mn=a.min(-1);bgc=(mn>212)&(mx-mn<26)
  lab,n=nd.label(bgc);border=set(lab[0,:])|set(lab[-1,:])|set(lab[:,0])|set(lab[:,-1]);border.discard(0)
  bg=np.isin(lab,list(border))
  fg=~bg;fg=nd.binary_opening(fg,iterations=1)
  fgd=nd.binary_dilation(fg,iterations=3)
  lab2,n2=nd.label(fgd);objs=[]
  for i,sl in enumerate(nd.find_objects(lab2)):
    ys,xs=sl;h=ys.stop-ys.start;w=xs.stop-xs.start
    if h*w<minarea:continue
    m=(lab2[sl]==i+1)&fg[sl]
    rgba=np.zeros((h,w,4),np.uint8);rgba[...,:3]=a[sl];rgba[...,3]=np.where(m,255,0)
    # suaviza: remove halo claro na borda
    objs.append(dict(x=xs.start,y=ys.start,w=w,h=h,im=Image.fromarray(rgba)))
  # agrupa em linhas
  objs.sort(key=lambda o:o['y']+o['h']/2);rows=[]
  for o in objs:
    cy=o['y']+o['h']/2
    if rows and abs(cy-rows[-1][0])<40:rows[-1][1].append(o);rows[-1][0]=np.mean([q['y']+q['h']/2 for q in rows[-1][1]])
    else:rows.append([cy,[o]])
  return [sorted(r[1],key=lambda o:o['x']) for r in rows]
if __name__=='__main__':
  rows=light_sheet(sys.argv[1])
  for i,r in enumerate(rows):print(i,len(r),[(o['x'],o['y'],o['w'],o['h']) for o in r][:14])

def band_items(path,y0,y1,minpx=40,gap=18):
  a=np.asarray(Image.open(path).convert('RGB')).astype(int)
  mx=a.max(-1);mn=a.min(-1);bgc=(mn>212)&(mx-mn<26)
  lab,n=nd.label(bgc);border=set(lab[0,:])|set(lab[-1,:])|set(lab[:,0])|set(lab[:,-1]);border.discard(0)
  fg=~np.isin(lab,list(border));fg=nd.binary_opening(fg,iterations=1)
  B=fg[y0:y1];l,k=nd.label(B,structure=np.ones((3,3)))
  comps=[]
  for i,sl in enumerate(nd.find_objects(l)):
    m=(l[sl]==i+1);
    if m.sum()<minpx:continue
    comps.append([sl[1].start,sl[1].stop,sl[0].start,sl[0].stop,i+1])
  comps.sort();groups=[]
  for c in comps:
    if groups and c[0]<groups[-1][1]-gap*0+ (0) and c[0]<groups[-1][1]+2:groups[-1][1]=max(groups[-1][1],c[1]);groups[-1][2]=min(groups[-1][2],c[2]);groups[-1][3]=max(groups[-1][3],c[3]);groups[-1][4].append(c[4])
    else:groups.append([c[0],c[1],c[2],c[3],[c[4]]])
  out=[]
  for x0,x1,ya,yb,ids in groups:
    m=np.isin(l[ya:yb,x0:x1],ids)
    if m.sum()<800:continue
    rgba=np.zeros((yb-ya,x1-x0,4),np.uint8);rgba[...,:3]=a[y0+ya:y0+yb,x0:x1];rgba[...,3]=np.where(m,255,0)
    out.append(Image.fromarray(rgba))
  return out

def sheet_comps(path,minpx=40):
  a=np.asarray(Image.open(path).convert('RGB')).astype(int)
  mx=a.max(-1);mn=a.min(-1);bgc=(mn>212)&(mx-mn<26)
  lab,n=nd.label(bgc);border=set(lab[0,:])|set(lab[-1,:])|set(lab[:,0])|set(lab[:,-1]);border.discard(0)
  fg=~np.isin(lab,list(border));fg=nd.binary_opening(fg,iterations=1)
  l,k=nd.label(fg,structure=np.ones((3,3)));C=[]
  for i,sl in enumerate(nd.find_objects(l)):
    m=(l[sl]==i+1);s=m.sum()
    if s<minpx:continue
    ys,xs=np.nonzero(m);C.append(dict(id=i+1,x0=sl[1].start,x1=sl[1].stop,y0=sl[0].start,y1=sl[0].stop,cy=sl[0].start+ys.mean(),cx=sl[1].start+xs.mean(),n=s))
  return a,l,C
def band2(a,l,C,y0,y1,gap=6,minn=800):
  cs=sorted([c for c in C if y0<=c['cy']<y1],key=lambda c:c['x0']);G=[]
  for c in cs:
    if G and c['x0']<G[-1]['x1']+gap and c['n']<1500 or (G and c['x0']<G[-1]['x1']-10):g=G[-1];g['x1']=max(g['x1'],c['x1']);g['y0']=min(g['y0'],c['y0']);g['y1']=max(g['y1'],c['y1']);g['ids'].append(c['id']);g['n']+=c['n']
    else:G.append(dict(x0=c['x0'],x1=c['x1'],y0=c['y0'],y1=c['y1'],ids=[c['id']],n=c['n']))
  out=[]
  for g in G:
    if g['n']<minn:continue
    m=np.isin(l[g['y0']:g['y1'],g['x0']:g['x1']],g['ids'])
    rgba=np.zeros(m.shape+(4,),np.uint8);rgba[...,:3]=a[g['y0']:g['y1'],g['x0']:g['x1']];rgba[...,3]=np.where(m,255,0);out.append(Image.fromarray(rgba))
  return out

NPCN=[['prefeito','guarda','ferreiro','armeiro','alquimista','curandeira','mercador','taberneiro','cozinheira','pescador'],
 ['agricultor','lenhador','minerador','carpinteiro','costureira','joalheiro','sabio','mago','sacerdote','monge'],
 ['cacador','explorador','mensageiro','estudante','inventor','cartografo','barqueiro','chefe_guilda','cacadora','druida'],
 ['bardo','ladrao','informante','merc_raro','arcanista','merc_negro','oraculo','viajante','anciao','crianca']]
def npcs(path):
  a=np.asarray(Image.open(path).convert('RGB')).astype(int);bg=np.array([11,17,27]);out={}
  XC=[52,125,200,272,345,417,490,565,640,710];YT=[0,75,152,227]
  for r,yt in enumerate(YT):
    for c,xc in enumerate(XC):
      x0=775+xc-38;y0=120+yt-10;x1=x0+76;y1=120+yt+56
      A=a[y0:y1,x0:x1];d=np.abs(A-bg).sum(-1);fg=d>70
      l,k=nd.label(fg,structure=np.ones((3,3)));keep=np.zeros_like(fg)
      objs=nd.find_objects(l);sizes=[(l[s]==i+1).sum() if (s[0].stop-s[0].start)>5 and not ((s[1].stop-s[1].start)>40 and (s[0].stop-s[0].start)<16) else 0 for i,s in enumerate(objs)]
      if not sizes:continue
      big=int(np.argmax(sizes));bs=objs[big]
      for i,s in enumerate(objs):
        if sizes[i]<6:continue
        if s[0].start<3 and r==0:continue
        # perto do corpo principal
        if s[0].stop>=bs[0].start-4 and s[0].start<=bs[0].stop+2 and s[1].stop>=bs[1].start-6 and s[1].start<=bs[1].stop+6:keep|=(l==i+1)
      ys,xs=np.nonzero(keep);m=keep[ys.min():ys.max()+1,xs.min():xs.max()+1]
      rgba=np.zeros(m.shape+(4,),np.uint8);rgba[...,:3]=A[ys.min():ys.max()+1,xs.min():xs.max()+1];rgba[...,3]=np.where(m,255,0)
      out[NPCN[r][c]]=Image.fromarray(rgba)
  return out
