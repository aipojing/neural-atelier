import { drizzle } from "drizzle-orm/d1";
import { env } from "cloudflare:workers";
import * as schema from "@db/schema";
import * as relations from "@db/relations";

const fullSchema = { ...schema, ...relations };

let instance: ReturnType<typeof drizzle<typeof fullSchema>> | undefined;

/**
 * Lazily wraps the D1 binding in a Drizzle client.
 *
 * Wrapping the binding is not I/O, so this is safe to call from anywhere —
 * but the queries it produces must still be awaited inside a request context.
 */
export function getDb() {
  if (!instance) {
    if (!env.DB) {
      throw new Error(
        "D1 binding `DB` is not configured. Check the d1_databases block in wrangler.jsonc.",
      );
    }
    instance = drizzle(env.DB, { schema: fullSchema });
  }
  return instance;
}
