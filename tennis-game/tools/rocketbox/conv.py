import glob,os,json,shutil
from multiprocessing import Pool
from PIL import Image
R='/tmp/claude-0/hum/rb/Assets/Avatars/'
def c(f):
    im=Image.open(f); im=im.convert('RGBA' if 'opacity' in f else 'RGB'); im.thumbnail((2048,2048))
    im.save('/tmp/claude-0/hum/w/tex/'+os.path.basename(f)[:-4]+'.png',compress_level=1)
if __name__=='__main__':
    fs=glob.glob(R+'*/*/Textures/*.tga')
    Pool(8).map(c,fs)
    m={}
    for x in glob.glob(R+'*/*/Export/*.fbx'):
        n=os.path.basename(x)[:-4]; shutil.copy(x,'/tmp/claude-0/hum/w/fbx/')
        t=glob.glob(os.path.dirname(os.path.dirname(x))+'/Textures/*.tga'); m[n]={'pre':os.path.basename(t[0]).split('_')[0],'op':any('opacity' in q for q in t)}
    json.dump(m,open('/tmp/claude-0/hum/w/list.json','w')); print(m)
