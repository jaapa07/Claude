import { iso, q } from "../banco";

/**
 * Trilha de auditoria (Lincros S10/P11). No banco, a tabela só aceita inclusão (gatilho)
 * e só pode ser apagada depois de 5 anos.
 * Não grava senha, hash, token, cookie nem e-mail: identifica a pessoa pelo id interno.
 */
export type EventoAuditoria =
  | "cadastro" | "login_ok" | "login_falha" | "conta_bloqueada" | "logout" | "senha_trocada"
  | "senha_expirada" | "recuperacao_pedida" | "senha_redefinida" | "email_verificado"
  | "termo_aceito" | "conta_excluida" | "plano_liberado" | "plano_revogado" | "webhook_recusado" | "webhook_recebido";

export type RegistroAuditoria = { em: string; evento: EventoAuditoria; usuario_id?: string; ip?: string; detalhe?: string };

export async function auditar(evento: EventoAuditoria, dados: Omit<RegistroAuditoria, "em" | "evento"> = {}): Promise<void> {
  await q("insert into auditoria (evento, usuario_id, ip, detalhe) values ($1, $2, $3, $4)", [
    evento, dados.usuario_id ?? null, dados.ip ?? null, dados.detalhe?.slice(0, 500) ?? null,
  ]);
}

export async function lerAuditoria(usuario_id?: string): Promise<RegistroAuditoria[]> {
  const linhas = usuario_id
    ? await q<RegistroAuditoria>("select em, evento, usuario_id, ip, detalhe from auditoria where usuario_id = $1 order by id", [usuario_id])
    : await q<RegistroAuditoria>("select em, evento, usuario_id, ip, detalhe from auditoria order by id");
  return linhas.map((l) => ({ ...l, em: iso(l.em) }));
}
