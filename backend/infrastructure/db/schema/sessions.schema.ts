import { pgTable, uuid, text, timestamp, numeric, integer } from 'drizzle-orm/pg-core';
import { users } from './users.schema';

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  status: text('status').notNull().default('active'),
  startedAt: timestamp('started_at', { withTimezone: true }).defaultNow().notNull(),
  endedAt: timestamp('ended_at', { withTimezone: true }),
  distanceMeters: numeric('distance_meters', { precision: 10, scale: 2 }).default('0').notNull(),
  maxSpeedKmh: numeric('max_speed_kmh', { precision: 6, scale: 2 }).default('0').notNull(),
  avgSpeedKmh: numeric('avg_speed_kmh', { precision: 6, scale: 2 }).default('0').notNull(),
  durationSeconds: integer('duration_seconds').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
