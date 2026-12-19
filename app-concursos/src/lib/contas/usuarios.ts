import { randomUUID } from "crypto";
import { z } from "zod/v4";
import { iso, q } from "../banco";
import { auditar } from "./auditoria";
import { enviarEmail, urlDoSite } from "./email";
import { REGRA_SENHA, conferirSenha, errosDaSenha, gerarHash, hashDeTempoConstante } from "./senha";
import { criarSessao, encerrarTodas } from "./sessao";
import { registrarAceite } from "./termos";
import { consumirToken, criarToken } from "./tokens";

/**
 * Contas de usuário. Coleta mínima (Lincros P3): só e-mail e senha.
 * Cartão e pagamento ficam com a Hotmart; aqui nunca passam (P14).
 */
export type Usuario = {
  id: string;
  email: string;
  email_verificado: boolean;
  senha_hash: string;
  historico_senhas: string[]; // hashes das últimas 5 (inclui a atual)
  senha_alterada_em: string;
  tentativas_erradas: number;
  bloqueado: boolean;
  versao_sessao: number;
  recuperacoes_em: string[];
  status: "ativo" | "excluido";
  criado_em: string;
  ultimo_login_em?: string;
};

/** O que pode sair do servidor sobre a pessoa: nunca senha, hash ou histórico (S4/S6). */
export type UsuarioPublico = { id: string; email: string; email_verificado: boolean; criado_em: string };
export const publico = (u: Usuario): UsuarioPublico => ({ id: u.id, email: u.email, email_verificado: u.email_verificado, criado_em: u.criado_em });

export const MAX_TENTATIVAS = 5;
const MSG_LOGIN = "Não foi possível entrar. Confira o e-mail e a senha. Depois de 5 tentativas erradas a conta é bloqueada: use “Esqueci minha senha” para desbloquear.";
export const MSG_CADASTRO = "Pronto. Se este e-mail ainda não tinha conta, ela foi criada e enviamos um link para confirmar o endereço. Já pode entrar.";
export const MSG_RECUPERACAO = "Se houver uma conta com este e-mail, enviamos um link para criar uma nova senha. O link vale 30 minutos e só pode ser usado uma vez.";

const esquemaEmail = z.email().max(254);
export const normalizarEmail = (e: string) => e.trim().toLowerCase();

const COLUNAS = `id, email, email_verificado, senha_hash, historico_senhas, senha_alterada_em, tentativas_erradas,
  bloqueado, versao_sessao, recuperacoes_em, status, criado_em, ultimo_login_em`;

function deLinha(l: Record<string, unknown>): Usuario {
  return {
    ...(l as unknown as Usuario),
    senha_alterada_em: iso(l.senha_alterada_em),
    criado_em: iso(l.criado_em),
    ultimo_login_em: l.ultimo_login_em ? iso(l.ultimo_login_em) : undefined,
    recuperacoes_em: ((l.recuperacoes_em as unknown[]) ?? []).map(iso),
  };
}

export async function obterUsuario(id: string): Promise<Usuario | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const [l] = await q(`select ${COLUNAS} from usuarios where id = $1 and status = 'ativo'`, [id]);
  return l ? deLinha(l) : null;
}
export async function obterPorEmail(email: string): Promise<Usuario | null> {
  const [l] = await q(`select ${COLUNAS} from usuarios where email = $1 and status = 'ativo'`, [normalizarEmail(email)]);
  return l ? deLinha(l) : null;
}

function senhaExpirada(u: Usuario, agora: Date) {
  return agora.getTime() - new Date(u.senha_alterada_em).getTime() > REGRA_SENHA.rotacaoDias * 86400_000;
}

async function repetida(nova: string, historico: string[]) {
  for (const h of historico.slice(0, REGRA_SENHA.historico)) if (await conferirSenha(nova, h)) return true;
  return false;
}

type Contexto = { ip: string; navegador: string };

export async function cadastrar(
  dados: { email: string; senha: string; aceitouTermo: boolean } & Contexto,
): Promise<{ ok: true; mensagem: string } | { ok: false; erro: string }> {
  const email = normalizarEmail(dados.email);
  if (!esquemaEmail.safeParse(email).success) return { ok: false, erro: "Informe um e-mail válido." };
  const erros = errosDaSenha(dados.senha);
  if (erros.length) return { ok: false, erro: `A senha precisa ${erros.join(", ")}.` };
  if (!dados.aceitouTermo) return { ok: false, erro: "Para criar a conta é preciso aceitar o Termo de Uso." };

  const hash = await gerarHash(dados.senha);
  // O índice único do banco garante uma conta ativa por e-mail, mesmo com dois cadastros ao mesmo tempo.
  const [novo] = await q(
    `insert into usuarios (id, email, senha_hash, historico_senhas, senha_alterada_em)
     values ($1, $2, $3, array[$3::text], now())
     on conflict (email) where status = 'ativo' do nothing
     returning ${COLUNAS}`,
    [randomUUID(), email, hash],
  );
  if (novo) {
    const u = deLinha(novo);
    await registrarAceite(u.id, dados.ip, dados.navegador);
    await auditar("cadastro", { usuario_id: u.id, ip: dados.ip });
    await auditar("termo_aceito", { usuario_id: u.id, ip: dados.ip });
    await enviarLinkDeConfirmacao(u);
  } else {
    // Mesma resposta para quem já tem conta (não revela o cadastro); o dono do e-mail é avisado.
    await enviarEmail({
      para: email,
      assunto: "Tentativa de cadastro com seu e-mail",
      texto: `Alguém tentou criar uma conta no Radar de Concursos com este e-mail, que já tem conta. Se foi você, entre em ${urlDoSite()}/entrar ou use “Esqueci minha senha”. Se não foi, ignore esta mensagem.`,
    });
  }
  return { ok: true, mensagem: MSG_CADASTRO };
}

export async function enviarLinkDeConfirmacao(u: Usuario) {
  const t = await criarToken(u.id, "verificar_email");
  await enviarEmail({
    para: u.email,
    assunto: "Confirme seu e-mail no Radar de Concursos",
    texto: `Para confirmar seu e-mail, abra: ${urlDoSite()}/conta/confirmar?chave=${t}\nO link vale 24 horas. Se você não criou esta conta, ignore esta mensagem.`,
  });
}

export async function entrar(
  dados: { email: string; senha: string } & Contexto,
  agora = new Date(),
): Promise<{ ok: true; token: string; trocaSenha: boolean } | { ok: false; erro: string }> {
  const u = await obterPorEmail(dados.email);
  // Confere a senha mesmo quando a conta não existe ou está bloqueada: o tempo de resposta não revela nada.
  const certa = await conferirSenha(dados.senha, u?.senha_hash || (await hashDeTempoConstante()));
  if (!u) {
    await auditar("login_falha", { ip: dados.ip, detalhe: "conta inexistente" });
    return { ok: false, erro: MSG_LOGIN };
  }
  if (u.bloqueado) {
    await auditar("login_falha", { usuario_id: u.id, ip: dados.ip, detalhe: "conta bloqueada" });
    return { ok: false, erro: MSG_LOGIN };
  }
  if (!certa) {
    // Conta e bloqueia numa única instrução: duas tentativas simultâneas não "perdem" um erro.
    const [r] = await q<{ bloqueado: boolean }>(
      `update usuarios set tentativas_erradas = tentativas_erradas + 1,
         bloqueado = bloqueado or tentativas_erradas + 1 >= $2
       where id = $1 returning bloqueado`,
      [u.id, MAX_TENTATIVAS],
    );
    await auditar("login_falha", { usuario_id: u.id, ip: dados.ip, detalhe: "senha errada" });
    if (r?.bloqueado) {
      await auditar("conta_bloqueada", { usuario_id: u.id, ip: dados.ip });
      await enviarEmail({
        para: u.email,
        assunto: "Sua conta foi bloqueada",
        texto: `Houve ${MAX_TENTATIVAS} tentativas de entrar com senha errada e a conta foi bloqueada. Para desbloquear, crie uma nova senha em ${urlDoSite()}/entrar/recuperar.`,
      });
    }
    return { ok: false, erro: MSG_LOGIN };
  }
  const expirou = senhaExpirada(u, agora);
  await q("update usuarios set tentativas_erradas = 0, ultimo_login_em = $2 where id = $1", [u.id, agora]);
  const token = await criarSessao(u.id, u.versao_sessao, expirou, agora);
  await auditar("login_ok", { usuario_id: u.id, ip: dados.ip });
  if (expirou) await auditar("senha_expirada", { usuario_id: u.id });
  return { ok: true, token, trocaSenha: expirou };
}

/** Grava a nova senha (troca ou redefinição): regra, histórico, nova versão de sessão. */
async function gravarNovaSenha(id: string, nova: string, desbloquear: boolean): Promise<{ ok: true; versao: number } | { ok: false; erro: string }> {
  const erros = errosDaSenha(nova);
  if (erros.length) return { ok: false, erro: `A senha precisa ${erros.join(", ")}.` };
  const u = await obterUsuario(id);
  if (!u) return { ok: false, erro: "Conta não encontrada." };
  if (await repetida(nova, u.historico_senhas)) return { ok: false, erro: `A nova senha precisa ser diferente das últimas ${REGRA_SENHA.historico}.` };
  const hash = await gerarHash(nova);
  const [r] = await q<{ versao_sessao: number }>(
    `update usuarios set
       senha_hash = $2,
       historico_senhas = (array[$2::text] || historico_senhas)[1:$3::int],
       senha_alterada_em = now(),
       versao_sessao = versao_sessao + 1,
       bloqueado = case when $4::boolean then false else bloqueado end,
       tentativas_erradas = case when $4::boolean then 0 else tentativas_erradas end
     where id = $1 returning versao_sessao`,
    [id, hash, REGRA_SENHA.historico, desbloquear],
  );
  await encerrarTodas(id);
  await enviarEmail({ para: u.email, assunto: "Sua senha foi alterada", texto: `A senha da sua conta no Radar de Concursos foi alterada. Se não foi você, use “Esqueci minha senha” em ${urlDoSite()}/entrar/recuperar.` });
  return { ok: true, versao: r.versao_sessao };
}

export async function trocarSenha(
  id: string, atual: string, nova: string, ctx: Contexto,
): Promise<{ ok: true; token: string } | { ok: false; erro: string }> {
  const u = await obterUsuario(id);
  if (!u || !(await conferirSenha(atual, u.senha_hash))) return { ok: false, erro: "A senha atual não confere." };
  const r = await gravarNovaSenha(id, nova, false);
  if (!r.ok) return r;
  await auditar("senha_trocada", { usuario_id: id, ip: ctx.ip });
  return { ok: true, token: await criarSessao(id, r.versao) };
}

export async function pedirRecuperacao(email: string, ctx: Contexto, agora = new Date()): Promise<string> {
  const u = await obterPorEmail(email);
  if (u) {
    // Limite: 3 pedidos por hora por conta (contados e gravados numa única instrução).
    const [r] = await q<{ ok: boolean }>(
      `update usuarios set recuperacoes_em = array(select d from unnest(recuperacoes_em) d where d > $2) || $3::timestamptz
       where id = $1 and (select count(*) from unnest(recuperacoes_em) d where d > $2) < 3
       returning true as ok`,
      [u.id, new Date(agora.getTime() - 3600_000), agora],
    );
    if (r?.ok) {
      const t = await criarToken(u.id, "recuperar_senha", agora);
      await auditar("recuperacao_pedida", { usuario_id: u.id, ip: ctx.ip });
      void enviarEmail({
        para: u.email,
        assunto: "Criar nova senha",
        texto: `Para criar uma nova senha, abra: ${urlDoSite()}/entrar/nova-senha?chave=${t}\nO link vale 30 minutos e só pode ser usado uma vez. Se não foi você, ignore esta mensagem.`,
      }).catch(() => undefined);
    }
  }
  return MSG_RECUPERACAO; // mesma resposta, exista ou não a conta
}

export async function redefinirSenha(token: string, nova: string, ctx: Contexto): Promise<{ ok: true } | { ok: false; erro: string }> {
  const erros = errosDaSenha(nova);
  if (erros.length) return { ok: false, erro: `A senha precisa ${erros.join(", ")}.` }; // confere antes de gastar a chave
  const id = await consumirToken(token, "recuperar_senha");
  if (!id) return { ok: false, erro: "Link inválido ou vencido. Peça um novo." };
  const r = await gravarNovaSenha(id, nova, true);
  if (!r.ok) return r;
  await auditar("senha_redefinida", { usuario_id: id, ip: ctx.ip });
  return { ok: true };
}

export async function confirmarEmail(token: string): Promise<string | null> {
  const id = await consumirToken(token, "verificar_email");
  if (!id) return null;
  const r = await q("update usuarios set email_verificado = true where id = $1 and status = 'ativo' returning id", [id]);
  if (!r.length) return null;
  await auditar("email_verificado", { usuario_id: id });
  return id;
}

/**
 * Exclusão a pedido da pessoa: apaga e-mail e senha e encerra as sessões.
 * Ficam só o id interno, os aceites do termo e a trilha de auditoria (prova legal, com prazo).
 */
export async function excluirConta(id: string, senha: string, ctx: Contexto): Promise<{ ok: boolean; erro?: string }> {
  const u = await obterUsuario(id);
  if (!u || !(await conferirSenha(senha, u.senha_hash))) return { ok: false, erro: "A senha não confere." };
  await q(
    `update usuarios set status = 'excluido', email = 'excluido:' || id::text, senha_hash = '', historico_senhas = '{}',
       recuperacoes_em = '{}', versao_sessao = versao_sessao + 1 where id = $1`,
    [id],
  );
  await q("delete from tokens where usuario_id = $1", [id]);
  await encerrarTodas(id);
  await auditar("conta_excluida", { usuario_id: id, ip: ctx.ip });
  return { ok: true };
}
