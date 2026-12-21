"""voz.py: grava as falas (Kokoro, pt-br), muda o tom de cada personagem e escreve falas.json com início, fim e
abertura de boca por quadro. Rode de dentro de story/pudim."""
import json,os,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
M='../engine/models/';k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin');SR=48000;FPS=24
# quem, texto, voz, velocidade, tom (semitons), início desejado = fim da anterior + pausa
F=[('gato','Três da manhã. E o pudim... sumiu.','pm_santa',.92,-2.5,1.3),
('gato','Cinco suspeitos. E ninguém sai daqui.','pm_santa',.98,-2.5,1.1),
('celular','Eu? Eu tava no carregador a noite inteira!','pf_dora',1.2,2.5,.9),
('acucar','Moço, eu tava dentro do pudim! Eu sou a vítima!','pf_dora',1.08,6,.7),
('frio','Eu... eu gelei quando eu soube.','pm_alex',.95,3,.7),
('chocolate','Olha... eu nem gosto de doce.','pm_alex',.9,-3,.8),
('pao','Hã? Já é café da manhã?','pm_santa',.95,4,1.5),
('gato','O culpado está nesta cozinha. E eu vou descobrir quem...','pm_santa',.95,-2.5,.9),
('chocolate','Detetive... e esse caramelo no seu bigode?','pm_alex',.95,-3,.5),
('gato','Miau.','pm_santa',.85,3,2.6),
('gato','Caso encerrado.','pm_santa',1.05,-2.5,1.0)]
os.makedirs('vo',exist_ok=True);t=0;out=[];mix=[]
for n,(q,tx,v,sp,st,gap) in enumerate(F):
    a,sr=k.create(tx,voice=v,speed=sp,lang='pt-br');i=np.where(np.abs(a)>.01)[0];a=a[max(0,i[0]-200):i[-1]+1500]
    sf.write('vo/x.wav',a,sr);r=2**(st/12);p=f'vo/{n:02}.wav'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','vo/x.wav','-af',f'asetrate={int(sr*r)},aresample={SR},atempo={max(.5,1/r**.75)}',p],check=True)
    b,_=sf.read(p);b=b/np.abs(b).max()*.8;sf.write(p,b,SR);t+=gap;h=SR//FPS
    e=np.array([np.sqrt((b[j:j+h]**2).mean()) for j in range(0,len(b),h)]);e=np.clip(e/np.percentile(e,92),0,1)
    out.append(dict(q=q,t=tx,a=round(t,3),b=round(t+len(b)/SR,3),boca=[round(float(x),2) for x in e]));t+=len(b)/SR
json.dump(dict(fim=round(t+1.9,2),falas=out),open('falas.json','w'),ensure_ascii=False,indent=0)
for o in out:print(o['a'],o['b'],o['q'],o['t'])
print('fim',t+1.9)
