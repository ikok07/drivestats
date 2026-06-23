import { Hono } from 'hono';
import type { Context } from 'hono';
import { AppError } from '../domain/errors/AppError';

export function errorHandler(err: Error, c: Context): Response {
  if (err instanceof AppError) {
    return c.json({ error: err.message, code: err.code }, err.statusCode as any);
  }
  console.error('[Unhandled error]', err);
  return c.json({ error: 'Internal server error', code: 'INTERNAL_ERROR' }, 500);
}
