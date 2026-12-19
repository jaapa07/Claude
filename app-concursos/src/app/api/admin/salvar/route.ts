import { autorizado } from "@/lib/admin";
import { salvarConcurso } from "@/lib/dados";
import { ConcursoSchema } from "@/lib/tipos";

export async function POST(req: Request) {
  if (!autorizado(req)) return Response.json({ erro: "Não autorizado." }, { status: 401 });
  const r = ConcursoSchema.safeParse(await req.json().catch(() => null));
  if (!r.success) return Response.json({ erro: "Dados inválidos.", detalhes: r.error.issues.slice(0, 10) }, { status: 400 });
  await salvarConcurso(r.data);
  return Response.json({ ok: true, id: r.data.id });
}
