// São Paulo: API de busca do novo DOE (do-api-web-search.doe.sp.gov.br), por ato, com título, órgão e texto.

import { baixarJson } from "../../http";
import { classificar } from "../../classificar";
import { htmlParaTexto } from "../../texto";
import type { Ato, Fonte } from "../../tipos";

const API = "https://do-api-web-search.doe.sp.gov.br/v2";
type Item = { title: string; slug: string; excerpt?: string; hierarchy?: string };
type Pagina = { items: Item[]; hasNextPage: boolean };
type Detalhe = { title: string; content?: string; secondLevelSectionName?: string; section?: string; journal?: string };

export const fonteSP: Fonte = {
  id: "DOE-SP",
  nome: "Diário Oficial do Estado de São Paulo",
  esfera: "estadual",
  uf: "SP",
  async buscar(data) {
    const itens: Item[] = [];
    for (let p = 1; p <= 20; p++) {
      const termo = encodeURIComponent("concurso público");
      const r = await baixarJson<Pagina>(`${API}/advanced-search/publications?Terms%5B0%5D=${termo}&FromDate=${data}&ToDate=${data}&PageNumber=${p}&PageSize=100`);
      itens.push(...r.items);
      if (!r.hasNextPage) break;
    }
    const atos: Ato[] = [];
    for (const it of itens) {
      // o caderno de Municípios (prefeituras) fica fora: o app cobre federal e estadual
      if (/^Munic/i.test(it.hierarchy ?? "")) continue;
      // resultados e nomeações são a maioria e trazem nomes: nem baixamos o texto integral
      const previa = classificar(it.title, it.excerpt ?? "");
      if (previa === "resultado" || previa === "homologacao") continue;
      const d = await baixarJson<Detalhe>(`${API}/publications/${it.slug}`);
      atos.push({
        fonte: "DOE-SP", esfera: "estadual", uf: "SP", data,
        titulo: d.title ?? it.title,
        orgao: [d.secondLevelSectionName, d.section].filter(Boolean).join(" / ") || it.hierarchy || null,
        texto: `${d.title}\n${htmlParaTexto(d.content ?? "")}`,
        url: `https://www.doe.sp.gov.br/${it.slug}`,
      });
    }
    return atos;
  },
};
