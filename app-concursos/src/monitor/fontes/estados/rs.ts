// Rio Grande do Sul: API pública do DOE (doe-backend.pro.rs.gov.br), por matéria, com órgão e texto integral.
// Usamos o assunto oficial "Edital de Concurso" e também a busca por "concurso público".

import { baixarJson } from "../../http";
import { htmlParaTexto } from "../../texto";
import type { Ato, Fonte } from "../../tipos";

const API = "https://doe-backend.pro.rs.gov.br/public/materias";
type Lista = { collection: { id: string }[]; collectionSize: number };
type Materia = { id: string; nomeEntidade?: string; nomeEntidadeCliente?: string; nomeAssunto?: string; conteudo?: string; dataPublicacao?: string };

export const fonteRS: Fonte = {
  id: "DOE-RS",
  nome: "Diário Oficial do Estado do Rio Grande do Sul",
  esfera: "estadual",
  uf: "RS",
  async buscar(data) {
    const ids = new Set<string>();
    const filtros = [`assunto=${encodeURIComponent("Edital de Concurso")}`, `queryString=${encodeURIComponent("concurso público")}`];
    for (const f of filtros) {
      for (let p = 1; p <= 20; p++) {
        const r = await baixarJson<Lista>(`${API}/?page=${p}&tipoDiario=DOE&${f}&dataIni=${data}&dataFim=${data}`);
        r.collection.forEach((m) => ids.add(m.id));
        if (p * 10 >= r.collectionSize) break;
      }
    }
    const atos: Ato[] = [];
    for (const id of ids) {
      const m = await baixarJson<Materia>(`${API}/${id}`);
      const texto = htmlParaTexto(m.conteudo ?? "");
      atos.push({
        fonte: "DOE-RS", esfera: "estadual", uf: "RS", data,
        titulo: texto.split("\n").find((l) => /edital|aviso|portaria|concurso/i.test(l))?.slice(0, 200) ?? m.nomeAssunto ?? "Matéria",
        orgao: [m.nomeEntidade, m.nomeEntidadeCliente].filter(Boolean).join(" / ") || null,
        texto,
        url: `https://www.diariooficial.rs.gov.br/materia?id=${id}`,
      });
    }
    return atos;
  },
};
