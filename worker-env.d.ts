/**
 * Bindings that `wrangler types` cannot see.
 *
 * Secrets are set with `wrangler secret put` rather than declared in
 * wrangler.jsonc, so they never reach the generated worker-configuration.d.ts.
 *
 * Both env shapes need them: `Cloudflare.Env` is what `cloudflare:workers`
 * exports, while the global `Env` is what Hono's Bindings generic uses.
 */

declare namespace Cloudflare {
  interface Env {
    /** JWT signing key for local sessions. `wrangler secret put APP_SECRET` */
    APP_SECRET: string;
  }
}

interface Env {
  /** JWT signing key for local sessions. `wrangler secret put APP_SECRET` */
  APP_SECRET: string;
}
