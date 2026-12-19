import { createHash, randomBytes } from "crypto";
import { iso, q } from "../banco";

/**
 * Sessão guardada no servidor (Lincros S4): o cookie leva só um identificador aleatório;
 * o banco guarda o hash dele. Logout apaga o registro; troca de senha muda a versão
 * da conta e derruba todas as sessões antigas.
 */
export const SESSAO = { inatividadeHoras: 72, maximaDias: 30 } as const;
export const COOKIE_SESSAO = "rc_sessao";

export type Sessao = { usuario_id: string; versao: number; criada_em: string; ultimo_uso_em: string; troca_senha: boolean };
const hash = (t: string) => createHash("sha256").update(t).digest("hex");
const limites = (agora: Date) => [
  new Date(agora.getTime() - SESSAO.inatividadeHoras * 3600_000),
  new Date(agora.getTime() - SESSAO.maximaDias * 86400_000),
];

export async function criarSessao(usuario_id: string, versao: number, troca_senha = false, agora = new Date()): Promise<string> {
  const [ocioso, velho] = limites(agora);
  await q("delete from sessoes where ultimo_uso_em < $1 or criada_em < $2", [ocioso, velho]); // limpeza das vencidas
  const token = randomBytes(32).toString("base64url"); // identificador novo a cada login
  await q(
    "insert into sessoes (hash, usuario_id, versao, troca_senha, criada_em, ultimo_uso_em) values ($1, $2, $3, $4, $5, $5)",
    [hash(token), usuario_id, versao, troca_senha, agora],
  );
  return token;
}

/** Devolve a sessão válida (e renova o "último uso") ou null. A versão é conferida por quem chama. */
export async function lerSessao(token: string | undefined, agora = new Date()): Promise<Sessao | null> {
  if (!token || token.length > 100) return null;
  const k = hash(token);
  const [s] = await q<Sessao>("select usuario_id, versao, troca_senha, criada_em, ultimo_uso_em from sessoes where hash = $1", [k]);
  if (!s) return null;
  const [ocioso, velho] = limites(agora);
  if (new Date(iso(s.ultimo_uso_em)) < ocioso || new Date(iso(s.criada_em)) < velho) {
    await q("delete from sessoes where hash = $1", [k]);
    return null;
  }
  // Só grava o último uso a cada 5 minutos, para não escrever no banco a cada clique.
  if (agora.getTime() - new Date(iso(s.ultimo_uso_em)).getTime() > 5 * 60_000) {
    await q("update sessoes set ultimo_uso_em = $2 where hash = $1", [k, agora]);
  }
  return { ...s, criada_em: iso(s.criada_em), ultimo_uso_em: iso(s.ultimo_uso_em) };
}

export async function encerrarSessao(token: string): Promise<void> {
  await q("delete from sessoes where hash = $1", [hash(token)]);
}

export async function encerrarTodas(usuario_id: string): Promise<void> {
  await q("delete from sessoes where usuario_id = $1", [usuario_id]);
}
