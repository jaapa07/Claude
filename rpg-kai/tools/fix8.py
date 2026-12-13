# Limpeza de impurezas em sprites antigos (fragmentos de vizinhos, textos)
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def largest(im,keep=.25,op=1):
    a=np.asarray(im.convert('RGBA')).copy();m=a[...,3]>20
    core=nd.binary_opening(m,iterations=op) if op else m
    lab,n=nd.label(core)
    if n<2:return im
    ar=nd.sum(m,lab,range(1,n+1));ok=[i+1 for i,v in enumerate(ar) if v>=keep*ar.max()]
    keepm=nd.binary_dilation(np.isin(lab,ok),iterations=op+1)&m
    a[...,3]=np.where(keepm,a[...,3],0)
    ys,xs=np.where(a[...,3]>20);return Image.fromarray(a[ys.min():ys.max()+1,xs.min():xs.max()+1])
def nogreen(im):
    a=np.asarray(im.convert('RGBA')).copy().astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
    mx=np.maximum(np.maximum(r,g),b);gr=((g>r+10)&(g>b+4))|((mx<70)&(g>r+2)&(g>=b));a[...,3]=np.where(gr,0,a[...,3])
    return largest(Image.fromarray(a.astype(np.uint8)),keep=.5,op=2)
def fix(S):
    for k in ['e_sign','e_barrel2','e_crate2','e_sack','e_sack2','e_tree_o','x_bunting','e_barrel','e_crate']:
        if k in S:S[k]=[largest(im,keep=.5,op=1) for im in S[k]]
    if 'b_fountain' in S:S['b_fountain']=[nogreen(im) for im in S['b_fountain']]
