# Elemental Echo 0.9 • Guia de animação

Extraia os pacotes na raiz do projeto. Os WebP de execução já estão no ZIP principal. Os PNGs são para edição.

## Movimentos

Os 480 arquivos poses/HD_FF.png têm 176 × 176 px com alfa. H indica Aqua 0, Faísca 1 ou Vento 2. D segue sul, sudoeste, oeste, noroeste, norte, nordeste, leste, sudeste de 0 a 7. FF é o quadro 00 a 19. Cada grupo de cinco quadros representa preparação, transição, impacto e recuperação. Use 00–04 para o corte, 05–09 para o retorno, 10–14 para o especial e 15–19 para a esquiva. No atlas echo/strikes.webp a coluna é H × 8 + D e a linha é FF, com célula de 168 px.

Com Blender 4.3 e a pasta poses criada, rode para cada modelo em um terminal Bash.

```bash
H=0 blender -b models/01-Aqua.blend -P golpes.py
H=1 blender -b models/02-Faisca.blend -P golpes.py
H=2 blender -b models/03-Vento.blend -P golpes.py
node atlas.cjs
```

## Efeitos

Os 180 PNGs em FX usam 256 × 256 px. Cada uma das 15 sequências possui 12 quadros. A linha no atlas echo/poderes.webp é H × 5 + ação. A ordem é corte, retorno, especial, esquiva e impacto. Use a coluna 0 a 11 de acordo com a fração de tempo da ação. O centro de rotação é o meio da célula. Execute node poderes.cjs para regenerar os arquivos. Os dois scripts Node de arte precisam de @napi-rs/canvas. Para atualizar o jogo, execute python3 build_echo.py.
