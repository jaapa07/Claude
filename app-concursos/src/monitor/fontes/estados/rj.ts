// Rio de Janeiro (IOERJ). O site monta o link do PDF de forma ofuscada no visualizador. Não é login nem
// bloqueio e o robots.txt permite. Decisão do responsável: ligado, com pedido formal de autorização à IOERJ
// quando o app for lançado (modelo em docs/pedido-autorizacao-ioerj.md). Se a IOERJ pedir, desligue com MONITOR_RJ=0.
// Lemos só a Parte I (Poder Executivo), onde saem os editais estaduais.

import { baixar, baixarTexto } from "../../http";
import { pdfParaTexto, recortarAtos } from "../../texto";
import type { Ato, Fonte } from "../../tipos";

const BASE = "https://www.ioerj.com.br/portal/modules/conteudoonline";

export const fonteRJ: Fonte = {
  id: "DOE-RJ",
  nome: "Diário Oficial do Estado do Rio de Janeiro",
  esfera: "estadual",
  uf: "RJ",
  async buscar(data) {
    if (process.env.MONITOR_RJ === "0") throw new Error("Desligado por MONITOR_RJ=0.");
    const sel = `${BASE}/do_seleciona_edicao.php?data=${Buffer.from(data.replaceAll("-", "")).toString("base64")}`;
    const html = await baixarTexto(sel);
    const atos: Ato[] = [];
    for (const l of html.matchAll(/href="(mostra_edicao\.php\?session=[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      if (!/Parte I \(Poder Executivo\)/i.test(l[2])) continue;
      const viewer = await baixarTexto(`${BASE}/${l[1]}`);
      const guid = viewer.match(/var pd = "([0-9A-F-]{36})"/)?.[1];
      if (!guid) continue;
      const pdf = `${BASE}/mostra_edicao.php?k=${guid.slice(0, 12)}P${guid.slice(12)}`;
      const bytes = new Uint8Array(await (await baixar(pdf)).arrayBuffer());
      for (const x of recortarAtos(await pdfParaTexto(bytes))) atos.push({ fonte: "DOE-RJ", esfera: "estadual", uf: "RJ", data, titulo: x.titulo, orgao: null, texto: x.texto, url: sel });
    }
    return atos;
  },
};
