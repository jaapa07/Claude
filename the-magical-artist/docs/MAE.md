# Eira, a mãe do Sakray (capítulo 16)

Tem 17 anos e é aprendiz de pintura. Quimono do azul-esverdeado que um dia vira a capa do filho, com o mesmo bordado dourado; avental de linho manchado; calça de trabalho presa no tornozelo; cabelo azul preso com um pincel. Ela não usa capa e a roupa é toda fechada.

## Como pôr outra pessoa no comando
No cabeçalho do capítulo (`data/missoes/capNN.json`):

| Chave | O que faz |
|---|---|
| `"quem_joga": "mae"` | veste o jogador com ela: corpo, rosto no painel, pincel comprido, tinta mais clara |
| `"leva": {...}` | (opcional) o que ela traz no começo, por exemplo `{"vida_max": 120.0, "tinta_max": 110.0}`. Sem isso: 100 e 100, nenhuma página, só o pincel |

- **Falas:** use `"quem": "mae"`. Ela aparece à esquerda, no lugar do herói, e o corpo faz a cara que a fala pede (`"grito"`, `"fechado"`). `"heroi"` também funciona, mas mostra o rosto e o nome do Sakray.
- **A primeira Onça:** `{"tipo": "pagina", "nome": "onca"}` põe a página no atalho 1. Enquanto a Eira joga, essa página é "A primeira Onça": 55% do tamanho, treme quando para, bate com 7 em vez de 12. Não há outras páginas, Defensor, especial, tinteiro nem traços.
- **Ela não gasta penas.** Subir de nível fica travado enquanto ela joga.

## O que é do Sakray não muda
`Game.assume()` guarda o que é dele (vida e tinta máximas, páginas, níveis, reforços, atalhos, arma, traços, tinteiros, especial, artefatos, imagens, penas) e põe os dados dela no lugar. No arquivo salvo, os dele vão como estavam e os dela ficam em `"emprestado"`, para o "continuar". Quando o capítulo acaba, `Game.devolve()` apaga a parte dela. O que ela ganha pelo caminho (gota dourada, pena, tinta máxima) fica no passado.

O ponto da história, vestígios, memórias, baús abertos e pinturas continuam sendo do jogo e seguem adiante.

`simula()` (começar direto num capítulo) segue a mesma regra: o que se ganha no 16 não entra no Sakray do 17.

## Arquivos
| O quê | Onde |
|---|---|
| Modelo, sombra e versões de longe | `assets/characters/mae/mae.glb`, `mae_sombra.glb`, `mae.lod` (26 mil triângulos de perto, 5 mil de longe; o Sakray tem 41 mil) |
| Pintura | `mae_cor.png` (1024), `mae_rosto.png` (normal, fechado, grito), `mae_mapa.png` |
| Pincel comprido | `assets/weapons/pincel.glb`, tipo `"pincel"` em `InkWeapon.TIPOS`; mesmos golpes, defesa e voo guiado da lança |
| Retratos | `assets/ui/retratos/mae.webp`, `mae_grito.webp`, `mae_fechado.webp` |
| Quem faz tudo isso | `tools/arte/mae.py --grava`, depois `leve.py --sombra characters/mae/mae=2000` e `leve.py --lod` |

O esqueleto é o do Sakray, osso por osso, e o `mae.glb` não traz movimentos: `HeroBody` usa os do `sakray.glb`, que não mudou. A altura é 93% da dele (`HeroBody.OUTROS`).

## Teste
`godot --headless --path . -- --robo --capitulo=16 --missao=0 --criterios=res://tools/testes/mae.gd` confere o arquivo salvo em sete situações. Com tela, `--fixed-fps 30` e `--fotos=pasta`, fotografa vinte movimentos e o rosto.

Retratos: são o próprio modelo, visto de três quartos, com as três caras do jogo.
