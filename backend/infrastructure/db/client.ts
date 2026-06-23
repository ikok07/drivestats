import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { env } from '../../lib/env';
import * as usersSchema from './schema/users.schema';
import * as sessionsSchema from './schema/sessions.schema';
import * as waypointsSchema from './schema/waypoints.schema';

const queryClient = postgres(env.DATABASE_URL, { max: 10 });

export const db = drizzle(queryClient, {
  schema: { ...usersSchema, ...sessionsSchema, ...waypointsSchema },
});

export type DB = typeof db;
