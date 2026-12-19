import "server-only";
import { timingSafeEqual } from "crypto";

/** Confere a senha de administrador enviada no cabeçalho x-admin-senha contra a variável ADMIN_SENHA. */
export function autorizado(req: Request): boolean {
  const esperada = process.env.ADMIN_SENHA;
  const enviada = req.headers.get("x-admin-senha");
  if (!esperada || esperada.length < 12 || !enviada) return false;
  const a = Buffer.from(enviada);
  const b = Buffer.from(esperada);
  return a.length === b.length && timingSafeEqual(a, b);
}
