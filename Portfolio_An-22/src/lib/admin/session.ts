import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "../database.types";
import { setting, timedFetch } from "../supabase";

// Longer than a reading page's limit: a picture upload goes through here.
const TIMEOUT_MS = 20_000;

/**
 * The client of whoever sent this request, new each time. Null while the settings are missing.
 * A dead session is only cleared on sign-out: changing cookies inside a Server Action redraws the page,
 * which would send the writer to /login and lose what they typed.
 */
export async function ownerClient({ mayClear = false } = {}) {
  const url = setting("URL");
  const key = setting("PUBLISHABLE_KEY");
  if (!url || !key) return null;
  const store = await cookies();
  return createServerClient<Database>(url, key, {
    db: { retry: false },
    global: { fetch: timedFetch(TIMEOUT_MS) },
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        if (!mayClear && list.every(({ value }) => !value)) return;
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // A Server Component cannot write cookies; src/proxy.ts has already refreshed them.
        }
      },
    },
  });
}

export type Owner = NonNullable<Awaited<ReturnType<typeof ownerClient>>>;

/** The client, only for a verified signed-in user. Every admin page and action asks this itself. */
export async function signedIn(): Promise<Owner | null> {
  const db = await ownerClient();
  if (!db) return null;
  const { data } = await db.auth.getClaims();
  return data?.claims ? db : null;
}
