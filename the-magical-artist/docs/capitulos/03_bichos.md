# Bichos do capítulo 3: como usar

Os nomes e as funções daqui não mudam mais. O lobo, o Uivo e a página já têm o corpo definitivo; as sombras de gente ainda usam os corpos dos moradores.

Para refazer os corpos: `cd tools/arte && python3 feras.py lobo uivo` (`--so-anima` refaz só os movimentos, que moram em `quadrupede.py`).

## O lobo: `WolfActor` (`scripts/npc/wolf_actor.gd`)
Nem inimigo nem amigo: não entra em `Game.combate.inimigos`, não leva golpe e não ataca o Sakray. Altura no ombro: 1,5 m.

```gdscript
var lobo := WolfActor.new(); Game.nivel.add_child(lobo)
lobo.poe(Vector3(x, 0, -0.2), 1.0)          # lugar e lado (1 = olha para a direita); a altura do chão é achada sozinha
await lobo.vai_para(Vector3(x + 6, 0, 0))   # modo: "anda" (padrão), "trota" ou "corre"
await lobo.salta(Vector3(x + 9, 0, 0))      # pulo por cima de vão, raiz ou tronco: (ponto, altura 1.6, segundos 0.7)
await lobo.gesto("uiva")
```

| Função | O que faz |
|---|---|
| `poe(p, lado)` | põe na hora |
| `vai_para(p, modo)` | vai e espera chegar; sinal `chegou` |
| `para()` / `vira(p)` | para onde está / vira para um ponto |
| `salta(p, altura, seg)` | um pulo |
| `gesto(nome, seg)` | `fareja`, `rosna`, `treme` (ciclos, duram `seg`), `uiva`, `deita`, `levanta`, `senta`, `pata`, `carinho`, `cai`. `deita`, `senta` e `cai` deixam o lobo naquela posição até outra ordem. Sinal `gesto_acabou(nome)` |
| `olha(alvo)` | a cabeça segue um `Vector3` ou `Node3D`; `null` solta |
| `perna(k)` | 0 = a pata direita da frente é só rascunho e ele manca; 1 = terminada. A cor de tinta viva chega junto |
| `traco_da_perna()` | `{plano, linhas}` prontos para `rito.conduz("", t.plano, t.linhas, lobo.perna)`; depois `t.plano.queue_free()` |
| `carrega(sim, quem)` | leva uma sombra pendurada na boca pela gola (sem `quem`, nasce uma criança); `carrega(false)` pousa no chão e devolve o nó |
| `luta_junto(sim, guarda)` | ataca os monstros por conta própria; com `guarda` (um ponto) não se afasta 5 m dele. Sinal `acertou(inimigo)` |
| `some(seg)` / `aparece(seg)` | se desfaz e volta em tinta |
| `centro()`, `cabeca()`, `boca()`, `pata()`, `ombro()` | pontos no mundo, para câmera, fala e efeitos |

Uma ordem nova cancela a anterior. Todas as que demoram aceitam `await`.

Para a página: o lobo põe a pata na folha com `await lobo.gesto("pata")`, depois `rito.para_o_livro("lobo", lobo.centro(), 2.0)`, `lobo.some()` e `Game.ganha_pagina("lobo")`.

## O Uivo de Tinta: inimigo `"uivo"` (`scripts/enemy_ai/howl_enemy.gd`)
`Game.combate.cria("uivo", Vector3(x, 0, z), {"arena": Vector2(a, b)})`, ou `["uivo", dx]` nas ondas das missões, como os outros.
- Ronda a uns 7 m, desfeito em neblina (não é alvo). Acende os olhos e rosna (0,75 s), corre, dá o bote e foge.
- Aparar o bote derruba ele por 1,5 s. Qualquer golpe derruba por um instante.
- Com três ou mais vivos: um uiva, atacam dois de cada vez, mais rápidos e com 25% mais força.
- Teme corte, Lobo e Lanterna. Aguenta ponta e Olho. Não dá página.

## A página Lobo Ilustrado: `"lobo"`
`Game.ganha_pagina("lobo")`; `data/summons/lobo.tres`, `scripts/summoning/wolf_summon.gd`. Corre ao lado, pula e derruba quem está perto. Sem luta, fareja.
- Para ele achar algo: `no.add_to_group("enterrado")` ou `"rastro"` (qualquer `Node3D` a menos de 14 m). Na chegada ele chama `no.farejado()`, se existir, emite `achou(no)` e `Game.aviso` recebe `"farejou"`. Cada nó, uma vez por chamada.

## Sombras de gente: `ShadePerson` (`scripts/npc/shade_person.gd`)
```gdscript
var s := ShadePerson.new("crianca", "dormindo", 3)      # "adulto", "adulta", "idoso", "crianca"; pose; sorteio (tamanho e compasso)
Game.nivel.add_child(s); s.global_position = p
s.pose("sentada"); await s.vai_para(q); await s.some(); s.sorri(true)
```
Poses: `de_pe`, `sentada`, `dormindo`, `andando`, `na_boca`. `sorri(true)` acende um sorriso no rosto vazio (a que ouve a música da festa).

## Monstro derrubado
`InkEnemy.derruba(seg)` existe em todos: Mancha, Olho e Uivo caem; chefes ignoram.
