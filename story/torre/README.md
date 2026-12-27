# A Torre

Série de RPG em episódios verticais (1080x1920), 7 por temporada (a temporada 1 foi retirada; está só no histórico do git), com 10 heróis em recorte animado e narração em Chatterbox.

- `roteiro.txt`: falas de todos os episódios (`personagem|texto|pausa`; `+` é o treino de abertura)
- `motor.js`: heróis, cenários, monstros, painéis de RPG e ferramentas de luta; `epN/cenas.js`: as cenas de cada episódio
- `audio.py`: trilha e efeitos sintetizados a partir de `epN/sons.json`
- `faz.sh EP som` e `faz.sh EP video`: montam um episódio

## Temporada 2: "A TORRE 2" (ep8 a ep14 = episódios 1 a 7 da temporada)

Saída: `epN/a-torre-t2-ep1.mp4` … `ep7.mp4`. As páginas carregam `t2.js` depois de `motor.js`.

- `t2.js`: a segunda torre (`torre2`), os cenários novos, os chefes (`MO.porteiro/kraken/verme/fenix/colosso`), os monstrinhos, `dupla` (golpe em dupla), `golpeDez` e `forma` (Forma Dez).
- `PREP` cria, ao abrir a página, duas versões recoloridas do Brasa: `sombra` (o Noventa e Nove) e `dez` (Forma Dez). Nenhuma imagem nova.
- Personagens novos no `roteiro.txt`: `a` (Antônio) e `x` (o Noventa e Nove).

| Ep | Título | Nível | Chefe |
|---|---|---|---|
| 1 | Levaram o Pipoca | 1 → 5 | Porteiro |
| 2 | O Kraken | 5 → 15 | Kraken |
| 3 | O Verme | 15 → 25 | Verme |
| 4 | O Espelho | 25 → 40 | os reflexos |
| 5 | A Fênix | 40 → 60 | Fênix |
| 6 | O Noventa e Nove | 60 → 85 | luta perdida e Forma Dez |
| 7 | Nível Cem | 85 → 100 | o Noventa e Nove |

## Temporada 3 (`ep15` a `ep21`)

As torres eram os chifres de um gigante, e ele acordou. Os dez atravessam o corpo dele, quebram o limite do nível 100, perdem tudo e vencem sem número nenhum. Os cenários, o Gigante, os chefes e o Sistema com rosto estão em `t3.js`, carregado depois de `t2.js`.

| Ep | Pasta | Título | Chefe | Nível |
|---|---|---|---|---|
| 1 | `ep15` | O Gigante Acordou | Pulga gigante | 100 → 150 |
| 2 | `ep16` | A Boca | Rei Cárie | 150 → 220 |
| 3 | `ep17` | A Barriga | Rei Gosma (entra no grupo) | 220 → 320 |
| 4 | `ep18` | O Sonho | Pesadelo | 320 → 420 |
| 5 | `ep19` | O Coração | Guardião do Coração | 420 → 550 |
| 6 | `ep20` | Nível Zero | O Sistema tira todos os níveis | 550 → 0 |
| 7 | `ep21` | Sem Limite | O Sistema | sem número |
