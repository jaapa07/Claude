"use server";
import { redirect } from "next/navigation";
import { apagarCookieSessao, contexto, destinoSeguro, gravarCookieSessao, lerTokenSessao, usuarioAtual } from "@/lib/contas/atual";
import { auditar } from "@/lib/contas/auditoria";
import { vincularPendentes } from "@/lib/contas/direitos";
import { dentroDoLimite } from "@/lib/contas/limite";
import { encerrarSessao } from "@/lib/contas/sessao";
import { registrarAceite } from "@/lib/contas/termos";
import * as U from "@/lib/contas/usuarios";

export type Estado = { erro?: string; ok?: string };
const campo = (f: FormData, n: string) => String(f.get(n) ?? "");
const MUITAS = "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.";

export async function entrarAcao(_: Estado, f: FormData): Promise<Estado> {
  const ctx = await contexto();
  if (!dentroDoLimite(`login:${ctx.ip}`, 20, 10 * 60_000)) return { erro: MUITAS };
  const r = await U.entrar({ email: campo(f, "email"), senha: campo(f, "senha"), ...ctx });
  if (!r.ok) return { erro: r.erro };
  await gravarCookieSessao(r.token);
  redirect(r.trocaSenha ? "/conta/trocar-senha" : destinoSeguro(campo(f, "de")));
}

export async function cadastrarAcao(_: Estado, f: FormData): Promise<Estado> {
  const ctx = await contexto();
  if (!dentroDoLimite(`cadastro:${ctx.ip}`, 10, 60 * 60_000)) return { erro: MUITAS };
  if (campo(f, "senha") !== campo(f, "confirmacao")) return { erro: "As duas senhas não são iguais." };
  const r = await U.cadastrar({ email: campo(f, "email"), senha: campo(f, "senha"), aceitouTermo: f.get("termo") === "on", ...ctx });
  return r.ok ? { ok: r.mensagem } : { erro: r.erro };
}

export async function sairAcao(): Promise<void> {
  const token = await lerTokenSessao();
  const a = await usuarioAtual();
  if (token) await encerrarSessao(token); // invalida no servidor, não só no navegador
  await apagarCookieSessao();
  if (a) await auditar("logout", { usuario_id: a.usuario.id, ip: (await contexto()).ip });
  redirect("/");
}

export async function trocarSenhaAcao(_: Estado, f: FormData): Promise<Estado> {
  const a = await usuarioAtual();
  if (!a) redirect("/entrar");
  if (campo(f, "nova") !== campo(f, "confirmacao")) return { erro: "As duas senhas novas não são iguais." };
  const r = await U.trocarSenha(a.usuario.id, campo(f, "atual"), campo(f, "nova"), await contexto());
  if (!r.ok) return { erro: r.erro };
  await gravarCookieSessao(r.token);
  return { ok: "Senha alterada. As outras sessões abertas foram encerradas." };
}

export async function recuperarAcao(_: Estado, f: FormData): Promise<Estado> {
  const ctx = await contexto();
  if (!dentroDoLimite(`recuperar:${ctx.ip}`, 10, 60 * 60_000)) return { erro: MUITAS };
  return { ok: await U.pedirRecuperacao(campo(f, "email"), ctx) };
}

export async function novaSenhaAcao(_: Estado, f: FormData): Promise<Estado> {
  if (campo(f, "nova") !== campo(f, "confirmacao")) return { erro: "As duas senhas não são iguais." };
  const r = await U.redefinirSenha(campo(f, "chave"), campo(f, "nova"), await contexto());
  return r.ok ? { ok: "Senha criada e conta desbloqueada. Entre com a nova senha." } : { erro: r.erro };
}

export async function confirmarEmailAcao(_: Estado, f: FormData): Promise<Estado> {
  const id = await U.confirmarEmail(campo(f, "chave"));
  if (!id) return { erro: "Link inválido ou vencido. Entre na sua conta e peça um novo." };
  const n = await vincularPendentes(id);
  return { ok: n ? "E-mail confirmado. Encontramos sua compra e o Premium já está liberado." : "E-mail confirmado." };
}

export async function reenviarConfirmacaoAcao(): Promise<Estado> {
  const a = await usuarioAtual();
  if (!a) redirect("/entrar");
  const ctx = await contexto();
  if (!dentroDoLimite(`confirmar:${a.usuario.id}`, 3, 60 * 60_000)) return { erro: MUITAS };
  const u = await U.obterUsuario(a.usuario.id);
  if (u && !u.email_verificado) await U.enviarLinkDeConfirmacao(u);
  await auditar("recuperacao_pedida", { usuario_id: a.usuario.id, ip: ctx.ip, detalhe: "reenvio de confirmação" });
  return { ok: "Enviamos um novo link de confirmação." };
}

export async function aceitarTermoAcao(_: Estado, f: FormData): Promise<Estado> {
  const token = await lerTokenSessao();
  const a = await usuarioAtual();
  if (!a || !token) redirect("/entrar");
  if (f.get("termo") !== "on") return { erro: "Para continuar é preciso aceitar o Termo de Uso." };
  const ctx = await contexto();
  await registrarAceite(a.usuario.id, ctx.ip, ctx.navegador);
  await auditar("termo_aceito", { usuario_id: a.usuario.id, ip: ctx.ip });
  redirect(destinoSeguro(campo(f, "de")));
}

export async function excluirContaAcao(_: Estado, f: FormData): Promise<Estado> {
  const a = await usuarioAtual();
  if (!a) redirect("/entrar");
  if (campo(f, "confirmar") !== "EXCLUIR") return { erro: "Digite EXCLUIR para confirmar." };
  const r = await U.excluirConta(a.usuario.id, campo(f, "senha"), await contexto());
  if (!r.ok) return { erro: r.erro };
  await apagarCookieSessao();
  redirect("/?conta=excluida");
}
