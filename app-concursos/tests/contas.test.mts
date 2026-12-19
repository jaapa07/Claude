import { test, before } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "fs";
import { tmpdir } from "os";
import path from "path";

process.env.CONTAS_DIR = mkdtempSync(path.join(tmpdir(), "contas-"));
process.env.BANCO_LOCAL = "memoria";
process.env.HOTMART_HOTTOK = "hottok-de-teste-1234567890";
process.env.HOTMART_PRODUTOS = "123";

const { errosDaSenha, gerarHash, conferirSenha } = await import("../src/lib/contas/senha");
const U = await import("../src/lib/contas/usuarios");
const S = await import("../src/lib/contas/sessao");
const D = await import("../src/lib/contas/direitos");
const T = await import("../src/lib/contas/tokens");
const { lerLinhas } = await import("../src/lib/contas/armazem");
const { q } = await import("../src/lib/banco");
const M = await import("../src/monitor/armazenar");
const { lerAuditoria } = await import("../src/lib/contas/auditoria");

const ctx = { ip: "127.0.0.1", navegador: "teste" };
const SENHA = "Estudar-todo-dia1";
let seq = 0;
const novoEmail = () => `pessoa${++seq}@exemplo.com`;

async function criar(email = novoEmail(), senha = SENHA) {
  await U.cadastrar({ email, senha, aceitouTermo: true, ...ctx });
  return (await U.obterPorEmail(email))!;
}

/** Pega a última chave enviada por e-mail (caixa de saída de desenvolvimento). */
async function ultimaChave(email: string): Promise<string> {
  const m = (await lerLinhas<{ para: string; texto: string }>("caixa-de-saida-dev.jsonl")).filter((x) => x.para === email).at(-1)!;
  return /chave=([\w-]+)/.exec(m.texto)![1];
}

before(() => undefined);

test("regra de senha: recusa cada item faltante e aceita a senha completa", () => {
  assert.ok(errosDaSenha("Curta-1!").some((e) => e.includes("12")));
  assert.ok(errosDaSenha("SEM-MINUSCULA-123").some((e) => e.includes("minúscula")));
  assert.ok(errosDaSenha("sem-maiuscula-123").some((e) => e.includes("maiúscula")));
  assert.ok(errosDaSenha("SemEspecial12345").some((e) => e.includes("especial")));
  assert.deepEqual(errosDaSenha(SENHA), []);
});

test("hash scrypt: confere a senha certa, recusa a errada e o próprio hash no lugar da senha", async () => {
  const h = await gerarHash(SENHA);
  assert.match(h, /^scrypt\$/);
  assert.equal(await conferirSenha(SENHA, h), true);
  assert.equal(await conferirSenha("Outra-senha-123", h), false);
  assert.equal(await conferirSenha(h, h), false);
});

test("cadastro: recusa senha fraca, exige termo e não revela e-mail já cadastrado", async () => {
  const email = novoEmail();
  assert.equal((await U.cadastrar({ email, senha: "fraca", aceitouTermo: true, ...ctx })).ok, false);
  assert.equal((await U.cadastrar({ email, senha: SENHA, aceitouTermo: false, ...ctx })).ok, false);
  const a = await U.cadastrar({ email, senha: SENHA, aceitouTermo: true, ...ctx });
  const b = await U.cadastrar({ email, senha: SENHA, aceitouTermo: true, ...ctx });
  assert.deepEqual(a, b);
  const u = (await U.obterPorEmail(email))!;
  assert.equal(JSON.stringify(U.publico(u)).includes("scrypt"), false, "objeto público não tem hash");
  const aceites = await q<{ usuario_id: string; ip: string; hash: string }>("select usuario_id, ip, hash from aceites");
  assert.ok(aceites.some((x) => x.usuario_id === u.id && x.ip === ctx.ip && x.hash.length === 64), "aceite registrado com IP e hash");
});

test("login: mensagem igual para conta inexistente e senha errada; bloqueia após 5 erros", async () => {
  const u = await criar();
  const inexistente = await U.entrar({ email: "ninguem@exemplo.com", senha: SENHA, ...ctx });
  const errada = await U.entrar({ email: u.email, senha: "Errada-123456!", ...ctx });
  assert.equal(inexistente.ok, false);
  assert.deepEqual(inexistente, errada);
  for (let i = 0; i < 4; i++) await U.entrar({ email: u.email, senha: "Errada-123456!", ...ctx });
  assert.equal((await U.obterUsuario(u.id))!.bloqueado, true);
  assert.equal((await U.entrar({ email: u.email, senha: SENHA, ...ctx })).ok, false, "bloqueada mesmo com a senha certa");
  assert.ok((await lerAuditoria()).some((r) => r.evento === "conta_bloqueada" && r.usuario_id === u.id));
});

test("recuperação: mesma resposta para quem existe e quem não existe; chave de uso único desbloqueia", async () => {
  const u = await criar();
  for (let i = 0; i < 5; i++) await U.entrar({ email: u.email, senha: "Errada-123456!", ...ctx });
  assert.equal(await U.pedirRecuperacao(u.email, ctx), await U.pedirRecuperacao("ninguem@exemplo.com", ctx));
  await new Promise((r) => setTimeout(r, 50));
  const chave = await ultimaChave(u.email);
  assert.equal((await U.redefinirSenha(chave, "Nova-senha-forte-1", ctx)).ok, true);
  assert.equal((await U.redefinirSenha(chave, "Outra-senha-forte-2", ctx)).ok, false, "chave já usada");
  assert.equal((await U.entrar({ email: u.email, senha: "Nova-senha-forte-1", ...ctx })).ok, true, "desbloqueou");
});

test("recuperação: chave vencida é recusada", async () => {
  const u = await criar();
  const t = await T.criarToken(u.id, "recuperar_senha", new Date(Date.now() - 31 * 60_000));
  assert.equal((await U.redefinirSenha(t, "Nova-senha-forte-1", ctx)).ok, false);
});

test("troca de senha: recusa as últimas 5, aceita a sexta mais antiga e derruba sessões antigas", async () => {
  const u = await criar();
  const login = await U.entrar({ email: u.email, senha: SENHA, ...ctx });
  assert.ok(login.ok);
  const antigo = login.token;
  const senhas = [SENHA, "Senha-nova-n1!", "Senha-nova-n2!", "Senha-nova-n3!", "Senha-nova-n4!"];
  for (let i = 1; i < senhas.length; i++) assert.equal((await U.trocarSenha(u.id, senhas[i - 1], senhas[i], ctx)).ok, true);
  assert.equal(await S.lerSessao(antigo), null, "sessão antiga não vale depois da troca");
  for (const s of senhas) assert.equal((await U.trocarSenha(u.id, senhas[4], s, ctx)).ok, false, `repetida: ${s}`);
  assert.equal((await U.trocarSenha(u.id, senhas[4], "Senha-nova-n5!", ctx)).ok, true);
  assert.equal((await U.trocarSenha(u.id, "Senha-nova-n5!", SENHA, ctx)).ok, true, "a sexta mais antiga pode voltar");
});

test("senha com mais de 90 dias obriga a troca no login", async () => {
  const u = await criar();
  const daqui91 = new Date(Date.now() + 91 * 86400_000);
  const r = await U.entrar({ email: u.email, senha: SENHA, ...ctx }, daqui91);
  assert.ok(r.ok && r.trocaSenha);
});

test("sessão: expira por inatividade e some no logout", async () => {
  const u = await criar();
  const t = await S.criarSessao(u.id, 1);
  assert.ok(await S.lerSessao(t));
  assert.equal(await S.lerSessao(t, new Date(Date.now() + (S.SESSAO.inatividadeHoras + 1) * 3600_000)), null);
  const t2 = await S.criarSessao(u.id, 1);
  await S.encerrarSessao(t2);
  assert.equal(await S.lerSessao(t2), null);
});

test("hotmart: hottok errado é recusado; corpo fora do formato é recusado", () => {
  assert.equal(D.hottokValido(null), false);
  assert.equal(D.hottokValido("hottok-de-teste-1234567899"), false);
  assert.equal(D.hottokValido("hottok-de-teste-1234567890"), true);
  assert.equal(D.lerEventoHotmart({ event: "PURCHASE_APPROVED" }), null);
});

test("hotmart: compra antes do cadastro só libera depois de confirmar o e-mail; reembolso revoga; reenvio é idempotente", async () => {
  const email = novoEmail();
  const corpo = (evento: string, id: string) => ({ id, event: evento, version: "2.0.0", data: { buyer: { email }, product: { id: 123 }, purchase: { transaction: "HP0001", status: "APPROVED" } } });
  assert.equal(await D.processarEvento(D.lerEventoHotmart(corpo("PURCHASE_APPROVED", "e1"))!), "liberado");
  assert.equal(await D.processarEvento(D.lerEventoHotmart(corpo("PURCHASE_APPROVED", "e1"))!), "repetido");
  const u = await criar(email);
  assert.equal(await D.ehPremium(u.id), false, "sem confirmar o e-mail, não libera");
  await U.confirmarEmail(await ultimaChave(email));
  await D.vincularPendentes(u.id);
  assert.equal(await D.ehPremium(u.id), true);
  const [tr] = await q<{ email: string | null }>("select email from transacoes where transacao = 'HP0001'");
  assert.equal(tr.email, null, "e-mail apagado depois de vincular");
  assert.equal(await D.processarEvento(D.lerEventoHotmart(corpo("PURCHASE_REFUNDED", "e2"))!), "revogado");
  assert.equal(await D.ehPremium(u.id), false);
});

test("hotmart: produto fora da lista é ignorado", async () => {
  const e = D.lerEventoHotmart({ id: "x9", event: "PURCHASE_APPROVED", data: { buyer: { email: "a@b.com" }, product: { id: 999 }, purchase: { transaction: "HP9" } } })!;
  assert.equal(await D.processarEvento(e), "ignorado");
});

test("exclusão de conta: apaga e-mail e senha e encerra sessões", async () => {
  const u = await criar();
  const t = await S.criarSessao(u.id, u.versao_sessao);
  assert.equal((await U.excluirConta(u.id, "Errada-123456!", ctx)).ok, false);
  assert.equal((await U.excluirConta(u.id, SENHA, ctx)).ok, true);
  assert.equal(await U.obterPorEmail(u.email), null);
  assert.equal(await S.lerSessao(t), null);
  const [bruto] = await q<{ email: string; senha_hash: string }>("select email, senha_hash from usuarios where id = $1", [u.id]);
  assert.equal(bruto.senha_hash, "");
  assert.equal(bruto.email.includes("@"), false);
});

test("auditoria não guarda senha, hash nem e-mail", async () => {
  const t = JSON.stringify(await lerAuditoria());
  assert.equal(t.includes(SENHA), false);
  assert.equal(t.includes("scrypt$"), false);
  assert.equal(t.includes("@exemplo.com"), false);
});

test("banco: auditoria e aceites não podem ser alterados nem apagados", async () => {
  await assert.rejects(q("update auditoria set detalhe = 'x'"), /só aceita inclusão/);
  await assert.rejects(q("delete from auditoria"), /só aceita inclusão/);
  await assert.rejects(q("delete from aceites"), /só aceita inclusão/);
});

test("banco: um e-mail só tem uma conta ativa, mesmo com cadastros simultâneos", async () => {
  const email = novoEmail();
  await Promise.all([1, 2, 3].map(() => U.cadastrar({ email, senha: SENHA, aceitouTermo: true, ...ctx })));
  const [{ n }] = await q<{ n: number }>("select count(*)::int as n from usuarios where email = $1 and status = 'ativo'", [email]);
  assert.equal(n, 1);
});

test("banco: chave de uso único não vale duas vezes nem com dois cliques ao mesmo tempo", async () => {
  const u = await criar();
  const t = await T.criarToken(u.id, "recuperar_senha");
  const r = await Promise.all([T.consumirToken(t, "recuperar_senha"), T.consumirToken(t, "recuperar_senha")]);
  assert.equal(r.filter(Boolean).length, 1);
});

test("banco: concursos semeados e candidato do monitor sem sobrescrever a revisão", async () => {
  const [{ n }] = await q<{ n: number }>("select count(*)::int as n from concursos");
  assert.ok(n >= 1, "data/concursos carregado no banco novo");
  const c = { fonte: "DOE-SP", esfera: "estadual" as const, uf: "SP", data: "2026-12-18", titulo: "Edital", orgao: null, texto: "abertura de concurso", url: null,
    id: "0123456789abcdef", tipo: "abertura" as const, relevancia: 80, banca_provavel: null, vagas_mencionadas: 10, links_no_texto: [], trecho: "abertura",
    status: "novo" as const, concurso_id: null, criado_em: new Date().toISOString() };
  assert.equal(await M.salvarCandidato(c), true);
  await M.atualizarCandidato(c.id, { status: "descartado" });
  assert.equal(await M.salvarCandidato(c), false);
  assert.equal((await M.obterCandidato(c.id))!.status, "descartado");
  assert.equal(await M.obterCandidato("'; drop table x; --"), null);
});
