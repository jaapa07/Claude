#!/bin/sh
# Gera todas as vozes da temporada (elenco novo primeiro, depois os 10 episódios). Log: renders/vozes.log
cd "$(dirname "$0")/.." ; mkdir -p renders
PY=${OV_PY:-/home/user/ov/bin/python}
$PY scripts/voz.py elenco
for d in episodes/ep*/; do echo "== $d"; $PY scripts/voz.py "$d"; done
echo "VOZES PRONTAS"
