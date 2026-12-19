import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { EditalExtraidoSchema, type EditalExtraido } from "./tipos";

const client = new Anthropic(); // lê ANTHROPIC_API_KEY do ambiente

const INSTRUCOES = `Você lê editais de concursos públicos brasileiros e extrai os dados de forma fiel.
Regras:
- Use apenas o que está escrito no edital. Se uma informação não aparecer, use null e registre em "observacoes".
- Datas no formato AAAA-MM-DD. Valores em reais como número (12735.99).
- Em cada cargo, liste todas as disciplinas da prova objetiva com número de questões, peso e módulo, e o conteúdo programático completo dessa disciplina, dividido em itens na numeração do edital (um item por tópico principal; subitens ficam no texto do item).
- Data de corte da legislação: marque "definida" como true somente se o edital disser expressamente até que data a legislação, as alterações ou a jurisprudência serão cobradas, e copie o trecho literal. Caso contrário, false.
- Em "observacoes", aponte retificações citadas, informações ambíguas e qualquer coisa que um candidato precise conferir.`;

export class ExtracaoRecusada extends Error {}

/** Lê o edital a partir do PDF (upload do admin) ou do texto do ato (achado pelo monitor no diário oficial). */
export async function extrairEdital(entrada: Buffer | string): Promise<EditalExtraido> {
  const documento =
    typeof entrada === "string"
      ? ({ type: "text", text: `Texto do ato publicado no diário oficial:\n\n${entrada}` } as const)
      : ({ type: "document", source: { type: "base64", media_type: "application/pdf", data: entrada.toString("base64") } } as const);
  const resposta = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 64000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default", // se o modelo recusar por política, o pedido é refeito em outro modelo
    output_config: { effort: "high", format: betaZodOutputFormat(EditalExtraidoSchema) },
    system: INSTRUCOES,
    messages: [
      {
        role: "user",
        content: [
          documento,
          { type: "text", text: "Extraia os dados deste edital. Se o texto for só um extrato ou aviso, preencha o que houver e explique em observacoes onde está o edital completo." },
        ],
      },
    ],
  });

  if (resposta.stop_reason === "refusal") throw new ExtracaoRecusada("A IA recusou processar este documento.");
  if (resposta.stop_reason === "max_tokens") throw new Error("O edital é grande demais para uma extração; divida o PDF.");
  if (!resposta.parsed_output) throw new Error("A resposta da IA não veio no formato esperado.");
  return resposta.parsed_output;
}
