import * as cookie from "cookie";
import { Session } from "@contracts/constants";
import { verifyLocalSessionToken } from "../local-auth-session";
import { findLocalUserById } from "../queries/local-users";
import type { LocalUser } from "@db/schema";

/**
 * Resolves the signed-in user from a request's session cookie.
 *
 * Shared by the tRPC context and the plain Hono routes, so both agree on what
 * counts as authenticated. Returns undefined rather than throwing — callers
 * decide whether anonymous access is acceptable.
 */
export async function getUserFromRequest(
  req: Request,
): Promise<LocalUser | undefined> {
  try {
    const cookies = cookie.parse(req.headers.get("cookie") || "");
    const token = cookies[Session.cookieName];
    if (!token) return undefined;

    const claim = await verifyLocalSessionToken(token);
    if (!claim) return undefined;

    return await findLocalUserById(claim.userId);
  } catch {
    return undefined;
  }
}
