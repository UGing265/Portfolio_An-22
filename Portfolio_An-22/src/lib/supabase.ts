// For the server only: nothing that reaches the browser imports this.
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const TIMEOUT_MS = 5000;

// A computed name, so the build cannot bake the value in: the server reads it when it runs.
const setting = (name: "URL" | "PUBLISHABLE_KEY") => process.env[`NEXT_PUBLIC_SUPABASE_${name}`];

/** A guest's client. Null while the settings are missing, so the site builds and runs without a database. */
export function guestClient() {
  const url = setting("URL");
  const key = setting("PUBLISHABLE_KEY");
  if (!url || !key) return null;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    // Reading pages must answer: no retries, a time limit on every request, and nothing kept between requests.
    db: { retry: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) }) },
  });
}
