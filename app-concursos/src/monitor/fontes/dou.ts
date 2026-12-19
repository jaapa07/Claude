// Diário Oficial da União pelo INLABS (inlabs.in.gov.br), o canal oficial da Imprensa Nacional para
// dados abertos do DOU em XML. Exige cadastro gratuito: INLABS_EMAIL e INLABS_SENHA.
// Lemos a Seção 3 (editais, avisos) e a Seção 1 (portarias que AUTORIZAM concursos), com as edições extras.

import { unzipSync, strFromU8 } from "fflate";
import { XMLParser } from "fast-xml-parser";
import { baixar } from "../http";
import { htmlParaTexto } from "../texto";
import type { Ato, Fonte } from "../tipos";

const BASE = "https://inlabs.in.gov.br";
// Seções lidas: DO1/DO3 e as extras (DO1E, DO3E…). DO2 (pessoal) fica de fora.
const SECOES = /^DO[13][A-Z]?$/;

async function entrar(): Promise<string> {
  const email = process.env.INLABS_EMAIL;
  const senha = process.env.INLABS_SENHA;
  if (!email || !senha) throw new Error("Defina INLABS_EMAIL e INLABS_SENHA (cadastro gratuito em inlabs.in.gov.br).");
  const r = await baixar(`${BASE}/logar.php`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ email, password: senha }).toString(),
  });
  const cookies = r.headers.getSetCookie().map((c) => c.split(";")[0]);
  const sessao = cookies.find((c) => c.startsWith("inlabs_session_cookie="));
  if (!sessao) throw new Error("Login no INLABS falhou: confira e-mail e senha.");
  return cookies.join("; ");
}

/** Lista os arquivos .zip (XML) do dia na página do INLABS. */
async function listarZips(data: string, cookie: string): Promise<string[]> {
  const html = await (await baixar(`${BASE}/index.php?p=${data}`, { headers: { cookie } })).text();
  const links = [...html.matchAll(/href="([^"]*dl=([^"&]+\.zip)[^"]*)"/gi)].map((m) => ({
    href: new URL(m[1].replace(/&amp;/g, "&"), `${BASE}/`).toString(),
    nome: m[2],
  }));
  if (links.length === 0 && /logar|acessar\.php/i.test(html)) throw new Error("Sessão do INLABS expirou ou foi recusada.");
  return links
    .filter((l) => SECOES.test(l.nome.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.zip$/i, "")))
    .map((l) => l.href);
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "", cdataPropName: false, trimValues: true });

type ArtigoXml = Record<string, unknown> & { body?: Record<string, unknown> };

function* artigos(no: unknown): Generator<ArtigoXml> {
  if (!no || typeof no !== "object") return;
  for (const [k, v] of Object.entries(no as Record<string, unknown>)) {
    if (k.toLowerCase() === "article") for (const a of Array.isArray(v) ? v : [v]) yield a as ArtigoXml;
    else if (typeof v === "object") yield* artigos(v);
  }
}

const campo = (o: Record<string, unknown> | undefined, nome: string): string => {
  if (!o) return "";
  const chave = Object.keys(o).find((k) => k.toLowerCase() === nome.toLowerCase());
  const v = chave ? o[chave] : "";
  return typeof v === "string" ? v : v == null ? "" : typeof v === "object" && "#text" in (v as object) ? String((v as { "#text": unknown })["#text"]) : String(v);
};

const isoDeBr = (s: string, padrao: string) => {
  const m = s.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : padrao;
};

/** Converte um XML do INLABS em atos. Exportado para teste. */
export function atosDoXml(xml: string, data: string): Ato[] {
  const doc = parser.parse(xml);
  const lista: Ato[] = [];
  for (const a of artigos(doc)) {
    const corpo = a.body as Record<string, unknown> | undefined;
    const identifica = htmlParaTexto(campo(corpo, "Identifica"));
    const ementa = htmlParaTexto(campo(corpo, "Ementa"));
    const texto = htmlParaTexto(campo(corpo, "Texto"));
    const titulo = identifica || campo(a, "artType") || "Ato sem título";
    lista.push({
      fonte: "DOU",
      esfera: "federal",
      uf: null,
      data: isoDeBr(campo(a, "pubDate"), data),
      titulo,
      orgao: campo(a, "artCategory") || null,
      texto: [identifica, ementa, texto].filter(Boolean).join("\n"),
      url: campo(a, "pdfPage") || null,
      secao: campo(a, "pubName") || null,
    });
  }
  return lista;
}

export const fonteDou: Fonte = {
  id: "DOU",
  nome: "Diário Oficial da União (INLABS)",
  esfera: "federal",
  uf: null,
  async buscar(data) {
    const cookie = await entrar();
    const zips = await listarZips(data, cookie);
    const atos: Ato[] = [];
    for (const url of zips) {
      const bytes = new Uint8Array(await (await baixar(url, { headers: { cookie } })).arrayBuffer());
      for (const [nome, conteudo] of Object.entries(unzipSync(bytes))) {
        if (nome.toLowerCase().endsWith(".xml")) atos.push(...atosDoXml(strFromU8(conteudo), data));
      }
    }
    return atos;
  },
};
