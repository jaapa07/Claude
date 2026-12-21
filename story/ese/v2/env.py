"""env.py EP_DIR: narration.wav -> env.js, the loudness of the voice at 30 fps (0..1), which opens the mouths"""
import sys,wave,json,os
import numpy as np
p=sys.argv[1]
with wave.open(os.path.join(p,'narration.wav')) as w: sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)
n=sr//30;m=len(x)//n;r=np.sqrt((x[:m*n].reshape(m,n)**2).mean(1));r=np.convolve(r,[.25,.5,.25],'same');r=np.clip(r/np.percentile(r,92),0,1)
open(os.path.join(p,'env.js'),'w').write('window.ENV='+json.dumps([round(float(v),2) for v in r])+';')
