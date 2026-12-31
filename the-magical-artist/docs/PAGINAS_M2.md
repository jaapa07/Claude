# As páginas do mundo 2

Cinco páginas novas e a mão embaralhada. Fichas em `data/summons/<id>.tres`; os níveis (Tinta Viva, Obra-prima) valem para todas, como nas antigas.

| página | tinta | em cena | descanso | força | o que faz |
|---|---|---|---|---|---|
| `escorpiao` | 30 | 14 s | 18 s | 12 | Anda sozinho e ferroa. Veneno de 5 s: 4,5 de dano por segundo e o alvo a 55% da pressa. Enquanto o veneno corre, belisca com as pinças (7). |
| `arco` | 24 | 12 s | 18 s | 14 | O ataque vira arco. Segurar puxa a corda (cheia em 0,7 s), mira sozinho até 13 m; soltar dispara. Toque rápido: 0,55 da força; corda cheia: 1,5. Defender continua com a arma dele. |
| `ancora` | 28 | 8 s | 16 s | 20 | Cai do alto no mais perto, prende 3 s, puxa quem está até 4,6 m, sobe e cai de novo se der tempo. Traz ao chão quem voa. |
| `muralha` | 26 | 8 s | 18 s | – | Parede de 1,5 m na frente dele. Para golpes e orbes (aguenta 130 de dano), prende por 1,6 s quem encosta, dá para subir. As flechas dele passam por ela. |
| `copia` | 18 | 12 s | 22 s | – | A próxima página sai em dobro: a segunda roxa e dourada, com metade da força e do tempo. Não ocupa lugar entre as três em cena. |

Chefes (`firme` 0): nunca ficam presos, nunca abaixo de 62% da pressa, e o veneno tira 55%.

## O que a história pode usar

- `Game.combate.flecha(de, para, forca := 1.0)`: cria a flecha (14 × força; atravessa, perde 15% a cada alvo; voa até 18 m).
- `Game.combate.flechou(onde, em)`: avisa cada toque. `em` é o monstro, um nó do grupo `alvo_de_flecha`, a parede, ou `null` (chão ou fim do voo).
- Grupo `alvo_de_flecha` (Node3D, `set_meta("raio", 0.6)` opcional): o que a história quer que a flecha acerte. O arco mira nele quando não há monstro por perto, e ele fica aceso por 5 s.
- `Game.combate.acende(onde, seg, em, raio)`: uma chama de tinta; de noite é luz de verdade. No máximo quatro ao mesmo tempo.
- `Game.invocacoes.embaralha(sim)`: apertar uma página faz sair a de `Game.invocacoes.proxima` (a gota dela treme), pelo menor dos dois custos, e as cartas trocam de lugar. Os atalhos salvos não mudam. Sinal `embaralhou`.
- Em qualquer monstro: `prende(seg)`, `atrasa(k, seg)`, `envenena(dps, seg)`, `preso()`, `envenenado()`, `larga_tinta()`.

## Onde está

- Quem age: `scripts/summoning/{scorpion,bow,anchor,scroll,copy}_summon.gd`, `scorpion_body.gd`; `scripts/combat/{ink_arrow,ink_bow,ink_glow}.gd`; peças em `scripts/vfx/page_shapes.gd`.
- Desenhos: `python3 tools/arte/desenhos_deserto.py [pasta de prova]` refaz tudo (desenhos, pinceladas, cartas dos níveis, papel da muralha e o segundo atlas, `paginas2.png`: o primeiro não mudou de tamanho).
- Sons: `corda flecha ancora ferrao pinca muralha copia` em `tools/audio/efeitos.py`.
- Aquecimento: `WarmUp.PAGINAS_DO_DESERTO` diz em que capítulo cada uma chega; antes disso nada delas é preparado. O livro só mostra os cinco lugares novos a partir do capítulo 10.
- Teste: `godot --headless --path . --fixed-fps 60 -- --robo --capitulo=1 --missao=8 --criterios=res://tools/testes/paginas_m2.gd [--so=arco,copia] [--fotos=pasta]`.

## Trocar o escorpião pelo modelo

Basta chegar `assets/creatures/escorpiao.glb` com `escorpiao_cor.png` (nariz em +Z; movimentos `parado`, `anda`, `pinca`, `ferrao`). `scorpion_body.gd` passa a usar os dois sozinho. O golpe vale aos 0,24 s da pinça e 0,27 s do ferrão (`BATE` em `scorpion_summon.gd`): conferir com os movimentos novos. O sombreado de chão entra se houver `escorpiao_sombra.glb`.
