import { promises as fs } from "fs";
import path from "path";

/**
 * Só para a caixa de saída de e-mails em DESENVOLVIMENTO (data/contas/caixa-de-saida-dev.jsonl).
 * Contas, sessões, pagamentos e auditoria ficam no banco (src/lib/banco).
 */
export function pastaContas(): string {
  return process.env.CONTAS_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "contas");
}

export async function acrescentarLinha(nome: string, valor: unknown): Promise<void> {
  const dir = pastaContas();
  await fs.mkdir(/*turbopackIgnore: true*/ dir, { recursive: true, mode: 0o700 });
  await fs.appendFile(path.join(/*turbopackIgnore: true*/ dir, nome), JSON.stringify(valor) + "\n", { mode: 0o600 });
}

export async function lerLinhas<T>(nome: string): Promise<T[]> {
  try {
    const t = await fs.readFile(path.join(/*turbopackIgnore: true*/ pastaContas(), nome), "utf8");
    return t.split("\n").filter(Boolean).map((l) => JSON.parse(l) as T);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}
