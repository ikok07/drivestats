import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth';
import { userRepo } from '../../di/container';
import { NotFoundError } from '../../domain/errors/AppError';

const router = new Hono();

router.use('/*', authMiddleware);

router.get('/me', async (c) => {
  const userId = c.get('userId') as string;
  const user = await userRepo.findById(userId);
  if (!user) throw new NotFoundError('User');
  return c.json({ data: { user: { id: user.id, email: user.email, name: user.name } } });
});

router.patch(
  '/me',
  zValidator('json', z.object({ name: z.string().min(1) })),
  async (c) => {
    const userId = c.get('userId') as string;
    const { name } = c.req.valid('json');
    const user = await userRepo.update(userId, { name });
    return c.json({ data: { user: { id: user.id, email: user.email, name: user.name } } });
  },
);

export default router;
