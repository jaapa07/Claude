import { randomBytes, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from "crypto";

/** Regra de senha dos produtos (Lincros S4). Validada no servidor em todo caminho que grava senha. */
export const REGRA_SENHA = { minimo: 12, rotacaoDias: 90, historico: 5 } as const;

export function errosDaSenha(senha: string): string[] {
  const erros: string[] = [];
  if (senha.length < REGRA_SENHA.minimo) erros.push(`ter no mínimo ${REGRA_SENHA.minimo} caracteres`);
  if (!/\p{Ll}/u.test(senha)) erros.push("ter ao menos uma letra minúscula");
  if (!/\p{Lu}/u.test(senha)) erros.push("ter ao menos uma letra maiúscula");
  if (!/[^\p{L}\p{N}\s]/u.test(senha)) erros.push("ter ao menos um caractere especial (ex.: ! @ # $ %)");
  if (senha.length > 256) erros.push("ter no máximo 256 caracteres");
  return erros;
}

// scrypt: algoritmo próprio para senha. N=2^15 (~32 MiB de memória por cálculo).
const N = 2 ** 15, R = 8, P = 1, TAM = 32;

function scrypt(senha: string, sal: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  const opcoes: ScryptOptions = { N: n, r, p, maxmem: 128 * n * r * 2 };
  return new Promise((ok, erro) => scryptCb(senha.normalize("NFKC"), sal, TAM, opcoes, (e, k) => (e ? erro(e) : ok(k))));
}

export async function gerarHash(senha: string): Promise<string> {
  const sal = randomBytes(16);
  const k = await scrypt(senha, sal, N, R, P);
  return `scrypt$${N}$${R}$${P}$${sal.toString("base64")}$${k.toString("base64")}`;
}

export async function conferirSenha(senha: string, hash: string): Promise<boolean> {
  const partes = hash.split("$");
  if (partes.length !== 6 || partes[0] !== "scrypt") return false;
  const [, n, r, p, sal, esperado] = partes;
  const k = await scrypt(senha, Buffer.from(sal, "base64"), Number(n), Number(r), Number(p));
  const e = Buffer.from(esperado, "base64");
  return e.length === k.length && timingSafeEqual(e, k);
}

/** Hash fixo para gastar o mesmo tempo quando o e-mail não existe (não revela quem tem conta). */
let hashFicticio: Promise<string> | null = null;
export function hashDeTempoConstante(): Promise<string> {
  return (hashFicticio ??= gerarHash("Senha-ficticia-para-tempo-constante!"));
}
