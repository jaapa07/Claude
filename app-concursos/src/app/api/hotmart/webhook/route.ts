import { auditar } from "@/lib/contas/auditoria";
import { hottokValido, lerEventoHotmart, processarEvento } from "@/lib/contas/direitos";

/**
 * Webhook da Hotmart (rota pública por natureza: quem chama é a Hotmart).
 * Autenticação: cabeçalho X-HOTMART-HOTTOK conferido em tempo constante contra HOTMART_HOTTOK.
 * Evento autenticado mas fora do formato responde 200 e fica na auditoria: a Hotmart
 * desativa o webhook se a URL devolver erro várias vezes.
 */
export async function POST(req: Request) {
  if (!hottokValido(req.headers.get("x-hotmart-hottok"))) {
    await auditar("webhook_recusado", { detalhe: "hottok ausente ou inválido" });
    return Response.json({ erro: "não autorizado" }, { status: 401 });
  }
  const bruto = await req.text();
  if (bruto.length > 100_000) return Response.json({ erro: "corpo grande demais" }, { status: 413 });
  let corpo: unknown;
  try {
    corpo = JSON.parse(bruto);
  } catch {
    await auditar("webhook_recebido", { detalhe: "JSON inválido" });
    return Response.json({ resultado: "ignorado" });
  }
  const evento = lerEventoHotmart(corpo);
  if (!evento) {
    const nome = typeof (corpo as { event?: unknown })?.event === "string" ? String((corpo as { event: string }).event).slice(0, 60) : "?";
    await auditar("webhook_recebido", { detalhe: `fora do formato esperado (evento ${nome})` });
    return Response.json({ resultado: "ignorado" });
  }
  return Response.json({ resultado: await processarEvento(evento) });
}
