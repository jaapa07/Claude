# Compõe as faixas (MIDI), grava com fluidsynth e exporta MP3 em laço contínuo.
import struct,subprocess,sys,os,random,wave,json
import numpy as np
from concurrent.futures import ThreadPoolExecutor
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2';OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','audio');TMP=sys.argv[1]
N={n:i for i,n in enumerate(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])};N.update({'Db':1,'Eb':3,'Gb':6,'Ab':8,'Bb':10})
def p(s): return N[s[:-1]]+12*(int(s[-1])+1)
class Song:
    def __init__(s,name,bpm,bars,sig=4,seed=1): s.name=name;s.bpm=bpm;s.bars=bars;s.sig=sig;s.ev=[];s.pr={};s.r=random.Random(seed)
    def inst(s,ch,prog,vol=90,pan=64,rev=70): s.pr[ch]=(prog,vol,pan,rev)
    def n(s,ch,t,d,k,v=80,h=.012):
        k=p(k) if isinstance(k,str) else k
        t+=s.r.uniform(-h,h);v=max(1,min(127,int(v+s.r.uniform(-5,5))));s.ev.append((t,1,ch,k,v));s.ev.append((t+d*.97,0,ch,k,0))
    def cc(s,ch,t,c,v): s.ev.append((t,2,ch,c,int(v)))
    def swell(s,ch,t,d,a,b,n=8):
        for i in range(n+1): s.cc(ch,t+d*i/n,11,a+(b-a)*i/n)
    def mel(s,ch,t,seq,v=85,tr=0):
        for a,d in seq:
            if a!='-': s.n(ch,t,d,p(a)+tr,v)
            t+=d
        return t
    def render(s,reps=2):
        L=s.bars*s.sig;ev=[]
        for ch,(pr,vol,pan,rev) in s.pr.items(): ev+=[(0,3,ch,pr,0),(0,2,ch,7,vol),(0,2,ch,10,pan),(0,2,ch,91,rev),(0,2,ch,11,110)]
        for r in range(reps+1): ev+=[(max(0,e[0]+r*L),)+e[1:] for e in s.ev if r<reps or (reps>1 and e[0]<2)]
        ev.sort(key=lambda e:(e[0],{3:0,2:1,0:2,1:3}[e[1]]));D=480;b=b'';last=0
        def vl(x):
            o=[x&127];x>>=7
            while x: o.append(x&127|128);x>>=7
            return bytes(reversed(o))
        b+=vl(0)+b'\xff\x51\x03'+struct.pack('>I',int(6e7/s.bpm))[1:]
        for t,k,ch,a,v in ev:
            T=int(t*D);b+=vl(T-last);last=T
            b+=bytes([0x90|ch,a,v]) if k==1 else bytes([0x80|ch,a,0]) if k==0 else bytes([0xB0|ch,a,v]) if k==2 else bytes([0xC0|ch,a])
        b+=vl(D*4)+b'\xff\x2f\x00';f=f'{TMP}/{s.name}.mid';open(f,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,D)+b'MTrk'+struct.pack('>I',len(b))+b)
        w=f'{TMP}/{s.name}.wav';subprocess.run(['fluidsynth','-ni','-g','0.55','-r','44100','-o','synth.reverb.room-size=0.78','-o','synth.reverb.level=0.75','-o','synth.reverb.width=30','-o','synth.reverb.damp=0.25','-o','synth.polyphony=512','-F',w,SF,f],check=True,capture_output=True)
        with wave.open(w) as q: x=np.frombuffer(q.readframes(q.getnframes()),np.int16).reshape(-1,2).astype(np.float32)/32768
        sec=L*60/s.bpm;pre=.12;a=int((sec-pre)*44100) if reps>1 else 0;e=int((2*sec+.25)*44100) if reps>1 else len(x);x=x[a:e]
        rms=np.sqrt((x**2).mean());g=min(.115/rms,.93/np.abs(x).max()) if s.name!='fim' else .93/np.abs(x).max();y=np.tanh(x*g*1.15)/1.15 if g*np.abs(x).max()>.8 else x*g
        with wave.open(w,'wb') as q: q.setnchannels(2);q.setsampwidth(2);q.setframerate(44100);q.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes())
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-c:a','libmp3lame','-b:a','112k','-ar','44100',f'{OUT}/{s.name}.mp3'],check=True)
        return s.name,dict(ini=round(pre,4),dur=round(sec,5),laco=reps>1)
CH={'D':'D F# A','A':'A C# E','Bm':'B D F#','G':'G B D','Em':'E G B','F#m':'F# A C#','Dm':'D F A','Bb':'Bb D F','C':'C E G','F':'F A C','Gm':'G Bb D','Am':'A C E','Cm':'C Eb G','Ab':'Ab C Eb','Fm':'F Ab C','Eb':'Eb G Bb','Gd':'G B D','B':'B D# F#'}
def notes(c,lo,hi):
    s=[N[x] for x in CH[c].split()];return [k for k in range(lo,hi+1) if k%12 in s]
def pad(s,ch,prog,lo,hi,v=55,every=4,n=4):
    t=0
    for c in prog:
        k=notes(c,lo,hi)[:n]
        for q in k: s.n(ch,t,every*1.02,q,v)
        t+=every
def dia():
    s=Song('dia',84,32,seed=4);s.inst(0,46,92,40,85);s.inst(1,48,70,64,90);s.inst(2,73,92,78,85);s.inst(3,71,74,50,80);s.inst(4,42,84,46,80);s.inst(5,60,66,86,95);s.inst(6,49,62,64,90);s.inst(7,14,60,90,100);s.inst(8,45,70,56,70)
    A=['D','D','G','A','Bm','G','Em','A'];B=['G','A','F#m','Bm','G','D','Em','A'];P=A+A+B+['D','C','G','A','Bm','G','A','D']
    for i,c in enumerate(P):
        t=i*4;k=notes(c,50,90);pat=[0,2,3,4,5,4,3,2] if i%2==0 else [0,2,4,5,6,5,4,2]
        for j,q in enumerate(pat): s.n(0,t+j*.5,1.2,k[q],52+(10 if j%4==0 else 0)-(8 if i<2 else 0))
        r=notes(c,36,50)[0]
        s.n(4,t,3.9,r,60);
        if i>=8: s.n(8,t,.5,r+12,62);s.n(8,t+1.5,.5,k[1],50);s.n(8,t+2.5,.5,k[2],52)
    pad(s,1,P,55,74,46)
    M1=[('D5',1.5),('A5',.5),('B5',1),('A5',1),('F#5',2.5),('E5',.5),('D5',1),('G5',1.5),('F#5',.5),('E5',1),('D5',1),('E5',3),('-',1)]
    M2=[('D5',1),('F#5',.5),('A5',.5),('B5',1.5),('A5',.5),('G5',1),('B5',1),('D6',1),('B5',1),('A5',1.5),('G5',.5),('E5',1),('G5',1),('A5',3),('-',1)]
    s.mel(2,0,M1,74);s.mel(2,16,M2,78);s.mel(2,32,M1,80);s.mel(3,32,[(a if a=='-' else a[:-1]+str(int(a[-1])-1),d) for a,d in M1],50);s.mel(2,48,M2,84)
    M3=[('B4',1),('D5',1),('G5',1.5),('F#5',.5),('E5',2),('C#5',1),('E5',1),('A4',1),('C#5',1),('F#5',1.5),('E5',.5),('D5',3),('-',1),('B4',1),('D5',1),('G5',1),('A5',1),('F#5',1.5),('E5',.5),('D5',2),('E5',1),('G5',1),('B5',1),('G5',1),('A5',4)]
    s.mel(5,64,M3,72,-12);s.mel(6,64,M3,54);s.mel(3,64,M3,48,0)
    M4=[('D5',1.5),('A5',.5),('B5',1),('A5',1),('G5',1),('E5',1),('C5',1),('E5',1),('B5',1.5),('A5',.5),('G5',1),('D5',1),('E5',1),('F#5',.5),('G5',.5),('A5',2),('B5',1.5),('C#6',.5),('D6',2),('B5',1),('A5',.5),('G5',.5),('D5',1),('G5',1),('F#5',1),('E5',1),('C#5',1),('E5',1),('D5',4)]
    s.mel(2,96,M4,86);s.mel(6,96,M4,56,-12);s.mel(5,96,M4,46,-12)
    for i in(7,15,23,31):
        for j,q in enumerate(notes(P[i],74,98)[:6]): s.n(7,i*4+2+j*.25,1.5,q,44)
    return s.render()
def noite():
    s=Song('noite',66,24,seed=8);s.inst(0,46,86,44,100);s.inst(1,89,50,64,100);s.inst(2,42,92,58,95);s.inst(3,8,64,84,110);s.inst(4,48,56,64,100);s.inst(5,73,72,76,110);s.inst(6,43,70,60,80)
    P=['Bm','G','D','A','Bm','G','Em','F#m','Bm','G','D','A','Em','G','A','Bm','G','A','Bm','D','Em','G','F#m','Bm']
    for i,c in enumerate(P):
        k=notes(c,47,86)
        for j,q in enumerate([0,2,3,5,4,3]): s.n(0,i*4+j*.6667,2,k[q],44+(6 if j==0 else 0))
        s.n(6,i*4,3.9,notes(c,33,47)[0],46)
        if i%2: s.n(3,i*4+1,2,k[-2],40);s.n(3,i*4+2.3,2,k[-3],34)
    pad(s,1,P,54,72,44);pad(s,4,P,59,76,34)
    M=[('F#4',2),('B4',1),('C#5',1),('D5',3),('B4',1),('A4',2),('F#4',1),('D4',1),('E4',4),('F#4',2),('B4',1),('C#5',1),('D5',2),('E5',1),('D5',1),('B4',2),('G4',2),('A4',2),('F#4',2)]
    s.mel(2,0,M,66,-12);s.mel(5,32,[(a,d) for a,d in M[:16]],62);s.mel(2,64,[('B4',2),('D5',2),('C#5',2),('E5',2),('D5',1.5),('C#5',.5),('B4',2),('A4',2),('F#4',2),('G4',2),('B4',2),('D5',2),('B4',2),('A4',2),('F#4',2),('B4',4)],68,-12)
    return s.render()
def bat(s,t,ch=9,v=90,k=0):
    for q,n,w in [(0,36,1),(0,41,1),(.75,41,.7),(1.5,43,.8),(2,36,.9),(2.5,41,.7),(3,43,.9),(3.5,45,.8)]+([(3.25,41,.6),(3.75,45,.7)] if k%2 else []): s.n(ch,t+q,.3,n,v*w)
def batalha():
    s=Song('batalha',142,24,seed=12);s.inst(0,48,94,48,55);s.inst(1,44,64,72,60);s.inst(2,60,96,84,75);s.inst(3,43,88,60,50);s.inst(4,47,96,64,70);s.inst(5,61,84,44,65);s.inst(9,48,104,64,55);s.inst(6,52,54,64,95);s.inst(7,45,84,36,50)
    P=['Dm','Dm','Bb','C','Dm','Dm','Gm','Am']*2+['Bb','C','Am','Dm','Gm','Bb','C','Am']
    for i,c in enumerate(P):
        t=i*4;k=notes(c,50,82);r=notes(c,36,50)[0]
        for j in range(8):
            q=[0,0,1,0,2,0,1,2][j];s.n(0,t+j*.5,.4,k[q],78 if j%2==0 else 62);s.n(7,t+j*.5,.4,k[q]+0,60)
            s.n(3,t+j*.5,.4,r if j not in(3,6) else r+(7 if c!='Am' else 3),82 if j in(0,3,6) else 60)
        bat(s,t,9,84 if i<8 else 98,i)
        if i%4==0: s.n(4,t,1,r-0,96);s.n(9,t,2,49,70)
        if i%4==3: [s.n(4,t+2+j*.25,.3,r,54+j*7) for j in range(8)]
    pad(s,6,P,58,76,50);pad(s,1,P[:8]+['Dm']*0,62,78,44) if 0 else None
    M=[('D4',1.5),('A4',.5),('Bb4',1),('A4',1),('F4',1.5),('E4',.5),('D4',2),('F4',1.5),('G4',.5),('F4',1),('D4',1),('E4',1),('G4',1),('C5',2),('A4',1.5),('D5',.5),('C5',1),('A4',1),('F4',1.5),('G4',.5),('A4',2),('Bb4',1.5),('A4',.5),('G4',1),('D4',1),('E4',1),('A4',1),('C#5',2)]
    s.mel(2,0,M,90);s.mel(2,32,M,96);s.mel(5,32,M,84);s.mel(0,32,M,70,12)
    B=[('D5',2),('F5',1),('D5',1),('E5',2),('G5',1),('E5',1),('C5',2),('E5',2),('D5',3),('A4',1),('Bb4',2),('D5',1),('G5',1),('F5',2),('D5',2),('E5',1),('G5',1),('C6',1),('G5',1),('A5',2),('G5',1),('E5',1)]
    s.mel(0,64,B,88);s.mel(2,64,B,90,-12);s.mel(5,64,B,72,-12);return s.render()
def chefe():
    s=Song('chefe',152,32,seed=20);s.inst(0,48,96,46,60);s.inst(1,52,92,64,100);s.inst(2,60,98,84,75);s.inst(3,43,92,60,50);s.inst(4,47,104,64,80);s.inst(5,57,90,42,65);s.inst(9,48,108,64,60);s.inst(6,19,62,64,100);s.inst(7,14,70,90,110);s.inst(8,44,60,70,60)
    P=['Cm','Cm','Ab','Gd','Cm','Fm','Ab','Gd']*2+['Fm','Fm','Cm','Cm','Ab','Fm','Gd','Gd']+['Cm','Ab','Eb','Bb','Cm','Ab','Fm','Gd']
    for i,c in enumerate(P):
        t=i*4;k=notes(c,48,84);r=notes(c,34,48)[0];hard=i>=8
        for j in range(16 if hard else 8):
            st=.25 if hard else .5;q=[0,1,2,1][j%4];s.n(0,t+j*st,st*.8,k[q]+(12 if hard and j%8>3 else 0),76 if j%4==0 else 56)
        for j in range(8): s.n(3,t+j*.5,.42,r+(1 if (j==7 and c=='Cm') else 0),92 if j%3==0 else 64)
        if not 16<=i<20: bat(s,t,9,92 if hard else 74,i)
        else: s.n(4,t,3,r,100);s.n(9,t+2,.5,41,70)
        s.n(4,t,1,r,100);s.n(4,t+2.5,.5,r,80)
        if i%8==0: s.n(9,t,3,49,90);s.n(7,t,4,72,80)
        if i%8==7: [s.n(9,t+2+j*.25,.2,[41,43,45,47][j//2],70+j*6) for j in range(8)]
    for i,c in enumerate(P):
        for q in notes(c,55,74)[:4]: s.n(1,i*4,4.05,q,74 if i>=8 else 58)
        for q in notes(c,48,67)[:3]: s.n(6,i*4,4.05,q,56)
    M=[('C4',1.5),('G4',.5),('Ab4',1),('G4',1),('Eb4',1.5),('D4',.5),('C4',2),('Eb4',1.5),('F4',.5),('Eb4',1),('C4',1),('D4',2),('B3',2),('C4',1.5),('G4',.5),('C5',1),('Bb4',1),('Ab4',1.5),('G4',.5),('F4',2),('Eb4',1),('Ab4',1),('C5',1),('Eb5',1),('D5',2),('B4',2)]
    s.mel(2,0,M,92);s.mel(2,32,M,100);s.mel(5,32,M,90);s.mel(1,32,M,80,12)
    B=[('C5',3),('Ab4',1),('F4',4),('G4',3),('Eb4',1),('C4',4),('Eb5',2),('C5',2),('Ab4',2),('C5',2),('B4',4),('D5',4)];s.mel(1,64,B,96);s.mel(8,64,B,70,12)
    E=[('G4',2),('C5',1),('D5',1),('Eb5',3),('C5',1),('Bb4',2),('Eb5',1),('F5',1),('G5',1),('F5',1),('D5',2),('Eb5',2),('D5',1),('C5',1),('Ab4',2),('C5',2),('F5',1.5),('Eb5',.5),('D5',1),('C5',1),('B4',2),('G4',2)];s.mel(2,96,E,102);s.mel(5,96,E,94);s.mel(0,96,E,78,12);return s.render()
def fim():
    s=Song('fim',88,20,seed=30);s.inst(0,48,98,50,80);s.inst(1,52,84,64,100);s.inst(2,60,96,84,85);s.inst(3,43,84,60,60);s.inst(4,47,92,64,80);s.inst(5,56,84,42,75);s.inst(6,46,92,40,85);s.inst(7,73,84,80,85);s.inst(8,14,66,88,110);s.inst(9,48,84,64,70)
    P=['D','G','D','A','D','G','A','A','D','D','G','A','Bm','G','Em','A','Bb','C','D','D']
    for i,c in enumerate(P):
        t=i*4;k=notes(c,50,90);r=notes(c,36,50)[0]
        for j in range(8): s.n(6,t+j*.5,1.5,k[[0,2,3,4,5,4,3,2][j]],58)
        s.n(3,t,3.9,r,70 if i>=8 else 48)
        if i>=8:
            s.n(4,t,1.5,r,86);s.n(9,t,.4,41,70);s.n(9,t+2,.4,43,60)
            for q in notes(c,57,76)[:4]: s.n(1,t,4.05,q,64)
        for q in notes(c,55,76)[:4]: s.n(0,t,4.05,q,40+i*2)
    s.mel(7,0,[('D5',1.5),('A5',.5),('B5',1),('A5',1),('G5',2),('B5',1),('D6',1),('A5',2),('F#5',2),('E5',4)],78);s.mel(7,16,[('D5',1.5),('A5',.5),('B5',1),('A5',1),('B5',2),('D6',2),('C#6',2),('B5',1),('C#6',1),('E6',4)],84)
    M=[('D5',1.5),('A5',.5),('B5',1),('A5',1),('F#5',2.5),('E5',.5),('D5',1),('G5',1.5),('F#5',.5),('E5',1),('D5',1),('E5',2),('C#5',1),('E5',1),('F#5',1.5),('G5',.5),('F#5',1),('D5',1),('G5',1),('B5',1),('D6',1),('B5',1),('A5',1),('G5',1),('E5',1),('G5',1),('A5',4),('Bb5',2),('F5',1),('Bb5',1),('C6',2),('G5',1),('C6',1),('D6',7)]
    s.mel(2,32,M,100,-12);s.mel(5,32,M,92,-12);s.mel(0,32,M,86)
    for i in(8,16,18): s.n(8,i*4,5,74,86);s.n(9,i*4,3,49,84)
    for j in range(8): s.n(4,70+j*.25,.3,50,60+j*7)
    return s.render(1)
with ThreadPoolExecutor(5) as e: r=dict(f.result() for f in [e.submit(g) for g in (dia,noite,batalha,chefe,fim)])
json.dump(r,open(OUT+'/faixas.json','w'));print(r)
