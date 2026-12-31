"""Cores finais dos desenhos novos, no tamanho 4x: olhos violeta, cabelo azul da noite e casaco roxo no Kellan; olhos acesos no Copiador."""
import cv2, numpy as np
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def macia(sh,l,s,x0,y0): k=np.zeros(sh[:2],np.float32); cv2.fillPoly(k,[np.array([(x+x0,y+y0) for x,y in l],np.int32)],1.,cv2.LINE_AA); return cv2.GaussianBlur(k,(0,0),s)[...,None] if s else k[...,None]
o=cv2.imread('kellan2_4x.png',-1); d=o[...,:3].astype(np.float32); H,W=d.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X0,Y0=1340,0
def cor(k,c): global d; d=d*(1-k)+np.array(c[::-1],np.float32)*k
pele=(238,204,192); m=lambda l,s:macia(d.shape,l,s,X0,Y0)
cor(m([(303,470),(330,468),(332,500),(306,500)],5),(232,196,186)); cor(m([(352,560),(380,562),(378,590),(354,590)],5),(226,186,176)); cor(m([(240,428),(300,432),(330,470),(320,500),(270,505),(240,480)],9)*.75,pele); cor(m([(400,440),(490,425),(500,470),(470,492),(415,486)],9)*.75,pele)
def olho(branco,cx,cy,r,cilio):
    k=m(branco,1.2); g=np.empty_like(d); g[:]=(238,232,238); cx+=X0; q=np.hypot(xx-cx,(yy-cy)*.9)/r; t=np.clip((yy-cy)/r*.5+.5,0,1)[...,None]; ir=np.array((150,50,84))*(1-t)+np.array((250,150,190))*t; f=lambda a,b:np.clip((q-a)/(b-a),0,1)[...,None]
    g=g*f(.96,1.03)+(1-f(.96,1.03))*(ir*(1-f(.82,.95))+np.array((70,24,40))*f(.82,.95)); g=g*f(.38,.47)+(1-f(.38,.47))*np.array((52,16,28))
    b=np.clip((1.1-np.hypot(xx-cx+r*.32,yy-cy+r*.34)/(r*.27))/.2,0,1)[...,None]; g=g*(1-b)+255*b; so=np.clip(1-(yy-min(y for _,y in branco))/16,0,1)[...,None]*.5; g=g*(1-so)+np.array((110,50,70))*so
    global_d(d*(1-k)+g*k)
    for i in range(len(cilio)-1): cv2.line(d,tuple(int(a+b) for a,b in zip(cilio[i],(X0,0))),tuple(int(a+b) for a,b in zip(cilio[i+1],(X0,0))),(44,22,30),9 if i<len(cilio)-2 else 6,cv2.LINE_AA)
def global_d(v): global d; d=np.ascontiguousarray(v.astype(np.float32))
olho([(238,462),(252,449),(278,443),(302,449),(318,468),(306,484),(282,492),(256,486)],280,467,23,[(232,464),(250,447),(278,440),(304,446),(322,466)]); olho([(406,470),(418,453),(444,443),(470,444),(490,458),(480,474),(452,484),(424,481)],447,464,23,[(402,472),(416,451),(444,440),(472,441),(494,458)])
# a mecha volta a passar na frente do olho
cv2.fillPoly(d,[np.array([(x+X0,y) for x,y in [(300,395),(330,400),(352,470),(338,474),(318,440),(309,470),(300,440)]],np.int32)],(46,34,34),cv2.LINE_AA)
lab=cv2.cvtColor(np.clip(d/255,0,1).astype(np.float32),cv2.COLOR_BGR2LAB); L,A,B=[lab[...,i] for i in range(3)]
cab=ss(860,760,yy)*ss(12,6,A)*ss(60,45,L)*ss(7,2,B); cab*=1-ss(620,660,yy)*ss(1,0,(xx<X0+260)|(xx>X0+510)); L+=cab*3; A+=cab*6; B-=cab*17
casaco=ss(640,700,yy)*ss(13,8,A)*ss(3,-1,B)*ss(58,46,L)*(1-cab); casaco*=1-((yy>4240)*1.); A+=casaco*17; B-=casaco*20; L+=casaco*1.5
ouro=ss(3,10,B)*ss(640,700,yy)*(np.hypot(A,B)>12)*ss(70,60,A*0+L*0+60); B+=ouro*8*(yy<3200); d=np.clip(cv2.cvtColor(np.dstack([L,A,B]),cv2.COLOR_LAB2BGR),0,1)*255
o=np.dstack([d,o[...,3]]).astype(np.uint8); cv2.imwrite('k2cab_cor.png',o[0:860,1340:2100]); cv2.imwrite('kellan2_cor.png',cv2.resize(o,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)); t1=o[0:1700,1040:2400,:3]
o=cv2.imread('copiador2_4x.png',-1); d=o[...,:3].astype(np.float32)
for x,y in ((1598,712),(1752,710)):
    a=[yy_[y-200:y+200,x-200:x+200] for yy_ in (yy,xx)] if False else None; Y,X=np.mgrid[0:d.shape[0],0:d.shape[1]].astype(np.float32); s=1 if x<1700 else -1; u=X-x; v=Y-y-s*u*.20; r=np.hypot(u/46,v/17)
    h=np.exp(-(r/2.)**2)[...,None]*.85; d=d*(1-h*.5)+np.array((240,60,150))*h*.75; c=np.clip(1.2-r,0,1)[...,None]; d=d*(1-c)+np.array((255,150,220))*c; c=np.clip((.6-r)*2.4,0,1)[...,None]; d=d*(1-c)+np.array((255,240,252))*c
o=np.dstack([np.clip(d,0,255),o[...,3]]).astype(np.uint8); cv2.imwrite('c2cab_cor.png',o[40:1320,1200:2160]); cv2.imwrite('copiador2_cor.png',cv2.resize(o,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)); t2=o[200:1900,1000:2360,:3]
cv2.imwrite('t.png',cv2.resize(np.hstack([t1,t2]),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
