# PRANCHETA — Futebol Manager
### Documento de Design do Jogo (GDD) · v0.1

> Nome provisório. É um jogo **original** do gênero "manager de futebol". Não recria nenhum jogo existente. Todos os clubes, ligas, competições e jogadores são **fictícios**.

---

## 0. Resumo em uma frase

Um manager de futebol leve, jogado em menus, com o espírito dos jogos de celular antigos (Nokia/Java, keitai japonês): você assume um clube pequeno, ganha dinheiro, **vê o CT crescer em pixel art**, conversa com os jogadores, negocia transferências complexas (2 por 1, empréstimos, cláusulas) e sobe até dominar as ligas sul-americanas e as europeias.

### Pilares
1. **Manager primeiro.** A decisão é o jogo. O gráfico só ilustra a decisão.
2. **Progresso visível.** Cada real investido aparece na tela: gramado novo, academia maior, arquibancada ampliada.
3. **Pessoas, não planilhas.** Jogadores têm humor, ambição, família e opinião, e você conversa com eles.
4. **Sessões curtas.** Uma rodada leva de 1 a 3 minutos. Dá para jogar no ônibus, como no celular antigo.
5. **Leve.** Roda em qualquer celular, offline, com save pequeno.

---

## 1. Pesquisa de referências (jogos de celular antigos e afins)

O pedido foi usar como modelo os managers de celular de antes do touch. Abaixo está o que a pesquisa encontrou e o que vamos aproveitar de cada um.

| Jogo | Plataforma / época | O que tinha | O que aproveitamos |
|---|---|---|---|
| **Elifoot** (André Elias, Portugal) | ZX Spectrum 1987 → Windows "98" | Clube aleatório na 4ª divisão, missão de chegar à elite. Quase só texto. Até 8 técnicos humanos no mesmo save. Shareware. | Começar por baixo, divisões com acesso/rebaixamento, **multiplayer local (hot-seat)**, simplicidade. |
| **Brasfoot** (Brasil, anos 2000) | PC, depois celular | Inspirado no Elifoot. Compra e venda, escalação, tática. Força enorme vinha dos **patches da comunidade** com times e elencos. | Banco de dados **editável e moddável** (a comunidade cria as próprias ligas). |
| **Championship Manager 2007/2008 mobile** (Dynamo Games/Eidos) | Java/J2ME (ex.: Motorola RAZR, Nokia N73) | Profundo, todo em menus. Formações, agenda de treinos, táticas. Crítica: "não é bonito, mas é viciante". | Navegação **100% por menus enxutos**, agenda de treino semanal. |
| **LMA Manager 2006/2007/08 mobile** (Glu) | J2ME | Motor de partida com opção de **pular o jogo ou assistir em texto**. | Três modos de ver a partida: resultado, texto, 2D. |
| **Real Football: Manager Edition 2008/2009** (Gameloft) | J2ME | Duas divisões de 5 países europeus, cerca de 200 clubes e mais de 4.000 jogadores. A versão 2009 **não tinha nomes oficiais de times e ligas**. | Prova de que um manager funciona e vende **sem licença**, com nomes alterados. |
| **Sakatsuku MOBILE** (SEGA) | Keitai Vodafone 3G (Vodafone Live!), anunciado em 2005, assinatura de ¥525 por mês | Criar um clube novo do zero e desenvolvê-lo. Versão de celular da série "Vamos criar um clube profissional". | **Construir o clube do zero**: cidade, sede, torcida. O "jogo da Vodafone no Japão" lembrado provavelmente é este ou algum semelhante (não confirmado). |
| **Sakatsuku '04** (SEGA, PS2) | Console | Instalações pagas e com **custo de manutenção mensal**. Exemplo: uma sauna no clube custava cerca de ¥100 milhões no nível 1, mais ¥1,61 milhão por mês, e acelerava a recuperação dos jogadores. | **Instalação = custo de compra + manutenção mensal + efeito no jogo.** |
| **Pocket League Story** (Kairosoft) | Smartphone (estilo keitai, pixel art) | Instalações liberadas por "rank", treinos que geram pontos, campos de treino com vagas, eventos como excursões ao exterior e ações de marketing. Táticas simples. | **Mapa pixel do CT com bonequinhos andando**, construção em lotes, eventos promocionais. |
| **SEGA Pocket Club Manager** | Smartphone | Ciclo clube → treino → finanças → simulação. Melhorias no clube e no estádio. | O ciclo principal. |

**Conclusão da pesquisa:** o ponto ideal fica entre o **CM mobile** (profundidade em menus) e o **Kairosoft/Sakatsuku** (base que cresce visualmente). Nenhum dos jogos de celular antigos juntava as duas coisas com negociação rica (troca de 2 por 1, empréstimo com opção de compra) e conversa com o jogador. **Esse é o diferencial.**

---

## 2. Licenças: como evitar problemas

| Proibido | Como fazemos |
|---|---|
| Nome real do clube, escudo, mascote, apelido registrado, hino | Nome inventado, escudo gerado por formas e cores, mascote genérico |
| Nome e rosto de jogador real (direito de imagem) | Jogadores 100% gerados por procedimento |
| Nome de competição real (Libertadores, Brasileirão, Champions...) | Competições fictícias (ver seção 4) |
| Uniforme idêntico com patrocinador real | Usamos só **as cores e o padrão** (listras, faixa, liso), com patrocinadores inventados |
| Patch oficial com dados reais | O editor existe, mas o jogo **não distribui** dados reais. O que cada jogador fizer no próprio aparelho é responsabilidade dele (ver seção 15). |

**Regra do "insinua, mas não é":** cada clube fictício herda **as cores + a cidade/região + o porte da torcida** de uma "inspiração", mas recebe nome, escudo e história próprios. O jogador reconhece o clima, não a marca.

> ⚠️ Mesmo com nomes alterados, vale uma revisão jurídica antes de lançar comercialmente, principalmente sobre combinações de cores e cidade muito explícitas.

---

## 3. Mundo do jogo: países e clubes

### 3.1 Cobertura
- **América do Sul (núcleo):** Brasil (4 divisões nacionais + estaduais), Argentina (2), Uruguai, Paraguai, Chile, Colômbia, Peru, Equador, Bolívia, Venezuela (1 ou 2 divisões cada).
- **Europa (fase de expansão):** Inglaterra, Espanha, Itália, Alemanha, França, Portugal, Holanda (1 ou 2 divisões cada).
- **Resto do mundo (opcional):** México, EUA, Japão, Arábia, como destino de vendas e fonte de dinheiro.
- Estimativa: **cerca de 400 clubes e 12.000 jogadores** gerados.

### 3.2 Gerador de clube fictício
Cada clube tem:
```
nome, sigla(3), cidade, estado/país, cores[2-3], padrão_uniforme (liso|listras_v|listras_h|faixa|metade),
escudo (forma + ícone genérico + cores), apelido_inventado, porte (1-5),
torcida (tamanho, exigência, paciência), estádio (nome, capacidade, nível),
rivais[], caixa, reputação (0-100), CT (níveis das instalações)
```
Nome = `[Tipo] + [Raiz inventada/geográfica] + [Sufixo opcional]`
- Tipos: Esporte Clube, Sociedade Esportiva, Associação Atlética, Clube Atlético, Grêmio Recreativo, Real, Deportivo, Atlético, Unión, Sporting...
- Raízes: bairros, rios, serras e acidentes geográficos **genéricos** ou inventados (ex.: "Serra Alta", "Rio Claro do Sul", "Vila Aurora", "Porto Brasa").

### 3.3 Exemplos (insinuação por cores, sem nome real)
| Clube fictício | Cores / padrão | Cidade | "Clima" |
|---|---|---|---|
| S.E. Vila Aurora | verde + branco, liso | São Paulo (SP) | gigante paulista alviverde |
| C.A. Serra do Mar | preto + branco, listras verticais | Santos (SP) | praiano, celeiro de craques |
| E.C. Planalto Paulista | vermelho + branco + preto, faixa | São Paulo (SP) | tricolor paulista |
| C.R. Maré Alta | vermelho + preto, listras horizontais | Rio de Janeiro (RJ) | maior torcida do país |
| A.A. Coxilha Azul | azul + preto + branco, listras verticais | Porto Alegre (RS) | tricolor gaúcho |
| Deportivo Puerto Bajo | azul + amarelo, faixa horizontal | Buenos Aires (ARG) | gigante portenho |
| Atlético Banda Roja | branco + vermelho, faixa diagonal | Buenos Aires (ARG) | rival portenho |
| Real Ciudad Blanca | branco liso | Madri (ESP) | gigante europeu |

*(Os nomes são de exemplo e devem ser revisados. A ideia é o jogador reconhecer pelo contexto. Evite nomes de clubes reais (Grêmio, Cruzeiro...), estádios e sedes (Morumbi, Gávea...) e nomes de competições reais (Taça Guanabara, Taça Rio...).)*

### 3.4 Gerador de jogadores
- Nome e sobrenome por nacionalidade (bancos de primeiros nomes e sobrenomes comuns, combinados ao acaso). Apelidos "boleiros" para brasileiros (ex.: "Tico", "Dedé Paulista"). **Proibido coincidir com combinação de jogador famoso** (lista de bloqueio).
- Aparência em pixel art: tom de pele, cabelo, barba, altura e porte gerados.

---

## 4. Competições fictícias

| Fictícia | Equivale a | Formato |
|---|---|---|
| **Liga Nacional Série A/B/C/D** | Brasileiro | Pontos corridos (A, B), grupos + mata-mata (C, D) |
| **Estaduais** ("Paulistão" → "Torneio Bandeirante", "Carioca" → "Torneio Pão de Açúcar" etc.) | Estaduais | Início do ano, grupos + mata-mata |
| **Copa Nacional** | Copa do Brasil | Mata-mata ida e volta, prêmio alto |
| **Copa Continental Sul** | Libertadores | 32 clubes, 8 grupos + mata-mata |
| **Taça Sul-Americana de Clubes** | Sul-Americana | Segunda competição continental |
| **Liga dos Campeões Europa** (nome fictício, ex.: "Copa dos Gigantes") | Champions | Fase de liga + mata-mata |
| **Mundial Interclubes Fictício** | Mundial | Campeões continentais |
| **Seleção** (opcional, fase 3) | Seleção nacional | Convite para treinar a seleção |

Calendário: temporada de jan a dez (padrão Brasil), com janelas de transferência em **jan–mar** e **jul–ago**. As ligas europeias seguem ago a mai, e o motor trata os dois calendários.

---

## 5. Ciclo de jogo (core loop)

```
┌─► ESCRITÓRIO (agenda da semana, e-mails, notícias)
│        │
│        ├─► Elenco / Conversas com jogadores
│        ├─► Treino da semana (agenda)
│        ├─► Mercado (comprar, vender, emprestar, trocar)
│        ├─► CT / Obras (construir, melhorar)
│        └─► Finanças / Patrocínio / Ingressos
│        ▼
│   PRÉ-JOGO (escalação, tática, preleção)
│        ▼
│   PARTIDA (resultado rápido | texto | 2D)
│        ▼
│   PÓS-JOGO (bilheteria, moral, lesões, reação da diretoria e da torcida)
└────────┘   → avança o calendário
```

**Progressão de carreira:** começa num clube da Série D ou escolhe qualquer clube. A reputação do técnico cresce, chegam propostas de clubes maiores, depois de outros países e da Europa. Pode ser demitido.

---

## 6. Jogadores

### 6.1 Atributos (escala 1–20, ao estilo dos managers clássicos)
- **Técnicos:** Passe, Drible, Finalização, Cruzamento, Desarme, Cabeceio, Domínio, Bola parada.
- **Físicos:** Velocidade, Resistência, Força, Agilidade.
- **Mentais:** Visão, Posicionamento, Decisão, Garra, Liderança, Calma.
- **Goleiro:** Reflexo, Saída do gol, Jogo aéreo, Reposição.
- **Ocultos:** Potencial (1–200), Profissionalismo, Ambição, Lealdade, Propensão a lesão, Temperamento.
- **Derivados:** Força geral (OVR), Moral, Condição física, Ritmo de jogo, Valor de mercado.

### 6.2 Posições
GOL, ZAG, LD, LE, ALD, ALE, VOL, MC, MEI, PD, PE, SA, CA. Pode ter até 3 posições com familiaridade diferente.

### 6.3 Personalidade (define as conversas)
Arquétipos: *Profissional*, *Ambicioso*, *Mercenário*, *Leal ao clube*, *Pavio curto*, *Baladeiro*, *Líder nato*, *Tímido*, *Família em primeiro lugar*.

### 6.4 Evolução
- Idade: cresce até ~27, platô até ~30, cai depois (goleiros e zagueiros caem mais tarde).
- Crescimento = f(treino, nível das instalações, minutos jogados, moral, profissionalismo, potencial).
- Eventos: lesões (com dias de recuperação), suspensões por cartão, aposentadoria, virar treinador.

---

## 7. Conversas com o jogador (diferencial)

Tela de "sala do técnico" em pixel art: o jogador sentado à mesa, com balões de fala. Conversa por **opções de diálogo** com tom (calmo, firme, motivador, duro).

| Situação | Opções de exemplo | Efeitos |
|---|---|---|
| Elogiar desempenho | "Excelente jogo!" / "Continue assim, mas dá pra mais." | moral ±, ego |
| Cobrar | "Espero mais de você." / "Mais uma dessa e vai pro banco." | moral, ou reação de pavio curto |
| Pedido de aumento | aceitar / negociar / recusar / prometer para o fim da temporada | salário, lealdade, **promessa registrada** |
| Quer sair do clube | convencer / liberar / colocar à venda | transferência pedida |
| Reclama do banco | prometer minutos / explicar papel / ignorar | **promessa com prazo** |
| Jovem da base | dar conselho / mentor (liga a um veterano) / empréstimo para rodar | desenvolvimento |
| Problema pessoal (evento) | dar folga / apoiar / ignorar | moral, lealdade |
| Preleção (pré-jogo) | 6 discursos | bônus ou ônus de moral na partida |
| Intervalo | "Estão jogando bem", "Acordem!", "Sem pressão" | moral no segundo tempo |

**Sistema de promessas:** toda promessa vira uma "tarefa" com prazo. Quebrar a promessa causa grande queda de moral e afeta o vestiário (os amigos do jogador também se irritam).

**Vestiário:** grupos sociais por nacionalidade e idade, líderes e "panelas". Um líder insatisfeito contamina o grupo.

Também dá para conversar com a **diretoria** (pedir verba, pedir ampliação do estádio) e com a **imprensa** (coletiva com 3 perguntas, e as respostas mexem com torcida, moral e rival).

---

## 8. CT, academia e instalações (visual + mecânica)

### 8.1 Tela do CT
- **Mapa 2D em pixel art, visto de cima ou isométrico**, num terreno com **lotes**. Começa com um campo de terra e um vestiário de madeira.
- **Bonequinhos andando:** jogadores treinam nos campos, correm, vão para a academia, entram no departamento médico. A animação reflete o que está acontecendo: lesionados aparecem com muleta, quem está em fisioterapia aparece na piscina.
- Obras mostram andaime e operários e levam X semanas. No fim aparece uma cena de inauguração.

### 8.2 Instalações (cada uma com níveis 1–5)
| Instalação | Efeito | Custo de exemplo (nv1→5) | Manutenção mensal |
|---|---|---|---|
| **Campo de treino** (até 4 lotes) | +XP de treino, menos lesões no treino | R$ 200 mil → 8 mi | sim |
| **Academia (musculação)** | +ganho físico, resistência | 150 mil → 5 mi | sim |
| **Departamento médico** | −tempo de lesão, prevenção | 300 mil → 10 mi | sim |
| **Fisioterapia / piscina** | recuperação da condição entre jogos | 200 mil → 6 mi | sim |
| **Centro de análise / vídeo** | +atributos mentais, revela atributos de adversários | 250 mil → 7 mi | sim |
| **Categorias de base** | qualidade e quantidade de jovens por ano | 400 mil → 15 mi | sim |
| **Alojamento da base** | retém jovens, +profissionalismo | 300 mil → 8 mi | sim |
| **Rede de olheiros** (escritório) | regiões cobertas, precisão do relatório | 100 mil → 6 mi | sim |
| **Refeitório / nutrição** | +condição, −lesão | 100 mil → 3 mi | sim |
| **Estádio** (setores: arquibancadas, cadeiras, camarotes, iluminação, gramado) | capacidade, preço do ingresso, receita de camarote | variável | sim |
| **Loja do clube / museu** | receita de produtos | 200 mil → 5 mi | sim |
| **Hotel / concentração** | +moral em jogos em casa | 500 mil → 12 mi | sim |

Regras:
- Uma instalação de nível N exige um **nível mínimo de reputação** do clube (inspirado no "rank" dos jogos Kairosoft).
- **Manutenção mensal** pesa no caixa, então construir demais quebra o clube (lição do Sakatsuku).
- Instalações "combinadas" dão bônus quando ficam vizinhas (ex.: academia ao lado da fisioterapia dá +5% de recuperação).

### 8.3 Estádio (tela separada)
Visão lateral em pixel art: as arquibancadas crescem setor a setor e a torcida aparece com as cores do clube. A lotação aparece visualmente no dia do jogo.

---

## 9. Treinamento

- **Agenda semanal** (seg a sex) com blocos: Físico, Técnico, Tático, Bola parada, Recuperação, Folga.
- **Intensidade:** leve / normal / pesada (risco de lesão × ganho).
- **Treino individual:** escolher foco (ex.: "Finalização") ou **nova posição** para um jogador.
- **Treino de goleiros** separado.
- **Pré-temporada:** excursão (nacional ou exterior) com custo, ganho de entrosamento e de receita de imagem.
- **Entrosamento tático:** cresce treinando a mesma formação.
- Comissão técnica (seção 10) multiplica a eficiência.

---

## 10. Comissão técnica e staff

Cargos contratáveis, cada um com atributos e salário: Auxiliar técnico, Preparador físico, Treinador de goleiros, Treinador da base, Médico, Fisioterapeuta, Analista de desempenho, Olheiro (vários), Diretor de futebol (negocia sozinho, se você delegar), Gerente comercial (patrocínios).

---

## 11. Mercado: transferências e negociação (diferencial)

### 11.1 Tipos de operação
1. **Compra definitiva** (valor + parcelas).
2. **Venda**.
3. **Empréstimo** com: duração, % do salário pago por cada clube, **opção de compra** (valor fixo), **obrigação de compra** (se X jogos), cláusula de retorno.
4. **Troca**: 1×1, **2×1**, 1×2, jogador + dinheiro.
5. **Percentual dos direitos econômicos**: vender 30%, 50%, 70% e manter o resto. Recebe parte de uma venda futura.
6. **Cláusula de revenda** (sell-on %): ganha X% numa revenda.
7. **Cláusula de rescisão / multa**: pagar a multa e o clube não pode recusar (só o jogador pode).
8. **Jogador livre** (fim de contrato): só luvas + salário.
9. **Pré-contrato**: últimos 6 meses de contrato.

### 11.2 Tela de proposta (montador de pacote)
```
┌──────────── VOCÊ OFERECE ────────────┬──────── VOCÊ RECEBE ───────┐
│ [Jogador A]  [Jogador B]  [+ Dinheiro]│  [Jogador X]               │
│ Parcelas: 3x   Sell-on: 10%           │                            │
│ Empréstimo? [ ] Opção de compra: ___  │                            │
└──────────────────────────────────────┴────────────────────────────┘
  Avaliação do outro clube:  😐 "Falta pouco..."   [Enviar] [Ajustar]
```
- A IA do clube avalia: valor percebido (valor de mercado × necessidade de posição × idade × reputação), situação financeira e "vontade de vender".
- **Rodadas de contraproposta** (até 3–5). Se insistir demais, o outro clube fica irritado e encerra a conversa.
- Depois do acordo entre clubes, vem a **negociação com o jogador**: salário, duração, luvas, bônus por gol ou jogo, % de aumento por ano, cláusula de rescisão, papel prometido no elenco (titular, rotação, reserva). O jogador **também precisa aceitar** ir no pacote de troca, e um jogador do 2×1 pode recusar.
- **Agentes/empresários** com personalidade (gananciosos, razoáveis) cobram comissão.

### 11.3 Olheiros e informação
- Atributos aparecem como **faixas** ("12–16") até o jogador ser observado. Quanto mais olheiro e análise, mais precisa a informação.
- Lista de observação, filtros (posição, idade, valor, nacionalidade, "termina contrato").

### 11.4 IA de mercado
Os outros clubes também compram, vendem e fazem ofertas pelos seus jogadores (inclusive ofertas hostis pela multa). Clubes europeus "levam" as joias da América do Sul, o que torna a venda uma fonte de dinheiro realista.

---

## 12. Finanças

**Receitas:** bilheteria (capacidade × ocupação × preço, e a ocupação depende de fase, rival e preço), sócio-torcedor (cresce com títulos e marketing), patrocínio máster + mangas + material esportivo (propostas com metas), direitos de TV (por divisão e colocação), premiação de competições, vendas de jogadores, loja/produtos, amistosos e excursões.

**Despesas:** salários (jogadores + staff), manutenção das instalações, obras, compras, viagens, juros de empréstimo bancário.

**Telas:** extrato mensal, gráfico do saldo, folha salarial vs. teto da diretoria.
**Mecânicas:** empréstimo bancário (juros), **orçamento definido pela diretoria** (transferências e salários), *fair play financeiro* fictício (punição por dívida excessiva).

---

## 13. Partida

### 13.1 Modos de visualização
1. **Resultado instantâneo.**
2. **Texto narrado** (estilo Elifoot/CM): lances-chave em linhas ("34' Tico cruza, Dedé cabeceia... GOL!").
3. **2D de cima com bonequinhos** (pixel art, *sem 3D*): bolinhas e bonequinhos se movendo em lances-chave, com velocidade 1x/2x/4x.

### 13.2 Motor (simulação)
- Simulação por **posse e zonas** (campo dividido em 3×5 zonas). A cada "tick", disputa entre atributos dos jogadores envolvidos, mais tática, moral, condição e mando.
- Gera eventos: chute, gol, falta, cartão, lesão, impedimento, escanteio, pênalti.
- Estatísticas: posse, finalizações, xG simples, nota por jogador (0–10).
- Determinístico com *seed*, para facilitar testes e replays.

### 13.3 Táticas
- Formações: 4-4-2, 4-3-3, 4-2-3-1, 3-5-2, 5-3-2, 4-1-4-1, 3-4-3 (+ editor livre).
- Mentalidade: retranca → todo ataque (5 níveis).
- Instruções de equipe: pressão, linha defensiva, largura, ritmo, passes curtos/longos, contra-ataque, cera.
- Instruções individuais: atacar mais, ficar atrás, marcar um jogador específico.
- **Durante a partida:** até 5 substituições, mudar tática e preleção no intervalo.
- Batedores de pênalti, falta e escanteio, e capitão.

---

## 14. Diretoria, torcida e imprensa

- **Diretoria:** metas por temporada (ex.: "subir", "não cair", "chegar às quartas da Copa"). Confiança de 0 a 100, e abaixo de 20 vem a demissão. Eleições no clube a cada 3 anos podem mudar a diretoria e as metas.
- **Torcida:** humor (afeta bilheteria e pressão), protestos, faixas visíveis no estádio em pixel art.
- **Imprensa:** notícias geradas ("Vila Aurora sonda atacante do Deportivo Puerto Bajo"), coletivas e boatos.
- **Rivalidades:** clássicos valem mais moral e bilheteria e têm narração especial.

---

## 15. Editor e mods

- **Editor embutido** de clubes, ligas, jogadores, cores, escudos e estádios.
- Exportar e importar banco de dados (JSON) para a comunidade criar "patches" (pilar herdado de Elifoot e Brasfoot).
- O jogo **não traz nem distribui dados reais**. Isso fica explícito nos termos de uso.

---

## 16. Modos de jogo

- **Carreira** (principal): começa sem reputação ou escolhe o clube.
- **Desafio:** cenários ("salve o clube do rebaixamento com 10 rodadas", "dívida de 50 mi").
- **Do zero (estilo Sakatsuku):** cria um clube novo na cidade que escolher, na última divisão.
- **Hot-seat local:** até 4 técnicos no mesmo aparelho (homenagem ao Elifoot).
- **Online assíncrono** (fase futura): ligas entre amigos.

---

## 17. Interface e telas

Navegação pensada para **teclado direcional/poucos toques**, como no celular antigo: menus em lista, atalhos numéricos (1–9) no desktop.

Lista de telas:
1. Menu inicial / novo jogo / carregar
2. Escolha de país → liga → clube (ou criar clube)
3. **Escritório** (hub): calendário, caixa de entrada, próximos jogos, avisos
4. Elenco (lista + ficha do jogador com atributos, histórico, contrato, personalidade)
5. **Sala de conversa** (diálogo com o jogador)
6. Tática / escalação (campinho com arrastar)
7. Treino (agenda semanal + individual)
8. **CT (mapa pixel)** + menu de obras
9. **Estádio** (vista lateral) + preço de ingressos
10. Mercado: busca, lista de observação, **montador de proposta**, propostas recebidas
11. Olheiros e relatórios
12. Base (jovens, peneira anual)
13. Comissão técnica
14. Finanças / patrocínios
15. Competições: tabelas, artilharia, chaveamento
16. Partida (resultado / texto / 2D)
17. Notícias / imprensa / coletiva
18. Diretoria (metas, pedidos)
19. Perfil do técnico (reputação, histórico, troféus, propostas de emprego)
20. Editor / configurações / save

### Direção de arte
- **Pixel art** (16×16 ou 24×24 para os bonequinhos), paleta limitada, com um *modo retrô* opcional que imita a tela LCD verde do Nokia.
- UI limpa com tipografia pixel e cores do clube aplicadas como tema da interface.
- Som chiptune leve, torcida em loop, "apito" 8-bit.

---

## 18. Tecnologia proposta

| Camada | Escolha | Motivo |
|---|---|---|
| Linguagem | **TypeScript** | um código para web, celular e desktop |
| UI de menus | React (ou Svelte) | muitas telas de lista e formulário |
| Cenas pixel (CT, estádio, partida 2D) | **PixiJS** (ou Phaser) | 2D leve, sprites e animação |
| Simulação (partida, IA de mercado, evolução) | TS puro, em **Web Worker** | não trava a tela ao simular a rodada inteira |
| Save | IndexedDB (web) / SQLite (app) | offline; save compactado |
| Empacotamento | PWA + Capacitor (Android/iOS) + Tauri/Electron (PC) | multiplataforma |
| Dados | JSON gerado por script (seed fixa) | reprodutível e moddável |
| Testes | Vitest (simulação determinística) | balanceamento |

*(Alternativa: Godot 4, se preferir uma engine com editor visual.)*

### 18.1 Modelo de dados (resumo)
```
Pais(id, nome, ligas[])
Liga(id, pais, divisao, formato, clubes[], acesso, rebaixamento)
Competicao(id, tipo, fases[], participantes[])
Clube(id, nome, sigla, cores, padrao, escudo, cidade, reputacao, caixa,
      estadio{setores[]}, instalacoes{tipo: nivel}, elenco[], staff[], rivais[])
Jogador(id, nome, nasc, nac, posicoes{}, atributos{}, ocultos{}, personalidade,
        contrato{clube, salario, fim, multa, bonus}, direitos{clube: %},
        emprestimo?, moral, condicao, lesao?, historico[], promessas[])
Staff(id, cargo, atributos{}, contrato)
Proposta(id, de, para, itens_oferecidos[], itens_pedidos[], dinheiro, parcelas,
         clausulas{sell_on, opcao_compra, obrigacao}, status, rodada)
Partida(id, comp, casa, fora, seed, eventos[], stats{}, notas{})
Save(versao, data_jogo, tecnico, mundo, rng_state)
```

---

## 19. Balanceamento (números iniciais, a ajustar)

- Série D: caixa inicial de R$ 500 mil a 2 mi, folha de R$ 80 a 200 mil/mês.
- Série A, clube médio: caixa de R$ 20 a 60 mi, folha de R$ 3 a 6 mi/mês. Clube grande: folha de R$ 10 a 20 mi/mês.
- Europa, clube gigante: orçamento de €200 mi+.
- TV por divisão: A = 100%, B = 25%, C = 6%, D = 1%.
- Manutenção de instalação ≈ 1,5% do custo acumulado por mês.
- Crescimento de jovem com potencial alto e instalações nível 5: até +4 OVR por temporada.

---

## 20. Roadmap

| Fase | Conteúdo | Meta |
|---|---|---|
| **0 – Protótipo** (2–4 sem) | 1 país (Brasil, Série A e B, 40 clubes), partida em texto, elenco, escalação, compra/venda simples, finanças básicas | ciclo jogável |
| **1 – MVP** | Séries A–D + estaduais + copa nacional, **CT pixel com 5 instalações**, treino semanal, **conversas básicas**, empréstimo, save | jogo completo pequeno |
| **2 – Diferenciais** | **Troca 2×1, direitos %, cláusulas**, partida 2D, imprensa, diretoria, base, olheiros, estádio visual | "o jogo que eu queria" |
| **3 – Continente** | Argentina + América do Sul, Copa Continental, propostas de outros países | carreira sul-americana |
| **4 – Europa** | Ligas europeias fictícias, competição europeia, mundial | carreira global |
| **5 – Comunidade** | Editor completo, import/export, hot-seat, (online assíncrono) | longevidade |

---

## 21. Riscos

- **Escopo:** é enorme. Por isso o roadmap prioriza o ciclo principal antes do visual.
- **Licenças:** revisão jurídica dos nomes e combinações de cores.
- **Balanceamento da economia:** testes automatizados com simulação de 10 temporadas sem humano, para detectar inflação ou falência em massa.
- **Desempenho no celular:** simular cerca de 400 clubes por rodada em um Web Worker, com resultados "rápidos" (sem eventos detalhados) nos jogos que o jogador não vê.

---

## 22. Fontes da pesquisa

- Elifoot: [Record – 30 anos de Elifoot](https://www.record.pt/record-gaming/retrogaming/detalhe/30-anos-de-elifoot-um-jogo-pioneiro-e-um-papa-babado), [Trivela – Gamepedia do Futebol: Elifoot](https://trivela.com.br/games/gamepedia-do-futebol-25-elifoot/), [TabNews – engenharia reversa do motor do Elifoot 98](https://www.tabnews.com.br/trsthales/engenharia-reversa-como-o-motor-do-elifoot-98-decide-os-gols-e-por-que-o-5-0-5-quebra-o-jogo)
- Brasfoot: [TecMundo](https://www.tecmundo.com.br/voxel/502903-brasfoot-libera-registro-gratis-veja-como-baixar-e-jogar-atualmente.htm), [Lutris](https://lutris.net/games/brasfoot/), [Labra – história do Brasfoot e Elifoot](https://labra.com.br/historia-do-jogo-brasfoot-e-elifoot/)
- Championship Manager mobile: [PocketGamer – CM 2008](https://www.pocketgamer.com/championship-manager-2008/review/), [GameZone – CM 2008 Mobile](https://gamezone.com/reviews/championship_manager_2008_mb_review), [MobyGames](https://www.mobygames.com/game/42454/), [PocketGamer – entrevista Dynamo Games](https://www.pocketgamer.com/championship-manager-2007/interview-dynamo-games-on-the-challenges-of-taking-championship-manager-mobile)
- LMA Manager mobile: [PocketGamer – LMA 2007](https://www.pocketgamer.com/lma-manager-2007-mobile/review/), [MobyGames – LMA 2006](https://www.mobygames.com/game/42241/lma-manager-2006/), [MyAbandonware – LMA 2008](https://www.myabandonware.com/game/lma-manager-2008-w5d)
- Real Football Manager Edition: [MobyGames](https://mobygames.com/game/104004/real-football-manager-edition), [PocketGamer – RFME 2009](https://www.pocketgamer.com/real-football-manager-edition-2009/review/)
- Sakatsuku: [k-tai Watch – SEGA lança Sakatsuku para Vodafone](https://k-tai.watch.impress.co.jp/cda/article/news_toppage/25694.html), [Game Watch – Sakatsuku '04 (PS2)](https://game.watch.impress.co.jp/docs/20040702/saka.htm), [Wikipedia JA – Yahoo!ケータイ (ex-Vodafone Live!)](https://ja.wikipedia.org/wiki/Yahoo!%E3%82%B1%E3%83%BC%E3%82%BF%E3%82%A4)
- Kairosoft: [Kairosoft Wiki – Pocket League Story](https://kairosoft.wiki.gg/wiki/Pocket_League_Story), [PocketGamer – guia](https://www.pocketgamer.com/pocket-league-story/a-beginners-guide-to-kairosofts-football-manage-em-up-pocket-league-story), [Kotaku](https://kotaku.com/one-of-2012s-best-sports-games-might-be-this-cute-footb-5882530), [Famitsu App](https://app.famitsu.com/20120106_19292/)
- SEGA Pocket Club Manager: [App Store](https://apps.apple.com/us/app/sega-pocket-club-manager/id1333024037)
