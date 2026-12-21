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
