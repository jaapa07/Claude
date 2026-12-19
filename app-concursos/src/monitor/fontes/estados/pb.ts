// Paraíba (A União): listagem mensal com os PDFs do dia (nome com sufixo aleatório).
// ATENÇÃO: o site bloqueia acessos de fora do Brasil; rode o monitor num servidor no Brasil.

import { fonteListaDePdfs } from "../genericas";
import type { Fonte } from "../../tipos";

const MESES = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const base = { id: "DOE-PB", nome: "Diário Oficial do Estado da Paraíba", uf: "PB" };

export const fontePB: Fonte = {
  ...base,
  esfera: "estadual",
  async buscar(data) {
    const [a, m, d] = data.split("-");
    const f = fonteListaDePdfs({
      ...base,
      pagina: `https://auniao.pb.gov.br/servicos/doe/${a}/${MESES[Number(m) - 1]}`,
      padrao: new RegExp(`href="(https://auniao\\.pb\\.gov\\.br/servicos/doe/${a}/[a-zç]+/diario-oficial-${d}-${m}-${a}-[a-z0-9]+-portal\\.pdf)`),
    });
    const atos = await f.buscar(data);
    return atos.map((x) => ({ ...x, url: x.url }));
  },
};
