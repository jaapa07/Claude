#!/bin/bash
# render.sh NOME [arquivo que precisa existir antes]: 4 processos em paralelo, depois som e montagem
cd "$(dirname "$0")"; PY=${PY:-python3}; while [ -n "$2" ] && [ ! -f "$2" ]; do sleep 5; done
for p in 0 1 2 3; do $PY $1.py --part $p/4 --fps 24 --w 540 --spp 9 --out q_$1 > /tmp/r_$1_$p.log 2>&1 & done; wait
echo "$(ls q_$1 | wc -l) quadros"; grep -h Error /tmp/r_$1_*.log; python3 som.py $1 q_$1 24 $1.mp4
