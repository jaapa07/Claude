# A Torre

Série de RPG em 7 episódios verticais (1080x1920), com 10 heróis em recorte animado e narração em Chatterbox.

- `roteiro.txt`: falas de todos os episódios (`personagem|texto|pausa`; `+` é o treino de abertura)
- `motor.js`: heróis, cenários, monstros, painéis de RPG e ferramentas de luta; `epN/cenas.js`: as cenas de cada episódio
- `audio.py`: trilha e efeitos sintetizados a partir de `epN/sons.json`
- `faz.sh EP som` e `faz.sh EP video`: montam um episódio

## Season 2: "A TORRE 2" (ep8 to ep14 = season 2, episodes 1 to 7)

Output: `epN/a-torre-t2-ep1.mp4` … `ep7.mp4`. The film pages load `t2.js` after `motor.js`.

- `t2.js`: the second tower (`torre2`), its sets (mar, banquisa, deserto, tripa, salao, neve, topo, fora2), bosses (`MO.porteiro/kraken/verme/fenix/colosso`), small monsters, `dupla` (duo attack), `golpeDez` (Strike of Ten), `forma` (Form Ten).
- `PREP` builds two recoloured copies of Brasa when the page loads: `sombra` (the Ninety-Nine) and `dez` (Form Ten). No new image files.
- Speakers added to `roteiro.txt`: `a` (Antônio) and `x` (the Ninety-Nine).

| Ep | Title | Level | Boss |
|---|---|---|---|
| 1 | Levaram o Pipoca | 1 → 5 | Porteiro |
| 2 | O Kraken | 5 → 15 | Kraken |
| 3 | O Verme | 15 → 25 | Verme |
| 4 | O Espelho | 25 → 40 | the reflections |
| 5 | A Fênix | 40 → 60 | Fênix |
| 6 | O Noventa e Nove | 60 → 85 | lost fight, Form Ten |
| 7 | Nível Cem | 85 → 100 | o Noventa e Nove |
