import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { storeUpload, readUpload, MAX_UPLOAD_BYTES } from "./lib/uploads";

/**
 * Cloudflare Workers entrypoint.
 *
 * Static assets are served by the Assets binding before the Worker runs; only
 * the paths listed under `run_worker_first` in wrangler.jsonc reach this code.
 */
const app = new Hono<{ Bindings: Env }>();

// ── File Upload ───────────────────────────────────────────────

app.post(
  "/api/upload",
  bodyLimit({
    maxSize: MAX_UPLOAD_BYTES,
    onError: (c) => c.json({ error: "File too large" }, 413),
  }),
  async (c) => {
    try {
      const body = await c.req.parseBody({ all: false });
      const result = await storeUpload(body.file);

      if (!result.ok) {
        return c.json({ error: result.error }, result.status);
      }
      return c.json({ url: result.url });
    } catch (err) {
      console.error("[upload] error:", err);
      return c.json({ error: "Upload failed" }, 500);
    }
  },
);

app.get("/uploads/:key", async (c) => {
  try {
    const response = await readUpload(c.req.param("key"));
    return response ?? c.json({ error: "Not Found" }, 404);
  } catch (err) {
    console.error("[uploads] error:", err);
    return c.json({ error: "Failed to read upload" }, 500);
  }
});

// ── tRPC ──────────────────────────────────────────────────────

app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});

app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

export default app;
