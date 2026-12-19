// Ceará: PDFs por caderno com endereço previsível (do{AAAAMMDD}p01.pdf, p02…). O 1º caderno informa
// "Caderno 1/T", o total de cadernos do dia. 404 no p01 = sem edição.

import { baixar, ErroHttp } from "../../http";
import { pdfParaTexto, recortarAtos } from "../../texto";
import type { Ato, Fonte } from "../../tipos";

export const fonteCE: Fonte = {
  id: "DOE-CE",
  nome: "Diário Oficial do Estado do Ceará",
  esfera: "estadual",
  uf: "CE",
  async buscar(data) {
    const dia = data.replaceAll("-", "");
    const url = (n: number) => `https://imagens.seplag.ce.gov.br/PDF/${dia}/do${dia}p${String(n).padStart(2, "0")}.pdf`;
    const atos: Ato[] = [];
    let total = 1;
    for (let n = 1; n <= total && n <= 15; n++) {
      let bytes: Uint8Array;
      try {
        bytes = new Uint8Array(await (await baixar(url(n))).arrayBuffer());
      } catch (e) {
        if (e instanceof ErroHttp && e.status === 404) break;
        throw e;
      }
      const texto = await pdfParaTexto(bytes);
      if (n === 1) total = Number(texto.match(/Caderno\s*1\s*\/\s*(\d+)/i)?.[1] ?? 1);
      for (const a of recortarAtos(texto)) atos.push({ fonte: "DOE-CE", esfera: "estadual", uf: "CE", data, titulo: a.titulo, orgao: null, texto: a.texto, url: url(n) });
    }
    return atos;
  },
};
