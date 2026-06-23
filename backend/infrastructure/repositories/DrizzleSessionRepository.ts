import { eq, desc } from 'drizzle-orm';
import { db } from '../db/client';
import { sessions } from '../db/schema/sessions.schema';
import { waypoints } from '../db/schema/waypoints.schema';
import type { Session } from '../../domain/entities/Session';
import type { Waypoint } from '../../domain/entities/Waypoint';

export class DrizzleSessionRepository {
  async create(userId: string): Promise<Session> {
    const rows = await db.insert(sessions).values({ userId, startedAt: new Date() }).returning();
    return this.mapSession(rows[0]);
  }

  async findById(id: string): Promise<Session | null> {
    const rows = await db.select().from(sessions).where(eq(sessions.id, id)).limit(1);
    return rows[0] ? this.mapSession(rows[0]) : null;
  }

  async listByUser(userId: string, limit = 50): Promise<Session[]> {
    const rows = await db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId))
      .orderBy(desc(sessions.startedAt))
      .limit(limit);
    return rows.map(this.mapSession);
  }

  async end(
    id: string,
    stats: {
      distanceMeters: number;
      maxSpeedKmh: number;
      avgSpeedKmh: number;
      durationSeconds: number;
    },
  ): Promise<Session> {
    const rows = await db
      .update(sessions)
      .set({
        status: 'completed',
        endedAt: new Date(),
        distanceMeters: String(stats.distanceMeters),
        maxSpeedKmh: String(stats.maxSpeedKmh),
        avgSpeedKmh: String(stats.avgSpeedKmh),
        durationSeconds: stats.durationSeconds,
      })
      .where(eq(sessions.id, id))
      .returning();
    return this.mapSession(rows[0]);
  }

  async addWaypoints(
    sessionId: string,
    wps: Array<{
      latitude: number;
      longitude: number;
      speedKmh?: number | null;
      accuracyMeters?: number | null;
      altitudeMeters?: number | null;
      timestamp: string;
    }>,
  ): Promise<void> {
    if (!wps.length) return;
    await db.insert(waypoints).values(
      wps.map((wp) => ({
        sessionId,
        latitude: String(wp.latitude),
        longitude: String(wp.longitude),
        speedKmh: wp.speedKmh != null ? String(wp.speedKmh) : null,
        accuracyMeters: wp.accuracyMeters != null ? String(wp.accuracyMeters) : null,
        altitudeMeters: wp.altitudeMeters != null ? String(wp.altitudeMeters) : null,
        timestamp: new Date(wp.timestamp),
      })),
    );
  }

  async getWaypoints(sessionId: string): Promise<Waypoint[]> {
    const rows = await db.select().from(waypoints).where(eq(waypoints.sessionId, sessionId));
    return rows.map((r) => ({
      id: r.id,
      sessionId: r.sessionId,
      latitude: Number(r.latitude),
      longitude: Number(r.longitude),
      speedKmh: r.speedKmh != null ? Number(r.speedKmh) : null,
      accuracyMeters: r.accuracyMeters != null ? Number(r.accuracyMeters) : null,
      altitudeMeters: r.altitudeMeters != null ? Number(r.altitudeMeters) : null,
      timestamp: r.timestamp,
    }));
  }

  private mapSession(row: typeof sessions.$inferSelect): Session {
    return {
      id: row.id,
      userId: row.userId,
      status: row.status as 'active' | 'completed',
      startedAt: row.startedAt,
      endedAt: row.endedAt ?? null,
      distanceMeters: Number(row.distanceMeters),
      maxSpeedKmh: Number(row.maxSpeedKmh),
      avgSpeedKmh: Number(row.avgSpeedKmh),
      durationSeconds: row.durationSeconds,
      createdAt: row.createdAt,
    };
  }
}
