// Guarda candidatos e o histórico de execuções em data/monitor (arquivos JSON, como o resto do MVP).

import { promises as fs } from "fs";
import path from "path";
import { createHash } from "crypto";
import type { Candidato, ResultadoFonte, StatusCandidato } from "./tipos";

const DIR = path.join(process.cwd(), "data", "monitor");
const DIR_CAND = path.join(DIR, "candidatos");
const ARQ_EXEC = path.join(DIR, "execucoes.json");

export const idCandidato = (fonte: string, data: string, titulo: string, texto: string) =>
  createHash("sha256").update(`${fonte}|${data}|${titulo}|${texto.slice(0, 2000)}`).digest("hex").slice(0, 16);

export async function salvarCandidato(c: Candidato): Promise<boolean> {
  await fs.mkdir(DIR_CAND, { recursive: true });
  const arq = path.join(DIR_CAND, `${c.id}.json`);
  try {
    await fs.access(arq);
    return false; // já existia: não sobrescreve a revisão feita
  } catch {
    await fs.writeFile(arq, JSON.stringify(c, null, 1), "utf8");
    return true;
  }
}

export async function listarCandidatos(): Promise<Candidato[]> {
  try {
    const arqs = (await fs.readdir(DIR_CAND)).filter((f) => f.endsWith(".json"));
    const lista = await Promise.all(arqs.map(async (f) => JSON.parse(await fs.readFile(path.join(DIR_CAND, f), "utf8")) as Candidato));
    return lista.sort((a, b) => b.data.localeCompare(a.data) || b.relevancia - a.relevancia);
  } catch {
    return [];
  }
}

export async function obterCandidato(id: string): Promise<Candidato | null> {
  if (!/^[a-f0-9]{16}$/.test(id)) return null;
  try {
    return JSON.parse(await fs.readFile(path.join(DIR_CAND, `${id}.json`), "utf8")) as Candidato;
  } catch {
    return null;
  }
}

export async function atualizarCandidato(id: string, mudanca: { status: StatusCandidato; concurso_id?: string | null }) {
  const c = await obterCandidato(id);
  if (!c) return null;
  const novo = { ...c, ...mudanca };
  await fs.writeFile(path.join(DIR_CAND, `${id}.json`), JSON.stringify(novo, null, 1), "utf8");
  return novo;
}

export async function registrarExecucao(resultados: ResultadoFonte[]) {
  await fs.mkdir(DIR, { recursive: true });
  let hist: ResultadoFonte[] = [];
  try {
    hist = JSON.parse(await fs.readFile(ARQ_EXEC, "utf8"));
  } catch {}
  // mantém os últimos 60 dias de histórico por fonte
  const todos = [...resultados, ...hist].slice(0, 60 * 40);
  await fs.writeFile(ARQ_EXEC, JSON.stringify(todos, null, 1), "utf8");
}

export async function listarExecucoes(): Promise<ResultadoFonte[]> {
  try {
    return JSON.parse(await fs.readFile(ARQ_EXEC, "utf8"));
  } catch {
    return [];
  }
}
