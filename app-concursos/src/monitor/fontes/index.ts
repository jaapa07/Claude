import { fonteDou } from "./dou";
import { fontesEstaduais } from "./estados";
import type { Fonte } from "../tipos";

export function todasAsFontes(): Fonte[] {
  return [fonteDou, ...fontesEstaduais];
}
