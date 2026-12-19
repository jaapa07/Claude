// Mato Grosso do Sul: a API lista as edições do dia (normal, extra, suplementos) com o link do PDF.
// Só baixamos os PDFs das edições em que a busca do próprio site acha "concurso público".

import { baixarJson } from "../../http";
import { atosDePdf } from "../genericas";
import type { Ato, Fonte } from "../../tipos";

const API = "https://www.diariooficial.ms.gov.br/api/diarios";
type Busca = { paginasDiario?: { caminhoArquivo: string }[]; totalDePaginas?: number } | string;

export const fonteMS: Fonte = {
  id: "DOE-MS",
  nome: "Diário Oficial do Estado de Mato Grosso do Sul",
  esfera: "estadual",
  uf: "MS",
  async buscar(data) {
    const pdfs = new Set<string>();
    for (let p = 1; p <= 10; p++) {
      const r = await baixarJson<Busca>(`${API}/busca-diarios?tipo=1&texto=${encodeURIComponent("concurso público")}&dataInicial=${data}&dataFinal=${data}&pagina=${p}&registrosPorPagina=50`);
      if (typeof r === "string" || !r.paginasDiario?.length) break; // "Nenhum resultado encontrado."
      r.paginasDiario.forEach((x) => pdfs.add(x.caminhoArquivo));
      if (p >= (r.totalDePaginas ?? 1)) break;
    }
    const atos: Ato[] = [];
    for (const url of pdfs) atos.push(...(await atosDePdf(url, { id: "DOE-MS", nome: "MS", uf: "MS" }, data)));
    return atos;
  },
};
