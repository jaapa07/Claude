import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import glob
# pitch: 2.5cm/px. local coords x in[-36,36], y in [-14,97] (goal line y=-11, length 105)
R=40;W=72*R;H=111*R
L=Image.new('L',(W,H),0);d=ImageDraw.Draw(L);t=.06
X=lambda x:(x+36)*R
Y=lambda y:(y+14)*R
def box(x0,y0,x1,y1):
    for a in[(x0,y0,x1,y0),(x0,y1,x1,y1),(x0,y0,x0,y1),(x1,y0,x1,y1)]:
        d.rectangle([X(min(a[0],a[2])-t),Y(min(a[1],a[3])-t),X(max(a[0],a[2])+t),Y(max(a[1],a[3])+t)],fill=255)
def circ(x,y,r,a0=0,a1=360): d.arc([X(x-r-t),Y(y-r-t),X(x+r+t),Y(y+r+t)],a0,a1,fill=255,width=int(2*t*R))
def dot(x,y,r=.12): d.ellipse([X(x-r),Y(y-r),X(x+r),Y(y+r)],fill=255)
g0,g1=-11,94
box(-34,g0,34,g1)
for g,s in((g0,1),(g1,-1)):
    box(-20.16,g,20.16,g+16.5*s); box(-9.16,g,9.16,g+5.5*s); dot(0,g+11*s)
circ(0,0,9.15,37,143); circ(0,83,9.15,217,323)
d.rectangle([X(-34),Y(41.5-t),X(34),Y(41.5+t)],fill=255); circ(0,41.5,9.15); dot(0,41.5)
rng=np.random.default_rng(1)
l=np.asarray(L.filter(ImageFilter.GaussianBlur(.7)),float)/255
def noise(s): 
    a=Image.fromarray((rng.random((int(H/s)+2,int(W/s)+2))*255).astype('u1')).resize((W,H),Image.BICUBIC); return np.asarray(a,float)/255
l*=np.clip(.72+.5*noise(5),0,1)
yy=(np.arange(H)/R-14+11)/5.25; st=np.clip(np.sin(yy*np.pi)*14,-1,1)*.5+.5; st=np.repeat(st[:,None],W,1)
n=.5*noise(60)+.3*noise(14)+.2*noise(4)
wear=np.zeros((H,W)); 
gy,gx=np.mgrid[0:H,0:W]; gx=gx/R-36; gy=gy/R-14
for (cx,cy,rx,ry,a) in((0,.3,.55,.8,.6),(0,-10.2,2.2,.8,.5)): wear=np.maximum(wear,a*np.exp(-((gx-cx)/rx)**2-((gy-cy)/ry)**2))
wear=np.clip(wear*(noise(6)*1.6),0,1)
# R=line, G=stripe*.5+noise*.5 , B=wear ; image row 0 = y min -> flip so v up
im=np.stack([l,st*.6+n*.4,wear],-1); Image.fromarray((im[::-1]*255).astype('u1')).save('tex/pitch.png')
# LED boards
ff='/home/user/Claude/story/engine/vendor/fonts/'
import subprocess,os
f=[x for x in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in x]; print(f[:5])
font=ImageFont.truetype(f[0],84)
im=Image.new('RGB',(4096,128));d=ImageDraw.Draw(im);x=0
for s,bg,fg in [('ARENA 26',(6,40,150),(255,255,255)),('FUTEBOL É ARTE',(250,200,0),(10,50,30)),('VAI PRA CIMA!',(0,120,60),(255,255,255)),('NOITE DE DECISÃO',(200,20,30),(255,255,255)),('#CAMISA7',(10,10,14),(255,210,0))]*1:
    w=4096//5+1; d.rectangle([x,0,x+w,128],fill=bg); tw=d.textlength(s,font=font); 
    k=ImageFont.truetype(f[0],int(84*min(1,(w-60)/tw))); d.text((x+w/2,64),s,font=k,fill=fg,anchor='mm'); x+=w
im.save('tex/led.png')
# ball: truncated icosahedron, equirect color + height
p=(1+5**.5)/2; V=np.array([v for a in(-1,1) for b in(-p,p) for v in((0,a,b),(a,b,0),(b,0,a))]); V=V/np.linalg.norm(V[0])
from itertools import combinations
e=min(np.linalg.norm(a-b) for a,b in combinations(V,2))
C=[a+b+c for a,b,c in combinations(V,3) if max(np.linalg.norm(a-b),np.linalg.norm(b-c),np.linalg.norm(a-c))<e*1.01]; C=np.array([c/np.linalg.norm(c) for c in C]); assert len(C)==20
BW,BH=3072,1536
u=(np.arange(BW)+.5)/BW*2*np.pi-np.pi; v=np.pi/2-(np.arange(BH)+.5)/BH*np.pi
P=np.stack([np.cos(v)[:,None]*np.cos(u)[None],np.cos(v)[:,None]*np.sin(u)[None],np.repeat(np.sin(v)[:,None],BW,1)],-1)
# face planes distances from truncated icosahedron
rp=.9393; rh=.9149   # normalized plane distances (circumradius 1)
D=np.concatenate([(P@V.T)/rp,(P@C.T)/rh],-1); s=np.partition(D,-2,-1); gap=s[...,-1]-s[...,-2]; idx=D.argmax(-1)
seam=np.exp(-(gap/.012)**2); pent=idx<12
col=np.where(pent[...,None],[.012,.013,.02],[.80,.80,.78]); col=col*(1-.75*seam[...,None])
grain=rng.random((BH,BW)); 
Image.fromarray((np.clip(col,0,1)**(1/2.2)*255).astype('u1')).save('tex/ball.png')
h=np.clip(1-np.exp(-(gap/.03)**2),0,1); np.save('tex/ballh.npy',h.astype('f4')); Image.fromarray((h*235+grain*20).astype('u1')).save('tex/ballh.png')
