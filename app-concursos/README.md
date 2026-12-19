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

- Monitor diário de editais pelo **DOU/INLABS** (canal oficial e de domínio público), e não pelo site das bancas.
- Notificações (push do PWA / e-mail) quando abrir edital, mudar data ou sair gabarito.
- Painel admin para o radar de legislação.
- Geração de material de estudo próprio por tópico do edital.
