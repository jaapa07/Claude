# Galpão: protótipo de FPS realista no navegador

`web/` é o jogo pronto (WebGL2, sem etapa de build). Para rodar: `python3 -m http.server -d game/web` e abrir `http://localhost:8000`.

## O jogo
Ondas de drones (sentinela, kamikaze, blindado), carabina e escopeta, granadas, barris explosivos, suprimentos, uma melhoria a cada onda, três dificuldades, combo e pontuação. Dá para deslizar, escalar caixas e subir na passarela.

WASD anda, Shift corre, C agacha ou desliza, Espaço pula ou escala, mouse atira e mira, R recarrega, Q ou a roda troca de arma, 1 a 3 escolhem a melhoria, G granada, F lanterna. Funciona com controle e no toque.

## Como a imagem é feita
- **Cenário** modelado por script no Blender (`build/level.py`), com materiais PBR fotografados.
- **Luz indireta** calculada com path tracing no Cycles (`build/bake.py`) e gravada em lightmap; o sol direto é em tempo real, com sombra, para também atingir arma e inimigos.
- **Arma, luvas e drone** em `build/models.py` e `build/hands.py`, com desgaste, poeira e normais assados em textura.
- **Tempo real** em `web/render.js`: poças com reflexo planar, reflexo com correção de paralaxe, luz volumétrica, bloom, AgX, FXAA e resolução dinâmica.
- **Som** todo sintetizado em `web/sound.js`.

## Refazer os assets
Precisa de Python 3.13 com `bpy`, `pyoidn`, `numpy`, `pillow`, e das texturas 1K do Poly Haven em uma pasta `<materiais>` com nomes `<id>__baseColor.jpg` etc.

    python build/tex.py <materiais> web/tex
    python build/level.py w
    python build/bake.py w web/tex sky 4096 32         # idem sun; depois merge, pano 512 160, sky360 512 4
    python build/models.py w <generic-hand> 2048 <materiais> gun   # idem arm, drone, shot, props
    python build/pack.py w web
    node build/shot.cjs web saida_ 960 540 roteiro.cjs # capturas de tela e testes

## Licenças
Texturas e céu: Poly Haven (CC0). Mãos: `@webxr-input-profiles/assets` (MIT, Amazon). three.js e three-mesh-bvh (MIT). O resto foi feito para este projeto.
