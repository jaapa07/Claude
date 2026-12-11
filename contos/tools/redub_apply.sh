#!/bin/sh
# Aplica a redublagem gerada fora do repositório: tools/redub_apply.sh <id> <nome-do-video> [pasta]
# Copia as vozes, refaz só o áudio do MP4 já renderizado e finaliza o vídeo.
cd "$(dirname "$0")/.." || exit 1
SRC="${3:-/home/user/redub}/$1"
python3 - "$1" "$SRC" <<'P'
import json,subprocess,sys
sid,src=sys.argv[1],sys.argv[2];d=json.load(open(f'public/stories/{sid}.json'))
L=sorted(d['lines'],key=lambda l:l['at'])
dur=lambda p:float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
for a,b in zip(L,L[1:]):
    e=a['at']+dur(f'{src}/{a["id"]}.mp3')
    if e>b['at']-0.05: print('ATENÇÃO sobreposição',sid,a['id'],round(e,2),'->',b['id'],b['at'])
P
cp "$SRC"/*.mp3 "public/voice/$1/" && node tools/export.mjs --story "$1" --audio > "out/audio_$1.log" 2>&1 && sh tools/finalize.sh "$1" "$2" && node tools/audio.mjs --story "$1" >/dev/null && echo "OK $2"
