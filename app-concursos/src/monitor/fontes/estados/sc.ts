// Santa Catarina: API de busca por matéria (portal.doe.sea.sc.gov.br/apis), com órgão, tipo e texto integral.

import { baixarJson } from "../../http";
import type { Ato, Fonte } from "../../tipos";

type Materia = { cdMateria?: number; id?: number; categoria?: string; assunto?: string; resumo?: string; preview?: string; extrato?: string };
type Resposta = { total?: number; materias?: Materia[] };

export const fonteSC: Fonte = {
  id: "DOE-SC",
  nome: "Diário Oficial do Estado de Santa Catarina",
  esfera: "estadual",
  uf: "SC",
  async buscar(data) {
    const atos: Ato[] = [];
    for (let de = 0; de < 300; de += 10) {
      const r = await baixarJson<Resposta>("https://portal.doe.sea.sc.gov.br/apis/busca-materia", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // atenção: as chaves de data são dtIni/dtFim (outras são ignoradas e a busca volta todas as datas)
        body: JSON.stringify({ busca: "concurso público", dtIni: data, dtFim: data, tipoBusca: 2, pagination: { from: de, size: 10 }, resumo: false, aCdAssunto: [], aCdCategoria: [] }),
      });
      const lista = r.materias ?? [];
      for (const m of lista) {
        const texto = m.resumo ?? "";
        atos.push({
          fonte: "DOE-SC", esfera: "estadual", uf: "SC", data,
          titulo: texto.split("\n").find((l) => /edital|aviso|portaria|concurso/i.test(l))?.trim().slice(0, 200) ?? m.assunto ?? "Matéria",
          orgao: m.categoria ?? null,
          texto,
          url: m.preview ? new URL(m.preview, "https://portal.doe.sea.sc.gov.br").toString() : (m.extrato ?? null),
        });
      }
      if (lista.length < 10 || de + 10 >= (r.total ?? 0)) break;
    }
    return atos;
  },
};
