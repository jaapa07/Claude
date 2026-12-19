import { timingSafeEqual } from "crypto";
import { executarMonitor } from "@/monitor/executar";

export const maxDuration = 800; // ler o DOU e 27 diários leva alguns minutos

// Chamado 1x por dia pelo agendador (ex.: Vercel Cron), com "Authorization: Bearer <CRON_SECRET>".
export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET;
  const enviado = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  const ok = !!segredo && segredo.length >= 16 && enviado.length === segredo.length && timingSafeEqual(Buffer.from(enviado), Buffer.from(segredo));
  if (!ok) return Response.json({ erro: "Não autorizado." }, { status: 401 });
  const hoje = new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10);
  const resultados = await executarMonitor(hoje);
  return Response.json({ data: hoje, resultados });
}
