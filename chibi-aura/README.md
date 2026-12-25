# Chibi Aura: três protótipos

Três jogos 3D no navegador com os cinco chibis de [glbpack](https://github.com/jaapa07/glbpack), para comparar e escolher qual continuar.

| Protótipo | Como é |
| --- | --- |
| Arena | Luta 1 contra 1, torneio de quatro lutas |
| Mundo aberto | Ilha com voo, quatro regiões, missões, níveis, grupo de até cinco e dragão no fim |
| Horda | Cerca de cinco minutos contra ondas de inimigos, com escolha de poderes a cada nível |

## Rodar

```
python3 -m http.server 8000 --directory chibi-aura
```

Abra `http://localhost:8000`. Não tem etapa de build. Funciona no teclado e no toque.

## Onde mexer

- `js/heroi.js`: atributos dos personagens e todas as poses
- `js/lutador.js`: combo, voo, energia e especiais
- `js/mobs.js`: vida, dano e comportamento dos inimigos
- `js/arena.js`, `js/mundo.js`, `js/horda.js`: regras de cada protótipo
- `ferramentas/rig.mjs`: cria o esqueleto e deixa os modelos leves (60 mil para 18 mil triângulos). Os GLB de `modelos/` já saem com esqueleto e servem em outros projetos.

Personagens e inimigos: © 2026 Rodrigo, todos os direitos reservados. three.js: licença MIT em `lib/`.
