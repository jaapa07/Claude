// Pernambuco (CEPE): API pública que devolve todas as matérias do dia, com órgão, tipo e texto integral.
// Não usamos o endpoint de busca, que exige o cabeçalho Referer do próprio site (anti-hotlink).

import { baixarJson } from "../../http";
import type { Ato, Fonte } from "../../tipos";

type Materia = { codigo: number; titulo?: string; subtitulo?: string; texto?: string; nomeCategoria?: string };

export const fontePE: Fonte = {
  id: "DOE-PE",
  nome: "Diário Oficial do Estado de Pernambuco",
  esfera: "estadual",
  uf: "PE",
  async buscar(data) {
    const [a, m, d] = data.split("-");
    const lista = await baixarJson<Materia[]>(`https://diariooficial.cepe.com.br/diariooficial/public/visualizar-diario/buscarDiario?codigoDiarioOficial=MQ%3D%3D&dataPublicacao=${d}-${m}-${a}`);
    return (Array.isArray(lista) ? lista : []).map((x) => ({
      fonte: "DOE-PE", esfera: "estadual" as const, uf: "PE", data,
      titulo: [x.subtitulo, x.titulo].filter(Boolean).join(" – ") || "Matéria",
      orgao: x.nomeCategoria ?? x.titulo ?? null,
      texto: `${x.subtitulo ?? ""}\n${x.texto ?? ""}`,
      url: `https://diariooficial.cepe.com.br/diariooficialweb/#/visualizar-publicacao?diario=MQ%3D%3D&publicacao=${x.codigo}`,
    }));
  },
};
