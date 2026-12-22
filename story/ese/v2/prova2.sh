#!/bin/bash
# prova2.sh EP: stills across every line at the real timing
cd "$(dirname "$0")/.."
T=$(node -e "global.window={};eval(require('fs').readFileSync('$1/timing.js','utf8'));const o=[];window.TIMING.lines.forEach((l,i)=>{const d=l.end-l.start,n=i%2?Math.min(3,Math.ceil(d/2)):1;for(let k=0;k<n;k++)o.push((l.start+d*(k+.85)/n).toFixed(2))});console.log(o.join(','))")
bash v2/prova.sh $1 $T 12
