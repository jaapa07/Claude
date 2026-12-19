import { timingSafeEqual } from "crypto";
import { emSerie, gravarJson, lerJson } from "./armazem";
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

type Transacao = {
  produto: string;
  status: "ativo" | "revogado";
  usuario_id?: string;
  email?: string; // só enquanto ninguém confirmou o e-mail; apagado ao vincular (P3)
  ultimo_evento: string;
  criada_em: string;
  atualizada_em: string;
};
type Base = { transacoes: Record<string, Transacao>; eventos: string[] };
const ARQ = "direitos.json";
const ler = () => lerJson<Base>(ARQ, { transacoes: {}, eventos: [] });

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
  const vinculo = dono?.email_verificado ? dono.id : undefined; // só vincula a e-mail confirmado
  const r = await emSerie(ARQ, async () => {
    const b = await ler();
    if (b.eventos.includes(e.id)) return "repetido" as const; // idempotente: a Hotmart pode reenviar
    const agora = new Date().toISOString();
    const t = b.transacoes[e.transacao] ?? { produto: e.produto, status: "ativo", criada_em: agora, atualizada_em: agora, ultimo_evento: e.evento };
    t.status = libera ? "ativo" : "revogado";
    t.ultimo_evento = e.evento;
    t.atualizada_em = agora;
    if (vinculo) { t.usuario_id = vinculo; delete t.email; } else if (!t.usuario_id) t.email = e.email;
    b.transacoes[e.transacao] = t;
    b.eventos = [...b.eventos, e.id].slice(-5000);
    await gravarJson(ARQ, b);
    return libera ? ("liberado" as const) : ("revogado" as const);
  });
  if (r !== "repetido") await auditar(r === "liberado" ? "plano_liberado" : "plano_revogado", { usuario_id: vinculo, detalhe: `${e.evento} transação ${e.transacao}` });
  return r;
}

/** Ao confirmar o e-mail, a pessoa recebe as compras feitas antes com esse e-mail. */
export async function vincularPendentes(usuario_id: string): Promise<number> {
  const u = await obterUsuario(usuario_id);
  if (!u?.email_verificado) return 0;
  const n = await emSerie(ARQ, async () => {
    const b = await ler();
    let n = 0;
    for (const t of Object.values(b.transacoes)) {
      if (!t.usuario_id && t.email === u.email) { t.usuario_id = u.id; delete t.email; n++; }
    }
    if (n) await gravarJson(ARQ, b);
    return n;
  });
  if (n) await auditar("plano_liberado", { usuario_id, detalhe: `${n} compra(s) vinculada(s) ao confirmar o e-mail` });
  return n;
}

export async function ehPremium(usuario_id: string): Promise<boolean> {
  const b = await ler();
  return Object.values(b.transacoes).some((t) => t.usuario_id === usuario_id && t.status === "ativo");
}

/** Retenção: apaga o e-mail de compras nunca reivindicadas depois de PRAZO_PENDENTE_DIAS. */
export function limparPendentes(agora = new Date()): Promise<number> {
  return emSerie(ARQ, async () => {
    const b = await ler();
    let n = 0;
    for (const t of Object.values(b.transacoes)) {
      if (t.email && agora.getTime() - new Date(t.criada_em).getTime() > PRAZO_PENDENTE_DIAS * 86400_000) { delete t.email; n++; }
    }
    if (n) await gravarJson(ARQ, b);
    return n;
  });
}
