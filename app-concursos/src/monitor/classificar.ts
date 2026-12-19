// Triagem barata (sem IA) dos atos: é sobre concurso público? que tipo de ato é? quão provável é ser edital de abertura?

import type { TipoAto } from "./tipos";

const sem = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function falaDeConcurso(texto: string): boolean {
  const t = sem(texto);
  if (!/concurso\s+publico/.test(t)) return false;
  // descarta usos que não são seleção de pessoal
  return !/concurso\s+publico\s+de\s+(projetos|fotografia|redacao|monografia|arte)/.test(t);
}

const REGRAS: [TipoAto, RegExp][] = [
  ["retificacao", /\bretifica|\berrata\b/],
  ["prorrogacao", /\bprorroga/],
  ["suspensao", /\bsuspen(de|sao|so)\b/],
  ["cancelamento", /\b(cancela|anula|revoga|torna sem efeito)/],
  ["homologacao", /\bhomolog/],
  ["resultado", /\b(resultado|classificacao final|convoca(cao|r)?\b|nomea|gabarito|aprovados|\d+\s?[aoªº°] chamada)/],
  ["autorizacao", /\bautoriza(r|da|do)?\b.{0,80}\b(realizacao|provimento)\b.{0,80}\bconcurso|fica(m)? autorizad[ao]s?.{0,120}concurso/],
  ["abertura", /\b(torna(m)? public[ao]s?.{0,60}(realizacao|abertura)|inscricoes (estarao |serao )?abertas|periodo de inscric|estabelece as instrucoes destinadas a realizacao)/],
];

/** Lista de classificados/convocados: várias linhas com posição (12°, 3º) ou "NOME ... nota". Tem nomes de pessoas. */
export function ehListaDeCandidatos(texto: string): boolean {
  const posicoes = texto.match(/\b\d{1,4}\s?[°º]\s/g)?.length ?? 0;
  const nomesMaiusculos = texto.match(/\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}(?: (?:DA|DE|DO|DOS|DAS|E))? [A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,} [A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}\b/g)?.length ?? 0;
  return posicoes >= 5 || (posicoes >= 2 && nomesMaiusculos >= 8);
}

export function classificar(titulo: string, texto: string): TipoAto {
  if (ehListaDeCandidatos(texto.slice(0, 6000))) return "resultado";
  const cabeca = sem(`${titulo}\n${texto.slice(0, 1500)}`);
  for (const [tipo, re] of REGRAS) if (re.test(cabeca)) return tipo;
  if (/\b(edital de abertura|abertura de (concurso|inscric))/.test(sem(`${titulo}\n${texto.slice(0, 300)}`))) return "abertura";
  const t = sem(texto);
  if (/\binscric/.test(t) && /\bvagas?\b/.test(t) && /\bedital\b/.test(t)) return "abertura";
  return "outro";
}

/** 0–100: chance de ser um edital de abertura útil para o aluno. */
export function relevancia(tipo: TipoAto, texto: string): number {
  const base: Record<TipoAto, number> = { abertura: 70, autorizacao: 55, retificacao: 35, prorrogacao: 35, suspensao: 40, cancelamento: 40, resultado: 15, homologacao: 10, outro: 5 };
  const t = sem(texto);
  let n = base[tipo];
  if (/conteudo programatico|conhecimentos (basicos|gerais|especificos)/.test(t)) n += 15;
  if (/\bremuneracao|vencimento\b/.test(t)) n += 5;
  if (/\btaxa de inscricao\b/.test(t)) n += 5;
  if (/processo seletivo simplificado|contratacao temporaria/.test(t)) n -= 30;
  return Math.max(0, Math.min(100, n));
}

const BANCAS = ["FGV", "Cebraspe", "CESPE", "FCC", "Fundação Carlos Chagas", "Vunesp", "Cesgranrio", "IBFC", "Quadrix", "Idecan", "Instituto AOCP", "AOCP", "Consulplan", "Fundatec", "IBADE", "Instituto Access", "Instituto Consulplan", "Selecon", "Instituto Verbena", "FUNDEP", "Avança SP", "Iades", "Comperve", "Cetro", "Objetiva", "Legalle", "FEPESE", "Fundação Cesgranrio", "Ibam", "Igeduc", "Fadesp", "UEPA", "Cebraspe/UnB"];

export function bancaProvavel(texto: string): string | null {
  const contagem = BANCAS.map((b) => [b, (texto.match(new RegExp(`\\b${b.replace(/[/.]/g, "\\$&")}\\b`, "gi")) ?? []).length] as const)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]);
  return contagem[0]?.[0] ?? null;
}

export function vagasMencionadas(texto: string): number | null {
  const t = sem(texto);
  for (const m of t.matchAll(/(\d{1,3}(?:\.\d{3})?|\d{1,5})\s*(?:\([a-z\s-]+\))?\s*vagas/g)) {
    const n = Number(m[1].replace(".", ""));
    if (n > 0 && !(n >= 1990 && n <= 2040)) return n; // descarta anos ("2025 vagas" costuma ser "edital de 2025")
  }
  return null;
}

export function linksNoTexto(texto: string): string[] {
  const achados = texto.match(/https?:\/\/[^\s"'<>)\]]+|www\.[a-z0-9.-]+\.[a-z]{2,}(\/[^\s"'<>)\]]*)?/gi) ?? [];
  return [...new Set(achados.map((l) => l.replace(/[.,;:]+$/, "")))].slice(0, 10);
}

/** Ato de prefeitura ou câmara municipal publicado no diário do estado. */
export function ehMunicipal(orgao: string | null, texto: string): boolean {
  return /\b(prefeitura municipal|munic[ií]pio de|c[âa]mara municipal|c[âa]mara de vereadores)\b/i.test(`${orgao ?? ""}\n${texto.slice(0, 600)}`);
}
