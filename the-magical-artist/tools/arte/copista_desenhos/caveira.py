"""Rosto do Copiador: sem a mancha rosa e o azul da testa, e com os dois olhos acesos em violeta. Desenho em dobro."""
import cv2, numpy as np
o=cv2.imread('copiador_corte.png',-1); Z=2; im=cv2.resize(o,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC); d=im[...,:3].astype(np.float32); yy,xx=np.mgrid[0:d.shape[0],0:d.shape[1]].astype(np.float32); yy/=Z; xx/=Z
lab=cv2.cvtColor(d/255,cv2.COLOR_BGR2LAB); m=np.exp(-(((xx-420)/42)**2+((yy-180)/40)**2)**2); lab[...,1]=lab[...,1]*(1-m)+m*np.clip(lab[...,1],2,8); lab[...,2]=lab[...,2]*(1-m)+m*np.clip(lab[...,2],-14,6); d=np.clip(cv2.cvtColor(lab,cv2.COLOR_LAB2BGR),0,1)*255
for x,y,s in ((397,178.5,1),(442,178.5,-1)):
    X=(xx-x); Y=(yy-y)-s*X*.32; r=np.hypot(X/7.5,Y/3.0); h=np.exp(-(r/2.1)**2)[...,None]*.75; d=d*(1-h*.55)+np.array((235,70,150))*h*.8; c=np.clip(1.15-r,0,1)[...,None]; d=d*(1-c)+np.array((255,150,214))*c; c=np.clip(.55-r,0,1)[...,None]*2; c=np.clip(c,0,1); d=d*(1-c)+np.array((255,240,252))*c
cv2.imwrite('copiador_cor.png',np.dstack([np.clip(d,0,255),im[...,3]]).astype(np.uint8))
