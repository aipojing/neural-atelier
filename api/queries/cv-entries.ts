import { eq, asc } from "drizzle-orm";
import { getDb } from "./connection";
import { cvEntries } from "@db/schema";
import type { InsertCvEntry } from "@db/schema";

export async function findAllCvEntries() {
  return getDb()
    .select()
    .from(cvEntries)
    .orderBy(asc(cvEntries.sortOrder));
}

export async function findCvEntryById(id: number) {
  const rows = await getDb()
    .select()
    .from(cvEntries)
    .where(eq(cvEntries.id, id))
    .limit(1);
  return rows.at(0) ?? null;
}

export async function createCvEntry(data: InsertCvEntry) {
  const rows = await getDb()
    .insert(cvEntries)
    .values(data)
    .returning();
  const entry = rows.at(0);
  if (!entry) throw new Error("Failed to create CV entry");
  return entry;
}

export async function updateCvEntry(id: number, data: Partial<InsertCvEntry>) {
  const rows = await getDb()
    .update(cvEntries)
    .set(data)
    .where(eq(cvEntries.id, id))
    .returning();
  return rows.at(0) ?? null;
}

export async function deleteCvEntry(id: number) {
  await getDb()
    .delete(cvEntries)
    .where(eq(cvEntries.id, id));
}
