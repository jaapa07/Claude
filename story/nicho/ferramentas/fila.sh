# fila.sh : assim que um episódio tem a cena aprovada ($S/ok/ID) e todas as vozes, recalcula tempos, sons e renderiza
cd /home/user/Claude/story; S=/tmp/claude-0/s/148882327810/scratchpad
while true; do todos=1; for i in $(cat $S/ordem.txt); do [ -f nicho/$i/$i.mp4 ] && continue; todos=0; [ -f $S/ok/$i ] || continue
 n=$(python3 -c "import json;print(len(json.load(open('nicho/falas.json'))['$i']))"); [ "$(ls nicho/$i/vo/[0-9]*.wav 2>/dev/null | wc -l)" -ge "$n" ] || continue
 $S/fw/bin/python nicho/tempos.py $i | head -1; node nicho/ferramentas/pagina.js som $i; bash $S/longa.sh $i; echo "FIM $i"; exit 0; done; [ $todos = 1 ] && exit 0; sleep 15; done
