# Controles (remapeáveis em Opções)

| Ação | Teclado / mouse |
|---|---|
| Mover (8 direções) | WASD ou setas |
| Ataque (combo de 3; segure e solte para ataque carregado, 20 de vigor) | J ou botão esquerdo |
| Defesa frontal (segurar) | K ou botão direito |
| Esquiva (rolamento) | Espaço |
| Interagir / falar / confirmar | E |
| Habilidade da criatura (na direção atual) | Q |
| Trocar criatura ativa (recarga de 6 s) | Tab |
| Comportamento da criatura (Acompanhar, Atacar alvo, Proteger, Preservar) | C |
| Captura: 1º F mira, 2º F lança o Selo; Tab troca de alvo; K cancela | F |
| Ecos (Raiz Viva após o Cervo) | 1 e 2 (no toque, os dois botões acima do Escudo; só aparecem com um Eco equipado) |
| Tônico | R |
| Equipe / menu | I |
| Pausa | Esc |

## Controle (gamepad)

Conecte o controle (no iPhone, por Bluetooth) e aperte um botão: as dicas do jogo passam a mostrar os nomes dele e, no celular, os botões da tela somem até o próximo toque. Teclado e toque continuam funcionando ao mesmo tempo. Nomes de Xbox, PlayStation ou Nintendo conforme o aparelho (a posição do botão é a mesma).

| Ação | Xbox | PlayStation | Nintendo |
|---|---|---|---|
| Mover | analógico esquerdo ou direcional | igual | igual |
| Interagir / confirmar / passar a fala | A | Xis | B |
| Esquiva (segure para correr com as Botas do Vento) / voltar nos menus | B | Bola | A |
| Ataque (segure e solte: golpe forte) | X | Quadrado | Y |
| Habilidade da criatura | Y | Triângulo | X |
| Trocar criatura; com o selo na mira, trocar de alvo | LB | L1 | L |
| Selo: mirar e lançar | RB | R1 | R |
| Defesa (segurar); com o selo na mira, cancelar | LT | L2 | ZL |
| Tônico | RT | R2 | ZR |
| Eco 1 / Eco 2 | analógico direito para a esquerda / direita | igual | igual |
| Comportamento da criatura | apertar o analógico esquerdo (L3) | L3 | L3 |
| Mapa | apertar o analógico direito (R3) | R3 | R3 |
| Equipe | View | Share | - |
| Pausa (abre e fecha) | Menu | Options | + |

Nos menus: direcional ou analógico navegam (segurar repete), ← → ajustam valores ou viram a página do painel. A lista também está no jogo: Opções → Botões do controle (último item). Se o controle desconectar durante o jogo, a pausa abre. Os botões do controle não são remapeáveis. Código: `scripts/pad.gd`.

## Guia rápido
- Capture: aperte F para mirar (mostra alcance e a chance em %) e F de novo para lançar. Pode tentar com qualquer vida; quanto menos vida, maior a chance (barra laranja = ponto ideal, ≤ 35%). O vínculo canaliza por 1,2 s; se você for atingido, ele é interrompido.
- Ataques inimigos são anunciados com um "!" e um aviso listrado no chão. Esquive (Espaço) no fim do aviso.
- Santuários (cristal azul) curam a equipe, gravam o ponto de retorno e salvam o jogo.
- Sentinelas defendem pela frente: ataque pelos lados ou use o Avanço do Cascalito.
- O Cervo de Ossos tropeça nos pilares e expõe o núcleo. Fique atrás de um pilar quando ele raspar o chão.
