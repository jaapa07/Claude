# Maré de Vidro

RPG de ação 2.5D para navegador, em português. História, personagens, arte e música originais; a estrutura se inspira nos JRPGs de PlayStation 2.

| Modo | Como é feito |
|---|---|
| Vila e santuário | câmera diagonal fixa, cenário com textura de pintura, personagens em pixel art |
| Mapa-múndi | relevo 3D, câmera atrás do personagem, minimapa |
| Batalha | vista lateral em tempo real, fundo em camadas |

## Rodar

```bash
cd jogo && python3 -m http.server 8000
```

Abra `http://localhost:8000`. Abrir o `index.html` direto do disco não funciona, porque o navegador bloqueia módulos.

## Onde mexer

- `js/data.js`: mapas (desenhados em texto), falas, inimigos, itens e preços.
- `js/sprites.js`: aparência dos personagens (`LOOKS`), poses e criaturas.
- `js/battle.js`: golpes, inteligência dos inimigos e atributos.
- `js/world.js`: construção dos cenários. `js/audio.js`: músicas e efeitos. `js/main.js`: laço principal, menus e salvamento.
