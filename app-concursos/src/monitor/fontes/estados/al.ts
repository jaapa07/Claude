// Alagoas: lista de edições do mês (API) e PDF de cada edição do dia (normal e suplemento).
// A busca textual do site indexa com ~1 dia de atraso, por isso lemos o PDF.

import { baixarJson } from "../../http";
import { atosDePdf } from "../genericas";
import type { Fonte } from "../../tipos";

const BASE = "https://diario.imprensaoficial.al.gov.br/apinova/api/editions";
type Edicao = { id: number; publication_date: string };

export const fonteAL: Fonte = {
  id: "DOE-AL",
  nome: "Diário Oficial do Estado de Alagoas",
  esfera: "estadual",
  uf: "AL",
  async buscar(data) {
    const [a, m] = data.split("-");
    const r = await baixarJson<{ editions?: Edicao[] } | Edicao[]>(`${BASE}/published/${a}/${m}`);
    const edicoes = (Array.isArray(r) ? r : (r.editions ?? [])).filter((e) => e.publication_date.slice(0, 10) === data);
    const atos = [];
    for (const e of edicoes) atos.push(...(await atosDePdf(`${BASE}/downloadPdf/${e.id}`, { id: "DOE-AL", nome: "AL", uf: "AL" }, data)));
    return atos;
  },
};
