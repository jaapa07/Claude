import Anthropic from "@anthropic-ai/sdk";
import { autorizado } from "@/lib/admin";
import { extrairEdital, ExtracaoRecusada } from "@/lib/extrair";
import { obterCandidato } from "@/monitor/armazenar";

export const maxDuration = 300; // a leitura de um edital grande pode levar alguns minutos

export async function POST(req: Request) {
  if (!autorizado(req)) return Response.json({ erro: "Não autorizado." }, { status: 401 });
  // Variante 1: JSON {"candidato_id"} -> lê o texto que o monitor achou no diário oficial.
  if (req.headers.get("content-type")?.includes("application/json")) {
    const { candidato_id } = (await req.json().catch(() => ({}))) as { candidato_id?: string };
    const c = candidato_id ? await obterCandidato(candidato_id) : null;
    if (!c) return Response.json({ erro: "Candidato não encontrado." }, { status: 404 });
    return responder(() => extrairEdital(c.texto));
  }
  // Variante 2: upload do PDF do edital.
  const form = await req.formData();
  const arquivo = form.get("edital");
  if (!(arquivo instanceof File)) return Response.json({ erro: "Envie o PDF no campo 'edital'." }, { status: 400 });
  if (arquivo.type !== "application/pdf") return Response.json({ erro: "O arquivo precisa ser PDF." }, { status: 400 });
  if (arquivo.size > 30 * 1024 * 1024) return Response.json({ erro: "PDF acima de 30 MB." }, { status: 413 });
  const pdf = Buffer.from(await arquivo.arrayBuffer());
  return responder(() => extrairEdital(pdf));
}

async function responder(ler: () => Promise<unknown>) {
  try {
    return Response.json(await ler());
  } catch (e) {
    if (e instanceof ExtracaoRecusada) return Response.json({ erro: e.message }, { status: 422 });
    if (e instanceof Anthropic.AuthenticationError) return Response.json({ erro: "Chave da API do Claude inválida ou ausente (ANTHROPIC_API_KEY)." }, { status: 500 });
    if (e instanceof Anthropic.RateLimitError) return Response.json({ erro: "Limite de uso da API atingido. Tente de novo em alguns minutos." }, { status: 429 });
    if (e instanceof Anthropic.APIError) return Response.json({ erro: `Erro da API do Claude (${e.status}).` }, { status: 502 });
    return Response.json({ erro: e instanceof Error ? e.message : "Erro inesperado." }, { status: 500 });
  }
}
