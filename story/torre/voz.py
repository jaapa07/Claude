"""voz.py EP WAV_DIR : the raw lines -> per-character pitch and colour -> epN/vo/rawNN.wav + epN/lines.json (then engine/voice.py)."""
import sys,os,json,subprocess
A=os.path.dirname(os.path.abspath(__file__));ep=sys.argv[1];src=sys.argv[2]
P=dict(t=1,n=1,s=1,a=.95,x=.84,g=.72,r=1.24,brasa=1,raio=1.02,gelo=.9,noite=.92,fogo=1.08,luz=1.03,lamina=1.05,esmeralda=1.03,lava=.88,selva=1.07)
ROB="aecho=0.8:0.7:9|17:0.45|0.3,chorus=0.7:0.8:22:0.35:0.6:1.5,highpass=f=140"
cur=None;L=[]
for r in open(A+'/roteiro.txt'):
    r=r.strip()
    if r.startswith('='): cur=r[1:].split('|')[0]
    elif r and cur==ep: v,t,p=r.split('|');k=sum(1 for q in L if q[0]!='t');L.append(('t' if v=='+' else v,t,p,90 if v=='+' else k))
os.makedirs(f'{A}/ep{ep}/vo',exist_ok=True);out=[]
for i,(v,t,p,j) in enumerate(L):
    k=P['a' if 'Antônio' in t and v=='s' else v];tempo=1/k
    f=f"silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,asetrate={int(24000*k)},aresample=48000,atempo={tempo*1.04:.4f}"
    if v=='s' and 'Antônio' not in t: f+=','+ROB
    if v=='x': f+=',aecho=0.8:0.6:60|110:0.3|0.18,bass=g=5:f=130'
    if v=='g': f+=',aecho=0.8:0.6:90|170:0.35|0.2,bass=g=6:f=110'
    f+=",loudnorm=I=-18:TP=-2:LRA=7,aresample=48000"
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{src}/{ep}_{j:02d}.wav','-af',f,'-ac','1','-c:a','pcm_s16le',f'{A}/ep{ep}/vo/raw{i:02d}.wav'],check=True)
    out.append(dict(v=v,text=t,pause=float(p)))
json.dump(dict(engine='files',asr_lang='pt',whisper='small',lead=2.5 if L[0][0]=='t' else 3.7,lines=out),open(f'{A}/ep{ep}/lines.json','w'),ensure_ascii=False,indent=1)
