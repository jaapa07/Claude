// Rondônia (DIOF): a página inicial lista os PDFs das últimas ~2 semanas, inclusive suplementos.

import { fonteListaDePdfs } from "../genericas";
import type { Fonte } from "../../tipos";

const base = { id: "DOE-RO", nome: "Diário Oficial do Estado de Rondônia", uf: "RO" };

export const fonteRO: Fonte = {
  ...base,
  esfera: "estadual",
  buscar(data) {
    const [a, m, d] = data.split("-");
    return fonteListaDePdfs({
      ...base,
      pagina: "https://diof.ro.gov.br/",
      padrao: new RegExp(`href="(https://diof\\.ro\\.gov\\.br/data/uploads/\\d{4}/\\d{2}/DOE-${d}-${m}-${a}(?:-SUPLEMENTAR(?:-\\d+)?)?\\.pdf)"`),
    }).buscar(data);
  },
};
