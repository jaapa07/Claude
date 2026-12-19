// Leitores reaproveitáveis para diários estaduais.

import { baixar, baixarTexto, ErroHttp, preencherData } from "../http";
import { pdfParaTexto, recortarAtos } from "../texto";
import type { Ato, Fonte } from "../tipos";

type Base = { id: string; nome: string; uf: string };

/** Lê um PDF de edição e devolve os atos que mencionam concurso público. */
export async function atosDePdf(url: string, base: Base, data: string, init?: RequestInit): Promise<Ato[]> {
  let r: Response;
  try {
    r = await baixar(url, init);
  } catch (e) {
    if (e instanceof ErroHttp && e.status === 404) return []; // sem edição neste dia
    throw e;
  }
  const tipo = r.headers.get("content-type") ?? "";
  const bytes = new Uint8Array(await r.arrayBuffer());
  const ehPdf = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; // %PDF
  if (!ehPdf) {
    if (tipo.includes("html")) return []; // página "edição não encontrada"
    throw new Error(`Resposta não é PDF em ${url}`);
  }
  const texto = await pdfParaTexto(bytes);
  return recortarAtos(texto).map((a) => ({ fonte: base.id, esfera: "estadual", uf: base.uf, data, titulo: a.titulo, orgao: null, texto: a.texto, url }));
}

/** Diário cuja edição do dia tem URL previsível (um ou mais PDFs: normal, suplementos…). */
export function fontePdfDoDia(base: Base & { modelos: string[]; init?: RequestInit }): Fonte {
  return {
    ...base,
    esfera: "estadual",
    async buscar(data) {
      const atos: Ato[] = [];
      for (const m of base.modelos) atos.push(...(await atosDePdf(preencherData(m, data), base, data, base.init)));
      return atos;
    },
  };
}

/** Diário com uma página (por data) que lista os PDFs do dia. */
export function fonteListaDePdfs(base: Base & { pagina: string; padrao: RegExp; init?: RequestInit; maxPdfs?: number }): Fonte {
  return {
    ...base,
    esfera: "estadual",
    async buscar(data) {
      const url = preencherData(base.pagina, data);
      const html = await baixarTexto(url, base.init);
      const links = [...new Set([...html.matchAll(new RegExp(base.padrao, "gi"))].map((m) => new URL((m[1] ?? m[0]).replace(/&amp;/g, "&"), url).toString()))];
      const atos: Ato[] = [];
      for (const l of links.slice(0, base.maxPdfs ?? 20)) atos.push(...(await atosDePdf(l, base, data, base.init)));
      return atos;
    },
  };
}
