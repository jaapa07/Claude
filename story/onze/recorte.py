import cv2,numpy as np,json,os
K=5376/1613
B={'a':dict(ouro=(15,40,300,550),brasa=(310,75,670,550),raio=(640,55,968,550),noite=(965,75,1285,550),selva=(1288,85,1585,550),
 ouro_c=(195,565,290,745),brasa_c=(500,565,612,745),raio_c=(815,565,922,745),noite_c=(1130,565,1255,745),selva_c=(1448,565,1562,745),
 ouro_f=(72,748,170,880),brasa_f=(378,748,488,880),raio_f=(696,748,795,880),noite_f=(1012,748,1112,880),selva_f=(1312,748,1426,880),
 ouro_w=(174,748,296,880),brasa_w=(490,748,605,880),raio_w=(803,748,928,880),noite_w=(1122,762,1242,880)),
'b':dict(gelo=(35,35,360,435),fogo=(575,30,835,435),luz=(1062,35,1385,435),lamina=(35,470,325,875),esmeralda=(555,475,862,875),lava=(1072,485,1418,875),
 gelo_c=(314,232,426,430),fogo_c=(838,225,966,430),luz_c=(1380,234,1530,430),esmeralda_c=(850,674,958,870),lava_c=(1366,680,1492,870),
 gelo_f=(355,36,492,228),fogo_f=(890,38,1030,228),luz_f=(1424,40,1552,230),lamina_f=(358,476,494,670),esmeralda_f=(890,484,1028,670),lava_f=(1410,484,1562,670),
 gelo_w=(430,262,526,430),fogo_w=(960,238,1040,345),luz_w=(1505,256,1586,388),lamina_w=(434,718,526,868),esmeralda_w=(960,714,1054,866),lava_w=(1486,708,1590,868))}
meta={}
for n in 'ab':
    im=cv2.imread(f'up/{n}.png'); lab=np.load(f'up/{n}_lab.npy'); s=im[::2,::2].astype(np.int16)[:lab.shape[0],:lab.shape[1]]
    out=lab==lab[2,2]
    # local background per row block
    H,W=lab.shape; rowbg=np.zeros((H,3))
    lum=s.min(2)>205
    for y in range(H):
        a=s[y][out[y]&lum[y]]; rowbg[y]=np.median(a,0) if len(a)>50 else rowbg[y-1]
    rowbg=cv2.GaussianBlur(rowbg.astype(np.float32),(1,101),0)[:,None,:]
    d=np.abs(s-rowbg).max(2)
    k,l2,st,_=cv2.connectedComponentsWithStats(((d<14)&~out).astype(np.uint8),connectivity=4)
    ho=0
    for i in range(1,k):
        if st[i][4]>90:
            m=s[l2==i].mean(0)
            if m[0]-m[2]>4.5: out|=(l2==i); ho+=1
    k,l2,st,_=cv2.connectedComponentsWithStats(((d<30)&(s.min(2)>188)&~out).astype(np.uint8),connectivity=4)
    for i in range(1,k):
        x,y,w,h=st[i][:4]; vx,vy=(x+w/2)*2/K,(y+h/2)*2/K
        for nm,(a0,b0,a1,b1) in B[n].items():
            if (nm.endswith('_c') and nm!='luz_c' or nm=='noite_f') and a0<vx<a1 and b0<vy<b1 and (vy>b0+.5*(b1-b0)) and st[i][4]>60 and (nm!='noite_f' or vx<1034): out|=(l2==i)
    # loose growth into halos (light, washed out), stopped by outlines
    loose=(s.min(2)>165)&((s.max(2)-s.min(2))<34)&(d<48)|((s.min(2)>150)&(s.max(2)>238)&(d<70)&((s.max(2)-s.min(2))<62)&(s[...,2]>s[...,0]))
    gx=[int(v*K/2) for v in B[n].get('gelo_c',(0,0,0,0))]; loose[gx[1]:gx[3],gx[0]:gx[2]]=False
    cur=out.astype(np.uint8); ker=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))
    for _ in range(26):
        g=cv2.dilate(cur,ker); cur=np.where(loose|(cur>0),g&1,0).astype(np.uint8)|cur; cur[(~loose)&(~out)]=0
    out=cur>0
    fg=(~out).astype(np.uint8)
    fg=cv2.erode(fg,ker,iterations=2)
    a=cv2.GaussianBlur(cv2.resize(fg*255,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_LINEAR),(0,0),1.8)
    for name,(x0,y0,x1,y1) in B[n].items():
        X0,Y0,X1,Y1=[int(v*K) for v in (x0,y0,x1,y1)]
        A=a[Y0:Y1,X0:X1].copy(); C=im[Y0:Y1,X0:X1].copy()
        if name=='gelo_c':
            hh=A.shape[0]; yy=np.where(A.max(1)>128)[0]; r0=yy[0]+int(.26*(yy[-1]-yy[0])); r1=yy[0]+int(.40*(yy[-1]-yy[0])); Z=(cv2.GaussianBlur(cv2.morphologyEx(cv2.copyMakeBorder((A>128).astype(np.uint8)*255,60,60,60,60,cv2.BORDER_CONSTANT),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))[60:-60,60:-60],(0,0),2)); A[r0:r1]=np.maximum(A[r0:r1],Z[r0:r1])
        k,l3,st,_=cv2.connectedComponentsWithStats((A>40).astype(np.uint8)); big=st[1:,4].max()
        keep=np.isin(l3,[i for i in range(1,k) if st[i][4]>max(400,big*(.0008 if name=='fogo' else .999 if name not in('noite_w','lamina_w') else .1)) ])
        A[~keep]=0; ys,xs=np.where(A>8); q=slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1); A=A[q];C=C[q]
        # bleed solid colour outward so edges carry no grey
        solid=(A>250).astype(np.uint8); cc=C.astype(np.float32); w=cv2.GaussianBlur(solid.astype(np.float32),(0,0),4)[...,None]; bl=cv2.GaussianBlur(cc*solid[...,None],(0,0),4)/np.maximum(w,1e-4)
        C=np.where((solid==0)[...,None]&(w>1e-3),bl,cc).clip(0,255).astype(np.uint8)
        r=np.dstack([C,A]); f=1 if name[-2:] in('_c','_f','_w') else .75
        if f!=1: r=cv2.resize(r,None,fx=f,fy=f,interpolation=cv2.INTER_AREA)
        cv2.imwrite(f'spr/{name}.webp',r,[cv2.IMWRITE_WEBP_QUALITY,92]); meta[name]=[r.shape[1],r.shape[0]]
json.dump(meta,open('spr/meta.json','w'))
# proof sheet on a vivid ground
N=list(meta); cell=300; cols=10; P=np.full(((len(N)+cols-1)//cols*cell,cols*cell,3),(120,40,30),np.uint8)
for i,nm in enumerate(N):
    r=cv2.imread(f'spr/{nm}.webp',-1); f=min(290/r.shape[0],290/r.shape[1]); r=cv2.resize(r,None,fx=f,fy=f,interpolation=cv2.INTER_AREA); y,x=i//cols*cell+5,i%cols*cell+5; al=r[...,3:]/255; h,w=r.shape[:2]
    P[y:y+h,x:x+w]=P[y:y+h,x:x+w]*(1-al)+r[...,:3]*al
cv2.imwrite('spr/proof.jpg',cv2.resize(P,None,fx=.66,fy=.66,interpolation=cv2.INTER_AREA)); print(meta)
