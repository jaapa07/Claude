import cv2,numpy as np
for a,n,s,(x0,y0,x1,y1) in (('n2A_11','kellan2','k2cab',(335,0,525,215)),('n2D_12','copiador2','c2cab',(300,10,540,330))):
    al=cv2.imread(n+'_corte.png',-1); im=cv2.imread(a+'_4x.png'); g=cv2.resize(al[...,3],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC)
    if s=='c2cab':
        q=np.load('chifre.npy'); q4=cv2.resize(q.astype(np.uint8),None,fx=4,fy=4)>0; f=np.zeros_like(im); f[:,20:3328]=im[:,::-1][:,:3308]; im[q4]=f[q4]
    cv2.imwrite(n+'_4x.png',np.dstack([im,g])); c=np.dstack([im,g])[y0*4:y1*4,x0*4:x1*4].copy(); cv2.imwrite('../arte/tripo/'+s+'.png',c); cv2.imwrite(s+'_corte.png',c)
