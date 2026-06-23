import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './infrastructure/db/schema',
  out: './infrastructure/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
