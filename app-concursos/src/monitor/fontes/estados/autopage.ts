// Plataforma "Autopage" (MT e PR): a busca do site perde atos (testado no MT em 18/12). Lemos também o
// sumário de cada edição do dia e baixamos só as matérias cujo título fala de concurso ou edital.

import { baixarJson, baixarTexto } from "../../http";
import { htmlParaTexto } from "../../texto";
import { fonteMultiDiarios } from "./multidiarios";
import type { Ato, Fonte } from "../../tipos";

export function fonteAutopage(cfg: { id: string; uf: string; nome: string; base: string }): Fonte {
  const BASE = cfg.base;
  const busca = fonteMultiDiarios(cfg);
  return {
  ...busca,
  async buscar(data) {
    const atos: Ato[] = await busca.buscar(data);
    const r = await baixarJson<{ itens?: { id: number }[] }>(`${BASE}/apifront/portal/edicoes/edicoes_from_data/${data}.json?subtheme=false`);
    for (const ed of r.itens ?? []) {
      const sumario = await baixarTexto(`${BASE}/portal/visualizacoes/view_html_diario/${ed.id}`);
      for (const m of sumario.matchAll(/<a class="linkMateria" identificador="(\d+)"[^>]*>\s*([^<]+)<\/a>/g)) {
        const titulo = m[2].trim();
        if (!/concurso|edital/i.test(titulo)) continue;
        const html = await baixarTexto(`${BASE}/apifront/portal/edicoes/publicacoes_ver_conteudo/${m[1]}`);
        const url = `${BASE}/apifront/portal/edicoes/publicacoes_ver_conteudo/${m[1]}`;
        if (atos.some((a) => a.url === url)) continue;
        atos.push({ fonte: cfg.id, esfera: "estadual", uf: cfg.uf, data, titulo: titulo.replace(/^#?\d+\s*-\s*/, ""), orgao: null, texto: `${titulo}\n${htmlParaTexto(html.replace(/<!--[\s\S]*?-->/g, ""))}`, url });
      }
    }
    return atos;
  },
  };
}
