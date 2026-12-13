# Kai e as Ruínas do Norte: lista de assets para gerar

Esta lista cobre tudo o que ainda está no jogo com **desenho provisório**. Hoje esses itens funcionam com uma recoloração de outro sprite que já existe. Quando você gerar o asset final, eu só troco a imagem no atlas: o código e o balanceamento continuam iguais.

Prioridades:
- **P1**: aparece o tempo todo e faz mais diferença.
- **P2**: deixa os mundos novos com cara própria.
- **P3**: polimento.

---

## Situação (atualizado no Pack 23)

**✅ Tudo da lista anterior já está no jogo:**
- Classes Ninja/Mestre das Sombras e Lutador/Faixa-Preta: retratos, 48 ícones e efeitos (Pack 22).
- Monstros com arte própria (andar, ataque e morte):
  - Mundo Avesso, Ermo Estelar e Coração do Vazio;
  - Pântano, Picos e Cidadela.
- Chefes com arte própria (andar, ataque, especial e morte):
  - os 6 dos mundos;
  - Rainha do Brejo, Ent Apodrecido e Lobo Alfa;
  - Gigante de Gelo, Sentinelas de Gelo, Golem Glacial e Arauto da Cinza;
  - Vesper, Cavaleiro do Eclipse e Ignar do Eclipse.
- Ícones dos conjuntos Astral, Abissal e Eterno, mais a Poeira Estelar.
- Cenário dos três mundos:
  - chão, água animada e paredes do Vazio;
  - árvores, cristais, pedras, cogumelos e tocos;
  - altar estelar animado, pilares, braseiros e tochas animados, e o trono;
  - buraco negro em sprite, tingido por mundo, e a fenda fechada.
- Retratos de diálogo: Nima, Rurik, Joana, Ezio, Hilda, Corvo e Tomás.
- Inimigos, chefes, cenário e ícones novos ficam no segundo atlas (`atlas2.webp`/`atlas2.json`).

**Ainda são recoloração (se quiser trocar depois):** os monstros e chefes dos capítulos 1 a 3 que nasceram de sprites antigos, e o herói com visual por classe (P3).

---

## 0. Regras de formato (valem para tudo)

| Item | Padrão |
|---|---|
| Estilo | Pixel art chibi, visão de cima em 3/4, contorno escuro, mesma paleta viva dos sprites atuais |
| Fundo | **Cor chapada única** (magenta `#FF00FF` ou verde `#00FF00`) ou PNG transparente. Sem gradiente nem sombra no fundo |
| Organização | Uma linha por animação, quadros lado a lado, **espaço de pelo menos 12 px** entre quadros |
| Texto | Nomes só **abaixo** dos sprites, nunca encostando neles |
| Folhas grandes | Podem vir no formato "coleção" que você já manda (1536×1024); eu recorto |
| Personagens pequenos (inimigos comuns, NPCs) | 48 a 64 px de altura |
| Chefes | 96 a 160 px de altura. O dragão final pode ter até 256 px de largura |
| Ícones | 64×64 (eu reduzo) |

**Animações padrão de monstro:**
- `walk`: 4 quadros
- `atk`: 4 quadros
- `death`: 4 quadros

Todas olhando para a **direita**; eu espelho para a esquerda.

**Animações padrão de chefe:** as mesmas três, mais um `especial` de 4 a 6 quadros.

---

## 1. Classes

### Classes que existem hoje

| Classe (Nv. 10) | Evolui para (Nv. 30) | Habilidade (R) | Status |
|---|---|---|---|
| Guerreiro | Bárbaro | Golpe Giratório | ✅ arte pronta |
| Guardião | Paladino | Brado de Ferro | ✅ arte pronta |
| Arcanista | Feiticeiro | Chuva de Meteoros | ✅ arte pronta |
| Patrulheiro | Caçador | Chuva de Flechas | ✅ arte pronta |
| Clérigo | Monge | Luz Sagrada | ✅ arte pronta |
| Ladino | Assassino | Passo Sombrio | ✅ arte pronta |
| **Ninja** (nova) | **Mestre das Sombras** | Chuva de Shuriken | ✅ arte pronta (Pack 22) |
| **Lutador de Taekwondo** (nova) | **Faixa-Preta** | Chute Tornado | ✅ arte pronta (Pack 22) |

Heróis jogáveis (só visual e bônus inicial): Kai, Leo, Sora, Ryo, Lyra, Sylvi, Brom e Yuki.

### P1: Ninja e Mestre das Sombras

| Asset | Nome no atlas | Detalhe |
|---|---|---|
| Retrato da classe Ninja | `cp_ninja` | Corpo inteiro, 3 quadros de idle, cerca de 48×72. Roupa azul-marinho, máscara e katana nas costas |
| Retrato do Mestre das Sombras | `cp_kage` | Igual, em roxo e preto, com cachecol longo e olhos brilhando |
| Equipamento Ninja | `ce_ninja_00…23` | **3 peças × 4 raridades = 12 ícones**: Katana, Traje Shinobi e Tabi (botas). Raridades: comum, raro, épico e lendário, cada uma mais enfeitada |
| Equipamento Mestre das Sombras | `ce_kage_00…23` | 12 ícones: Kodachi Sombria, Manto Kage e Tabi Sombrio |
| Shuriken (projétil) | `fx_shuriken` | 4 quadros girando, 24×24 |
| Fumaça ninja | `fx_ninja_smoke` | 5 quadros, nuvem cinza, 64×64 |

### P1: Lutador de Taekwondo e Faixa-Preta

| Asset | Nome no atlas | Detalhe |
|---|---|---|
| Retrato do Lutador | `cp_lutador` | 3 quadros de idle. Dobok branco, faixa colorida, pé descalço, guarda alta |
| Retrato do Faixa-Preta | `cp_faixapreta` | Dobok preto com detalhes vermelhos e faixa preta |
| Equipamento Lutador | `ce_lutador_00…23` | 12 ícones: Luvas de Combate, Dobok e Protetor de Canela |
| Equipamento Faixa-Preta | `ce_faixapreta_00…23` | 12 ícones: Luvas do Mestre, Dobok Negro e Caneleira do Dragão |
| Rajada do chute | `fx_kick` | 5 quadros, arco de vento em meia-lua, 96×64 |
| Giro do tornado | `fx_kick_spin` | 6 quadros, redemoinho em volta do personagem, 96×96 |

> **Ordem dos ícones de equipamento:** `ce_<classe>_<peça><raridade>`. Por exemplo, `ce_ninja_03` é a Katana lendária e `ce_ninja_10` é o Traje Shinobi comum.

### P3 (opcional): herói com visual por classe
Hoje a classe não muda o sprite do herói. Se quiser que mude:
- gere para cada classe `idle`, `run`, `roll`, `swim`, `gather` e `win` (4 quadros cada), no mesmo tamanho dos heróis Ryo, Lyra e os outros;
- dá para começar só por Ninja e Taekwondo.

---

## 2. Buracos negros

| Asset | Nome | Detalhe | Prio |
|---|---|---|---|
| Buraco negro aberto | `bh_open` | **8 quadros** em loop, 128×128: centro preto, anel brilhante e espiral girando. Pode vir em roxo; eu tinjo de magenta, azul e vermelho | P2 (hoje é desenhado por código e funciona bem) |
| Fenda fechada | `bh_crack` | 1 quadro, rachadura no chão com brilho roxo fraco, 48×48 | P3 |
| Partícula sugada | `bh_spark` | 3 quadros, estrelinha de 8×8 | P3 |
| Ícone do mapa | `bh_icon` | 24×24, para o minimapa | P3 |

---

## 3. Mundo Avesso (buraco negro 1, Nv. 20–32)
Brisaverde virada do avesso: grama roxa, água vermelha, árvores invertidas.

### Cenário (P2)
| Asset | Nome | Detalhe |
|---|---|---|
| Piso de grama avessa | `t_inv_grass` | 32×32, com 2 variações que se encaixam |
| Terra | `t_inv_dirt` | 32×32 |
| Água vermelha | `t_inv_water` | 32×32, com 2 quadros de animação |
| Árvores avessas | `inv_tree_a/b/c` | 3 variações de cerca de 64×96, galhos para cima e raiz para o céu |
| Decoração | `inv_rock`, `inv_mush`, `inv_stump` | 32 a 48 px |
| Altar Estelar | `altar_star` | 64×64, 4 quadros brilhando |

### Inimigos (P2)
| Inimigo | Nome | Ideia |
|---|---|---|
| Slime Avesso | `aslime` | Slime de cabeça para baixo, cor magenta |
| Lobo Avesso | `awolf` | Lobo de pelo branco e olhos pretos |
| Goblin Avesso | `agob` | Goblin com a pele azul e a roupa invertida |
| Esqueleto Avesso | `askel` | Ossos pretos e brilho rosa |
| Planta Avessa | `aplant` | Planta carnívora com a boca no caule |

### Chefes (P1 dentro do mundo)
| Chefe | Nome | Ideia |
|---|---|---|
| Reflexo Sombrio | `reflexo` | Cópia espelhada e escura do herói, com armadura de vidro. Especial: estilhaços |
| Rei Avesso | `reiav` | Ogro gigante de coroa invertida e cetro. Especial: pisão que vira o chão |

---

## 4. Ermo Estelar (buraco negro 2, Nv. 45–62)
Chão escuro como o céu à noite, cristais flutuando e meteoros vivos.

### Cenário (P2)
| Asset | Nome | Detalhe |
|---|---|---|
| Piso estelar | `t_star_ground` | 32×32, azul-marinho com pontos brilhantes, 2 variações |
| Areia cósmica | `t_star_sand` | 32×32 |
| Lago de luz | `t_star_water` | 32×32, roxo-claro, 2 quadros |
| Cristais | `star_cry_a/b` | 48×64 |
| Pinheiro de cristal | `star_tree` | 64×96 |
| Meteorito caído | `star_rock` | 48×48 com brasa |

### Inimigos (P2)
| Inimigo | Nome | Ideia |
|---|---|---|
| Morcego Estelar | `starbat` | Asas de constelação |
| Lobo Estelar | `starwolf` | Pelo de galáxia |
| Meteoro Vivo | `meteoro` | Rocha em chamas com braços |
| Espírito Astral | `astro` | Fantasma de luz azul que solta gelo |
| Gigante do Vazio | `voidgiant` | Gigante feito de céu noturno |

### Chefes (P1 dentro do mundo)
| Chefe | Nome | Ideia |
|---|---|---|
| Astrólogo Caído | `astrologo` | Mago de manto estrelado com telescópio-cajado. Especial: chuva de estrelas |
| Colosso Estelar | `colosso` | Golem enorme de cristal azul com núcleo de estrela. Especial: anel de estilhaços |

---

## 5. Coração do Vazio (buraco negro 3, Nv. 85–100, final)
Masmorra escura, roxa e vermelha, onde os buracos negros nascem.

### Cenário (P2)
| Asset | Nome | Detalhe |
|---|---|---|
| Piso do vazio | `f_void` | 32×32, preto-roxo com veios brilhantes |
| Parede do vazio | `w_void` | Mesmo formato das paredes de masmorra atuais |
| Tapete do trono | `f_void_carpet` | 32×32 |
| Pilar | `void_pillar` | 32×64 |
| Braseiro roxo | `void_brazier` | 32×48, 4 quadros |
| Tocha de parede | `void_torch` | 32×48, 4 quadros |
| Trono vazio | `void_throne` | 96×96 |

### Inimigos (P2)
| Inimigo | Nome | Ideia |
|---|---|---|
| Sombra do Vazio | `vshade` | Morcego de fumaça |
| Cavaleiro do Vazio | `vknight` | Esqueleto de armadura rachada e vermelha |
| Ladino do Vazio | `vrogue` | Ladino encapuzado e translúcido |
| Conjurador do Vazio | `vcaster` | Necromante de cristal vermelho |
| Golem do Vazio | `vgolem` | Golem de obsidiana |

### Chefes (P1 dentro do mundo)
| Chefe | Nome | Ideia |
|---|---|---|
| Guardião do Vazio | `guardv` | Golem colossal de anel cósmico. Especial: anel de fogo roxo |
| **Devorador de Estrelas** | `devorador` | **Chefe final.** Dragão-serpente cósmico com galáxias no corpo, até 256 px. Especial: sopro de buraco negro |

---

## 6. Itens

| Asset | Nome | Detalhe | Prio |
|---|---|---|---|
| Conjunto Astral (13 peças) | `q_astral_<tipo>` | Espada, machado, lança, arco, cajado, escudo, elmo, armadura, luvas, botas, capa, anel e amuleto. Branco, azul-cósmico e dourado | P1 |
| Poeira estelar | `g_star` | Ícone de material, frasco ou punhado de pó brilhante | P2 |

---

## 7. NPCs e retratos de diálogo (P3)
Os NPCs das lojas e a Oráculo já usam os sprites que você mandou. Para diálogos mais bonitos, faça **retratos de busto 96×96**:

- Nima, a Oráculo
- Rurik, o armeiro
- Joana, a joalheira
- Ezio, o mercador raro
- Hilda, a viajante
- Corvo, o mercador sombrio
- Tomás, o cartógrafo

---

## 8. Provisórios das atualizações anteriores (P2)
Estes funcionam hoje como **recolorações** de monstros antigos. Se gerar arte própria, cada um fica único:

- **Pântano:**
  - Monstros: Gosma do brejo, Goblin do brejo, Lobo da névoa, Planta do brejo, Cogumelo do brejo
  - Chefes: **Rainha do Brejo**, **Ent Apodrecido**, **Lobo Alfa**
- **Picos:**
  - Monstros: Lobo da neve, Golem de gelo, Espírito gélido, Gigante gélido
  - Chefes: **Gigante de Gelo**, **Sentinela de Gelo**, **Golem Glacial**, **Arauto da Cinza**
- **Cidadela:**
  - Monstros: Esqueleto do Eclipse, Cultista, Sombra, Conjurador do Eclipse
  - Chefes: **Vesper**, **Cavaleiro do Eclipse**, **Ignar do Eclipse**
- **Conjuntos de equipamento** que hoje são recoloração: **Abissal** (13 ícones) e **Eterno** (13 ícones)

---

### Resumo da contagem
| Grupo | Quantidade aproximada |
|---|---|
| Classes novas (retratos, 48 ícones e efeitos) | cerca de 56 imagens |
| Buracos negros | 4 |
| Mundo Avesso | 9 de cenário, 5 inimigos, 2 chefes |
| Ermo Estelar | 8 de cenário, 5 inimigos, 2 chefes |
| Coração do Vazio | 7 de cenário, 5 inimigos, 2 chefes |
| Itens | 14 |
| Retratos | 7 |
| Provisórios antigos | 12 monstros, 10 chefes e 26 ícones |

**Por onde começar:** retratos e equipamento do **Ninja** e do **Taekwondo**, os **6 chefes dos mundos** e o **conjunto Astral**. Pode mandar em folhas grandes como as últimas que eu recorto tudo.
