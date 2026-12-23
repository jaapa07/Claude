# Cata-Vento

Jogo 3D de mundo aberto que roda no navegador. Uma ilha de 3 × 3 km, sem carregamento entre regiões. O vento foi embora; Bia e o Caramelo religam seis cata-ventos gigantes, e cada um devolve vento e cor à sua região. Dá para correr, escalar, nadar e planar com uma pipa. Não há combate.

## Rodar

Não tem build nem dependência para instalar. Como usa módulos, precisa de um servidor:

```
cd mundo && python3 -m http.server 8000
```

Depois abra `http://localhost:8000`. Precisa de WebGL 2.

## Controles

| Tecla | Ação |
| --- | --- |
| W A S D, mouse | andar e olhar |
| Espaço | pular; no ar, abre ou fecha a pipa |
| Shift | correr; planando, mergulhar |
| E | conversar e usar |
| Q | Caramelo fareja |
| C | soltar da parede ou da pipa |
| M, Esc, H | mapa, menu, esconder a tela |

Também aceita toque e controle.

## Onde mexer

| Arquivo | O que tem |
| --- | --- |
| `js/lugares.js` | regiões, cata-ventos, lugares, estradas, rio e colunas de ar |
| `js/gera.js` | relevo, cores e vegetação (sempre a mesma ilha) |
| `js/jogo.js` | história, falas, desafios, pedidos, salvamento |
| `js/jogador.js` | movimento e câmera |
| `js/obras.js`, `js/gente.js`, `js/arvores.js` | construções, personagens e plantas |
| `js/mat.js`, `js/ceu.js`, `js/agua.js`, `js/pos.js` | luz, céu, água e acabamento da imagem |
| `js/som.js` | música e efeitos, gerados na hora |

O progresso fica no navegador, em `cata-vento-v1`.
