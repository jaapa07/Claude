import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
U='/root/.claude/uploads/fc93db29-c361-55c1-919b-857828fc28c5/'
def fg(a):
    mn=a.min(2); mx=a.max(2)
    return ~((mn>222)&((mx-mn)<22))
def boxes(f,x0,y0,x1,y1,dil=3,minarea=120):
    a=np.asarray(Image.open(U+f).convert('RGB'))[y0:y1,x0:x1].astype(int)
    m=fg(a); md=nd.binary_dilation(m,iterations=dil)
    lab,n=nd.label(md); out=[]
    for i,s in enumerate(nd.find_objects(lab)):
        area=(m[s]&(lab[s]==i+1)).sum()
        if area<minarea: continue
        out.append((s[1].start+x0,s[0].start+y0,s[1].stop+x0,s[0].stop+y0,int(area)))
    return sorted(out,key=lambda b:(round(b[1]/25),b[0]))
if __name__=='__main__':
    f=sys.argv[1]; r=list(map(int,sys.argv[2:6]))
    for b in boxes(f,*r): print(b)
