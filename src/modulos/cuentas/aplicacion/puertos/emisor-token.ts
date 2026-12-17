import { Role } from "../../dominio/rol";

export const EMISOR_TOKEN = Symbol('EmisorToken');

export interface EmisorToken {
  emitir(accountId: string, role: Role): Promise<string>;
}