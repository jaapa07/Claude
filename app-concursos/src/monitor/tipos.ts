// Tipos do monitor diário de editais.

export type Esfera = "federal" | "estadual" | "municipal";

/** Um ato publicado num diário oficial (já recortado do diário). */
export type Ato = {
  fonte: string; // "DOU" ou "DOE-SP", "DOE-MG"…
  esfera: Esfera;
  uf: string | null; // null para o DOU
  data: string; // AAAA-MM-DD da publicação
  titulo: string;
  orgao: string | null;
  texto: string; // texto puro do ato
  url: string | null; // link oficial do ato ou da edição
  secao?: string | null;
};

export type TipoAto =
  | "abertura"
  | "autorizacao"
  | "retificacao"
  | "prorrogacao"
  | "suspensao"
  | "cancelamento"
  | "resultado"
  | "homologacao"
  | "outro";

export type StatusCandidato = "novo" | "descartado" | "publicado";

/** Um ato que o monitor achou relevante e que espera revisão humana. */
export type Candidato = Ato & {
  id: string;
  tipo: TipoAto;
  relevancia: number; // 0–100, quanto maior mais provável ser edital de abertura
  banca_provavel: string | null;
  vagas_mencionadas: number | null;
  links_no_texto: string[];
  trecho: string; // começo do texto, para a fila
  status: StatusCandidato;
  concurso_id: string | null;
  criado_em: string;
};

/** Resultado de uma fonte num dia, para acompanhar se alguma fonte "quebrou". */
export type ResultadoFonte = {
  fonte: string;
  data: string;
  ok: boolean;
  atos_lidos: number;
  candidatos: number;
  erro: string | null;
  duracao_ms: number;
};

/** Toda fonte (DOU ou um diário estadual) implementa esta função. */
export type Fonte = {
  id: string; // "DOU", "DOE-SP"…
  nome: string;
  esfera: Esfera;
  uf: string | null;
  /** Devolve os atos daquele dia. Pode devolver só os que mencionam concurso, se a fonte tiver busca. */
  buscar: (data: string) => Promise<Ato[]>;
};
