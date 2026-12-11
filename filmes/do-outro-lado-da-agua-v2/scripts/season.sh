#!/bin/sh
# Produce the whole season in order (each episode waits for the render lock):  sh scripts/season.sh [preview|fhd|uhd] [workers]
cd "$(dirname "$0")/.."
for d in episodes/ep*/; do sh scripts/produce.sh "$d" "${1:-fhd}" "${2:-4}" || echo "FALHOU $d"; done
echo "TEMPORADA PRONTA"
