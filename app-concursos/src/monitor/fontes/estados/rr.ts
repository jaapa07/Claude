// Roraima: a página do mês tem um formulário por edição; o PDF vem do envio desse formulário (o mesmo que o
// botão do site faz). A imprensa de RR costuma atrasar: olhe o mês inteiro, não só "ontem".

import { baixar, baixarTexto } from "../../http";
import { pdfParaTexto, recortarAtos } from "../../texto";
import type { Ato, Fonte } from "../../tipos";

const BASE = "https://imprensaoficial.rr.gov.br";

export const fonteRR: Fonte = {
  id: "DOE-RR",
  nome: "Diário Oficial do Estado de Roraima",
  esfera: "estadual",
  uf: "RR",
  async buscar(data) {
    const [a, m] = data.split("-");
    const pagina = `${BASE}/_visualizar-mes/?ano=${a}&mes=${m}`;
    const html = await baixarTexto(pagina);
    const atos: Ato[] = [];
    for (const form of html.match(/<form[^>]*_visualizar-doe[\s\S]*?<\/form>/gi) ?? []) {
      const campos = Object.fromEntries([...form.matchAll(/name="([^"]+)"\s+value="([^"]*)"/g)].map((x) => [x[1], x[2]]));
      if (!campos.doe?.includes(`doe-${data.replaceAll("-", "")}`)) continue;
      const r = await baixar(`${BASE}/_visualizar-doe/`, {
        method: "POST",
        redirect: "manual",
        headers: { "content-type": "application/x-www-form-urlencoded", referer: pagina },
        body: new URLSearchParams(campos).toString(),
      });
      const bytes = new Uint8Array(await r.arrayBuffer());
      if (bytes[0] !== 0x25) continue; // não veio PDF
      for (const x of recortarAtos(await pdfParaTexto(bytes))) {
        atos.push({ fonte: "DOE-RR", esfera: "estadual", uf: "RR", data, titulo: x.titulo, orgao: null, texto: x.texto, url: pagina });
      }
    }
    return atos;
  },
};
