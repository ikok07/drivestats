import { pgTable, uuid, numeric, timestamp } from 'drizzle-orm/pg-core';
import { sessions } from './sessions.schema';

export const waypoints = pgTable('waypoints', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').references(() => sessions.id, { onDelete: 'cascade' }).notNull(),
  latitude: numeric('latitude', { precision: 10, scale: 7 }).notNull(),
  longitude: numeric('longitude', { precision: 10, scale: 7 }).notNull(),
  speedKmh: numeric('speed_kmh', { precision: 6, scale: 2 }),
  accuracyMeters: numeric('accuracy_meters', { precision: 6, scale: 2 }),
  altitudeMeters: numeric('altitude_meters', { precision: 8, scale: 2 }),
  timestamp: timestamp('timestamp', { withTimezone: true }).notNull(),
});
