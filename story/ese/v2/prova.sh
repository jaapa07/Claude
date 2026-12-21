#!/bin/bash
# prova.sh EP OUT [t1,t2..]: stills in the middle of every shot, tiled
cd "$(dirname "$0")/../.."; S=/tmp/claude-0/s/749216889511/scratchpad; rm -rf $S/pv_$1
A=${2:-$(node -e "
const{chromium}=require('playwright');(async()=>{})()" ; node v2x.js 2>/dev/null)}
timeout 170 node engine/render.js ese/$1/film.html $S/pv_$1 --at $A 2>&1 | grep -iE "error|done|never"
python3 $S/sheet.py $S/pv_$1 $S/pv_$1.jpg ${3:-8}
