# Capítulo 18: O mar volta
Fase `mar`, três missões (`data/missoes/cap18.json`). *Novo:* um chefe que aprende. *Ganha:* Cópia e Ouro Primeiro.

1. **O Ouro e o Azul.** O jogador desenha a onda e as dunas viram mar (`sea_returns`).
2. **Só um instante.** Ele pede o livro (`asks_book`), a máscara trinca, e a luta começa (`scripts/enemy_ai/copy_boss.gd`, ficha `kellan`).
3. **O original.** A pilha de papel: só um tem sombra (`true_shadow`). A máscara se parte (`mask_shatters`). O Copiador. O traço livre e a folha em branco (`free_line`, `scripts/ui/free_stroke.gd`): o desenho do jogador fica na folha, e ele assina o nome do filho. O Ouro (`first_gold`) e o vulto (`watching`).

**Como ele aprende:** cada tipo de golpe (corte, ponta, cada página) tem uma conta. Novo vale 1,5; repetido além do limite (`aprende` em `data/chefes.json`) vale 0,28 e ele o devolve em roxo; outro golpe faz a conta cair. O tempo nunca pesa.
