import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth';
import { sessionRepo } from '../../di/container';
import { NotFoundError, AppError } from '../../domain/errors/AppError';

const router = new Hono();

router.use('/*', authMiddleware);

// Start session
router.post('/', async (c) => {
  const userId = c.get('userId') as string;
  const session = await sessionRepo.create(userId);
  return c.json({ data: { session } }, 201);
});

// List sessions
router.get('/', async (c) => {
  const userId = c.get('userId') as string;
  const limit = Number(c.req.query('limit') ?? '50');
  const sessions = await sessionRepo.listByUser(userId, Math.min(limit, 100));
  return c.json({ data: { sessions } });
});

// Get session by id
router.get('/:id', async (c) => {
  const userId = c.get('userId') as string;
  const session = await sessionRepo.findById(c.req.param('id'));
  if (!session || session.userId !== userId) throw new NotFoundError('Session');
  const waypoints = await sessionRepo.getWaypoints(session.id);
  return c.json({ data: { session, waypoints } });
});

// End session
router.patch(
  '/:id/end',
  async (c) => {
    const userId = c.get('userId') as string;
    const session = await sessionRepo.findById(c.req.param('id'));
    if (!session || session.userId !== userId) throw new NotFoundError('Session');
    if (session.status !== 'active') throw new AppError('Session already ended', 400, 'BAD_REQUEST');

    // Calculate stats from stored waypoints
    const wps = await sessionRepo.getWaypoints(session.id);
    let distance = 0;
    let maxSpeed = 0;
    let totalSpeed = 0;
    let speedCount = 0;

    for (let i = 1; i < wps.length; i++) {
      distance += haversine(wps[i - 1], wps[i]);
    }
    for (const wp of wps) {
      if (wp.speedKmh != null) {
        maxSpeed = Math.max(maxSpeed, wp.speedKmh);
        totalSpeed += wp.speedKmh;
        speedCount++;
      }
    }

    const durationSeconds = wps.length > 0
      ? Math.round((new Date(wps[wps.length - 1].timestamp).getTime() - new Date(wps[0].timestamp).getTime()) / 1000)
      : 0;

    const updated = await sessionRepo.end(session.id, {
      distanceMeters: distance,
      maxSpeedKmh: maxSpeed,
      avgSpeedKmh: speedCount > 0 ? totalSpeed / speedCount : 0,
      durationSeconds,
    });

    return c.json({ data: { session: updated } });
  },
);

// Add waypoints
router.post(
  '/:id/waypoints',
  zValidator('json', z.object({
    waypoints: z.array(z.object({
      latitude: z.number(),
      longitude: z.number(),
      speedKmh: z.number().nullable().optional(),
      accuracyMeters: z.number().nullable().optional(),
      altitudeMeters: z.number().nullable().optional(),
      timestamp: z.string(),
    })),
  })),
  async (c) => {
    const userId = c.get('userId') as string;
    const session = await sessionRepo.findById(c.req.param('id'));
    if (!session || session.userId !== userId) throw new NotFoundError('Session');

    const { waypoints } = c.req.valid('json');
    await sessionRepo.addWaypoints(session.id, waypoints);
    return c.json({ data: { count: waypoints.length } });
  },
);

function haversine(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }): number {
  const R = 6371000;
  const φ1 = (a.latitude * Math.PI) / 180;
  const φ2 = (b.latitude * Math.PI) / 180;
  const Δφ = ((b.latitude - a.latitude) * Math.PI) / 180;
  const Δλ = ((b.longitude - a.longitude) * Math.PI) / 180;
  const s = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export default router;
