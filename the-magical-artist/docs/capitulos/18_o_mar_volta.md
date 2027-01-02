# Capítulo 18: O mar volta
Fase `mar`, três missões (`data/missoes/cap18.json`). *Novo:* um chefe que aprende. *Ganha:* Cópia e Ouro Primeiro.

1. **O Ouro e o Azul.** O jogador desenha a onda e as dunas viram mar (`sea_returns`).
2. **Só um instante.** Ele pede o livro (`asks_book`), a máscara trinca, e a luta começa (`scripts/enemy_ai/copy_boss.gd`, ficha `kellan`).
3. **O original.** A pilha de papel: só um tem sombra (`true_shadow`). A máscara se parte (`mask_shatters`). O Copiador. O traço livre e a folha em branco (`free_line`, `scripts/ui/free_stroke.gd`): o desenho do jogador fica na folha, e ele assina o nome do filho. O Ouro (`first_gold`) e o vulto (`watching`).

**Como ele aprende:** cada tipo de golpe (corte, ponta, cada página) tem uma conta. Novo vale 1,5; repetido além do limite (`aprende` em `data/chefes.json`) vale 0,28 e ele o devolve em roxo; outro golpe faz a conta cair. O tempo nunca pesa.

## Reforço (bloco 7 do plano do mundo 2)
- **De barco em barco** (luta nova na missão 2, entre a conversa da frota e o grande convés; `boat_fight.gd`). Com a maré baixa o próximo barco fica lá em cima e os monstros pulam para cá; com a alta os conveses se igualam e é a hora de pular. Vence quem atravessa: quem ficou para trás cai n'água. São dois barcos, com três monstros cada um e no máximo dois ao mesmo tempo. Entre os dois há agora um vão de 1,5 m (`data/fases/mar.json`).
- **O Ouro copia** (pedido no grande convés, só em "Continuar explorando"; `gold_copies.gd`, `port_people.gd`, `gold_pull.gd`). Três pessoas chegaram com o mar. O jogador puxa a segunda sandália e o segundo remo de dentro dos primeiros. A terceira pede o irmão de volta: o Sakray diz não, e o jogador desenha na vela dela. Prêmio: uma pena, gente morando no porto e o barco com a vela desenhada, que ficam. Está no convés, e não no porto como no plano, para ninguém ter de voltar 130 metros.
- **Teste:** `--capitulo=18 --missao=2 --criterios=res://tools/testes/ouro18.gd`.

## Peso das lutas
`"alivia": true` num passo `luta` (ou uma lista de peças do fundo) liga `scripts/story/off_stage.gd`: amigo fora da tela não é desenhado e volta andando no fim. O Papel de Sakray usa `papel_leve.res` nas lutas. Medir: `--peso=passo` (`tools/testes/peso.gd`).
