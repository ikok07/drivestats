import { hash, verify } from 'argon2';

export interface IPasswordService {
  hash(password: string): Promise<string>;
  verify(hash: string, password: string): Promise<boolean>;
}

export class Argon2PasswordService implements IPasswordService {
  async hash(password: string): Promise<string> {
    return hash(password);
  }
  async verify(storedHash: string, password: string): Promise<boolean> {
    return verify(storedHash, password);
  }
}
