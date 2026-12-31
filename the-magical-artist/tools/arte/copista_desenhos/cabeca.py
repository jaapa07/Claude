import cv2, numpy as np
im=cv2.imread('../sdxl/saida/copB_32.png'); m=np.full(im.shape[:2],cv2.GC_BGD,np.uint8)
fora=[(170,235),(140,160),(215,70),(330,10),(420,20),(470,45),(560,60),(600,95),(650,170),(655,260),(650,320),(590,360),(545,400),(560,470),(470,500),(370,500),(330,480),(250,410),(205,370),(150,290)]
cv2.fillPoly(m,[np.array(fora)],cv2.GC_PR_FGD); cv2.fillPoly(m,[np.array([(300,100),(500,100),(560,250),(520,330),(470,420),(420,460),(345,420),(320,330),(270,260)])],cv2.GC_FGD); cv2.fillPoly(m,[np.array([(395,430),(535,400),(545,440),(470,498),(390,498)])],cv2.GC_FGD)
cv2.circle(m,(630,120),32,0,-1)
b,f=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(im,m,None,b,f,8,cv2.GC_INIT_WITH_MASK); al=((m==1)|(m==3)).astype(np.uint8); q,lb,st,_=cv2.connectedComponentsWithStats(al); al=(lb==1+st[1:,4].argmax()).astype(np.uint8)*255
al=cv2.GaussianBlur(al,(0,0),.8); o=np.dstack([im,al])[0:505,120:670]; cv2.imwrite('kcab_corte.png',o); cv2.imwrite('../arte/tripo/kcab.png',o); a=o[...,3:]/255.; cv2.imwrite('t.jpg',np.hstack([o[...,:3],(o[...,:3]*a+np.array([80,200,80])*(1-a)).astype(np.uint8)]))
