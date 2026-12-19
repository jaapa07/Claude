// Minas Gerais (Jornal Minas Gerais): a API devolve a edição do dia com o PDF do Diário do Executivo em base64.
// Esse endereço dispensa o token anônimo que a busca do site exige.
// ATENÇÃO (TLS): o servidor envia a cadeia de certificados incompleta. Rode com
// NODE_EXTRA_CA_CERTS=certs/sectigo-dv-r36.pem (intermediário oficial da Sectigo); nunca desligue a verificação.

import { baixarJson } from "../../http";
import { pdfParaTexto, recortarAtos } from "../../texto";
import type { Ato, Fonte } from "../../tipos";

type Edicao = { dados?: { arquivoCadernoPrincipal?: { arquivo?: string; descricaoCaderno?: string } } };

export const fonteMG: Fonte = {
  id: "DOE-MG",
  nome: "Diário Oficial de Minas Gerais",
  esfera: "estadual",
  uf: "MG",
  async buscar(data) {
    const url = `https://www.jornalminasgerais.mg.gov.br/api/v1/Jornal/ObterEdicaoPorDataPublicacao?dataPublicacao=${data}`;
    const r = await baixarJson<Edicao>(url);
    const b64 = r.dados?.arquivoCadernoPrincipal?.arquivo;
    if (!b64) return []; // sem edição neste dia
    const texto = await pdfParaTexto(new Uint8Array(Buffer.from(b64, "base64")));
    const atos: Ato[] = recortarAtos(texto).map((a) => ({
      fonte: "DOE-MG", esfera: "estadual", uf: "MG", data, titulo: a.titulo, orgao: null, texto: a.texto,
      url: `https://www.jornalminasgerais.mg.gov.br/?dataJornal=${data}`,
    }));
    return atos;
  },
};
