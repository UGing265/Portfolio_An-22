import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { setting, timedFetch } from "@/lib/supabase";

/** Keeps the owner's session fresh. It protects nothing: every admin page and action checks for itself. */
export async function proxy(request: NextRequest) {
  const url = setting("URL");
  const key = setting("PUBLISHABLE_KEY");
  let response = NextResponse.next({ request });
  // A Server Action refreshes the session itself (see lib/admin/session.ts).
  if (url && key && !request.headers.has("next-action")) {
    const db = createServerClient(url, key, {
      global: { fetch: timedFetch(5000) },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list, headers) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
        },
      },
    });
    await db.auth.getClaims();
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/login", "/admin/:path*"] };
