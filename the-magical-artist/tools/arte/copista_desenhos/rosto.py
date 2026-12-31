"""Rosto do Kellan: o retrato aprovado, sem os riscos soltos, com a íris que faltava e o olhar mais manso."""
import cv2, numpy as np
Z=4; X0,Y0=720,1080; o=cv2.imread('kcab_corte.png',-1); im=cv2.resize(o,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC); d=im[...,:3].copy(); al=im[...,3]
P=lambda l:np.array([(x+X0,y+Y0) for x,y in l],np.int32)
m=np.zeros(d.shape[:2],np.uint8)
for l,w in (([(530,0),(505,40),(470,75),(450,90),(415,150),(420,190),(440,225)],16),([(585,0),(560,70),(510,160)],14),([(270,60),(300,140),(340,170)],14),([(290,80),(345,100)],12),([(275,150),(320,230)],14),([(160,410),(195,460),(210,495)],22),([(170,395),(185,430)],24),([(240,400),(205,470)],18),([(760,540),(785,545),(770,560)],22),([(480,495),(500,487),(520,500),(525,520)],14),([(350,690),(360,690)],20),([(630,645),(636,645)],24),([(500,800),(550,800)],26)): cv2.polylines(m,[P(l)],False,255,w)
d=cv2.inpaint(d,m,9,cv2.INPAINT_TELEA)
def macio(l,s): k=np.zeros(d.shape[:2],np.float32); cv2.fillPoly(k,[P(l)],1.); return cv2.GaussianBlur(k,(0,0),s)[...,None]
def mistura(k,cor): global d; d=np.clip(d*(1-k)+np.array(cor[::-1],float)*k,0,255).astype(np.uint8)
pele=(232,212,196)
mistura(macio([(130,360),(250,350),(330,330),(330,370),(230,410),(150,400)],16)*.72,pele); mistura(macio([(500,300),(640,310),(650,350),(560,370),(500,330)],16)*.65,pele); mistura(macio([(440,250),(520,250),(520,300),(470,290)],14)*.35,pele)
# olho esquerdo: branco limpo e íris; direito: o mesmo olhar
def olho(branco,c,r):
    global d
    k=np.zeros(d.shape[:2],np.float32); cv2.fillPoly(k,[P(branco)],1.,cv2.LINE_AA); g=np.zeros_like(d); g[:]=(206,208,222); cx,cy=c[0]+X0,c[1]+Y0
    yy,xx=np.mgrid[0:d.shape[0],0:d.shape[1]]; q=np.hypot(xx-cx,(yy-cy)*.92)/r; t=np.clip((yy-cy)/r*.5+.5,0,1)[...,None]; ir=np.array((120,52,74))*(1-t)+np.array((226,150,176))*t; f=lambda a,b:np.clip((q-a)/(b-a),0,1)[...,None]
    g=g*f(.97,1.03)+(1-f(.97,1.03))*(ir*(1-f(.84,.95))+np.array((58,24,40))*f(.84,.95)); g=g*f(.40,.48)+(1-f(.40,.48))*np.array((48,18,30)); b=np.hypot(xx-cx+r*.34,yy-cy+r*.30)/(r*.24); b=np.clip((1.1-b)/.2,0,1)[...,None]; g=g*(1-b)+255*b
    topo=min(y for _,y in branco)+Y0; so=np.clip(1-(yy-topo)/20,0,1)[...,None]*.45; g=g*(1-so)+np.array((90,44,60))*so; k=cv2.GaussianBlur(k,(0,0),1.2)[...,None]; d=(d*(1-k)+g*k).astype(np.uint8)
olho([(118,290),(150,284),(200,280),(245,286),(268,300),(248,320),(205,338),(165,334),(135,316)],(196,303),33)
olho([(545,258),(580,240),(620,228),(660,212),(700,200),(712,212),(695,238),(655,258),(610,268),(570,268)],(622,240),32)
# a mecha que passa na frente do olho direito
a=np.array([(628,150),(640,200),(650,250),(650,300),(640,360),(634,420)],float); t=np.linspace(0,1,80); xs,ys=[np.polyval(np.polyfit(np.linspace(0,1,6),a[:,i],3),t) for i in (0,1)]; w=7*np.sin(np.pi*np.clip(t*.9+.1,0,1))**.7+1
cv2.fillPoly(d,[P(list(zip(xs-w,ys))+list(zip((xs+w)[::-1],ys[::-1])))],(80,46,46),cv2.LINE_AA)
mistura(macio([(165,385),(255,385),(245,500),(200,520),(165,470)],12)*.85,(222,198,180))
mistura(macio([(270,50),(350,90),(350,185),(300,220),(260,150)],9)*.7,(236,222,204)); mistura(macio([(410,90),(480,60),(500,20),(560,20),(530,140),(440,235),(410,200)],10)*.7,(236,222,204))
d=cv2.bilateralFilter(d,7,18,7); cv2.imwrite('kcab_cor.png',np.dstack([d,al])); cv2.imwrite('t.png',d[1000:1960,640:1720])
