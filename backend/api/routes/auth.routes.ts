import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { userRepo, tokenService, passwordService } from '../../di/container';
import { ConflictError, UnauthorizedError } from '../../domain/errors/AppError';
import { createHash } from 'crypto';

const router = new Hono();

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

router.post(
  '/register',
  zValidator('json', z.object({ name: z.string().min(1), email: z.string().email(), password: z.string().min(8) })),
  async (c) => {
    const { name, email, password } = c.req.valid('json');
    const existing = await userRepo.findByEmail(email);
    if (existing) throw new ConflictError('Email already in use');

    const passwordHash = await passwordService.hash(password);
    const user = await userRepo.create({ email, passwordHash, name });

    const accessToken = await tokenService.signAccessToken({ sub: user.id, email: user.email });
    const refreshToken = await tokenService.signRefreshToken({ sub: user.id });

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await userRepo.saveRefreshToken(user.id, hashToken(refreshToken), expiresAt);

    return c.json({ data: { accessToken, refreshToken, user: { id: user.id, email: user.email, name: user.name } } }, 201);
  },
);

router.post(
  '/login',
  zValidator('json', z.object({ email: z.string().email(), password: z.string() })),
  async (c) => {
    const { email, password } = c.req.valid('json');
    const user = await userRepo.findByEmail(email);
    if (!user) throw new UnauthorizedError('Invalid credentials');

    const valid = await passwordService.verify(user.passwordHash, password);
    if (!valid) throw new UnauthorizedError('Invalid credentials');

    const accessToken = await tokenService.signAccessToken({ sub: user.id, email: user.email });
    const refreshToken = await tokenService.signRefreshToken({ sub: user.id });

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await userRepo.saveRefreshToken(user.id, hashToken(refreshToken), expiresAt);

    return c.json({ data: { accessToken, refreshToken, user: { id: user.id, email: user.email, name: user.name } } });
  },
);

router.post(
  '/refresh',
  zValidator('json', z.object({ refreshToken: z.string() })),
  async (c) => {
    const { refreshToken } = c.req.valid('json');
    const tokenHash = hashToken(refreshToken);

    const stored = await userRepo.findRefreshToken(tokenHash);
    if (!stored || stored.expiresAt < new Date()) throw new UnauthorizedError('Refresh token expired');

    const payload = await tokenService.verifyRefreshToken(refreshToken).catch(() => null);
    if (!payload) throw new UnauthorizedError('Invalid refresh token');

    await userRepo.deleteRefreshToken(tokenHash);

    const user = await userRepo.findById(stored.userId);
    if (!user) throw new UnauthorizedError('User not found');

    const newAccessToken = await tokenService.signAccessToken({ sub: user.id, email: user.email });
    const newRefreshToken = await tokenService.signRefreshToken({ sub: user.id });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await userRepo.saveRefreshToken(user.id, hashToken(newRefreshToken), expiresAt);

    return c.json({ data: { accessToken: newAccessToken, refreshToken: newRefreshToken } });
  },
);

router.post('/logout', async (c) => {
  const authHeader = c.req.header('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    try {
      const payload = await tokenService.verifyAccessToken(authHeader.slice(7));
      await userRepo.deleteAllRefreshTokens(payload.sub);
    } catch {}
  }
  return c.json({ data: { success: true } });
});

export default router;
