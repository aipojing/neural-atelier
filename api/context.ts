import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import type { LocalUser } from "@db/schema";
import { getUserFromRequest } from "./lib/current-user";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user?: LocalUser;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  return {
    req: opts.req,
    resHeaders: opts.resHeaders,
    user: await getUserFromRequest(opts.req),
  };
}
