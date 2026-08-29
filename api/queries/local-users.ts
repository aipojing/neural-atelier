import { eq, sql } from "drizzle-orm";
import { getDb } from "./connection";
import { hashPassword, verifyPassword } from "../lib/password";
import { localUsers } from "@db/schema";
import type { LocalUser } from "@db/schema";

export async function findLocalUserByUsername(
  username: string,
): Promise<LocalUser | undefined> {
  const rows = await getDb()
    .select()
    .from(localUsers)
    .where(eq(localUsers.username, username))
    .limit(1);
  return rows.at(0);
}

export async function findLocalUserById(
  id: number,
): Promise<LocalUser | undefined> {
  const rows = await getDb()
    .select()
    .from(localUsers)
    .where(eq(localUsers.id, id))
    .limit(1);
  return rows.at(0);
}

export async function countLocalUsers(): Promise<number> {
  const rows = await getDb()
    .select({ count: sql<number>`count(*)` })
    .from(localUsers);
  return Number(rows.at(0)?.count ?? 0);
}

/**
 * Creates a local user.
 *
 * The first account to register becomes the admin — this is what makes a fresh
 * deployment claimable without shipping a default password. Callers may not
 * pass a role; it is derived here so the rule cannot be bypassed from a router.
 */
export async function createLocalUser(data: {
  username: string;
  password: string;
  name?: string;
}): Promise<LocalUser> {
  const isFirstUser = (await countLocalUsers()) === 0;
  const passwordHash = await hashPassword(data.password);

  const rows = await getDb()
    .insert(localUsers)
    .values({
      username: data.username,
      passwordHash,
      name: data.name ?? data.username,
      role: isFirstUser ? "admin" : "user",
    })
    .returning();

  const user = rows.at(0);
  if (!user) throw new Error("Failed to create local user");
  return user;
}

export async function verifyLocalPassword(
  user: LocalUser,
  password: string,
): Promise<boolean> {
  return verifyPassword(password, user.passwordHash);
}

export async function updateLocalUser(
  id: number,
  data: {
    username?: string;
    password?: string;
    name?: string;
  },
): Promise<LocalUser> {
  const updateData: Partial<typeof localUsers.$inferInsert> = {
    ...(data.username !== undefined && { username: data.username }),
    ...(data.name !== undefined && { name: data.name }),
    ...(data.password !== undefined && {
      passwordHash: await hashPassword(data.password),
    }),
  };

  const rows = await getDb()
    .update(localUsers)
    .set(updateData)
    .where(eq(localUsers.id, id))
    .returning();

  const user = rows.at(0);
  if (!user) throw new Error("User not found after update");
  return user;
}
