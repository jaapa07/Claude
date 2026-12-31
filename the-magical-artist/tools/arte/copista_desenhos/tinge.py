import cv2, numpy as np
from scipy import ndimage as nd
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
o=cv2.imread('kellan_corte.png',-1); a=o[...,3]; d=o[...,:3]; d=cv2.edgePreservingFilter(d,flags=1,sigma_s=9,sigma_r=.18)
lab=cv2.cvtColor(d.astype(np.float32)/255,cv2.COLOR_BGR2LAB); L,A,B=[lab[...,i] for i in range(3)]; yy,xx=np.mgrid[0:1216,0:832]
azul=ss(6,0,A)*ss(8,0,B)*ss(2,-6,B+A*.3)*(yy>190)                      # o casaco azul-esverdeado
azul=cv2.GaussianBlur(cv2.morphologyEx(azul.astype(np.float32),cv2.MORPH_CLOSE,np.ones((5,5))),(0,0),1.2)*(yy>185)
saia=ss(2,8,A)*ss(-4,-10,B)*(yy>190)*(1-azul)
cab=((yy<205)&(B<4)&(L<62)).astype(np.float32); cab=cv2.GaussianBlur(cab,(0,0),1)
def cor(m,l0,l1,a,b,g=1.):                                             # leva a luz da peça para a faixa nova
    global L,A,B
    p,q=np.percentile(L[(m>.6)&(o[...,3]>200)],[3,97]); t=np.clip((L-p)/(q-p),0,1)**g; n=l0+(l1-l0)*(.55*t+.45*ss(.25,.75,t)); L=L*(1-m)+n*m; A=A*(1-m)+(a[0]+(a[1]-a[0])*t)*m; B=B*(1-m)+(b[0]+(b[1]-b[0])*t)*m
cor(azul,8,38,(12,26),(-18,-36),1.1); cor(saia,14,54,(10,22),(-16,-27)); cor(cab,7,46,(9,7),(-18,-28),1.1); gola=((yy>180)&(yy<215)&(xx>455)&(B<-4)&(A<14)).astype(np.float32); cor(gola,12,30,(20,30),(-26,-36))
r=cv2.cvtColor(np.dstack([L,A,B]).astype(np.float32),cv2.COLOR_LAB2BGR); r=np.clip(r,0,1); s=r+.6*(r-cv2.GaussianBlur(r,(0,0),1.5)); s=np.clip((s-.5)*1.06+.5,0,1)
cv2.imwrite('kellan_cor.png',np.dstack([(s*255).astype(np.uint8),a]))
f=a[...,None]/255.; v=lambda i:(i[...,:3]*f+200*(1-f)).astype(np.uint8); cv2.imwrite('t.jpg',np.hstack([v(o),v(cv2.imread('kellan_cor.png',-1)),cv2.imread(S+'copB_32.png') if (S:='../sdxl/saida/') else 0]))
