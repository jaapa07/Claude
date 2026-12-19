import { test } from "node:test";
import assert from "node:assert/strict";
import { classificar, falaDeConcurso, relevancia, bancaProvavel, vagasMencionadas, linksNoTexto } from "../src/monitor/classificar";
import { recortarAtos } from "../src/monitor/texto";
import { atosDoXml } from "../src/monitor/fontes/dou";
import { concursoDoAto } from "../src/monitor/vincular";
import { preencherData } from "../src/monitor/http";

test("reconhece edital de abertura", () => {
  const t = "EDITAL Nº 1, DE 17 DE DEZEMBRO DE 2026. Torna pública a realização de concurso público para provimento de 146 vagas. As inscrições estarão abertas de 21/12 a 04/02. Taxa de inscrição R$ 130,00. Conteúdo programático no anexo. Executado pela FGV. https://conhecimento.fgv.br/concursos/rfb26.";
  assert.equal(falaDeConcurso(t), true);
  assert.equal(classificar("EDITAL Nº 1", t), "abertura");
  assert.ok(relevancia("abertura", t) >= 80);
  assert.equal(bancaProvavel(t), "FGV");
  assert.equal(vagasMencionadas(t), 146);
  assert.deepEqual(linksNoTexto(t), ["https://conhecimento.fgv.br/concursos/rfb26"]);
});

test("classifica atos de acompanhamento", () => {
  assert.equal(classificar("EDITAL Nº 3 - RETIFICAÇÃO", "Retifica o edital do concurso público"), "retificacao");
  assert.equal(classificar("EDITAL Nº 4", "Prorroga as inscrições do concurso público"), "prorrogacao");
  assert.equal(classificar("PORTARIA Nº 9", "Fica autorizada a realização de concurso público para 50 cargos"), "autorizacao");
  assert.equal(classificar("EDITAL Nº 9", "Homologa o resultado final do concurso público"), "homologacao");
  assert.equal(classificar("EDITAL", "Suspende o concurso público regido pelo edital 1"), "suspensao");
});

test("ignora o que não é seleção de pessoal", () => {
  assert.equal(falaDeConcurso("Abre concurso público de projetos culturais"), false);
  assert.equal(falaDeConcurso("Aviso de licitação, pregão eletrônico"), false);
  assert.ok(relevancia("abertura", "processo seletivo simplificado para contratação temporária") < 50);
});

test("recorta o ato certo dentro de uma edição em PDF", () => {
  const ed = "PORTARIA Nº 1\nNomeia fulano.\nEDITAL Nº 225/2023\nTorna pública a abertura de concurso público para 30 vagas.\nAVISO DE LICITAÇÃO\nPregão.";
  const atos = recortarAtos(ed);
  assert.equal(atos.length, 1);
  assert.equal(atos[0].titulo, "EDITAL Nº 225/2023");
  assert.ok(!atos[0].texto.includes("Pregão"));
  assert.ok(!atos[0].texto.includes("Nomeia"));
});

test("lê o XML do INLABS", () => {
  const xml = `<xml><article pubName="DO3" artType="Edital" pubDate="18/12/2026" artCategory="Ministério X" pdfPage="http://x"><body><Identifica><![CDATA[EDITAL Nº 1]]></Identifica><Texto><![CDATA[<p>concurso público</p>]]></Texto></body></article></xml>`;
  const [a] = atosDoXml(xml, "2026-12-18");
  assert.equal(a.titulo, "EDITAL Nº 1");
  assert.equal(a.secao, "DO3");
  assert.equal(a.orgao, "Ministério X");
  assert.match(a.texto, /concurso público/);
});

test("liga retificação ao concurso publicado", () => {
  const publicados = [{ id: "receita-federal-2026", orgao: "Receita Federal do Brasil", edital: "Edital nº 1/2026 – RFB" }];
  assert.equal(concursoDoAto("Retifica o Edital nº 1/2026 do concurso da Receita Federal do Brasil", publicados), "receita-federal-2026");
  assert.equal(concursoDoAto("Retifica edital da Polícia Militar de Goiás", publicados), null);
});

test("preenche datas em modelos de URL", () => {
  assert.equal(preencherData("https://x/{AAAA}/{MM}/doe-{DD}{MM}{AA}.pdf", "2026-12-08"), "https://x/2026/12/doe-081226.pdf");
});

test("título ignora cabeçalho de página do diário", async () => {
  const { tituloDoAto } = await import("../src/monitor/texto");
  assert.equal(tituloDoAto("DIÁRIO OFICIAL • Nº 8.805 Sexta-Feira, 18 de Dezembro de 2026\nSecretaria de Administração\nEDITAL Nº 5/2026 - CONCURSO PÚBLICO\ntexto"), "EDITAL Nº 5/2026 - CONCURSO PÚBLICO");
});

test("vagas não confunde ano", () => {
  assert.equal(vagasMencionadas("edital de 2025 vagas remanescentes"), null);
  assert.equal(vagasMencionadas("oferta de 1.200 vagas"), 1200);
});

test("palavra solta não liga ato a concurso", () => {
  const publicados = [{ id: "receita-federal-2026", orgao: "Receita Federal do Brasil", edital: "Edital nº 1/2026 – RFB" }];
  assert.equal(concursoDoAto("concurso público da Secretaria da Receita Estadual do Amapá", publicados), null);
});

test("recorta ato em página sem quebras de linha", () => {
  const pagina = "DIÁRIO OFICIAL 18 de Dezembro de 2026. 2º Termo Aditivo ao Termo de Fomento, prorrogação do prazo de vigência. ".repeat(12) + "Protocolo 1926983 Instituto de Atendimento Sócio-Educativo - IASES CONCURSO PÚBLICO 001/2025 Torna pública a retificação do edital do concurso público. Protocolo 1926990 PORTARIA Nº 9 nomeia servidor.";
  const atos = recortarAtos(pagina);
  assert.equal(atos.length, 1);
  assert.equal(atos[0].titulo, "CONCURSO PÚBLICO 001/2025 Torna pública a retificação do edital do concurso público. Protocolo 1926990");
  assert.ok(!atos[0].texto.includes("Termo Aditivo"));
});

test("lista de aprovados não vira edital de abertura", () => {
  const lista = "Convocação regida pelo edital de abertura nº 1/2025.\n" + Array.from({ length: 8 }, (_, i) => `${900 + i} MARIA SILVA SOUZA ${i + 1}° NÃO ED 8457`).join("\n");
  assert.equal(classificar("CONVOCAÇÃO", lista), "resultado");
});

test("citação de 'edital de abertura' no meio do texto não basta", () => {
  const t = "PORTARIA Nº 5. Nomeia servidor para cargo em comissão. ".repeat(10) + "nos termos do edital de abertura do concurso público.";
  assert.notEqual(classificar("PORTARIA Nº 5", t), "abertura");
});

test("2ª chamada é convocação, e prefeitura é municipal", async () => {
  const { ehMunicipal } = await import("../src/monitor/classificar");
  assert.equal(classificar("CONCURSO PÚBLICO – EDITAL Nº 001/2026", "determina a publicação da 2ª Chamada do Concurso Público"), "resultado");
  assert.equal(ehMunicipal("PREFEITURA MUNICIPAL DE JAQUIRANA", ""), true);
  assert.equal(ehMunicipal("Secretaria de Estado da Fazenda", "concurso público"), false);
});
