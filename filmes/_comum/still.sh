#!/bin/sh
# Quadros de teste: sh still.sh <pasta-do-filme> <t1> [t2 ...]  → out/stills/t_<t>.png + out/stills/folha.jpg (não espera a fila do render final)
P=$(cd "$1" && pwd); shift
LIB=${LIB:-/home/user/lemomo-ai/lemo-opuscar}; export PATH=/home/user/bin:$PATH LEMO_ANGLE=swiftshader LEMO_PAGE_TIMEOUT=900000
rm -rf "$P/out/stills"; mkdir -p "$P/out/stills"; cd "$LIB"
node core/render/still.mjs "$P" "$@" --q "ssaa=1" --out "$P/out/stills" 2>&1 | tail -3
i=0; for t in "$@"; do i=$((i+1)); ln -sf "t_$t.jpg" "$P/out/stills/o_$(printf %03d $i).jpg"; done
ffmpeg -loglevel error -y -pattern_type glob -i "$P/out/stills/o_*.jpg" -vf "scale=640:-1,tile=3x$(( ($# + 2) / 3 ))" -frames:v 1 "$P/out/stills/folha.jpg" && echo "$P/out/stills/folha.jpg"
