// Liga atos de acompanhamento (retificação, prorrogação, suspensão…) a um concurso já publicado no app,
// comparando o órgão do concurso com o texto do ato. Sem dependência de "server-only" para rodar no CLI.

import { promises as fs } from "fs";
import path from "path";

type Resumo = { id: string; orgao: string; edital: string };

const sem = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const PALAVRAS_FRACAS = new Set(["de", "da", "do", "das", "dos", "e", "a", "o", "secretaria", "estado", "estadual", "federal", "brasil", "nacional", "ministerio", "governo"]);

export async function concursosPublicados(): Promise<Resumo[]> {
  const dir = path.join(process.cwd(), "data", "concursos");
  try {
    const arqs = (await fs.readdir(dir)).filter((f) => f.endsWith(".json"));
    return Promise.all(arqs.map(async (f) => {
      const c = JSON.parse(await fs.readFile(path.join(dir, f), "utf8"));
      return { id: c.id, orgao: c.orgao ?? "", edital: c.edital ?? "" };
    }));
  } catch {
    return [];
  }
}

/** Devolve o id do concurso que o ato provavelmente atualiza, ou null. */
export function concursoDoAto(texto: string, concursos: Resumo[]): string | null {
  const t = sem(texto.slice(0, 4000));
  let melhor: { id: string; nota: number } | null = null;
  for (const c of concursos) {
    const chaves = sem(c.orgao).split(/[^a-z0-9]+/).filter((p) => p.length > 2 && !PALAVRAS_FRACAS.has(p));
    if (!chaves.length) continue;
    // nome do órgão inteiro no texto vale sozinho; palavras soltas só valem se forem 2 ou mais
    const frase = t.includes(sem(c.orgao).replace(/\s+/g, " ").trim());
    const achadas = chaves.length >= 2 ? chaves.filter((p) => t.includes(p)).length / chaves.length : 0;
    const numEdital = c.edital.match(/n[ºo°.]*\s*(\d+\/\d{4})/i)?.[1];
    const nota = (frase ? 1 : achadas) + (numEdital && t.includes(numEdital) ? 0.5 : 0);
    if (nota >= 0.8 && (!melhor || nota > melhor.nota)) melhor = { id: c.id, nota };
  }
  return melhor?.id ?? null;
}
