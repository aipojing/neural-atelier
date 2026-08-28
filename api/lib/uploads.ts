import { env as workerEnv } from "cloudflare:workers";

/**
 * Image uploads backed by R2.
 *
 * The bucket stays private; `readUpload` proxies objects back out through the
 * Worker so no public bucket or custom domain setup is required. Responses are
 * sent with an immutable cache header, so Cloudflare's CDN absorbs repeat hits.
 */

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
] as const;

const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

const CACHE_CONTROL = "public, max-age=31536000, immutable";
/** Object keys are generated, so this only needs to reject traversal attempts. */
const SAFE_KEY = /^[a-z0-9][a-z0-9._-]{0,127}$/i;

export type UploadResult =
  | { ok: true; url: string; key: string }
  | { ok: false; error: string; status: 400 | 413 };

function bucket(): R2Bucket {
  if (!workerEnv.UPLOADS) {
    throw new Error(
      "R2 binding `UPLOADS` is not configured. Check the r2_buckets block in wrangler.jsonc.",
    );
  }
  return workerEnv.UPLOADS;
}

function generateKey(contentType: string): string {
  const ext = EXTENSION_BY_TYPE[contentType] ?? "bin";
  const random = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  return `${Date.now()}-${random}.${ext}`;
}

/** Validates and stores an uploaded image, returning the URL to serve it from. */
export async function storeUpload(file: unknown): Promise<UploadResult> {
  if (!(file instanceof File)) {
    return { ok: false, error: "No file provided", status: 400 };
  }

  if (!ALLOWED_TYPES.includes(file.type as (typeof ALLOWED_TYPES)[number])) {
    return {
      ok: false,
      error: `Unsupported image type: ${file.type || "unknown"}`,
      status: 400,
    };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: `File exceeds ${MAX_UPLOAD_BYTES / 1024 / 1024} MB limit`,
      status: 413,
    };
  }

  const key = generateKey(file.type);
  await bucket().put(key, file.stream(), {
    httpMetadata: { contentType: file.type, cacheControl: CACHE_CONTROL },
  });

  return { ok: true, url: `/uploads/${key}`, key };
}

/** Streams a stored upload back out, or null when the key is unknown/invalid. */
export async function readUpload(key: string): Promise<Response | null> {
  if (!SAFE_KEY.test(key)) return null;

  const object = await bucket().get(key);
  if (!object) return null;

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", CACHE_CONTROL);

  return new Response(object.body, { headers });
}
