import sys,os,torch,json,time,difflib,re
_tl=torch.load; torch.load=lambda *a,**k:_tl(*a,**{**k,'map_location':'cpu'})
torch.set_num_threads(2); part=int(sys.argv[1]); os.chdir(os.path.dirname(os.path.abspath(__file__)))
import soundfile as sf
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel
L=[('f','Cinco guerreiros. Cinco lumes. Uma noite sem fim.'),('m','A luz do sol agora é minha!'),('f','Só cinco lumes, juntos, podem trazer o dia de volta.'),('m','Vai enfrentar o Vazio sozinho?'),('m','Sozinho, não. Vem comigo!'),('m','Já tava na hora de botar fogo nisso!'),('f','E o grupo partiu rumo às Terras Geladas.'),('m','Cheguei. Deixa esse comigo.'),('m','Eu já servi ao Vazio. Sei como ele cai.'),('f','O grupo está completo!'),('m','Cinco faíscas, contra a noite?'),('m','Sozinho, eu não consigo.'),('m','E quem disse que você tá sozinho?'),('m','Lume supremo!'),('f','E o dia voltou. Porque nenhum lume brilha sozinho.')]
t=time.time(); m=ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu')); w=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2); print('loaded',time.time()-t,flush=True)
nm=lambda s:re.sub(r'[^\w ]','',s.lower())
for take in range(3):
    for i,(v,s) in enumerate(L):
        if i%2!=part: continue
        torch.manual_seed(100*take+i); t=time.time()
        x=m.generate(s,language_id='pt',audio_prompt_path=f'ref_{v}.wav',exaggeration=[.6,.75,.5][take] if v=='m' else [.5,.6,.45][take],cfg_weight=[.5,.4,.3][take])
        f=f'l{i:02d}_{take}.wav'; sf.write(f,x.squeeze().numpy(),m.sr)
        h=' '.join(q.text for q in w.transcribe(f,language='pt',beam_size=5)[0]).strip()
        print(json.dumps([i,take,round(x.shape[-1]/m.sr,2),round(difflib.SequenceMatcher(None,nm(s),nm(h)).ratio(),2),h,round(time.time()-t)],ensure_ascii=False),flush=True)
