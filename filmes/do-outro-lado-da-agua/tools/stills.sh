#!/bin/sh
# Quadros de teste verticais: sh tools/stills.sh <pasta-do-episódio> t1 t2 ...  → out/stills/folha.jpg (5 por linha)
P=$(cd "$1" && pwd); shift
LIB=${LIB:-/home/user/lemomo-ai/lemo-opuscar}; export PATH=/home/user/bin:$PATH LEMO_ANGLE=swiftshader LEMO_PAGE_TIMEOUT=900000
rm -rf "$P/out/stills"; mkdir -p "$P/out/stills"; cd "$LIB"
node core/render/still.mjs "$P" "$@" --q "ssaa=1" --size 1080x1920 --out "$P/out/stills" 2>&1 | grep -i "error" | head -3
cd "$P/out/stills"; ARGS=""; for t in "$@"; do ARGS="$ARGS -i t_$t.jpg"; done
N=$#; R=$(( (N + 4) / 5 ))
ffmpeg -loglevel error -y $ARGS -filter_complex "$(i=0; for t in "$@"; do printf "[$i]scale=360:640[v$i];"; i=$((i+1)); done; i=0; for t in "$@"; do printf "[v$i]"; i=$((i+1)); done; printf "xstack=inputs=$N:layout=$(i=0; for t in "$@"; do c=$((i%5)); r=$((i/5)); printf "%s%d_%d" "$( [ $i -gt 0 ] && echo '|')" $((c*360)) $((r*640)); i=$((i+1)); done):fill=black")" -frames:v 1 folha.jpg 2>&1 | tail -2
echo "$P/out/stills/folha.jpg"
