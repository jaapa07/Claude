#!/bin/sh
# Cria a pasta de um episódio a partir do motor da série: sh tools/novo_ep.sh ep03-gol-em-dois-idiomas
set -e
S=$(cd "$(dirname "$0")/.." && pwd); E="$S/$1"; mkdir -p "$E/src" "$E/voices" "$E/tools" "$E/fonts"
cp "$S"/src/lib.js "$S"/src/paper.js "$S"/src/post.js "$S"/src/stage.js "$S"/src/kit.js "$S"/src/mundo.js "$S"/src/main.js "$E/src/"
[ -f "$E/src/shots.js" ] || cp "$S/src/shots.js" "$E/src/shots.js"
cp "$S/index.html" "$E/"; cp "$S"/fonts/* "$E/fonts/"; cp "$S/tools/timeline.py" "$E/tools/"; printf "out/\n" > "$E/.gitignore"
echo "$E"
