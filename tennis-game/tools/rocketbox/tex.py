import json,sys
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter,maximum_filter,distance_transform_edt
T='/tmp/claude-0/hum/w/tex/';O='/tmp/claude-0/hum/out/'
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,1)**(1/2.4)-.055)
def img(n,s,m='RGB'): return np.asarray(Image.open(T+n+'.png').convert(m).resize((s,s),Image.LANCZOS),np.float32)/255
RG={'shirt':1,'arm':2,'leg':2,'shorts':3,'under':3,'legx':2,'sock':4,'shoe':5}
S=1024
def half(parts):
    """parts: list of (tex, u, c) sharing one texture"""
    tex=parts[0][0]; lab=np.zeros((S,S),np.int32); names=['']
    for t,u,c in parts:
        for i in range(0,len(c),3):
            if c[i] not in names: names.append(c[i])
        for k,nm in enumerate(names):
            im=Image.new('L',(S,S)); d=ImageDraw.Draw(im)
            for i in range(0,len(c),3):
                if c[i]==nm: d.polygon([(u[2*(i+j)]*S,u[2*(i+j)+1]*S) for j in range(3)],fill=255,outline=255)
            if nm: lab[(np.asarray(im)>0)&(lab==0)]=k
    _,ix=distance_transform_edt(lab==0,return_indices=True); full=lab[ix[0],ix[1]]; inside=lab>0
    col=img(tex+'_body_color',S); L=lin(col); N=img(tex+'_body_normal',S)*2-1
    curv=np.gradient(gaussian_filter(N[...,0],1.2),axis=1)-np.gradient(gaussian_filter(N[...,1],1.2),axis=0)
    fold=np.clip(1+gaussian_filter(curv,1.0)*3.2,.55,1.3)
    out=np.full((S,S,3),.5,np.float32); acc=np.zeros((S,S),np.float32)
    lum=L@np.array([.2126,.7152,.0722],np.float32)
    for k,nm in enumerate(names):
        if not nm: continue
        z=full==k; zi=lab==k
        if nm in('arm','leg','under'):
            med=np.median(L[zi],axis=0); r=L/med
            out[z]=np.clip(r[z]*.5,0,1)
        elif tex in('m300','f022') and nm in('shirt','shorts'):
            out[z]=(fold*.5)[z][:,None]
            if tex=='m300':
                hue=(col[...,0]>.45)&(col[...,0]-col[...,1]>.32)&(col[...,2]<.35)
                a=maximum_filter(hue.astype(np.float32),3); v,u=np.mgrid[0:S,0:S]/S
                a[(u>.36)&(u<.64)&(v>.57)&(v<.75)&(np.abs(u-.5)<.10)]=0  # printed logo
                acc[z]=gaussian_filter(a,.8)[z]
            else:
                v,u=np.mgrid[0:S,0:S]/S
                a=(((u<.337)|(u>.663))&(v>.27)&(v<.52))|(((u-.5)/.062)**2+((v-.433)/.043)**2<1) if nm=='shirt' else ((v>.622)&(v<.65)&((u<.3)|(u>.7)))
                acc[z]=gaussian_filter(a.astype(np.float32),.8)[z]
        elif nm in('sock','legx'): out[z]=.5
        else:
            med=np.percentile(lum[zi],75); r=np.clip(lum/med,0,1.25)
            if nm=='shoe': r=.35+.65*np.clip(r,0,1.2)
            out[z]=(r*.5)[z][:,None]
    Nn=img(tex+'_body_normal',S)
    for k,nm in enumerate(names):
        if nm in('sock','legx'): Nn[full==k]=(.5,.5,1)
    return out,acc,Nn,[(t,u,c) for t,u,c in parts]
def bodies():
    for g in 'mf':
        tr=json.load(open(O+'tris_%s.json'%g)); order=[]
        for t in tr:
            if t['tex'] not in order: order.append(t['tex'])
        A=[half([(t['tex'],t['u'],t['c']) for t in tr if t['tex']==x]) for x in order]
        rgb=np.concatenate([a[0] for a in A],1); ac=np.concatenate([a[1] for a in A],1); n=np.concatenate([a[2] for a in A],1)
        al=1-ac*.5
        Image.fromarray((np.dstack([rgb,al])*255+.5).astype('uint8'),'RGBA').save(O+'body_%s_detail.png'%g)
        Image.fromarray((n*255+.5).astype('uint8')).save(O+'body_%s_normal.png'%g)
        uv=[];rg=[]
        for t in tr:
            h=order.index(t['tex'])
            for i,c in enumerate(t['c']): uv+= [(t['u'][2*i]+h)/2,t['u'][2*i+1]]; rg.append(RG[c])
        json.dump({'uv':uv,'rg':rg},open(O+'uvrg_%s.json'%g,'w'))
def head1(kh):
        k,h=kh
        b=h.get('base',k); c=img(b+'_head_color',1024); q=c[600:690,440:590].reshape(-1,3); sk=np.median(q,axis=0)
        h['skin']='#%02x%02x%02x'%tuple((sk*255+.5).astype(int))
        if k=='m001r':
            L=lin(c);lum=L@np.array([.2126,.7152,.0722]);sl=lin(sk)@np.array([.2126,.7152,.0722]);v,u=np.mgrid[0:1024,0:1024]/1024
            w=np.clip((.62-lum/sl)/.3,0,1); w[(v>.36)&~((v<.47))]=0; w[(v>.5)]=0
            w[(v>.255)&(v<.5)&(np.abs(u-.5)<.17)]*=.0; w=gaussian_filter(w,1.2)[...,None]
            g=lin(np.array([.80,.36,.13]))*(lum/.10)[...,None]*.55+.004
            c=srgb(L*(1-w)+g*w)
        Image.fromarray((np.clip(c,0,1)*255+.5).astype('uint8')).save(O+'head_%s_color.png'%k)
        Image.open(T+b+'_head_normal.png').convert('RGB').resize((512,512),Image.LANCZOS).save(O+'head_%s_normal.png'%k)
        if h['hair']:
            a=np.asarray(Image.open(T+b+'_opacity_color.png').resize((1024,1024),Image.LANCZOS)).copy(); al=a[...,3]
            _,ix=distance_transform_edt(al<100,return_indices=True); a[...,:3]=a[ix[0],ix[1],:3]
            a[...,3]=np.maximum(a[...,3],3); Image.fromarray(a).save(O+'head_%s_hair.png'%k) # alpha never 0: webp would drop the colour there
        return k,h
def heads(P):
    H=json.load(open(O+'heads.json')); H['m001r']=dict(H['m001'],base='m001')
    H=dict(P.map(head1,H.items(),1))
    json.dump(H,open(O+'heads2.json','w')); print({k:h['skin'] for k,h in H.items()})
from multiprocessing import Pool,Process
if __name__=='__main__':
    p=Process(target=bodies);p.start()
    if 'b' not in sys.argv: heads(Pool(3))
    p.join()
    Image.open(O+'body_m_detail.png').convert('RGBA').split()
    s=Image.new('RGB',(2048,1536))
    for i,g in enumerate('mf'):
        im=Image.open(O+'body_%s_detail.png'%g); s.paste(im.convert('RGB').resize((1024,512)),(i*1024,0)); s.paste(im.split()[3].convert('RGB').resize((1024,512)),(i*1024,512))
    for i,k in enumerate(['m001r','m001','m024','m007']): s.paste(Image.open(O+'head_%s_color.png'%k).resize((512,512)),(i*512,1024))
    s.save('/tmp/claude-0/hum/tx3.jpg')
