"""Retratos dos companheiros que ainda estão presos nos outros mundos, da folha 2 do autor.
Uso: python companheiros.py <folha 2> <seg2.npz com os rótulos das figuras>"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','ui'))
import retratos as R
U=sys.argv[1]; T=R.T
lb=np.load(sys.argv[2])['lb']; F=np.asarray(Image.open(U).convert('RGB')).astype(float)/255
def rosto(nome,n,caixa,furos=True,minimo=60):
    x0,y0,x1,y1=caixa; a=F[y0:y1,x0:x1]; m=nd.binary_fill_holes(nd.binary_closing(lb[y0:y1,x0:x1]==n,iterations=2)); mn=a.min(2); sat=a.max(2)-mn
    fundo=np.zeros(m.shape,bool)
    if furos:
        l,k=nd.label((mn>.962)&(sat<.03)); t=nd.sum(np.ones_like(l),l,range(k+1))
        for i in range(1,k+1):
            q=l==i
            if t[i]>minimo and not (nome=="gunnar" and t[i]<100) and not (nome=="morgana" and t[i]==119) and nd.binary_erosion(q,iterations=2).any(): fundo|=q; print('  ',nome,'furo',int(t[i]),[int(v) for v in nd.center_of_mass(q)])
    m&=~fundo; dentro=nd.binary_erosion(m,iterations=2)
    al=np.where(dentro,1.0,np.clip((1-mn-.03)/.22+sat*2,0,1))*nd.binary_dilation(m,iterations=1)
    cor=np.where(al[...,None]>.02,np.clip((a-(1-al[...,None]))/np.maximum(al[...,None],.02),0,1),0); cor=np.where(al[...,None]>.98,a,cor)
    i=nd.distance_transform_edt(al<.35,return_distances=False,return_indices=True); cor=np.where((al<.35)[...,None],cor[i[0],i[1]],cor)
    im=Image.fromarray((np.dstack([cor,al])*255).round().astype(np.uint8),'RGBA'); L=max(im.size); q=Image.new('RGBA',(L,L),(30,60,140,0)); q.paste(im,((L-im.width)//2,0)); R.grava(nome,R.desfaz(q.resize((T,T),Image.LANCZOS)))
rosto('sigrid',1,(408,8,612,212)); rosto('dylan',2,(642,8,824,190),False); rosto('freya',4,(888,8,1082,202),False); rosto('bjorn',3,(1262,8,1470,216)); rosto('morgana',72,(50,506,292,748)); rosto('gunnar',80,(694,538,892,736)); rosto('astrid',74,(1022,514,1222,714)); rosto('brigid',75,(1288,517,1478,707))
