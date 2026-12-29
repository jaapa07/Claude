# folha.sh ID : folha de 15 quadros do mp4 + onda do som + transcrição da mixagem
cd "$(dirname "$0")/../.."; S=${S:?pasta de rascunho com fw/bin/python}; I=$1
ffmpeg -v error -y -i nicho/$I/$I.mp4 -vf "fps=1.5,scale=252:-1,tile=8x2" -frames:v 1 $S/fo_$I.jpg
ffmpeg -v error -y -i nicho/$I/$I.mp4 -filter_complex "[0:a]showspectrumpic=s=1000x260:legend=0:scale=log:fscale=log:stop=16000[a];[0:a]showwavespic=s=1000x140:split_channels=0[b];[a][b]vstack" -frames:v 1 $S/so_$I.png
HF_HUB_OFFLINE=1 $S/fw/bin/python - $I <<'P'
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
I=sys.argv[1]; a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'nicho/{I}/{I}.mp4','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
M=WhisperModel('small',device='cpu',compute_type='int8'); s,_=M.transcribe(a,language='pt'); print(I,' | '.join(f'{x.start:.1f}-{x.end:.1f} {x.text.strip()}' for x in s))
P
