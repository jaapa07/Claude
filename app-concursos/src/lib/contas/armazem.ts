import { promises as fs } from "fs";
import path from "path";

/**
 * Armazenamento simples em arquivos JSON para o MVP.
 * ATENÇÃO: não serve para produção na Vercel (disco efêmero e várias instâncias).
 * Antes do lançamento, trocar por banco de dados mantendo as mesmas funções.
 */
export function pastaContas(): string {
  return process.env.CONTAS_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "contas");
}

const filas = new Map<string, Promise<unknown>>();

/**
 * Executa uma alteração por vez em cada arquivo (evita duas gravações simultâneas).
 * Não chame emSerie do MESMO arquivo dentro de outra: travaria a fila.
 */
export function emSerie<T>(arquivo: string, fn: () => Promise<T>): Promise<T> {
  const p = (filas.get(arquivo) ?? Promise.resolve()).then(fn, fn);
  filas.set(arquivo, p.catch(() => undefined));
  return p;
}

export async function lerJson<T>(nome: string, padrao: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ pastaContas(), nome), "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return padrao;
    throw e;
  }
}

export async function gravarJson(nome: string, valor: unknown): Promise<void> {
  const dir = pastaContas();
  await fs.mkdir(/*turbopackIgnore: true*/ dir, { recursive: true, mode: 0o700 });
  const destino = path.join(/*turbopackIgnore: true*/ dir, nome);
  const tmp = `${destino}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(/*turbopackIgnore: true*/ tmp, JSON.stringify(valor, null, 1), { mode: 0o600 });
  await fs.rename(/*turbopackIgnore: true*/ tmp, destino);
}

/** Acrescenta uma linha (JSON Lines). Usado na trilha de auditoria: só acrescenta, nunca reescreve. */
export async function acrescentarLinha(nome: string, valor: unknown): Promise<void> {
  const dir = pastaContas();
  await fs.mkdir(/*turbopackIgnore: true*/ dir, { recursive: true, mode: 0o700 });
  await fs.appendFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ dir, nome), JSON.stringify(valor) + "\n", { mode: 0o600 });
}

export async function lerLinhas<T>(nome: string): Promise<T[]> {
  try {
    const t = await fs.readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ pastaContas(), nome), "utf8");
    return t.split("\n").filter(Boolean).map((l) => JSON.parse(l) as T);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}
