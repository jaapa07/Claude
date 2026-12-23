#!/bin/bash
# vozes.sh epN: raw takes (vo/rawNN_a.wav, or a chosen retake _b, _c...) -> vo/rawNN.wav with each character's treatment, then narration, word times and mouth curve
cd "$(dirname "$0")"; export HF_HUB_OFFLINE=1; D=$1
python3 - $D <<'P'
import json,sys,os,subprocess
d=sys.argv[1]; esc=json.load(open(d+'/vo/escolha.json')) if os.path.exists(d+'/vo/escolha.json') else {}
pit=lambda r:f'aresample=48000,asetrate={int(48000*r)},aresample=48000,atempo={1/r:.4f}'
FX={'f':'anull','m':'anull','y':pit(1.10)+',treble=g=2,aecho=0.8:0.5:60:0.12','k':pit(.93)+',aecho=0.8:0.5:70:0.14',
 'a':'aresample=48000,highpass=f=420,lowpass=f=3600,acompressor=threshold=-20dB:ratio=4,volume=1.5','n':pit(.90)+',tremolo=f=5.5:d=0.10','g':pit(.86)+',bass=g=3','p':pit(1.42)+',treble=g=2','t':pit(1.24)+',treble=g=1','h':pit(1.06)+',aecho=0.8:0.6:40|90:0.22|0.12',
 'c':pit(.88)+',treble=g=1','j':pit(.97)+',lowpass=f=4200,volume=1.2','d':pit(.74)+',bass=g=5,aecho=0.8:0.6:60|120:0.24|0.14'}
if d[0]=='h': FX.update({'f':pit(.96),'l':pit(1.07),'o':pit(.82)+',bass=g=3,aecho=0.8:0.5:70|140:0.22|0.12','t':pit(1.12)+',aecho=0.8:0.5:50:0.18','d':pit(1.05),
 'e':pit(1.03)+',highpass=f=180,lowpass=f=3800,aecho=0.8:0.7:90|180|270:0.34|0.22|0.12','c':pit(.95)+',aecho=0.8:0.6:80|160:0.24|0.12'})
if d[0]=='v': FX['k']=pit(.84)+',bass=g=3,aecho=0.8:0.6:60|130:0.26|0.14'
V="[0]aresample=48000,asplit=2[a][b];[a]asetrate=48000*0.76,aresample=48000,atempo=1.16[x];[b]asetrate=48000*0.60,aresample=48000,atempo=1.47,lowpass=1400,volume=0.6[y];[x][y]amix=2:duration=longest:normalize=0,aecho=0.8:0.6:55|110:0.28|0.16,bass=g=4,alimiter=limit=0.8"
for i,l in enumerate(json.load(open(d+'/lines.json'))['lines']):
    a=f"{d}/vo/raw{i:02d}_{esc.get(str(i),'a')}.wav"; o=f"{d}/vo/raw{i:02d}.wav"; f=['-filter_complex',V] if l['v']=='v' else ['-af',FX[l['v']]]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',a,*f,'-ar','24000','-ac','1',o],check=True)
P
(cd .. && python3 engine/voice.py vento/$D && (cd vento && python3 motor/alinha.py $D) && python3 ese/v2/env.py vento/$D) 2>&1 | tail -30
