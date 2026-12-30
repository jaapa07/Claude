# O que deixa a luta gostosa

Os números ficam em `data/diversao.json`; mude lá, sem tocar no código. Depois rode:

```bash
python3 tools/testes/confere_dados.py
```

```bash
godot --headless --path . --fixed-fps 60 -- --robo --criterios=res://tools/testes/diversao.gd --missao=8
```

O segundo comando testa cada item abaixo dentro do jogo. `--so=combo` testa só um. Com tela e `--fotos=pasta`, fotografa.

## Traço Vivo (`combo`)

A pincelada embaixo da barra de tinta. Cada golpe tem um tipo: `corte1`, `corte2`, `estocada`, `giro` (no ar), `guiada`, `aparada`, `devolvido`, `especial` e o nome de cada página chamada.

| valor | o que faz |
|---|---|
| `tempo`, `tempo_toque` | segundos até o traço secar (no celular é um pouco mais) |
| `seca` | ao secar, cai um nível e ganha esta fração do tempo para reagir |
| `sem_alvo` | velocidade do tempo quando não há monstro vivo (entre uma leva e outra) |
| `memoria`, `repete` | um tipo que já apareceu `repete` vezes nos últimos `memoria` golpes não faz mais crescer |
| `novo`, `igual` | pontos de um tipo que não estava na memória e de um que estava |
| `cansa` | cada golpe repetido enche menos o tempo; quem só repete perde o traço |
| `niveis` | pontos para x1, x2, x3 e x4 |
| `tinta`, `brilho` | quanto rende cada golpe em cada nível |
| `rastro`, `claro` | largura e luz do rastro da arma |
| `escala`, `volume` | a nota do impacto, em semitons a partir do ré, e a altura do som |

Só apertar atacar chega ao x3 e cansa. Misturar pulo, guarda na hora certa, arma guiada e páginas leva ao x4. Ser ferido acaba com o traço; aparar e defender, não.

## Esquiva perfeita (`esquiva`)

Esquivar bem na hora do golpe: o mundo quase para, uma silhueta de tinta leva o golpe no lugar do Sakray, a tinta volta e o golpe conta para o Traço Vivo. Comemora uma vez por esquiva.

| valor | o que faz |
|---|---|
| `janela` | segundos do começo da esquiva em que ela vale |
| `tinta`, `brilho` | quanto ele ganha |
| `lento`, `ritmo` | quanto dura e quão devagar fica o mundo |
| `folego` | segundos sem poder ser ferido depois |
| `palavra` | o que aparece pintado sobre ele |

## Explicações (`ensina`)

A Tinta fala cada uma destas frases uma vez por jogo salvo, na primeira vez em que a novidade acontece.
