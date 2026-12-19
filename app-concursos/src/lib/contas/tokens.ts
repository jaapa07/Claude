import { createHash, randomBytes } from "crypto";
import { emSerie, gravarJson, lerJson } from "./armazem";

/** Chaves de uso único para confirmar e-mail e recuperar senha. Guardamos só o hash da chave. */
export type TipoToken = "verificar_email" | "recuperar_senha";
type Registro = { usuario_id: string; tipo: TipoToken; expira_em: string; criado_em: string };
const ARQ = "tokens.json";
export const VALIDADE_MIN: Record<TipoToken, number> = { verificar_email: 24 * 60, recuperar_senha: 30 };

const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export function criarToken(usuario_id: string, tipo: TipoToken, agora = new Date()): Promise<string> {
  return emSerie(ARQ, async () => {
    const todos = await lerJson<Record<string, Registro>>(ARQ, {});
    // remove vencidos e chaves antigas do mesmo tipo para a mesma pessoa (só a última vale)
    for (const [k, r] of Object.entries(todos)) {
      if (new Date(r.expira_em) <= agora || (r.usuario_id === usuario_id && r.tipo === tipo)) delete todos[k];
    }
    const token = randomBytes(32).toString("base64url");
    todos[hash(token)] = {
      usuario_id, tipo, criado_em: agora.toISOString(),
      expira_em: new Date(agora.getTime() + VALIDADE_MIN[tipo] * 60_000).toISOString(),
    };
    await gravarJson(ARQ, todos);
    return token;
  });
}

/** Confere e CONSOME a chave (uso único). Devolve o id da pessoa ou null. */
export function consumirToken(token: string, tipo: TipoToken, agora = new Date()): Promise<string | null> {
  return emSerie(ARQ, async () => {
    const todos = await lerJson<Record<string, Registro>>(ARQ, {});
    const k = hash(token);
    const r = todos[k];
    if (!r || r.tipo !== tipo) return null;
    delete todos[k];
    await gravarJson(ARQ, todos);
    return new Date(r.expira_em) > agora ? r.usuario_id : null;
  });
}
