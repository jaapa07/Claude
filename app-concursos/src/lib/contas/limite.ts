/**
 * Limite de tentativas por IP (memória da instância). Complementa o bloqueio da conta,
 * que já vale para todas as instâncias. Em produção com várias instâncias, mover para o banco ou Redis.
 */
const janelas = new Map<string, number[]>();

export function dentroDoLimite(chave: string, maximo: number, janelaMs: number, agora = Date.now()): boolean {
  const recentes = (janelas.get(chave) ?? []).filter((t) => agora - t < janelaMs);
  if (recentes.length >= maximo) {
    janelas.set(chave, recentes);
    return false;
  }
  recentes.push(agora);
  janelas.set(chave, recentes);
  if (janelas.size > 10_000) janelas.clear();
  return true;
}
