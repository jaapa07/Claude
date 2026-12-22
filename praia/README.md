# Praia

Passeio 3D em terceira pessoa por uma enseada inspirada no litoral de Santa Catarina: água esmeralda, ondas que quebram, costões de granito e Mata Atlântica. Roda no navegador (WebGL2), sem etapa de build. O lugar é inventado, não reproduz uma praia existente.

```
python3 -m http.server -d praia/web 8000   # http://localhost:8000
```

| Tecla | Ação |
|---|---|
| WASD, Shift | andar e nadar, correr |
| Mouse, roda | girar a câmera, aproximar |
| Espaço | pular |
| E | sentar e levantar |
| Esc | menu |

No celular: lado esquerdo da tela anda, lado direito gira a câmera, dois dedos aproximam. Controle de videogame: analógicos, A pula, B senta, gatilho direito corre. "Só assistir" percorre sete planos de câmera. São oito personagens à escolha no menu.

## Como funciona

- **Mar** (`web/mar.js`): a onda cresce ao entrar no raso, inclina, quebra, vira espuma e sobe pela areia. As mesmas funções existem em JavaScript e no shader, então quem nada, boia ou surfa acompanha a onda desenhada. A cor vem da absorção da luz pela profundidade, com refração, cáusticas, reflexo planar e luz atravessando a crista.
- **Jogador e câmera** (`web/main.js`): anda, corre, pula, nada, boia e senta, com passagem suave entre poses. A câmera desvia de terreno e objetos. Dá para subir nas pedras, na passarela e no posto de guarda-vidas. Os pés deixam pegadas, que a onda apaga.
- **Movimentos** (`web/gente.js`): passada, nado, frescobol, surfe e outros, calculados por cinemática inversa, sem captura.
- **Pessoas** (`web/people.js`, `web/mats.js`): sombra de contato gravada em cada ponto, relevo da pele tirado da textura, cabelo de perto em cascas recortadas em fios e dobras de tecido calculadas.
- **Paisagem** (`web/cena.js`): areia pisoteada, seca e molhada, granito e copas da mata, que de perto são feitas de ramos com folhas.
- **Som** (`web/som.js`): todo sintetizado.

Os arquivos `render.js`, `mats.js`, `people.js` e `agua.js` vieram do parque aquático (`../parque`), com adaptações.

## Reconstruir os dados

`build/` usa Blender (`pip install bpy`), numpy, scipy e pillow:

```
python build/terra.py web/data              # relevo, máscaras e posições
python build/props.py <trabalho>            # objetos.glb, copiar para web/data
python build/tex.py <texturas 1k> web/tex   # texturas
python build/detalhe.py web/tex             # espuma e areia pisoteada, calculadas
python build/gente.py <anny/data/mpfb2> <ara3d-data/assets> <trabalho>   # corpos, roupas e cabelos
MOD=<pasta com meshoptimizer> LIB=$PWD/web/lib node build/gente.mjs <trabalho> <trabalho>
python build/cor_cabelo.py <trabalho> web/data                           # grava gente.bin e gente.json
```

## Origem do material

Tudo em CC0: texturas e céu do Poly Haven; corpos, peles e cabelos do MakeHuman, pelas edições CC0. three.js e three-mesh-bvh são MIT (`web/lib/LICENSES.txt`). Relevo, pedras, barcos, posto, plantas e roupas foram modelados aqui. Todos os corpos são adultos.
