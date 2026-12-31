"""Recorta os desenhos novos (Kellan 1 e Copiador A) do fundo."""
import cv2, numpy as np
S='../sdxl/saida/'
K=[(440,10),(470,30),(492,75),(510,76),(495,110),(482,150),(472,168),(520,200),(562,240),(592,300),(612,360),(642,450),(676,535),(652,600),(627,668),(604,692),(570,692),(556,672),(560,700),(546,740),(585,810),(592,860),(602,960),(644,1062),(612,1032),(550,972),(526,905),(521,960),(517,1096),(492,1106),(492,1130),(510,1195),(492,1215),(455,1215),(442,1180),(444,1130),(448,1102),(428,1092),(423,960),(424,850),(413,900),(412,1000),(412,1050),(400,1062),(414,1095),(412,1140),(350,1177),(305,1180),(300,1160),(338,1120),(360,1095),(360,1066),(333,1050),(326,950),(328,880),(318,835),(290,890),(230,960),(120,1062),(104,1050),(160,960),(210,900),(260,800),(290,720),(298,676),(280,676),(262,640),(225,602),(188,555),(188,540),(228,480),(250,400),(290,320),(295,270),(330,215),(385,180),(390,160),(376,130),(348,100),(362,80),(372,45),(410,22)]
M=[(370,140),(340,95),(350,40),(400,8),(440,8),(480,20),(500,80),(486,140),(480,200),(550,200),(545,235),(590,285),(585,305),(612,385),(640,410),(648,470),(650,540),(700,555),(722,570),(718,630),(690,650),(680,680),(692,800),(700,930),(645,1085),(590,1060),(620,1090),(680,1110),(680,1150),(625,1175),(570,1190),(300,1175),(250,1155),(215,1190),(190,1140),(190,1110),(210,1080),(205,1000),(195,800),(180,700),(150,620),(135,570),(140,530),(150,505),(110,505),(100,480),(140,398),(185,430),(180,500),(210,500),(215,440),(250,400),(245,390),(280,310),(270,290),(315,245),(315,205),(350,190)]
def corta(arq,pol,saida,tira=(),sim=0,certo=(),chifre=0):
    im=cv2.imread(S+arq+'.png'); m=np.zeros(im.shape[:2],np.uint8); p=np.zeros_like(m); cv2.fillPoly(p,[np.array(pol)],1); m[p>0]=cv2.GC_PR_FGD
    if sim: m[cv2.erode(p,np.ones((sim,sim)))>0]=cv2.GC_FGD
    for l,w in certo: cv2.polylines(m,[np.array(l)],False,cv2.GC_FGD,w)
    for t in tira: cv2.fillPoly(m,[np.array(t)],cv2.GC_BGD)
    a,b=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(im,m,None,a,b,6,cv2.GC_INIT_WITH_MASK); al=((m==1)|(m==3)).astype(np.uint8); n,lb,st,_=cv2.connectedComponentsWithStats(al); al=np.isin(lb,[i for i in range(1,n) if st[i,4]>900]).astype(np.uint8)*255
    if sim:                                                    # o claro do chão entre a cauda e as pernas
        yy,xx=np.mgrid[0:im.shape[0],0:im.shape[1]]; claro=(im.min(2)>120)&(np.ptp(im.astype(int),axis=2)<34)&(yy>770)&((xx<316)|(xx>519)|((xx>398)&(xx<432)&(yy<1000))); al[cv2.dilate(claro.astype(np.uint8),np.ones((3,3)))>0]=0; i=im.astype(int); sobra=(xx>572)&(yy>255)&(yy<560)&((i.max(2)>98)|(i[...,2]>i[...,0]+12))&~((yy<350)&(xx<592)); al[cv2.dilate(sobra.astype(np.uint8),np.ones((3,3)))>0]=0; al=cv2.morphologyEx(al,cv2.MORPH_OPEN,np.ones((3,3)))
        n,lb,st,_=cv2.connectedComponentsWithStats((al>0).astype(np.uint8)); al=(lb==1+st[1:,4].argmax()).astype(np.uint8)*255
    if chifre: i=im.astype(int); yy,xx=np.mgrid[0:im.shape[0],0:im.shape[1]]; papel=(i[...,2]>i[...,0]+28)&(i[...,1]>105)&(yy>590)&((xx<300)|(xx>540))&~((xx>615)&(yy<700)); al[cv2.dilate(papel.astype(np.uint8),np.ones((3,3)))>0]=0
    if chifre:                                                 # o esquerdo é o direito espelhado, atrás do capuz
        h=np.zeros_like(al); cv2.fillPoly(h,[np.array([(446,18),(472,28),(496,78),(488,134),(462,140),(457,118),(470,95),(460,60)])],255); h=cv2.bitwise_and(h,al); e=np.zeros_like(h); ex=np.zeros_like(im); e[:,836-831:832]=h[:,::-1][:,:827]; ex[:,5:832]=im[:,::-1][:,:827]; q=(e>0)&(al==0); im=im.copy(); im[q]=ex[q]; al[q]=255; np.save('chifre.npy',q)
    al=cv2.GaussianBlur(al,(0,0),.8); cv2.imwrite(saida+'_corte.png',np.dstack([im,al])); f=al[...,None]/255.; return (im*f+np.array([80,200,80])*(1-f)).astype(np.uint8)
A=corta('n2A_11',K,'kellan2',sim=9)
B=corta('n2D_12',M,'copiador2',tira=[[(398,0),(444,0),(444,34),(398,34)],[(185,560),(196,560),(212,700),(208,700)]],certo=[([(420,100),(420,1130)],60),([(170,540),(215,860),(222,1130)],4),([(155,430),(150,470)],10),([(660,590),(680,600)],16),([(362,100),(372,60)],5),([(478,60),(486,100)],5),([(185,545),(200,540),(212,530)],12)],chifre=1)
cv2.imwrite('t.png',np.hstack([A,B]))
