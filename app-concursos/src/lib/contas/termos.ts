import { createHash } from "crypto";
import { readFileSync } from "fs";
import path from "path";
import { q } from "../banco";

/**
 * Termo de Uso como componente (Lincros P8): versão, vigência, hash do conteúdo e prova de aceite
 * (data UTC, IP e navegador). O TEXTO é do jurídico; o arquivo atual é um rascunho para validação.
 */
export const TERMO_VERSAO = "2026-12-19-rascunho";
const ARQUIVO = path.join(process.cwd(), "content", "termos", "termo-de-uso.md");

export function termoAtual(): { versao: string; texto: string; hash: string } {
  const texto = readFileSync(ARQUIVO, "utf8");
  return { versao: TERMO_VERSAO, texto, hash: createHash("sha256").update(texto).digest("hex") };
}

export type Aceite = { usuario_id: string; versao: string; hash: string; em: string; ip: string; navegador: string };

export async function registrarAceite(usuario_id: string, ip: string, navegador: string): Promise<Aceite> {
  const t = termoAtual();
  const a: Aceite = { usuario_id, versao: t.versao, hash: t.hash, em: new Date().toISOString(), ip, navegador: navegador.slice(0, 300) };
  await q("insert into aceites (usuario_id, versao, hash, em, ip, navegador) values ($1, $2, $3, $4, $5, $6)", [a.usuario_id, a.versao, a.hash, a.em, a.ip, a.navegador]);
  return a;
}

/** A pessoa aceitou a versão vigente? Se o termo mudar, o próximo acesso pede novo aceite. */
export async function aceitouVigente(usuario_id: string): Promise<boolean> {
  const t = termoAtual();
  const r = await q("select 1 from aceites where usuario_id = $1 and versao = $2 and hash = $3 limit 1", [usuario_id, t.versao, t.hash]);
  return r.length > 0;
}
