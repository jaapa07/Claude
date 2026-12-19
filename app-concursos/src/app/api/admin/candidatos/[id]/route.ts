import { z } from "zod/v4";
import { autorizado } from "@/lib/admin";
import { atualizarCandidato, obterCandidato } from "@/monitor/armazenar";

export async function GET(req: Request, ctx: RouteContext<"/api/admin/candidatos/[id]">) {
  if (!autorizado(req)) return Response.json({ erro: "Não autorizado." }, { status: 401 });
  const c = await obterCandidato((await ctx.params).id);
  return c ? Response.json(c) : Response.json({ erro: "Não encontrado." }, { status: 404 });
}

const Mudanca = z.object({ status: z.enum(["novo", "descartado", "publicado"]), concurso_id: z.string().regex(/^[a-z0-9-]+$/).nullable().optional() });

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/candidatos/[id]">) {
  if (!autorizado(req)) return Response.json({ erro: "Não autorizado." }, { status: 401 });
  const corpo = Mudanca.safeParse(await req.json().catch(() => null));
  if (!corpo.success) return Response.json({ erro: "Dados inválidos." }, { status: 400 });
  const c = await atualizarCandidato((await ctx.params).id, corpo.data);
  return c ? Response.json({ ok: true }) : Response.json({ erro: "Não encontrado." }, { status: 404 });
}
