import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { env } from './lib/env';
import authRouter from './api/routes/auth.routes';
import usersRouter from './api/routes/users.routes';
import sessionsRouter from './api/routes/sessions.routes';
import { AppError } from './domain/errors/AppError';

const app = new Hono();

// CORS
app.use(
  '*',
  cors({
    origin: env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()),
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  }),
);

// Health check
app.get('/health', (c) => c.json({ status: 'ok', ts: new Date().toISOString() }));

// Routes
app.route('/api/v1/auth', authRouter);
app.route('/api/v1/users', usersRouter);
app.route('/api/v1/sessions', sessionsRouter);

// Global error handler
app.onError((err, c) => {
  if (err instanceof AppError) {
    return c.json({ error: err.message, code: err.code }, err.statusCode as any);
  }
  console.error('[Unhandled]', err);
  return c.json({ error: 'Internal server error', code: 'INTERNAL_ERROR' }, 500);
});

// 404
app.notFound((c) => c.json({ error: 'Not found', code: 'NOT_FOUND' }, 404));

console.log(`🚗 DriveStats API running on port ${env.PORT}`);

export default {
  port: env.PORT,
  fetch: app.fetch,
};
