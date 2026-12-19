// Plataforma comum a vários diários estaduais (AP, ES, MT, GO…): busca Elasticsearch por página do PDF.
// GET {base}/busca/busca/buscar/query/{pagina}/di:{data}/df:{data}/?1=1&q="concurso público"

import { baixarJson } from "../../http";
import { recortarAtos } from "../../texto";
import type { Ato, Fonte } from "../../tipos";

type Hit = { _source: { conteudo: string; data: string; pagina: number; diario_id: number | string } };
type Resposta = { hits: { total: number | { value: number }; hits: Hit[] } };

export function fonteMultiDiarios(cfg: {
  id: string; uf: string; nome: string; base: string; maxPaginas?: number;
  /** link público do ato; padrão: download do PDF da edição */
  linkPagina?: (edicao: string, pagina: number) => string;
}): Fonte {
  return {
    id: cfg.id,
    nome: cfg.nome,
    esfera: "estadual",
    uf: cfg.uf,
    async buscar(data) {
      const q = encodeURIComponent('"concurso público"');
      const hits: Hit[] = [];
      for (let p = 0; p < (cfg.maxPaginas ?? 15); p++) {
        const r = await baixarJson<Resposta>(`${cfg.base}/busca/busca/buscar/query/${p}/di:${data}/df:${data}/?1=1&q=${q}`);
        hits.push(...r.hits.hits);
        const total = typeof r.hits.total === "number" ? r.hits.total : r.hits.total.value;
        if (r.hits.hits.length < 10 || hits.length >= total) break;
      }
      // junta páginas seguidas da mesma edição (um ato pode atravessar a virada de página)
      const porEdicao = new Map<string, Hit[]>();
      for (const h of hits) {
        const k = String(h._source.diario_id);
        porEdicao.set(k, [...(porEdicao.get(k) ?? []), h]);
      }
      const atos: Ato[] = [];
      for (const [edicao, lista] of porEdicao) {
        lista.sort((a, b) => a._source.pagina - b._source.pagina);
        let bloco: Hit[] = [];
        const fechar = () => {
          if (!bloco.length) return;
          const texto = bloco.map((h) => h._source.conteudo).join("\n");
          const pag = bloco[0]._source.pagina;
          const url = cfg.linkPagina ? cfg.linkPagina(edicao, pag) : `${cfg.base}/portal/edicoes/download/${edicao}#page=${pag}`;
          for (const a of recortarAtos(texto)) atos.push({ fonte: cfg.id, esfera: "estadual", uf: cfg.uf, data, titulo: a.titulo, orgao: null, texto: a.texto, url });
          bloco = [];
        };
        for (const h of lista) {
          if (bloco.length && h._source.pagina !== bloco.at(-1)!._source.pagina + 1) fechar();
          bloco.push(h);
        }
        fechar();
      }
      return atos;
    },
  };
}
