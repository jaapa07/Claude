import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { ConcursoSchema, NormaSchema, type Concurso, type Norma } from "./tipos";

// Armazenamento simples em arquivos JSON (primeira versão). Trocar por banco de dados ao publicar.
const DIR = path.join(process.cwd(), "data");
const DIR_CONCURSOS = path.join(DIR, "concursos");

export async function listarConcursos(): Promise<Concurso[]> {
  const arquivos = (await fs.readdir(DIR_CONCURSOS)).filter((f) => f.endsWith(".json"));
  const lista = await Promise.all(arquivos.map(async (f) => ConcursoSchema.parse(JSON.parse(await fs.readFile(path.join(DIR_CONCURSOS, f), "utf8")))));
  return lista.sort((a, b) => (a.datas.prova_objetiva ?? "9999").localeCompare(b.datas.prova_objetiva ?? "9999"));
}

export async function obterConcurso(id: string): Promise<Concurso | null> {
  if (!/^[a-z0-9-]+$/.test(id)) return null;
  try {
    return ConcursoSchema.parse(JSON.parse(await fs.readFile(path.join(DIR_CONCURSOS, `${id}.json`), "utf8")));
  } catch {
    return null;
  }
}

export async function salvarConcurso(c: Concurso): Promise<void> {
  const valido = ConcursoSchema.parse(c);
  await fs.writeFile(path.join(DIR_CONCURSOS, `${valido.id}.json`), JSON.stringify(valido, null, 1), "utf8");
}

export async function listarNormas(): Promise<Norma[]> {
  return NormaSchema.array().parse(JSON.parse(await fs.readFile(path.join(DIR, "normas.json"), "utf8")));
}
