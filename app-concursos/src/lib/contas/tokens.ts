import { createHash, randomBytes } from "crypto";
import { iso, q } from "../banco";

/** Chaves de uso único para confirmar e-mail e recuperar senha. O banco guarda só o hash da chave. */
export type TipoToken = "verificar_email" | "recuperar_senha";
export const VALIDADE_MIN: Record<TipoToken, number> = { verificar_email: 24 * 60, recuperar_senha: 30 };

const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export async function criarToken(usuario_id: string, tipo: TipoToken, agora = new Date()): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await q("delete from tokens where expira_em < $1", [agora]);
  // Só a última chave de cada tipo vale: a nova substitui a anterior.
  await q(
    `insert into tokens (hash, usuario_id, tipo, criado_em, expira_em) values ($1, $2, $3, $4, $5)
     on conflict (usuario_id, tipo) do update set hash = excluded.hash, criado_em = excluded.criado_em, expira_em = excluded.expira_em`,
    [hash(token), usuario_id, tipo, agora, new Date(agora.getTime() + VALIDADE_MIN[tipo] * 60_000)],
  );
  return token;
}

/** Confere e CONSOME a chave numa única operação (uso único, mesmo com dois cliques ao mesmo tempo). */
export async function consumirToken(token: string, tipo: TipoToken, agora = new Date()): Promise<string | null> {
  const [r] = await q<{ usuario_id: string; expira_em: unknown }>(
    "delete from tokens where hash = $1 and tipo = $2 returning usuario_id, expira_em",
    [hash(token), tipo],
  );
  return r && new Date(iso(r.expira_em)) > agora ? r.usuario_id : null;
}
