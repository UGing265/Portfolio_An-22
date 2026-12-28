// For the server only: nothing that reaches the browser imports this.
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

/** A guest's client. Null while the settings are missing, so the site builds and runs without a database. */
export function guestClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
