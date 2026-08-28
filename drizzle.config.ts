import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit only *generates* migrations here — no database credentials needed.
 * Applying them is Wrangler's job, so that D1 tracks which have run:
 *
 *   npm run db:generate                  # write SQL into db/migrations
 *   npm run db:migrate:local             # apply to the local dev D1
 *   npm run db:migrate                   # apply to the deployed D1
 */
export default defineConfig({
  schema: "./db/schema.ts",
  out: "./db/migrations",
  dialect: "sqlite",
});
