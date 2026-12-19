import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ehPremium } from "./direitos";
import { COOKIE_SESSAO, SESSAO, lerSessao } from "./sessao";
import { aceitouVigente } from "./termos";
import { obterUsuario, publico, type UsuarioPublico } from "./usuarios";

export type Atual = { usuario: UsuarioPublico; premium: boolean; trocaSenha: boolean; termoPendente: boolean };

/** Lê a pessoa logada a partir do cookie (camada única de acesso: toda página usa esta função). */
export async function usuarioAtual(): Promise<Atual | null> {
  await connection(); // sessão depende da hora atual: sempre lida na requisição, nunca pré-renderizada
  const token = (await cookies()).get(COOKIE_SESSAO)?.value;
  const s = await lerSessao(token);
  if (!s) return null;
  const u = await obterUsuario(s.usuario_id);
  if (!u || u.versao_sessao !== s.versao) return null; // sessão de antes da troca de senha ou da exclusão
  return { usuario: publico(u), premium: await ehPremium(u.id), trocaSenha: s.troca_senha, termoPendente: !(await aceitouVigente(u.id)) };
}

/** Exige login (e senha em dia e termo aceito). Redireciona para /entrar voltando à página pedida. */
export async function exigirUsuario(voltarPara: string): Promise<Atual> {
  const a = await usuarioAtual();
  if (!a) redirect(`/entrar?de=${encodeURIComponent(voltarPara)}`);
  if (a.trocaSenha) redirect("/conta/trocar-senha");
  if (a.termoPendente) redirect(`/termos/aceitar?de=${encodeURIComponent(voltarPara)}`);
  return a;
}

export async function gravarCookieSessao(token: string) {
  (await cookies()).set(COOKIE_SESSAO, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSAO.maximaDias * 86400,
  });
}

export async function apagarCookieSessao() {
  (await cookies()).delete(COOKIE_SESSAO);
}

export async function lerTokenSessao(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE_SESSAO)?.value;
}

/** IP e navegador para a prova de aceite e a auditoria. Na Vercel o IP real vem em x-forwarded-for. */
export async function contexto(): Promise<{ ip: string; navegador: string }> {
  const h = await headers();
  return { ip: (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "desconhecido", navegador: h.get("user-agent") ?? "" };
}

/** Destino depois do login: só caminhos internos (evita redirecionar para site externo). */
export function destinoSeguro(de: unknown): string {
  return typeof de === "string" && /^\/(?![/\\])/.test(de) ? de : "/conta";
}
