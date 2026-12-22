# Parque aquático

Passeio 3D em primeira pessoa por um parque aquático com 81 banhistas. Roda no navegador (WebGL2), sem etapa de build.

```
python3 -m http.server -d parque/web 8000   # http://localhost:8000
```

| Tecla | Ação |
|---|---|
| WASD, Shift | andar e nadar, apressar |
| Mouse | olhar |
| 1, 2, 3 | descer nos toboáguas azul, amarelo e de raias |
| E | descer quando estiver no topo da torre |
| Espaço | pular |
| Esc | menu |

No celular: lado esquerdo da tela anda, lado direito olha. "Só assistir" percorre oito planos de câmera.

## Como funciona

- **Água** (`web/water.js`): ondas em textura periódica, simulação de ondulações de 896 × 560 que reage a pessoas, cascata e toboáguas, cáusticas por refração de malha, refração em espaço de tela com absorção por profundidade, reflexo planar e espuma.
- **Pessoas** (`web/people.js`): 14 corpos, 20 ossos, cinemática inversa de braços e pernas. Os movimentos são calculados, não há captura. Todos os corpos são adultos; a roupa de banho substitui a geometria que cobre.
- **Materiais** (`web/mats.js`): luz indireta assada, sombra em tempo real perto da câmera e assada ao longe, piso e pele molhados.
- **Imagem** (`web/render.js`): oclusão, névoa, antisserrilhado temporal, brilho, adaptação de exposição.
- **Som** (`web/sound.js`): todo sintetizado.

## Reconstruir os dados

`build/` usa Blender (`pip install bpy`), numpy, scipy, pillow e pyoidn: `park.py` + `join.py` + `props.py` (geometria), `tex.py` (texturas), `bake.py` (luz), `people.py` + `lod.mjs` (gente), `pack.py <trabalho> <web> <céu 4k .exr>` (leva para `web/data`).

## Origem do material

Tudo em CC0: texturas e céus do Poly Haven; corpos, peles e cabelos do MakeHuman, pelas edições CC0. three.js e three-mesh-bvh são MIT (`web/lib/LICENSES.txt`). Arquitetura, plantas, móveis e roupas foram modelados aqui.
