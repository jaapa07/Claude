import { autorizado } from "@/lib/admin";
import { listarCandidatos, listarExecucoes } from "@/monitor/armazenar";

// Lista a fila do monitor (sem o texto completo, para ficar leve) e as últimas execuções por fonte.
export async function GET(req: Request) {
  if (!autorizado(req)) return Response.json({ erro: "Não autorizado." }, { status: 401 });
  const candidatos = (await listarCandidatos()).map((c) => ({ ...c, texto: undefined })); // texto completo só ao abrir um item
  const execucoes = await listarExecucoes();
  const ultimas = new Map<string, (typeof execucoes)[number]>();
  for (const e of execucoes) if (!ultimas.has(e.fonte)) ultimas.set(e.fonte, e);
  return Response.json({ candidatos, fontes: [...ultimas.values()] });
}
