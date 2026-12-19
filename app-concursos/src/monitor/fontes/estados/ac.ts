// Acre: o robots.txt do site PROÍBE robôs no download dos PDFs (/*download). Por isso usamos só a busca
// por palavra (POST em /index.php, permitida) e guardamos o trecho que o próprio site devolve, com o link
// da edição para uma pessoa abrir. Cobertura menor: o site devolve 1 trecho por edição.

import { baixar } from "../../http";
import { htmlParaTexto } from "../../texto";
import type { Ato, Fonte } from "../../tipos";

const TERMOS = ["concurso público", "edital de abertura", "abertura de inscrições"];

export const fonteAC: Fonte = {
  id: "DOE-AC",
  nome: "Diário Oficial do Estado do Acre",
  esfera: "estadual",
  uf: "AC",
  async buscar(data) {
    const [a, m, d] = data.split("-");
    const alvo = `${d}/${m}/${a}`;
    const atos: Ato[] = [];
    for (const termo of TERMOS) {
      const r = await baixar("https://diario.ac.gov.br/index.php", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ palavra: termo, ano_palavra: a, paginaIni: "0", palavraTipo: "0" }).toString(),
      });
      const html = new TextDecoder("latin1").decode(await r.arrayBuffer());
      const re = /<tr[^>]*id="trId1_(\d+)"[\s\S]*?<td>(\d{2}\/\d{2}\/\d{4})<\/td>\s*<td>\s*<a href="([^"]+)"[^>]*>\s*([^<]+?)\s*<\/a>[\s\S]*?<tr[^>]*id="trId2_\1"[^>]*>([\s\S]*?)<\/tr>/g;
      for (const x of html.matchAll(re)) {
        if (x[2] !== alvo) continue;
        atos.push({ fonte: "DOE-AC", esfera: "estadual", uf: "AC", data, titulo: x[4].trim(), orgao: null, texto: `${termo}: ${htmlParaTexto(x[5])}`, url: x[3] });
      }
    }
    return atos;
  },
};
