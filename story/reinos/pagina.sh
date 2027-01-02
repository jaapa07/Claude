# pagina.sh N : cria heroi/reiN/film.html
cd "$(dirname "$0")/../heroi"; mkdir -p rei$1; cat > rei$1/film.html <<H
<!doctype html>
<html><head><meta charset="utf-8"><title>O Lobo e o Trevo</title>
<script type="importmap">{"imports": {"three": "../../engine/vendor/three.module.js"}}</script>
<style>
@font-face { font-family: 'Oswald'; font-weight: 700; src: url('../../engine/vendor/fonts/oswald-latin-700-normal.woff2') format('woff2'); }
@font-face { font-family: 'JetBrains Mono'; font-weight: 700; src: url('../../engine/vendor/fonts/jetbrains-mono-latin-700-normal.woff2') format('woff2'); }
html, body { margin: 0; background: #000; } canvas { display: block; }
</style>
<script src="timing.js"></script>
</head><body>
<canvas id="film" width="1080" height="1920"></canvas>
<script type="module">
import '../../reinos/ep$1.js';
</script></body></html>
H
