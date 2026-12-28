import "server-only";
import { guestClient } from "./supabase";

export const UNAVAILABLE = "unavailable";

export type Guest = NonNullable<ReturnType<typeof guestClient>>;

/** Runs queries as a guest. A database that is not set up, fails or is too slow gives UNAVAILABLE, never an error page. */
export async function read<T>(work: (db: Guest) => Promise<T>): Promise<T | typeof UNAVAILABLE> {
  try {
    const db = guestClient();
    return db ? await work(db) : UNAVAILABLE;
  } catch (error) {
    // For the server log only: visitors never see the database's words.
    console.error("Database read failed:", (error as { message?: string }).message);
    return UNAVAILABLE;
  }
}
