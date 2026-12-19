import { timingSafeEqual } from "crypto";
import { banco, q } from "../banco";
import { auditar } from "./auditoria";
import { normalizarEmail, obterPorEmail, obterUsuario } from "./usuarios";

/**
 * Plano Premium liberado pela Hotmart (webhook). A Hotmart é terceira (Lincros P13): recebemos dela
 * só e-mail do comprador, produto, transação e status. Nada de cartão (P14).
 *
 * Formato esperado do webhook versão 2.0.0 (CONFERIR com um envio de teste no painel da Hotmart):
 *   { id, event: "PURCHASE_APPROVED", version: "2.0.0",
 *     data: { buyer: { email }, product: { id }, purchase: { transaction, status }, subscription?: {...} } }
 */
export const EVENTOS_LIBERAM = ["PURCHASE_APPROVED", "PURCHASE_COMPLETE"] as const;
export const EVENTOS_REVOGAM = ["PURCHASE_REFUNDED", "PURCHASE_CHARGEBACK", "PURCHASE_CANCELED", "PURCHASE_PROTEST", "SUBSCRIPTION_CANCELLATION"] as const;
/** E-mail de compra não reivindicado é apagado depois deste prazo (P5). */
export const PRAZO_PENDENTE_DIAS = 180;

/** Confere o cabeçalho X-HOTMART-HOTTOK contra HOTMART_HOTTOK, em tempo constante. */
export function hottokValido(recebido: string | null): boolean {
  const esperado = process.env.HOTMART_HOTTOK;
  if (!esperado || esperado.length < 16 || !recebido) return false;
  const a = Buffer.from(recebido), b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

function produtosAceitos(): string[] {
  return (process.env.HOTMART_PRODUTOS || "").split(",").map((s) => s.trim()).filter(Boolean);
}

type Evento = { id: string; evento: string; email: string; produto: string; transacao: string };

/** Lê só os campos necessários do corpo enviado pela Hotmart. Qualquer coisa fora do formato é recusada. */
export function lerEventoHotmart(corpo: unknown): Evento | null {
  if (!corpo || typeof corpo !== "object") return null;
  const c = corpo as Record<string, unknown>;
  const d = (c.data ?? {}) as Record<string, Record<string, unknown> | undefined>;
  const texto = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).slice(0, 200) : "");
  const evento = texto(c.event);
  const email = normalizarEmail(texto(d.buyer?.email));
  const produto = texto(d.product?.id);
  const transacao = texto(d.purchase?.transaction);
  if (!evento || !email.includes("@") || !produto || !transacao) return null;
  return { id: texto(c.id) || `${evento}:${transacao}`, evento, email, produto, transacao };
}

export type ResultadoWebhook = "liberado" | "revogado" | "repetido" | "ignorado";

export async function processarEvento(e: Evento): Promise<ResultadoWebhook> {
  const libera = (EVENTOS_LIBERAM as readonly string[]).includes(e.evento);
  const revoga = (EVENTOS_REVOGAM as readonly string[]).includes(e.evento);
  if ((!libera && !revoga) || !produtosAceitos().includes(e.produto)) {
    await auditar("webhook_recebido", { detalhe: `ignorado ${e.evento} produto ${e.produto}` });
    return "ignorado";
  }
  const dono = await obterPorEmail(e.email);
  const vinculo = dono?.email_verificado ? dono.id : null; // só vincula a e-mail confirmado
  const status = libera ? "ativo" : "revogado";
  const r = await (await banco()).tx(async (t) => {
    // Idempotente: se a Hotmart reenviar o mesmo aviso, a segunda vez não faz nada.
    const novo = await t.q("insert into eventos_hotmart (id) values ($1) on conflict do nothing returning id", [e.id]);
    if (!novo.length) return "repetido" as const;
    await t.q(
      `insert into transacoes (transacao, produto, status, usuario_id, email, ultimo_evento)
       values ($1, $2, $3, $4::uuid, case when $4::uuid is null then $5 end, $6)
       on conflict (transacao) do update set
         status = excluded.status,
         ultimo_evento = excluded.ultimo_evento,
         atualizada_em = now(),
         usuario_id = coalesce(excluded.usuario_id, transacoes.usuario_id),
         email = case when coalesce(excluded.usuario_id, transacoes.usuario_id) is null then excluded.email end`,
      [e.transacao, e.produto, status, vinculo, e.email, e.evento],
    );
    return libera ? ("liberado" as const) : ("revogado" as const);
  });
  if (r !== "repetido") await auditar(r === "liberado" ? "plano_liberado" : "plano_revogado", { usuario_id: vinculo ?? undefined, detalhe: `${e.evento} transação ${e.transacao}` });
  return r;
}

/** Ao confirmar o e-mail, a pessoa recebe as compras feitas antes com esse e-mail (e o e-mail sai da transação). */
export async function vincularPendentes(usuario_id: string): Promise<number> {
  const u = await obterUsuario(usuario_id);
  if (!u?.email_verificado) return 0;
  const r = await q("update transacoes set usuario_id = $1, email = null where usuario_id is null and email = $2 returning transacao", [u.id, u.email]);
  if (r.length) await auditar("plano_liberado", { usuario_id, detalhe: `${r.length} compra(s) vinculada(s) ao confirmar o e-mail` });
  return r.length;
}

export async function ehPremium(usuario_id: string): Promise<boolean> {
  const r = await q("select 1 from transacoes where usuario_id = $1 and status = 'ativo' limit 1", [usuario_id]);
  return r.length > 0;
}

/** Retenção: apaga o e-mail de compras nunca reivindicadas depois de PRAZO_PENDENTE_DIAS. */
export async function limparPendentes(agora = new Date()): Promise<number> {
  const r = await q(
    "update transacoes set email = null where email is not null and criada_em < $1 returning transacao",
    [new Date(agora.getTime() - PRAZO_PENDENTE_DIAS * 86400_000)],
  );
  return r.length;
}
