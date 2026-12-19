import type { Fonte } from "../../tipos";
import { fonteMultiDiarios } from "./multidiarios";
import { fonteAC } from "./ac";
import { fonteAL } from "./al";
import { fonteRS } from "./rs";
import { fonteSP } from "./sp";
import { fonteMS } from "./ms";
import { fonteAM } from "./am";
import { fontePB } from "./pb";
import { fontePdfDoDia } from "../genericas";
import { fonteSC } from "./sc";
import { fontePE } from "./pe";
import { fonteCE } from "./ce";
import { fonteAutopage } from "./autopage";
import { fonteMG } from "./mg";
import { fonteRO } from "./ro";
import { fonteRR } from "./rr";
import { fonteRJ } from "./rj";
import { fontePendente } from "./pendentes";

const SO_BRASIL = "o servidor recusa conexões de fora do Brasil; testar com o monitor rodando em servidor no Brasil.";

export const fontesEstaduais: Fonte[] = [
  fonteAC,
  fonteAL,
  fonteMultiDiarios({ id: "DOE-AP", uf: "AP", nome: "Diário Oficial do Estado do Amapá", base: "https://diofe.portal.ap.gov.br" }),
  fonteMultiDiarios({ id: "DOE-ES", uf: "ES", nome: "Diário Oficial do Espírito Santo", base: "https://ioes.dio.es.gov.br" }),
  fonteAutopage({ id: "DOE-MT", uf: "MT", nome: "Diário Oficial de Mato Grosso", base: "https://www.iomat.mt.gov.br" }),
  fonteAutopage({ id: "DIOE-PR", uf: "PR", nome: "Diário Oficial do Estado do Paraná", base: "https://www.dioe.pr.gov.br" }),
  fonteMG,
  fonteRO,
  // Sergipe: o PDF é vendido (exige login). Usamos só o texto da busca pública e o link do visualizador.
  fonteMultiDiarios({ id: "DOE-SE", uf: "SE", nome: "Diário Oficial do Estado de Sergipe", base: "https://iose.se.gov.br", linkPagina: (e, p) => `https://iose.se.gov.br/ver-flip/${e}/#/e:${e}/p:${p}` }),
  fontePendente("DOE-TO", "TO", "Diário Oficial do Estado do Tocantins", "nenhum servidor *.to.gov.br respondeu daqui (provável bloqueio de fora do Brasil); estrutura do site ainda não verificada."),
  fonteRR,
  fonteRJ,
  fontePendente("DOE-RN", "RN", "Diário Oficial do Estado do Rio Grande do Norte", "a Cloudflare do site bloqueia o robô identificado (403). Pedir liberação ao DEI-RN ou testar de servidor no Brasil."),
  fonteMultiDiarios({ id: "DOE-GO", uf: "GO", nome: "Diário Oficial do Estado de Goiás", base: "https://diariooficial.abc.go.gov.br" }),
  fonteAM,
  fonteMS,
  fontePdfDoDia({ id: "DOE-PA", uf: "PA", nome: "Diário Oficial do Estado do Pará", modelos: ["https://www.ioepa.com.br/pages/{AAAA}/{AAAA}.{MM}.{DD}.DOE.pdf"] }),
  fontePB,
  fonteRS,
  fonteSC,
  fontePE,
  fonteCE,
  fontePendente("DOE-BA", "BA", "Diário Oficial do Estado da Bahia", SO_BRASIL),
  fontePendente("DOE-MA", "MA", "Diário Oficial do Estado do Maranhão", SO_BRASIL),
  fontePendente("DOE-PI", "PI", "Diário Oficial do Estado do Piauí", SO_BRASIL),
  fontePendente("DODF", "DF", "Diário Oficial do Distrito Federal", SO_BRASIL),
  fonteSP,
];
