import { env as workerEnv } from "cloudflare:workers";

/**
 * Typed view over the Worker's bindings.
 *
 * Values come from `wrangler.jsonc` (vars) and `wrangler secret put` (secrets).
 * Reading a binding is not I/O, so these getters are safe at any call site.
 */

function required(name: keyof Cloudflare.Env): string {
  const value = workerEnv[name];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(
      `Missing required binding: ${name}. Set it via wrangler.jsonc vars or \`wrangler secret put ${name}\`.`,
    );
  }
  return value;
}

function optional(name: keyof Cloudflare.Env): string {
  const value = workerEnv[name];
  return typeof value === "string" ? value : "";
}

export const env = {
  get appId() {
    return required("APP_ID");
  },
  get appSecret() {
    return required("APP_SECRET");
  },
  get kimiAuthUrl() {
    return required("KIMI_AUTH_URL");
  },
  get kimiOpenUrl() {
    return required("KIMI_OPEN_URL");
  },
  get ownerUnionId() {
    return optional("OWNER_UNION_ID");
  },
  get isProduction() {
    return optional("ENVIRONMENT") === "production";
  },
};
