import { createHash, randomBytes } from "crypto";
import { emSerie, gravarJson, lerJson } from "./armazem";

/**
 * Sessão guardada no servidor (Lincros S4): o cookie leva só um identificador aleatório;
 * o servidor guarda o hash dele. Logout apaga o registro; troca de senha muda a versão
 * da conta e derruba todas as sessões antigas.
 */
export const SESSAO = { inatividadeHoras: 72, maximaDias: 30 } as const;
export const COOKIE_SESSAO = "rc_sessao";

export type Sessao = { usuario_id: string; versao: number; criada_em: string; ultimo_uso_em: string; troca_senha: boolean };
const ARQ = "sessoes.json";
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

function vencida(s: Sessao, agora: Date): boolean {
  const ocioso = agora.getTime() - new Date(s.ultimo_uso_em).getTime();
  const idade = agora.getTime() - new Date(s.criada_em).getTime();
  return ocioso > SESSAO.inatividadeHoras * 3600_000 || idade > SESSAO.maximaDias * 86400_000;
}

export function criarSessao(usuario_id: string, versao: number, troca_senha = false, agora = new Date()): Promise<string> {
  return emSerie(ARQ, async () => {
    const todas = await lerJson<Record<string, Sessao>>(ARQ, {});
    for (const [k, s] of Object.entries(todas)) if (vencida(s, agora)) delete todas[k];
    const token = randomBytes(32).toString("base64url"); // identificador novo a cada login
    todas[hash(token)] = { usuario_id, versao, criada_em: agora.toISOString(), ultimo_uso_em: agora.toISOString(), troca_senha };
    await gravarJson(ARQ, todas);
    return token;
  });
}

/** Devolve a sessão válida (e renova o "último uso") ou null. A versão é conferida por quem chama. */
export async function lerSessao(token: string | undefined, agora = new Date()): Promise<Sessao | null> {
  if (!token || token.length > 100) return null;
  const k = hash(token);
  const s = (await lerJson<Record<string, Sessao>>(ARQ, {}))[k];
  if (!s) return null;
  if (vencida(s, agora)) {
    await encerrarSessao(token);
    return null;
  }
  // Só grava o último uso a cada 5 minutos, para não reescrever o arquivo a cada clique.
  if (agora.getTime() - new Date(s.ultimo_uso_em).getTime() > 5 * 60_000) {
    await emSerie(ARQ, async () => {
      const todas = await lerJson<Record<string, Sessao>>(ARQ, {});
      if (todas[k]) todas[k].ultimo_uso_em = agora.toISOString();
      await gravarJson(ARQ, todas);
    });
  }
  return s;
}

export function encerrarSessao(token: string): Promise<void> {
  return emSerie(ARQ, async () => {
    const todas = await lerJson<Record<string, Sessao>>(ARQ, {});
    delete todas[hash(token)];
    await gravarJson(ARQ, todas);
  });
}

export function encerrarTodas(usuario_id: string): Promise<void> {
  return emSerie(ARQ, async () => {
    const todas = await lerJson<Record<string, Sessao>>(ARQ, {});
    for (const [k, s] of Object.entries(todas)) if (s.usuario_id === usuario_id) delete todas[k];
    await gravarJson(ARQ, todas);
  });
}
