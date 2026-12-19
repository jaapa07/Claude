// Diários que ainda não conseguimos ler. Aparecem no painel "Saúde das fontes" com o motivo.
import type { Fonte } from "../../tipos";

export function fontePendente(id: string, uf: string, nome: string, motivo: string): Fonte {
  return { id, uf, nome, esfera: "estadual", buscar: async () => { throw new Error(`Pendente: ${motivo}`); } };
}
