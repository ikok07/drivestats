import type { MiddlewareHandler } from 'hono';
import { UnauthorizedError } from '../domain/errors/AppError';
import { tokenService } from '../di/container';

export const authMiddleware: MiddlewareHandler = async (c, next) => {
  const authHeader = c.req.header('authorization');
  if (!authHeader?.startsWith('Bearer ')) throw new UnauthorizedError('Missing token');

  const token = authHeader.slice(7);
  try {
    const payload = await tokenService.verifyAccessToken(token);
    c.set('userId', payload.sub);
    c.set('userEmail', payload.email);
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
  await next();
};
