export const HASHER = Symbol('Hasher');

export interface Hasher {
  hash(password: string): Promise<string>;

  verify(
    hash: string,
    password: string
  ): Promise<boolean>;
}