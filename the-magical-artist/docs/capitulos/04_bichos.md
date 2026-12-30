# Bichos, povo e página do capítulo 4

Tudo no compasso do tambor. A cada golpe do tambor a missão chama **`DrumBeat.bate(1.0)`**: a dança, o povo, os imitadores, a página e as lanternas (`mundo.festa.bate`) seguem dali. Sem batidas, o compasso continua sozinho no último ritmo. `DrumBeat.fase` conta as batidas.

## O Imitador (`imitador`)
Entra como qualquer monstro: `Game.combate.cria("imitador", ponto)` ou `"imitador"` nas ondas da missão. A classe é `MimicEnemy`.
- Um segundo depois do golpe do Sakray ele o repete com a mesma arma e a mesma força, em roxo. No máximo dois copiam ao mesmo tempo. Se ninguém golpeia, ele provoca com um golpe fraco a cada 4 segundos, mais ou menos.
- A máscara racha quando ele leva um golpe forte (o terceiro da sequência, uma página pesada) enquanto copia um fraco, quando a cópia é aparada ou depois de 34 de dano somado. Na terceira ela cai, conta como vencido e fica a pessoa de joelhos.
- Antes de `cria` dá para escolher por fora: `mascara_` (0 okame, 1 raposa, 2 oni, 3 risonha) e `roupa` (0 a 7) são lidas ao entrar em cena; sem isso elas se alternam.

| Chamada | O que faz |
|---|---|
| `MimicEnemy.todos_na_roda(centro, raio_x, raio_z)` | Todos dançam em volta do ponto. Não atacam nem apanham |
| `MimicEnemy.todos_lutam()` | A luta começa |
| `quem.trinca()` | Uma rachadura, para a cena |
| `quem.liberto` (sinal) | A máscara dele caiu |
| `MimicEnemy.libertos_vao()` | As pessoas de joelhos somem devagar. Fora isso, ficam em cena |

## O povo (`FestivalCrowd`)
Só enfeite: não luta e não tem colisão. Um grupo inteiro custa quatro desenhos de tela.
```
var p := FestivalCrowd.new().roda(Vector3(68, mundo.altura(68), 0), 14, 4.4, 2.3, 32.0); mundo.add_child(p)
var f := FestivalCrowd.new().fila([[60, -3.2, 20], [61.2, -3.4, 0]]); mundo.add_child(f)
```
- `roda(centro, quantos, raio_x, raio_z, volta)`: `volta` = batidas para dar a volta inteira (0 = no lugar).
- `fila([[x, z, giro], ...], danca)`: `danca` 0 ou 1 = dançam, 2 = ficam olhando.
- `poe(ponto, giro, mascara, roupa, danca, tamanho)`: uma pessoa (tamanho 0,7 = criança; máscara 4 = em branco).
- `para(seg)` e `volta_a_dancar(seg)`, `some(seg)` e `aparece()`.

## Uma pessoa só (`FestivalBody`)
`FestivalBody.new("festeira" ou "festeiro", mascara, roupa, pele)`; máscara -1 = sem rosto nenhum. `toca(nome)`: `parado`, `anda`, `danca_a`, `danca_b`, `aviso`, `golpe_1` a `golpe_3`, `apanha`, `racha`, `cai`, `ajoelhada`, `levanta`, `sentada`, `dormindo`. Também `quebra(n)`, `parte()`, `tinta(0 a 1)` (1 = tomada pela tinta).

## Sombras de gente (`ShadePerson`)
A mesma chamada de antes, com corpo novo e pose de verdade: `de_pe`, `sentada`, `dormindo`, `andando`, `na_boca`, e mais `ajoelhada` e `danca`.

## A página Máscara Risonha (`mascara`)
Ganha-se como as outras (id `mascara`). Ele a joga, ela ri e dança por 6 segundos, e os monstros a até 9 m vão atrás dela. Cada golpe que ela leva encurta o tempo; no fim estoura. Chefes não caem nela. Ocupa o lugar da serpente, que não era usado, nas folhas do livro.
