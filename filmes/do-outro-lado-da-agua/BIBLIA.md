# Do Outro Lado da Água — bíblia da 1ª temporada

Série animada autoral (papel recortado + luz), **10 episódios de 90 s**, **vertical 1080×1920**, 24 fps, MP4. Comédia com mistério e coração.

## Premissa
Tomi, menino tímido, voltou do Japão para o Brasil. Toda água em que ele se olha (poça, pia, aquário, copo, chuva) mostra **Tomo**, o reflexo dele, que ficou no Japão — onde é sempre noite quando aqui é dia. O reflexo **não imita**: tem vida própria, opiniões e conselhos ruins dados com confiança total.

## Assinatura visual
Tela cortada pela **linha d'água** (y = 0): em cima o Brasil (dia, casas coloridas, barulho); embaixo o Japão **espelhado** (noite azul, lanternas, Pavilhão Dourado, pinheiros, Fuji sempre escondido nas nuvens). A linha d'água brilha; ondinhas quando algo toca a água.

## Personagens e vozes (OmniVoice/VoiceStudio, clonadas de `elenco/voices/*.wav`)
| who | Personagem | Jeito | Voz (ref) |
|---|---|---|---|
| tomi | Tomi (narrador) | tímido, observador, ironia seca | tomi.wav |
| tomo | Tomo, o reflexo | confiante, dramático, conselhos péssimos | tomi.wav + efeito "debaixo d'água" no mix |
| juninho | Juninho | fala por três, adota todo mundo, camisa 10 | juninho.wav |
| haru | Haru (amiga do Tomo) | **nunca fala**; responde com gestos perfeitos | — |
| mae | Mãe do Tomi | carinhosa, prática, ri de tudo | mae.wav |
| valdir | Seu Valdir, motorista | rabugento de coração mole | valdir.wav |
| cida | Dona Cida, professora | dramática, ama uma chamada | cida.wav |

Bordão de todo final: **"Toda água tem dois lados."**  ·  Fio da temporada: o Fuji escondido; ele só aparece no ep. 10.

## Regras de todo episódio
- 0–1,3 s: **capa** (ov `{title: 1}`: nome da série + EP. N + título). A fala-gancho de Tomi entra em **0,3 s**; algo acontece na tela até 3 s; o mistério/piada do gancho se paga no episódio.
- Uma piada a cada ~10 s; um momento de coração perto do fim.
- Últimos ~6 s: ov `{motto: 1}` (bordão + "PRÓXIMO EPISÓDIO: <título>", vem de ep.json `next`). Última fala acaba ≥ 1 s antes de 90.
- Legendas curtas (≤ 2 linhas), `*palavra*` vira destaque amarelo; cor e nome do personagem automáticos.
- 12–16 falas, 50–60 s de fala no total. Números por extenso no `text`.

## Temporada
| # | Pasta | Título | Gancho (0,3 s) | Resumo |
|---|---|---|---|---|
| 1 | ep01-o-gemeo-debaixo-dagua | O Gêmeo Debaixo d'Água | "Meu reflexo não me imita. Ele mora no Japão." | Primeiro dia na rua nova. A bola do Juninho cai na poça; Tomi olha e o reflexo acena e fala. Tomi tenta disfarçar imitando o reflexo pra ninguém perceber — e é o Juninho que acha que ele é o "japonês mais estranho do bairro". Tomo: "Relaxa. No Japão, todo mundo fala com poça." |
| 2 | ep02-a-reverencia | A Reverência | "Meu primeiro amigo no Brasil foi um motorista de ônibus. Por engano." | Conselho do Tomo na poça do ponto: "agradeça o motorista do jeito certo". Tomi faz reverência profunda pro Seu Valdir; ele freia achando que alguém passou mal; o ônibus inteiro aplaude. Valdir agora buzina duas vezes toda manhã pra ele. |
| 3 | ep03-gol-em-dois-idiomas | Gol em Dois Idiomas | "O mesmo gol aconteceu duas vezes: uma de dia, outra de madrugada." | Pelada na rua com o Juninho; do lado de lá, à noite, Tomo e Haru jogam na rua espelhada. A bola atravessa a água e volta. Tomi grita gol pela primeira vez na vida — tão alto que a rua inteira para. |
| 4 | ep04-lamen-contra-pastel | Lámen contra Pastel | "Pela primeira vez na história, um pastel atravessou o planeta por uma poça." | Troca de comida pela água: o pastel chega no Japão encharcado; o lámen chega no Brasil e o Juninho tenta comer de garfo e colher ao mesmo tempo. Empate técnico; os dois lados lambem os dedos. |
| 5 | ep05-o-sapato-na-porta | O Sapato na Porta | "Eu tirei o sapato na padaria. A padaria inteira ficou em silêncio." | Hábito japonês: Tomi tira o sapato em todo lugar (padaria, sala de aula, ônibus). Dona Cida faz drama; no fim a turma inteira assiste aula descalça e vira "a semana do pé livre". Tomo, orgulhoso: "Eu que ensinei." |
| 6 | ep06-o-juninho-descobriu | O Juninho Descobriu | "O Juninho descobriu meu segredo. E contou pra rua inteira." | Juninho vê o Tomo na água. Ninguém acredita; ele passa o dia falando com todas as poças, pias e baldes da rua. Tomo se esconde de propósito. No fim, Tomo aparece só pro Juninho e os dois disputam quem fala mais. |
| 7 | ep07-a-haru-nao-fala | A Haru Não Fala | "A Haru nunca disse uma palavra. Mesmo assim, ela ganhou a discussão." | Juninho tenta fazer a Haru rir pela água: piadas, careta, embaixadinha. Ela responde só com gestos — e cada gesto é melhor. No fim ela acende todas as lanternas do lago de uma vez; o Juninho fica sem palavras pela primeira vez. |
| 8 | ep08-o-bilhete | O Bilhete | "Eu escrevi uma carta de amor. Meu reflexo leu primeiro." | Tomi escreve um bilhete pra Lara, da turma. Na água o bilhete aparece espelhado e Tomo lê em voz alta, errado e dramático. Tomi desiste do papel e fala em voz alta, no recreio. A Lara ri e responde: "também." |
| 9 | ep09-a-agua-ta-secando | A Água Tá Secando | "Quanto mais amigos eu faço aqui, mais o meu reflexo some." | Seca no bairro; as poças somem e o Tomo fica cada vez mais fraquinho. Tomi e Juninho correm atrás de água: mangueira, balde, a pia da padaria, o bebedouro da escola. Mistério: e se o Tomo sumir de vez? Termina com o céu fechando… |
| 10 | ep10-fuji-sem-nuvem | Fuji Sem Nuvem | "Hoje as nuvens do Japão vão abrir. E todo mundo vai ver." | Chove forte; a rua vira um lago enorme. Todos aparecem: Juninho, Mãe, Valdir, Dona Cida, Lara — e do lado de lá Tomo, Haru e as lanternas. As nuvens se abrem: o Fuji aparece pela primeira vez. E pela primeira vez o Tomo imita o Tomi — de propósito. "Toda água tem dois lados." (next vazio = FIM DA TEMPORADA) |
