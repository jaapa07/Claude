#!/bin/sh
# assets.sh GLBPACK_DIR : copies the art from a clone of jaapa07/glbpack, then builds the skeletons. Run inside story/lumes.
set -e; G=$1; mkdir -p assets
for n in dourado do_raio flamejante solar sombrio; do cp "$G/personagens_anime/guerreiro_$n.glb" assets/; done
cp "$G/armas/espada_flamejante.glb" "$G/armas/espada_do_raio.glb" "$G"/warrior/inimigos/vazio*.png "$G/warrior/inimigos/tita.png" "$G/warrior/mapa/mapa_do_mundo.jpg" assets/
for b in floresta forja neve patio salao; do cp "$G/warrior/cenarios/batalha/$b.jpg" "assets/bg_$b.jpg"; done
python3 rig.py
