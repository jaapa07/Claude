# RPG Arcano: estrutura para uma versão mais autêntica e ancestral (proposta)

Esta é uma proposta para levar o RPG Arcano de "vila medieval com magias" para um mundo de magos antigos, com
história, lugares e regras próprias. Está em camadas: dá para implementar uma por vez sobre a v3 (Godot).

## 1. Fundamento (lore)
- **A Ordem dos Sete Círculos**: uma ordem antiga de magos que selou o Véu, a fronteira entre o mundo e a
  fonte da magia. Há séculos a ordem se dispersou, e só restam ruínas, monólitos e textos em runa.
- **O jogador** é um aprendiz que encontra o cajado de um antigo arquimago e passa a ouvir os ecos da Ordem.
- **O conflito**: o Véu está se rompendo. Criaturas de éter, chamadas de Sombras do Véu, aparecem perto dos selos
  antigos. O objetivo é reacender os 7 selos e aprender as escolas de magia perdidas.
- **O tom**: contemplativo e misterioso. Pouco texto, muita descoberta por runas, murais e ecos.

## 2. As escolas de magia (substituem as 4 magias soltas)
| Escola | Elemento | Magias (básica → avançada) | Selo / região |
|---|---|---|---|
| Arcana | éter | Orbe → Corrente Arcana → Prisão Rúnica | Santuário Central (praça atual) |
| Ígnea | fogo | Bola de Fogo → Muralha de Chamas → Meteoro | Forja Ancestral (vulcão) |
| Glacial | gelo | Lança de Gelo → Campo Congelado → Tumba de Cristal | Mosteiro do Pico |
| Telúrica | terra | Pedra Rúnica → Monólito → Terremoto | Círculo de Pedras |
| Tempestade | ar/raio | Faísca → Corrente Elétrica → Olho da Tempestade | Torres em ruína |
| Vital | natureza | Cura → Raízes → Bosque Sagrado | Árvore Antiga |
| Abissal | sombra | Véu → Drenar → Eclipse (final) | Portal do Véu |

- Cada escola tem um **círculo rúnico próprio** no chão (forma, cor e glifos) e um gesto de conjuração diferente.
- **Combinações** entre escolas: gelo seguido de fogo causa vapor e cega; terra com raio causa estilhaços.

## 3. Progressão do mago
**Aprendiz → Iniciado → Adepto → Mago → Arquimago.** A progressão inclui:
- **Grimório**: um livro onde as runas encontradas desbloqueiam magias e trechos da história.
- **Cajado modular**: cabeça (cristal), corpo (madeira ancestral) e amuleto. Cada parte muda o visual e os atributos.
- **Vestes**: o chapéu e o manto ganham bordados rúnicos a cada título (o visual mostra o progresso).
- **Atributos simples**: Éter (mana), Vigor (vida) e Foco (recarga), além de afinidade por escola.

## 4. Mundo (regiões em volta da vila atual)
1. **Vila do Castelo** (atual): o ponto de partida, com mestre, mercado e biblioteca.
2. **Círculo de Pedras**: monólitos com runas que acendem ao resolver padrões. É o primeiro selo.
3. **Ruínas da Academia**: salões desabados, estátuas de antigos magos e bibliotecas flutuantes.
4. **Floresta Antiga**: árvores gigantes, cogumelos luminosos e espíritos guardiões.
5. **Mosteiro do Pico**: neve, sinos e meditação (domínio do gelo).
6. **Forja Ancestral**: lava, golens de pedra e bigornas rúnicas.
7. **Portal do Véu**: a região final, com céu invertido e ilhas flutuantes.

Linguagem visual comum ao mundo:
- pedra antiga com musgo;
- runas que brilham em azul ou dourado;
- cristais;
- tecidos com padrões geométricos;
- arquitetura com arcos e domos.

## 5. Inimigos e encontros
- **Sombras do Véu**: lentas, atravessam paredes e são fracas à magia Arcana.
- **Golens Rúnicos**: guardiões de pedra. Só tomam dano depois que suas runas são quebradas.
- **Espíritos elementais**: um por escola, com fraquezas cruzadas.
- **Chefes guardiões**: um por selo. Cada um ensina a escola ao ser derrotado ou purificado.

## 6. Ciclo de jogo
Explorar a região → achar as runas e ecos → resolver o enigma do selo → enfrentar o guardião →
reacender o selo → aprender a escola → voltar à vila (novas falas, loja e grimório) → próxima região.

## 7. Ordem sugerida de implementação (sobre a v3 Godot)
1. **Fundação**: grimório (UI), sistema de escolas e magias por dados (um JSON por escola) e círculos rúnicos por escola.
2. **Círculo de Pedras**: a primeira região nova, com enigma de runas e o primeiro selo.
3. **Inimigos**: Sombras do Véu com IA simples (patrulha, perseguição, ataque) usando o `dano_no_jogador()` que já existe.
4. **Progressão**: títulos, vestes que mudam e cajado modular.
5. **História**: mestre na vila, ecos (diálogos curtos) e murais.
6. **Celular**: controles de toque (joystick virtual e botões) e exportação para Android.

## 8. Produção artística necessária
- Concept art das regiões e do arquimago ancestral (referência para o estilo).
- Alfabeto rúnico próprio (30 a 40 glifos) para círculos, monólitos e interface.
- Modelos: monólitos, estátuas, colunas e arcos em ruína, golem, Sombra do Véu e partes do cajado.
- Efeitos: um círculo rúnico e um impacto por escola.
- Trilha ambiente (drones, sinos, coros graves) e sons de runas.

---

# Parte 2: dupla afinidade (fusão de classes) e missões

## 9. Dupla afinidade
O mago escolhe **2 afinidades** entre 6 elementos de base: Fogo, Água, Terra, Ar, Luz e Sombra.
O par escolhido define uma **Linhagem**: uma classe híbrida com mecânica própria, e não só um dano diferente.
São 15 linhagens possíveis.

| Par | Linhagem | Mecânica única (combate + exploração) |
|---|---|---|
| Fogo + Água | **Bruma** | cria nuvens de vapor que deixam o mago invisível; gêiseres escaldantes; atravessa áreas vigiadas |
| Fogo + Terra | **Forjador** | rios de magma; forja armas e chaves rúnicas durante a missão |
| Fogo + Ar | **Fulminante** | plasma e raios em corrente; ataques que saltam entre inimigos |
| Fogo + Luz | **Solar** | revela runas ocultas e queima sombras; dano extra à noite |
| Fogo + Sombra | **Chama Negra** | maldição que se espalha; troca vida por poder (risco × recompensa) |
| Água + Terra | **Raiz** | faz brotar pontes de vinhas e muros de árvore; cura em área |
| Água + Ar | **Geada** | congela lagos para andar por cima; desliza; prende inimigos no gelo |
| Água + Luz | **Prisma** | refrata a luz: reflete projéteis e cura aliados |
| Água + Sombra | **Maré Negra** | puxa e afoga; respira debaixo d'água e enxerga no escuro |
| Terra + Ar | **Duna** | tempestades de areia, areia movediça; molda o terreno |
| Terra + Luz | **Cristalino** | cria plataformas de cristal; amplifica as próprias magias |
| Terra + Sombra | **Ossário** | desperta guardiões de pedra ancestrais (invocações) |
| Ar + Luz | **Celeste** | plana e se teletransporta entre feixes de luz |
| Ar + Sombra | **Sussurro** | fala com espíritos e ouve ecos do passado; silencia inimigos |
| Luz + Sombra | **Crepúsculo** | (proibida, secreta) desacelera o tempo por instantes |

Regras que tornam o sistema autêntico:
- **Fusão no combate**: lançar o elemento A e, em até 1,5 s, o elemento B produz o efeito de fusão
  (exemplo: água + fogo vira uma explosão de vapor).
- **Mundo sistêmico**: os elementos reagem entre si e com o cenário. Fogo derrete gelo, água conduz raio,
  vento espalha fogo e a luz apaga sombras.
- **Grimório vivo**: não existe uma lista de receitas. O jogador descobre as fusões experimentando, e cada
  descoberta é escrita no grimório como uma "palavra" rúnica (runa A + runa B).
- **Rito de Fusão**: a linhagem é selada num altar ancestral, com custo e escolha permanente
  (é possível trocar mais tarde por uma missão rara).

## 10. Tipos de missão (não é "mate 10 lobos")
1. **Ecos do Passado**: com Sussurro ou Prisma, o mago revive cenas da Ordem como um fantasma e investiga
   como um arquimago morreu.
2. **Rito das Constelações**: à noite, reacender um círculo de pedras colocando as runas na ordem das estrelas
   (enigma usando o céu).
3. **Anomalias Elementais**: o mundo se desequilibra (um lago pegando fogo, neve no deserto) e é preciso
   neutralizar com a fusão oposta.
4. **Escolta de Espírito**: guiar um espírito elemental moribundo até o santuário dele. O elemento do espírito
   transforma o terreno por onde ele passa.
5. **Duelos de Rito**: duelos formais entre magos com regras (só fusões, sem curar, etiqueta). A reputação muda
   conforme a honra no duelo.
6. **Expedições ao Véu**: incursões com tempo contado numa dimensão onde os elementos se invertem (o fogo cura,
   a água queima).
7. **Selos Vivos**: masmorras que se reorganizam conforme a linhagem do jogador; cada par abre caminhos
   diferentes (vale jogar de novo).
8. **O Aprendiz**: o jogador adota um aprendiz NPC, ensina magias a ele, e ele passa a lutar e a resolver coisas
   com o que aprendeu.
9. **Ofícios Arcanos**: a magia como profissão na vila, por exemplo irrigar campos (Raiz), acender o farol
   (Solar) ou congelar o rio para a caravana passar (Geada).
10. **Mistérios Proibidos**: pistas espalhadas que levam à linhagem Crepúsculo, com consequências para o Véu.

Princípios: pistas no lugar de setas na tela, escolhas com custo e o mundo que lembra o que o jogador fez
(fusões proibidas corrompem regiões; a reputação divide a Ordem e os Renegados).

## 11. Primeira fatia jogável sugerida
- 4 elementos (Fogo, Água, Terra, Ar), que dão 6 linhagens, mais as fusões no combate.
- 3 missões: Anomalia Elemental (lago em chamas), Rito das Constelações e Ofício Arcano.
- Grimório vivo registrando as descobertas.
