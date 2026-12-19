# Monitor de diários oficiais: situação e problemas encontrados

Teste completo em 17 e 18/12/2026, todas as fontes no mesmo dia. Rodada inteira: ~41 s por dia.

## Situação por fonte (28 fontes)

| Fonte | Situação | Como lê | Observação |
|---|---|---|---|
| DOU | ⏳ aguarda cadastro | INLABS (XML oficial de dados abertos) | Precisa de INLABS_EMAIL e INLABS_SENHA. Formato do XML não testado com dado real. |
| SP | ✅ | API de busca por ato | Melhor fonte. Caderno de Municípios ignorado. |
| RS | ✅ | API por matéria | Edição sai à noite: rodar na manhã seguinte para o dia anterior. |
| SC | ✅ | API por matéria | Edição extra às vezes sai às 22h. |
| MG | ✅ | API da edição (PDF em base64) | Servidor manda certificado incompleto: usar NODE_EXTRA_CA_CERTS=certs/sectigo-dv-r36.pem. Só lê o Diário do Executivo (o de Terceiros exige token anônimo do site). |
| PR | ✅ | busca + sumário (Autopage) | Em 18/12 não houve edição (ou atrasou). Edições de 2.000+ páginas: nunca baixar o PDF. |
| MT | ✅ | busca + sumário (Autopage) | A busca do site perde atos; o sumário corrige. |
| ES, GO, AP | ✅ | busca por página (multidiários) | Trazem também atos de prefeituras. |
| SE | ✅ | busca por página | O PDF é pago (login). Usamos só o texto da busca pública. |
| AM | ✅ | busca + PDF da edição | Site sem edições de 16 a 18/12 (atraso ou pausa). |
| MS | ✅ | busca + PDF | — |
| PA | ✅ | PDF do dia (URL previsível) | Suplementos não verificados. |
| CE | ✅ | PDFs por caderno | Suplementos não verificados. |
| PE | ✅ | API do dia (todas as matérias) | Não sabemos se as ~60 matérias cobrem o caderno inteiro. |
| AL | ✅ | lista do mês + PDF | Busca do site indexa com 1 dia de atraso. |
| RO | ✅ | lista da página inicial + PDF | PDFs de 600 páginas. |
| RR | ✅ | formulário do mês + PDF | Costuma atrasar: o monitor deve olhar vários dias. |
| AC | ⚠️ parcial | só a busca do site | robots.txt PROÍBE robôs no download do PDF: usamos só o trecho da busca (1 por edição). |
| RJ | ✅ | PDF da Parte I | Link do PDF ofuscado pelo site. Decisão: ligado + pedido de autorização à IOERJ no lançamento (docs/pedido-autorizacao-ioerj.md). MONITOR_RJ=0 desliga. |
| PB, BA, MA, PI, DF, TO | 🚫 bloqueado daqui | — | Recusam conexões de fora do Brasil. Leitor da PB pronto; os outros precisam ser pesquisados de um servidor no Brasil. |
| RN | 🚫 bloqueado | — | Cloudflare bloqueia o robô identificado. Pedir liberação ao DEI-RN. |

## Problemas e decisões pendentes

1. **Servidor precisa ficar no Brasil.** 7 estados (PB, BA, MA, PI, DF, TO e talvez RN) recusam acesso de fora do país. Na Vercel: região `gru1` (São Paulo) para a rota do monitor.
2. **Cadastro no INLABS** para o DOU (gratuito).
3. **RJ:** ligado. Enviar à IOERJ o pedido de autorização (docs/pedido-autorizacao-ioerj.md) quando o app for lançado.
4. **RN:** pedir liberação ao DEI-RN (Departamento Estadual de Imprensa).
5. **Precisão da classificação:** em dois dias, 22 itens na fila e só 3 editais de abertura; muitos itens são retificações e portarias genéricas. A fila é para revisão humana; a página pública só mostra abertura/autorização com relevância ≥ 50.
6. **Recorte de atos em PDF** é aproximado: às vezes o título vem cortado ou "Ato sem título". A IA corrige na leitura, mas a fila fica menos legível.
7. **LGPD:** diários trazem nomes de pessoas (convocações, resultados). O monitor descarta listas de candidatos e só guarda um trecho curto se forem de concurso acompanhado. `data/monitor/` fica fora do git.
8. **Armazenamento em arquivos JSON** não funciona em servidor sem disco persistente (Vercel). Antes de publicar, trocar por banco de dados.
9. **Atrasos de publicação** (AL, AM, PR, RR, RS): rodar o monitor para os últimos 3 dias, não só ontem. O sistema já ignora repetidos.
10. **Concursos municipais** aparecem nos diários estaduais (ES, GO, RS…). Marcados como "municipal" e escondidos por padrão na página pública (botão "+ prefeituras").
11. **Sites mudam sem aviso.** O painel "Saúde das fontes" mostra a fonte que quebrou; falta um alerta automático (e-mail) quando uma fonte falhar 2 dias seguidos.
