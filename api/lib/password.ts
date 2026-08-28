import { env as workerEnv } from "cloudflare:workers";

/**
 * Password hashing built on Web Crypto's PBKDF2 (native, available in Workers).
 *
 * Replaces bcryptjs, which is pure JS and far too slow for the Workers CPU budget.
 *
 * CPU budget note: PBKDF2-SHA256 costs roughly 10 ms of CPU per 100k iterations.
 * The Workers *free* plan allows 10 ms of CPU per request, so the default below
 * sits right at that ceiling — fine for a low-traffic blog where logins are rare
 * and the isolate tolerates infrequent overruns, but not generous.
 * On Workers Paid (30 s CPU) raise `PBKDF2_ITERATIONS` to 600000, which is the
 * current OWASP recommendation for PBKDF2-HMAC-SHA256.
 */

const DEFAULT_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const KEY_BITS = 256;
const HASH = "SHA-256";
const SCHEME = "pbkdf2-sha256";

function iterations(): number {
  const configured = Number(workerEnv.PBKDF2_ITERATIONS);
  return Number.isInteger(configured) && configured > 0
    ? configured
    : DEFAULT_ITERATIONS;
}

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}

async function derive(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  rounds: number,
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: rounds, hash: HASH },
    key,
    KEY_BITS,
  );
  return new Uint8Array(bits);
}

/** Compares two byte arrays without leaking length-prefix timing. */
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

/** Produces `pbkdf2-sha256$<iterations>$<saltB64>$<hashB64>`. */
export async function hashPassword(password: string): Promise<string> {
  if (!password) throw new Error("Password must not be empty");

  const rounds = iterations();
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const derived = await derive(password, salt, rounds);

  return `${SCHEME}$${rounds}$${toBase64(salt)}$${toBase64(derived)}`;
}

/**
 * Verifies a password against a stored hash.
 *
 * Reads the iteration count out of the stored value rather than the current
 * config, so raising `PBKDF2_ITERATIONS` later does not lock out existing users.
 */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  if (!password || !stored) return false;

  const parts = stored.split("$");
  if (parts.length !== 4) return false;

  const [scheme, roundsRaw, saltRaw, hashRaw] = parts;
  if (scheme !== SCHEME) return false;

  const rounds = Number(roundsRaw);
  if (!Number.isInteger(rounds) || rounds <= 0) return false;

  try {
    const derived = await derive(password, fromBase64(saltRaw), rounds);
    return timingSafeEqual(derived, fromBase64(hashRaw));
  } catch {
    return false;
  }
}
