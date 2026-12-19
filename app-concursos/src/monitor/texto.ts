// Utilidades de texto: HTML para texto, PDF para texto e recorte de atos dentro de uma edição inteira.

export function htmlParaTexto(html: string): string {
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|div|li|tr|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

export async function pdfParaTexto(bytes: Uint8Array): Promise<string> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: true });
  return text;
}

const REGEX_CONCURSO = /concurso\s+p[úu]blico/gi;
const CABECAS = "EDITAL|AVISO|PORTARIA|EXTRATO|RETIFICA[ÇC][ÃA]O|DECRETO|RESOLU[ÇC][ÃA]O|COMUNICADO|ERRATA|CONCURSO P[ÚU]BLICO";
const INICIO_ATO = new RegExp(`(^|\\n)\\s*(${CABECAS})\\b`, "g");

/** Algumas buscas devolvem a página inteira sem quebras de linha: recria quebras antes dos cabeçalhos de ato. */
function normalizar(texto: string): string {
  if (texto.length < 800 || texto.split("\n").length > texto.length / 400) return texto;
  return texto
    .replace(new RegExp(`\\s+(?=(${CABECAS})\\b)`, "g"), "\n") // só maiúsculas: "EDITAL", não "edital"
    .replace(/(Protocolo:? \d{4,})\s+/g, "$1\n");
}

/**
 * Num diário publicado como um PDF único, recorta janelas de texto em volta de cada menção a
 * "concurso público", começando no início provável do ato (EDITAL, AVISO, PORTARIA…).
 */
export function recortarAtos(bruto: string, max = 12_000): { titulo: string; texto: string }[] {
  const texto = normalizar(bruto);
  const inicios: number[] = [0];
  for (const m of texto.matchAll(INICIO_ATO)) inicios.push(m.index! + (m[1] ? 1 : 0));
  const janelas: [number, number][] = [];
  for (const m of texto.matchAll(REGEX_CONCURSO)) {
    const pos = m.index!;
    // início do ato = o cabeçalho (EDITAL, PORTARIA…) mais próximo ANTES da menção
    const antes = inicios.filter((i) => i <= pos).at(-1) ?? 0;
    const ini = pos - antes < 6000 ? antes : Math.max(0, pos - 1500);
    // o ato termina no próximo início de ato depois da menção (ou no limite)
    const prox = inicios.find((i) => i > pos);
    const fim = Math.min(texto.length, prox ?? pos + max, ini + max);
    const ultima = janelas.at(-1);
    if (ultima && ini <= ultima[1]) ultima[1] = Math.max(ultima[1], fim);
    else janelas.push([ini, fim]);
  }
  return janelas.map(([a, b]) => {
    const t = texto.slice(a, b).trim();
    const titulo = tituloDoAto(t);
    return { titulo, texto: t };
  });
}

// Cabeçalho/rodapé de página do diário (não é título de ato)
const CABECALHO = /DI[ÁA]RIO OFICIAL|EDI[ÇC][ÃA]O N[°º.]|\d[ºª°]\s*FEIRA|^\s*(SEÇÃO|P[ÁA]GINA)\b|\b(segunda|ter[çc]a|quarta|quinta|sexta)-feira\b|\bde (janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro) de \d{4}\s*$/i;

/** Título do ato: a primeira linha que começa como ato (EDITAL, PORTARIA…), senão a primeira linha com texto que não seja cabeçalho. */
export function tituloDoAto(t: string): string {
  const linhas = t.split("\n").map((l) => l.trim()).filter((l) => (l.match(/\p{L}/gu) ?? []).length >= 6);
  const ato = linhas.slice(0, 40).find((l) => /^(EDITAL|AVISO|PORTARIA|EXTRATO|RETIFICA|DECRETO|RESOLU|COMUNICADO|ERRATA|CONCURSO P)/i.test(l) && !CABECALHO.test(l));
  return (ato ?? linhas.find((l) => !CABECALHO.test(l)) ?? "Ato sem título").slice(0, 200);
}
