// Uma rodada do monitor: para cada fonte, busca os atos do dia, filtra os que falam de concurso público,
// classifica e guarda como candidatos para revisão. Uma fonte com erro não derruba as outras.

import { bancaProvavel, classificar, ehMunicipal, falaDeConcurso, linksNoTexto, relevancia, vagasMencionadas } from "./classificar";
import { idCandidato, registrarExecucao, salvarCandidato } from "./armazenar";
import { todasAsFontes } from "./fontes";
import { concursoDoAto, concursosPublicados } from "./vincular";
import type { Candidato, ResultadoFonte } from "./tipos";

const MAX_TEXTO = 200_000;
const TIPOS_ACOMPANHAMENTO = new Set(["retificacao", "prorrogacao", "suspensao", "cancelamento"]);
const TIPOS_COM_NOMES = new Set(["resultado", "homologacao", "outro"]);

export async function executarMonitor(data: string, filtro?: string[]): Promise<ResultadoFonte[]> {
  const publicados = await concursosPublicados();
  const fontes = todasAsFontes().filter((f) => !filtro?.length || filtro.includes(f.id));
  const resultados = await Promise.all(
    fontes.map(async (fonte): Promise<ResultadoFonte> => {
      const inicio = Date.now();
      try {
        const atos = await fonte.buscar(data);
        let candidatos = 0;
        for (const ato of atos) {
          if (!falaDeConcurso(`${ato.titulo}\n${ato.texto}`)) continue;
          const tipo = classificar(ato.titulo, ato.texto);
          // Na Seção 1 do DOU só interessam as autorizações de concurso; o resto é ruído.
          if (ato.secao?.startsWith("DO1") && tipo !== "autorizacao") continue;
          // Resultados, convocações e homologações trazem listas de nomes: só guardamos se forem de um
          // concurso que o app acompanha, e mesmo assim só um trecho curto (minimização, LGPD).
          const vinculado = TIPOS_ACOMPANHAMENTO.has(tipo) || TIPOS_COM_NOMES.has(tipo) ? concursoDoAto(ato.texto, publicados) : null;
          if (TIPOS_COM_NOMES.has(tipo) && !vinculado) continue;
          const textoGuardado = TIPOS_COM_NOMES.has(tipo) ? ato.texto.slice(0, 600) : ato.texto.slice(0, MAX_TEXTO);
          const c: Candidato = {
            ...ato,
            esfera: ato.esfera === "estadual" && ehMunicipal(ato.orgao, ato.texto) ? "municipal" : ato.esfera,
            texto: textoGuardado,
            id: idCandidato(ato.fonte, ato.data, ato.titulo, ato.texto),
            tipo,
            relevancia: relevancia(tipo, ato.texto),
            banca_provavel: bancaProvavel(ato.texto),
            vagas_mencionadas: vagasMencionadas(ato.texto),
            links_no_texto: linksNoTexto(ato.texto),
            trecho: textoGuardado.slice(0, 1200),
            status: "novo",
            concurso_id: vinculado,
            criado_em: new Date().toISOString(),
          };
          if (await salvarCandidato(c)) candidatos++;
        }
        return { fonte: fonte.id, data, ok: true, atos_lidos: atos.length, candidatos, erro: null, duracao_ms: Date.now() - inicio };
      } catch (e) {
        return { fonte: fonte.id, data, ok: false, atos_lidos: 0, candidatos: 0, erro: e instanceof Error ? e.message : String(e), duracao_ms: Date.now() - inicio };
      }
    }),
  );
  await registrarExecucao(resultados);
  return resultados;
}
