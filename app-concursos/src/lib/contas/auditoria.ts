import { acrescentarLinha, lerLinhas } from "./armazem";

/**
 * Trilha de auditoria (Lincros S10/P11): só acrescenta, nunca altera.
 * Não grava senha, hash, token, cookie nem e-mail: identifica a pessoa pelo id interno.
 * Prazo de guarda: 5 anos (padrão Lincros para log de auditoria; confirmar com o DPO).
 */
export type EventoAuditoria =
  | "cadastro" | "login_ok" | "login_falha" | "conta_bloqueada" | "logout" | "senha_trocada"
  | "senha_expirada" | "recuperacao_pedida" | "senha_redefinida" | "email_verificado"
  | "termo_aceito" | "conta_excluida" | "plano_liberado" | "plano_revogado" | "webhook_recusado" | "webhook_recebido";

export type RegistroAuditoria = { em: string; evento: EventoAuditoria; usuario_id?: string; ip?: string; detalhe?: string };

export async function auditar(evento: EventoAuditoria, dados: Omit<RegistroAuditoria, "em" | "evento"> = {}): Promise<void> {
  await acrescentarLinha("auditoria.jsonl", { em: new Date().toISOString(), evento, ...dados });
}

export const lerAuditoria = () => lerLinhas<RegistroAuditoria>("auditoria.jsonl");
