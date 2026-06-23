import { SignJWT, jwtVerify } from 'jose';
import { env } from '../../lib/env';

export interface ITokenService {
  signAccessToken(payload: { sub: string; email: string }): Promise<string>;
  signRefreshToken(payload: { sub: string }): Promise<string>;
  verifyAccessToken(token: string): Promise<{ sub: string; email: string }>;
  verifyRefreshToken(token: string): Promise<{ sub: string }>;
}

const enc = new TextEncoder();

export class JwtTokenService implements ITokenService {
  private readonly accessSecret = enc.encode(env.JWT_SECRET);
  private readonly refreshSecret = enc.encode(env.REFRESH_TOKEN_SECRET);

  async signAccessToken(payload: { sub: string; email: string }): Promise<string> {
    return new SignJWT({ email: payload.email })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(payload.sub)
      .setExpirationTime(env.JWT_EXPIRES_IN)
      .setIssuedAt()
      .sign(this.accessSecret);
  }

  async signRefreshToken(payload: { sub: string }): Promise<string> {
    return new SignJWT({})
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(payload.sub)
      .setExpirationTime(env.REFRESH_TOKEN_EXPIRES_IN)
      .setIssuedAt()
      .sign(this.refreshSecret);
  }

  async verifyAccessToken(token: string): Promise<{ sub: string; email: string }> {
    const { payload } = await jwtVerify(token, this.accessSecret);
    return { sub: payload.sub as string, email: payload['email'] as string };
  }

  async verifyRefreshToken(token: string): Promise<{ sub: string }> {
    const { payload } = await jwtVerify(token, this.refreshSecret);
    return { sub: payload.sub as string };
  }
}
