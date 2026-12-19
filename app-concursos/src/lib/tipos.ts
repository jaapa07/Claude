import { z } from "zod/v4";

/** Datas sempre no formato AAAA-MM-DD; null quando o edital não informa. */
const Data = z.string().nullable().describe("Data no formato AAAA-MM-DD, ou null se o edital não informar");

export const DisciplinaSchema = z.object({
  nome: z.string(),
  modulo: z.string().nullable().describe("Bloco ou módulo da prova (ex.: Conhecimentos Básicos, Módulo I)"),
  questoes: z.number().nullable(),
  peso: z.number().nullable(),
  topicos: z.array(z.string()).describe("Itens do conteúdo programático da disciplina, na ordem e numeração do edital"),
});

export const CargoSchema = z.object({
  nome: z.string(),
  vagas_total: z.number().nullable(),
  vagas_detalhe: z.string().nullable(),
  remuneracao: z.number().nullable().describe("Remuneração inicial em reais"),
  escolaridade: z.string().nullable(),
  taxa: z.number().nullable().describe("Taxa de inscrição em reais"),
  discursiva: z.string().nullable().describe("Resumo da prova discursiva, se houver"),
  disciplinas: z.array(DisciplinaSchema),
});

/** O que a IA extrai do PDF do edital. */
export const EditalExtraidoSchema = z.object({
  orgao: z.string(),
  banca: z.string(),
  edital: z.string().describe("Identificação do edital, ex.: Edital nº 1/2026"),
  datas: z.object({
    publicacao: Data,
    inscricao_inicio: Data,
    inscricao_fim: Data,
    prova_objetiva: Data,
    prova_discursiva: Data,
  }),
  cargos: z.array(CargoSchema),
  regras: z.object({
    eliminacao: z.string().nullable(),
    data_corte_legislacao: z.object({
      definida: z.boolean().describe("true só se o edital disser expressamente até que data a legislação será cobrada"),
      data: Data,
      trecho: z.string().nullable().describe("Trecho literal do edital que define a data de corte"),
    }),
  }),
  observacoes: z.array(z.string()).describe("Pontos de atenção: dúvidas, informações ausentes ou ambíguas"),
});

/** Concurso salvo no app: o que foi extraído + o que o administrador cadastra à mão. */
export const ConcursoSchema = EditalExtraidoSchema.extend({
  id: z.string().regex(/^[a-z0-9-]+$/),
  status: z.enum(["previsto", "aberto", "encerrado"]),
  link_oficial: z.url().describe("Página oficial do concurso no site da banca (só link, nada copiado)"),
  provas_anteriores: z.array(z.object({ titulo: z.string(), ano: z.number(), link: z.url() })),
  fonte: z.enum(["edital", "manual"]),
  atualizado_em: z.string(),
});

export const NormaSchema = z.object({
  id: z.string(),
  titulo: z.string(),
  status: z.enum(["vigente", "vigencia_futura", "em_tramitacao"]),
  publicacao: z.string().nullable(),
  vigencia_inicio: z.string().nullable(),
  resumo: z.string(),
  fonte: z.url(),
  disciplinas: z.array(z.string()).describe("Trechos de nome de disciplina a que a norma se aplica"),
  certeza: z.string(),
});

export type Disciplina = z.infer<typeof DisciplinaSchema>;
export type Cargo = z.infer<typeof CargoSchema>;
export type EditalExtraido = z.infer<typeof EditalExtraidoSchema>;
export type Concurso = z.infer<typeof ConcursoSchema>;
export type Norma = z.infer<typeof NormaSchema>;
