# Relatório de QA — Prancheta Futebol Manager

Teste automático em que um "técnico robô" joga o jogo de verdade, usando os mesmos botões e ações da interface.

## Como o teste funciona

O robô (`qa_bot.js`) faz tudo que um jogador faz, toda semana:

- escala o time, troca o plano de treino, joga as partidas (rápidas e também pela tela de jogo ao vivo, com preleção e "pular");
- lê a caixa de entrada: responde coletivas, conversas com jogadores (aumento, minutos, renovação), propostas pelos seus jogadores (aceita, pede +15%, recusa);
- compra e empresta jogadores (com parcelas e contrapropostas), coloca jogadores à venda, renova contratos;
- promove e dispensa garotos da base, manda olheiros, contrata promessas;
- conversa, janta e pede indicação aos agentes; contrata comissão técnica; faz obras no CT; escolhe patrocinador; pega e quita empréstimo;
- aceita propostas de emprego melhores e, a cada 12 temporadas, pede demissão para testar o caminho "sem clube".

Depois de cada temporada o teste (`qa_run.js`) confere a integridade do mundo inteiro (atributos, idades, salários, caixas, elencos sem jogador duplicado, tabelas com jogos e gols batendo) e **salva e carrega o jogo**, alternando as formas de salvar. A cada 5 temporadas abre todas as 15 abas e janelas de jogador. A cada 10 temporadas **recarrega a página inteira** e continua o jogo pelo menu inicial.

Para rodar de novo: suba um servidor na pasta `game` (`python3 -m http.server 8765`) e rode `node qa_run.js 50` (PC) ou `node qa_run.js 25 mobile zero` (celular, carreira do zero).

## Resultado final

| Cenário | Temporadas | Partidas | Saves testados | Recarregar página | Erros |
|---|---|---|---|---|---|
| PC, clube grande, 4 demissões | 50 (2027–2076) | 1.651 (209 pela tela ao vivo) | 50 (12 slot, 13 código, 13 arquivo, 12 automático) | 5× idêntico | **0** |
| Celular, carreira do zero (★) | 25 | 969 (117 ao vivo) | 25 | 2× idêntico | **0** |

- Determinismo: carregar o mesmo save e jogar de novo dá exatamente o mesmo resultado, mesmo olhando telas animadas no meio. **OK**
- Tempo: ~2,3 s por temporada simulada. Save completo: ~13 MB no navegador, **~2,2 MB como código/arquivo**.
- Mundo estável depois de 50 anos: ~19 mil jogadores (começa com ~18,8 mil), jogadores 90+ estabilizam entre 30 e 55.

Carreira do zero no celular (exemplo): Série D → Série B → Liga Espanhola → Liga Húngara → Liga Chilena → Liga Equatoriana → Liga Alemã → Liga Portuguesa, saindo de ★ até ★★★★★.

## As formas de salvar

1. **Slots 1, 2 e 3** no navegador.
2. **Automático** a cada 4 semanas e no início de cada temporada, em dois slots que se revezam ("Auto" e "Auto anterior").
3. **Código de save**: texto compactado (começa com `PFM3`) para copiar e colar em qualquer lugar. Tem verificação: se o texto vier cortado ou alterado, o jogo recusa e avisa em vez de carregar errado. Aceita o código mesmo com quebras de linha (WhatsApp/e-mail costumam quebrar).
4. **Arquivo `.pfm`** para baixar e depois abrir pelo botão "Abrir arquivo .pfm" (no menu inicial ou na aba Jogo).
5. **Backup de emergência**: o último código gerado fica guardado no aparelho.

Testes de código estragado: cortado → recusado; 1 letra trocada → recusado; texto qualquer → recusado; vazio → recusado; com quebras de linha → aceito; save antigo (formato anterior) → aceito.

## Bugs encontrados e corrigidos

| # | Problema | Correção |
|---|---|---|
| 1 | Garotos da base e promessas do usuário ganhavam +42 de força em 3 anos (IA: +4) e viravam 95+ aos 20 anos; clube ficava bilionário vendendo | Treino mais lento, "explosões" de potencial mais raras e menores, promessas de olheiro mais realistas e mais caras |
| 2 | Telas animadas (treino, base, CT, estádio, partida) usavam o mesmo sorteio do jogo: só olhar uma tela mudava resultados | Cenas agora têm sorteio próprio |
| 3 | Cada troca de clube gerava uma nova turma da base, mesmo no meio da temporada (elencos chegaram a 107 jogadores) | Uma turma por temporada, limite de 40 no elenco |
| 4 | O clube deixado pelo técnico (demitido ou demissionário) podia ficar com 10–12 jogadores | Diretoria completa o elenco na hora |
| 5 | Era possível vender/dispensar até ficar sem time | Mínimo de 16 profissionais para vender ou dispensar |
| 6 | Títulos antigos sumiam da sala de troféus em carreiras longas (histórico limitado) | Títulos do técnico nunca são apagados |
| 7 | Parcelas de compras e empréstimo do clube antigo seguiam o técnico para o clube novo (caixa −112 mi num time pequeno) | Dívidas ficam com o clube antigo |
| 8 | Craques sem contrato nunca eram contratados (101 jogadores 85+ desempregados por anos) | Clubes do nível dele disputam o jogador; clubes seguram quem é importante; quem passa um ano parado aos 30+ se aposenta |
| 9 | Jogador "mercenário" pedia aumento toda hora; aceitando, o salário crescia sem fim (folha de 178 mi/mês) | No máximo um pedido por temporada e teto no aumento |
| 10 | Não havia limite de folha salarial | Teto da diretoria: 85% da receita recorrente (TV, bilheteria, patrocínio, loja, sócios); aparece na tela de contrato |
| 11 | Técnico campeão voltava à reputação zero depois de demissões | Reputação mínima proporcional aos títulos conquistados |

## Observação de equilíbrio (não é erro)

Um técnico muito bom num clube grande pode acumular muito dinheiro em caixa depois de 10+ temporadas (vendendo jogadores e ganhando prêmios). Com o teto de folha, esse dinheiro não quebra o jogo, mas também não tem muito onde ser gasto além de obras e contratações. Pode ser um próximo ajuste (por exemplo, a diretoria usar parte do caixa em melhorias do estádio).
