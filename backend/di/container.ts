import { DrizzleUserRepository } from '../infrastructure/repositories/DrizzleUserRepository';
import { DrizzleSessionRepository } from '../infrastructure/repositories/DrizzleSessionRepository';
import { JwtTokenService } from '../infrastructure/services/JwtTokenService';
import { Argon2PasswordService } from '../infrastructure/services/Argon2PasswordService';

export const userRepo = new DrizzleUserRepository();
export const sessionRepo = new DrizzleSessionRepository();
export const tokenService = new JwtTokenService();
export const passwordService = new Argon2PasswordService();
