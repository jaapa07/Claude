// Amazonas: busca por matéria (apibusca/multidiarios). A busca traz só o trecho; para ter o texto do ato
// baixamos o PDF das edições com resultado e recortamos os atos.

import { baixarJson } from "../../http";
import { atosDePdf } from "../genericas";
import type { Ato, Fonte } from "../../tipos";

const BASE = "https://diario.imprensaoficial.am.gov.br";
type Busca = { data?: { total: number; resultados: { edicao_id: number }[] } };

export const fonteAM: Fonte = {
  id: "DOE-AM",
  nome: "Diário Oficial do Estado do Amazonas",
  esfera: "estadual",
  uf: "AM",
  async buscar(data) {
    const [a, m, d] = data.split("-");
    const br = `${d}-${m}-${a}`;
    const edicoes = new Set<number>();
    for (let p = 1; p <= 10; p++) {
      const r = await baixarJson<Busca>(`${BASE}/apibusca/multidiarios/busca?page=${p}&q=${encodeURIComponent("concurso público")}&data_init=${br}&data_end=${br}&exata=1`);
      const res = r.data?.resultados ?? [];
      res.forEach((x) => edicoes.add(x.edicao_id));
      if (res.length < 10) break;
    }
    const atos: Ato[] = [];
    for (const id of edicoes) atos.push(...(await atosDePdf(`${BASE}/portal/edicoes/download/${id}`, { id: "DOE-AM", nome: "AM", uf: "AM" }, data)));
    return atos;
  },
};
