import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { connection } from "next/server";
import { q } from "./banco";
import { ConcursoSchema, NormaSchema, type Concurso, type Norma } from "./tipos";

// Concursos ficam no banco (o banco novo é semeado com data/concursos). Normas ficam no git (data/normas.json).
const DIR = path.join(process.cwd(), "data");

export async function listarConcursos(): Promise<Concurso[]> {
  await connection(); // lido do banco a cada visita (nunca no build)
  const linhas = await q<{ dados: unknown }>("select dados from concursos");
  const lista = linhas.map((l) => ConcursoSchema.parse(typeof l.dados === "string" ? JSON.parse(l.dados) : l.dados));
  return lista.sort((a, b) => (a.datas.prova_objetiva ?? "9999").localeCompare(b.datas.prova_objetiva ?? "9999"));
}

export async function obterConcurso(id: string): Promise<Concurso | null> {
  if (!/^[a-z0-9-]+$/.test(id)) return null;
  await connection();
  const [l] = await q<{ dados: unknown }>("select dados from concursos where id = $1", [id]);
  return l ? ConcursoSchema.parse(typeof l.dados === "string" ? JSON.parse(l.dados) : l.dados) : null;
}

export async function salvarConcurso(c: Concurso): Promise<void> {
  const valido = ConcursoSchema.parse(c);
  await q(
    "insert into concursos (id, dados) values ($1, $2) on conflict (id) do update set dados = excluded.dados, atualizado_em = now()",
    [valido.id, JSON.stringify(valido)],
  );
}

export async function listarNormas(): Promise<Norma[]> {
  return NormaSchema.array().parse(JSON.parse(await fs.readFile(path.join(DIR, "normas.json"), "utf8")));
}
