import { eq } from 'drizzle-orm';
import { db } from '../db/client';
import { users, refreshTokens } from '../db/schema/users.schema';
import type { User } from '../../domain/entities/User';

export class DrizzleUserRepository {
  async findById(id: string): Promise<User | null> {
    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return rows[0] ? this.map(rows[0]) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return rows[0] ? this.map(rows[0]) : null;
  }

  async create(data: { email: string; passwordHash: string; name: string }): Promise<User> {
    const rows = await db.insert(users).values(data).returning();
    return this.map(rows[0]);
  }

  async update(id: string, data: Partial<{ name: string }>): Promise<User> {
    const rows = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return this.map(rows[0]);
  }

  async saveRefreshToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await db.insert(refreshTokens).values({ userId, tokenHash, expiresAt });
  }

  async findRefreshToken(tokenHash: string): Promise<{ userId: string; expiresAt: Date } | null> {
    const rows = await db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1);
    if (!rows[0]) return null;
    return { userId: rows[0].userId, expiresAt: rows[0].expiresAt };
  }

  async deleteRefreshToken(tokenHash: string): Promise<void> {
    await db.delete(refreshTokens).where(eq(refreshTokens.tokenHash, tokenHash));
  }

  async deleteAllRefreshTokens(userId: string): Promise<void> {
    await db.delete(refreshTokens).where(eq(refreshTokens.userId, userId));
  }

  private map(row: typeof users.$inferSelect): User {
    return {
      id: row.id,
      email: row.email,
      passwordHash: row.passwordHash,
      name: row.name,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}
