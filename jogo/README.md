# Maré de Vidro

RPG de ação em português que roda no navegador, inspirado no jeito dos JRPGs clássicos: vilas em vista diagonal, mapa-múndi 3D e luta lateral em tempo real. Arte, música e efeitos são originais e gerados por código.

## Rodar

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000` nesta pasta. Não há etapa de build.

## Onde mexer

| Arquivo | Conteúdo |
| --- | --- |
| `js/data.js` | Mapas (em texto), falas, inimigos, itens, objetivos |
| `js/atelie.js`, `js/tone.js` | Pintor de pixel art: volume, contorno, sombra projetada, materiais e tons |
| `js/elenco.js` | Os personagens: corpo, rosto, cabelo, roupa e arma de cada um (`LOOKS`) |
| `js/poses.js` | Poses, caminhada e o jeito de lutar de cada herói (`JEITO`) |
| `js/bichos.js` | Criaturas e chefes |
| `js/estampas.js` | Moradores e deuses ilustrados: folha de arte embutida, animação dos corpos e retratos |
| `js/herois.js`, `js/folhas.js` | Heróis ilustrados: qual desenho da folha vale para cada golpe, e a folha embutida |
| `js/chars.js` | Quadros recortados e retratos com expressão |
| `js/art.js` | Materiais, chão, folhagem, água, casas, objetos |
| `js/post.js` | Atmosfera: luz dos lampiões, sombra de nuvens, névoa, aurora, foco e cor |
| `js/marcos.js` | Moinho, drakkar, colossos, bichos, peixes e serras |
| `js/lands.js` | Peças dos mundos nórdico e egípcio |
| `js/world.js` | Montagem dos mapas, colisão, clima |
| `js/arena.js` | Cenários das batalhas |
| `js/battle.js` | Combate, golpes (`ARTS`), companheiros e inimigos |
| `js/feras.js`, `js/feras-folha.js` | Criaturas ilustradas: poses e folha de arte (`MONS` e `BANDOS`, em `data.js`, dizem nome, força e onde aparecem) |
| `js/menus.js` | Abas do menu, loja e forja, missões, caçadas (`CACAS`) e tela de vitória |
| `js/main.js` | Laço principal, entrada, menus, diálogo, salvamento |
| `js/audio.js` | Música e efeitos |

## História

A Chama do farol é a última brasa do primeiro sol e se partiu em três centelhas.

- **Fiorde de Eira (nórdico):** Thor perdeu o martelo de novo, Loki guarda o portão com um enigma, a valquíria Sigrún entra no grupo. Chefe: Hrym.
- **Vale do Sol Poente (egípcio):** Anúbis pesa o coração contra a pena de Maat e entra no grupo. Ísis conta a busca por Osíris, Bastet vende itens. Chefe: Apófis.
- **Santuário da Maré:** enigma dos braseiros. Chefe: Guardião Abissal.

Os três lugares ficam abertos desde o começo; o objetivo na tela sugere a ordem. O progresso fica no `localStorage`.
