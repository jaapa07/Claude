# Radar de Concursos (MVP)

Web app (PWA, Next.js + TypeScript) para quem estuda para concursos:

- **Painel do concurso**: contagem regressiva (inscrição, prova, edital→prova), datas, vagas, remuneração, onde estão os pontos (questões × peso) e alertas.
- **Plano de estudos**: gerado a partir das horas por dia e dos dias da semana. Prioriza as disciplinas que valem mais pontos, reserva revisão e simulados no fim e recalcula se você atrasar ou adiantar. O progresso fica **só no aparelho do aluno** (localStorage); nenhum dado pessoal vai ao servidor.
- **Radar de legislação**: para cada norma, diz se o aluno deve *estudar* (vigente), *estudar as duas regras* (muda entre o edital e a prova, por exemplo a CBS em 2027) ou *só acompanhar*. Usa a data de corte do edital quando existe.
- **Provas anteriores**: **somente links** para o site oficial da banca. O app não baixa, não copia e não hospeda provas.
- **Cadastro de edital (admin)**: o administrador envia o PDF do edital, a IA (Claude) extrai os dados, o administrador revisa e publica.

## Como rodar

```bash
npm install
cp .env.example .env.local   # preencha as variáveis
npm run dev                  # http://localhost:3000
```

Variáveis:

| Variável | Para quê |
|---|---|
| `ANTHROPIC_API_KEY` | Leitura do edital com IA. Alternativa em máquina própria: `ant auth login`. |
| `ADMIN_SENHA` | Senha da área /admin (mínimo 12 caracteres). |

## Monitor diário de editais (DOU e diários estaduais)

Todo dia o monitor lê o Diário Oficial da União (pelo INLABS, canal oficial de dados abertos) e os diários
oficiais dos estados, separa o que fala de concurso público, classifica (abertura, autorização, retificação,
prorrogação, suspensão, cancelamento) e põe na **Fila do monitor** (`/admin/fila`) para revisão humana.
Editais de abertura aparecem também na página pública **Editais novos** (`/editais`).

```bash
npm run monitor                          # hoje
npm run monitor -- 2026-12-18 2026-12-17 # dias específicos
npm run monitor -- 2026-12-18 DOE-SP DOU # só algumas fontes
npm test                                 # testes do classificador e dos leitores
```

Variáveis do monitor:

| Variável | Para quê |
|---|---|
| `INLABS_EMAIL`, `INLABS_SENHA` | Cadastro gratuito em inlabs.in.gov.br (DOU). |
| `CRON_SECRET` | Protege `/api/cron/monitor` (mínimo 16 caracteres). O `vercel.json` agenda às 11h de Brasília. |
| `NODE_EXTRA_CA_CERTS=certs/sectigo-dv-r36.pem` | Necessário para Minas Gerais (o servidor manda o certificado incompleto). |
| `MONITOR_RJ=0` | Desliga o Rio de Janeiro (ligado; pedido de autorização à IOERJ em docs/pedido-autorizacao-ioerj.md). |

Regras de acesso: identificação honesta (`RadarConcursos/0.1`), 1 requisição por segundo por site, respeito ao
robots.txt (no Acre não baixamos o PDF por isso), sem login, sem captcha, sem disfarce de navegador.
Situação de cada estado e problemas: **PROBLEMAS_MONITOR.md**.

## Regras jurídicas adotadas (não remover)

1. Nenhum robô acessa sites de bancas (os Termos de Uso da FGV proíbem ferramentas automatizadas). O edital é baixado **manualmente** pelo administrador.
2. Provas anteriores: só **link** para a página oficial. Nada de PDF embutido ou hospedado.
3. Sem logotipos de bancas ou órgãos.
4. Aviso fixo: material independente, não oficial, sem garantia de aprovação.
5. Leis são texto oficial (art. 8º, IV, da Lei 9.610/98) e podem ser citadas, sempre com o link do Planalto.

Detalhes em `../Politica_Provas_Anteriores.md`. Recomenda-se revisão por advogado antes do lançamento comercial.

## Limitações do MVP

- Os dados ficam em arquivos JSON na pasta `data/`. Para publicar (por exemplo, na Vercel), troque por um banco de dados, porque o disco do servidor não é persistente.
- A extração com IA não foi testada com chave real neste ambiente.
- O radar de legislação é mantido à mão em `data/normas.json`.

## Próximas fases

- Testar BA, MA, PI, DF, TO e PB a partir de servidor no Brasil; pedir liberação ao RN.
- Notificações (push do PWA / e-mail) quando abrir edital, mudar data ou sair gabarito.
- Painel admin para o radar de legislação.
- Geração de material de estudo próprio por tópico do edital.
