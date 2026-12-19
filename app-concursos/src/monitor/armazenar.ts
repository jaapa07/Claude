// Guarda candidatos e o histórico de execuções no banco (src/lib/banco).
// O CLI do monitor (npm run monitor) grava no mesmo banco do site quando DATABASE_URL está definida.

import { createHash } from "crypto";
import { iso, q } from "../lib/banco";
import type { Candidato, ResultadoFonte, StatusCandidato } from "./tipos";

export const idCandidato = (fonte: string, data: string, titulo: string, texto: string) =>
  createHash("sha256").update(`${fonte}|${data}|${titulo}|${texto.slice(0, 2000)}`).digest("hex").slice(0, 16);

type LinhaCand = { id: string; status: StatusCandidato; concurso_id: string | null; criado_em: unknown; dados: Candidato | string };
const deLinha = (l: LinhaCand): Candidato => {
  const d = typeof l.dados === "string" ? (JSON.parse(l.dados) as Candidato) : l.dados;
  return { ...d, id: l.id, status: l.status, concurso_id: l.concurso_id, criado_em: iso(l.criado_em) };
};

/** Grava o candidato novo. Se já existia, não mexe (mantém a revisão feita). */
export async function salvarCandidato(c: Candidato): Promise<boolean> {
  const concurso = c.concurso_id ? (await q("select 1 from concursos where id = $1", [c.concurso_id])).length > 0 : false;
  const r = await q(
    `insert into candidatos (id, data, fonte, tipo, relevancia, status, concurso_id, dados, criado_em)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9) on conflict (id) do nothing returning id`,
    [c.id, c.data, c.fonte, c.tipo, c.relevancia, c.status, concurso ? c.concurso_id : null, JSON.stringify(c), c.criado_em],
  );
  return r.length > 0;
}

export async function listarCandidatos(): Promise<Candidato[]> {
  const linhas = await q<LinhaCand>("select id, status, concurso_id, criado_em, dados from candidatos order by data desc, relevancia desc");
  return linhas.map(deLinha);
}

export async function obterCandidato(id: string): Promise<Candidato | null> {
  if (!/^[a-f0-9]{16}$/.test(id)) return null;
  const [l] = await q<LinhaCand>("select id, status, concurso_id, criado_em, dados from candidatos where id = $1", [id]);
  return l ? deLinha(l) : null;
}

export async function atualizarCandidato(id: string, mudanca: { status: StatusCandidato; concurso_id?: string | null }) {
  const [l] = await q<LinhaCand>(
    `update candidatos set status = $2,
       concurso_id = case when $3::boolean then (select id from concursos where id = $4) else concurso_id end
     where id = $1 returning id, status, concurso_id, criado_em, dados`,
    [id, mudanca.status, mudanca.concurso_id !== undefined, mudanca.concurso_id ?? null],
  );
  return l ? deLinha(l) : null;
}

export async function registrarExecucao(resultados: ResultadoFonte[]) {
  for (const r of resultados) {
    await q(
      "insert into execucoes (fonte, data, ok, atos_lidos, candidatos, erro, duracao_ms) values ($1, $2, $3, $4, $5, $6, $7)",
      [r.fonte, r.data, r.ok, r.atos_lidos, r.candidatos, r.erro, r.duracao_ms],
    );
  }
  await q("delete from execucoes where em < now() - interval '60 days'"); // guarda 60 dias de histórico
}

export async function listarExecucoes(): Promise<ResultadoFonte[]> {
  return q<ResultadoFonte>("select fonte, data, ok, atos_lidos, candidatos, erro, duracao_ms from execucoes order by em desc, id desc limit 2400");
}
