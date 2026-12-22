"""Texturas do parque: <origem 1k> <destino>. Poly Haven (CC0) + mosaico, palha e folhagem desenhados aqui."""
import sys,os,glob,json,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
S,D=sys.argv[1:3]; os.makedirs(D,exist_ok=True); rng=np.random.default_rng(3); r=rng.random
M=dict(deck=dict(tex='coral_stone_wall',tint=[1.28,1.2,1.08]),pool=dict(tex='mosaico'),coping=dict(tex='large_sandstone_blocks_01',tint=[1.45,1.35,1.3]),sand=dict(tex='coast_sand_01',tint=[1.9,1.7,1.45]),grass=dict(tex='grass_ground',tint=[.62,1.18,.42]),rock=dict(tex='marble_cliff_03',tint=[.85,.8,.74]),wood=dict(tex='hinoki_planks',tint=[.85,.8,.75]),dark=dict(tex='brown_planks_05',tint=[.42,.30,.2]),thatch=dict(tex='palha'),white=dict(color=[.78,.77,.74],rough=.6),steel=dict(color=[.62,.64,.66],rough=.35,metal=.9),
 blue=dict(color=[.02,.20,.55],rough=.18),yellow=dict(color=[.80,.48,.02],rough=.18),red=dict(color=[.66,.05,.03],rough=.18),green=dict(color=[.05,.42,.14],rough=.18),orange=dict(color=[.80,.22,.02],rough=.18),bark=dict(tex='bark_brown_02',tint=[1.3,1.15,1]),glass=dict(color=[.7,.85,.9],rough=.05))
sv=lambda a,n,q=88:Image.fromarray(np.clip(a,0,255).astype('u1')).save(f'{D}/{n}.webp',quality=q,method=5)
def nrm(h,k): dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k; n=np.dstack([-dx,dy,np.ones_like(h)]); return (n/np.linalg.norm(n,axis=2,keepdims=True)*.5+.5)*255
for t in sorted({m['tex'] for m in M.values() if 'tex' in m}-{'mosaico','palha'}):
    f=lambda k:Image.open(glob.glob(f'{S}/{t}__{k}.*')[0]); f('baseColor').convert('RGB').save(f'{D}/{t}_c.webp',quality=88,method=5); f('normalOpenGL').convert('RGB').save(f'{D}/{t}_n.webp',quality=90,method=5); q=np.array(f('roughness').convert('L')); sv(np.dstack([q*0+255,q,q*0]),t+'_r',82)
# mosaico: 32x32 pastilhas, tons de água
N=1024;c=32;y,x=np.mgrid[0:N,0:N];i,j=y//c,x//c;k=r((32,32));b=np.array([[196,228,226],[150,212,216],[110,192,206],[214,236,230],[70,164,192]])[rng.choice(5,(32,32),p=[.34,.28,.16,.16,.06])]*(.93+.12*k[...,None]);e=np.minimum(np.minimum(x%c,c-1-x%c),np.minimum(y%c,c-1-y%c)).astype(float);g=np.clip((e-1.2)/1.6,0,1);a=b[i,j]*(.97+.05*r((N,N,1)));a=a*g[...,None]+np.array([206,214,208])*(1-g[...,None]);sv(a,'mosaico_c',90)
tx=(r((32,32))-.5)*.10;ty=(r((32,32))-.5)*.10;n=nrm(np.clip(e/4,0,1),1.2)/127.5-1;n[...,0]+=tx[i,j]*g;n[...,1]+=ty[i,j]*g;n/=np.linalg.norm(n,axis=2,keepdims=True);sv((n*.5+.5)*255,'mosaico_n',92);sv(np.dstack([200+55*g,40+190*(1-g),g*0]),'mosaico_r')
# palha de piaçava
h=np.zeros((N,N));im=np.zeros((N,N,3));
for l in range(5):
    q=Image.fromarray((r((8,N))*255).astype('u1')).resize((N,N),3);q=np.array(q)/255.;h=np.maximum(h,q*(.5+.5*r()))
lay=(y%256)/256;h=h*(.6+.4*lay);sv(np.array([188,150,98])*(.30+.95*h[...,None])*(.55+.6*lay[...,None])*(.85+.3*np.array(Image.fromarray((r((6,40))*255).astype('u1')).resize((N,N),3))[...,None]/255.),'palha_c');sv(nrm(h,5),'palha_n',90);sv(np.dstack([140+115*lay,h*0+225,h*0]),'palha_r')
# folhagem: atlas 2x2 (fronde de palmeira | folha de bananeira | ramo miúdo | capim) cor+alfa e normal
A=Image.new('RGBA',(2048,2048),(60,92,30,0));SS=2
def cell(k,f):
    im=Image.new('RGBA',(1024*SS,1024*SS),(62,94,32,0)); f(ImageDraw.Draw(im),1024*SS)
    if k==1: m=Image.new('RGBA',im.size,(0,0,0,0)); leaf(ImageDraw.Draw(m),1024,2048*.99,-math.pi/2,2048*.97,2048*.20,[9,9,9]); q=np.array(im); q[np.array(m)[...,3]==0]=(92,142,42,0); im=Image.fromarray(q)
    A.paste(im.resize((1024,1024),Image.LANCZOS),(k%2*1024,k//2*1024))
def leaf(d,x,y,a,L,w,col,bend=.0,vein=None):
    pts=[];pr=[];p=[x,y];an=a;n=12
    for i in range(n+1):
        t=i/n;ww=w*math.sin(math.pi*min(1,t*.92+.08))**.8*(1-t*.35);pts.append((p[0]-math.sin(an)*ww,p[1]+math.cos(an)*ww));pr.append((p[0]+math.sin(an)*ww,p[1]-math.cos(an)*ww));q=p[:];p[0]+=math.cos(an)*L/n;p[1]+=math.sin(an)*L/n;an+=bend/n
        if i<n: pass
    mid=[((u[0]+v[0])/2,(u[1]+v[1])/2) for u,v in zip(pts,pr)];d.polygon(pts+mid[::-1],fill=(*col,255));d.polygon(pr+mid[::-1],fill=(*[int(c*.82) for c in col],255));d.line(mid,fill=(*(vein or [int(min(255,c*1.25)) for c in col]),255),width=max(1,int(w*.10)))
def G(s=1.): t=r();return [int(v) for v in np.clip(np.array([66+46*t,104+34*t,30+8*t])*s,0,255)]
def fronde(d,s):   # base embaixo (y=s), ponta em cima
    for i in range(52):
        t=i/52;y=s*(.985-.95*t);L=s*.48*math.sin(math.pi*(.13+.80*t))**.7
        for z in(-1,1): a=-math.pi/2+z*(1.18-.72*t+.16*(r()-.5));leaf(d,s/2,y+s*.006*(r()-.5),a,L*(.80+.25*r()),s*.0060,G(.66+.5*t),z*(.35+.5*r()))
    d.polygon([(s*.487,s),(s*.513,s),(s*.502,s*.03),(s*.498,s*.03)],fill=(140,142,66,255))
def banana(d,s):
    leaf(d,s/2,s*.99,-math.pi/2,s*.97,s*.20,[92,142,42],0,(170,190,96))
    for i in range(80):
        y=s*(.95-.88*i/80)
        for z in(-1,1): d.line([(s/2,y),(s/2+z*s*.21,y-s*.07)],fill=(*[int(c) for c in(80+14*r(),126+16*r(),36)],255),width=int(s*.0035))
    for i in range(9): y=s*(.2+.7*r());z=1 if r()<.5 else -1;d.polygon([(s/2+z*s*.24,y-s*.10),(s/2+z*s*.24,y-s*.085),(s/2+z*s*.05,y+s*.004)],fill=(0,0,0,0))
def ramo(d,s):
    for q in range(26):
        a=-math.pi/2+(r()-.5)*2.6;L=s*(.2+.27*r());x0,y0=s*.5,s*.62;x1,y1=x0+math.cos(a)*L,y0+math.sin(a)*L*1.1;d.line([(x0,y0),(x1,y1)],fill=(70,60,34,255),width=int(s*.004))
        for i in range(13): t=.15+.85*i/13;leaf(d,x0+(x1-x0)*t,y0+(y1-y0)*t,a+(1 if i%2 else -1)*(.5+.6*r()),s*(.07+.05*r()),s*.019,G(.6+.6*r()),(r()-.5)*.5)
def capim(d,s):
    for i in range(130): x=s*(.06+.88*r());leaf(d,x,s,-math.pi/2+(r()-.5)*.7,s*(.35+.6*r()),s*.0065,[int(v) for v in np.array([84,122,38])*(.55+.6*r())],(r()-.5)*1.1)
for k,f in enumerate((fronde,banana,ramo,capim)): cell(k,f)
a=np.array(A).astype(float);A.save(D+'/folhas_c.webp',quality=88,alpha_quality=92,method=5);l=np.array(Image.fromarray(a[...,:3].mean(2).astype('u1')).filter(ImageFilter.GaussianBlur(1.2)))/255.;sv(nrm(l,3.2),'folhas_n',86)
json.dump(M,open(D+'/mats.json','w'))
