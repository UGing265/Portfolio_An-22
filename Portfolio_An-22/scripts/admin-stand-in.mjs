// The parts of the Supabase API that signing in and writing need, on top of reading-stand-in.mjs. All data is fake.
import { randomUUID } from "node:crypto";
import { standIn } from "./reading-stand-in.mjs";

export const OWNER = { email: "chu@example.com", password: "mat-khau-gia" };
export const OTHER = { email: "khach@example.com", password: "mat-khau-gia" };
export const TOPIC = "00000000-0000-4000-8000-000000000001";

const users = [
  { ...OWNER, id: "00000000-0000-4000-8000-0000000000a1", admin: true },
  { ...OTHER, id: "00000000-0000-4000-8000-0000000000b2", admin: false },
];
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const DENIED = { code: "42501", message: "new row violates row-level security policy" };

export async function adminStandIn(port) {
  const tokens = new Map();
  const refreshTokens = new Map();
  /** File path to its bytes. */
  const files = new Map();
  /** fail: "write" (every table write), "copy", "media-row" (media updates), "remove" (the next file removal) or "hide" (copies and media updates). */
  const flags = { fail: "" };

  function session(user, lifetime = 3600) {
    const exp = Math.floor(Date.now() / 1000) + lifetime;
    const access = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: user.id, email: user.email, role: "authenticated", exp })}.${encode(randomUUID())}`;
    const refresh = randomUUID();
    tokens.set(access, user);
    refreshTokens.set(refresh, user);
    return { access_token: access, refresh_token: refresh, token_type: "bearer", expires_in: lifetime, expires_at: exp, user: { id: user.id, email: user.email, aud: "authenticated", role: "authenticated" } };
  }

  const matches = (url) => (row) =>
    [...url.searchParams].every(([column, filter]) => !filter.startsWith("eq.") || String(row[column]) === filter.slice(3));
  const pick = (url) => (row) => Object.fromEntries((url.searchParams.get("select") ?? "id").split(",").map((name) => [name.trim(), row[name.trim()]]));

  function handle({ request, response, url, send, state }) {
    const { method } = request;
    const user = tokens.get(request.headers.authorization?.slice(7));
    const path = decodeURIComponent(url.pathname);
    const table = path.startsWith("/rest/v1/") ? path.slice(9) : null;
    const body = (work) => {
      const chunks = [];
      request.on("data", (chunk) => chunks.push(chunk));
      request.on("end", () => work(Buffer.concat(chunks)));
      return true;
    };
    const json = (work) => body((bytes) => work(JSON.parse(bytes.toString() || "{}")));
    const reply = (status, value) => (send(status, value), true);

    if (path === "/auth/v1/token") {
      return json((sent) => {
        const found = url.searchParams.get("grant_type") === "password"
          ? users.find((item) => item.email === sent.email && item.password === sent.password)
          : refreshTokens.get(sent.refresh_token);
        if (!found) return send(400, { error: "invalid_grant", code: "invalid_credentials", msg: "Invalid login credentials" });
        send(200, session(found));
      });
    }
    if (path === "/auth/v1/user") return user ? reply(200, { id: user.id, email: user.email, aud: "authenticated" }) : reply(403, { code: "bad_jwt", msg: "invalid JWT" });
    if (path === "/auth/v1/logout") return response.writeHead(204).end(), true;

    if (table) {
      const rows = state.data[table];
      if (method === "GET") {
        // What row level security would show: everything to the admin, only public published rows to the rest.
        if (user?.admin) return false;
        const open = (row) => table === "topics" || (table === "posts" ? (row.status ?? "published") === "published" && (row.visibility ?? "public") === "public" : (row.visibility ?? "public") === "public");
        state.data = { ...state.data, [table]: rows.filter(open) };
        setImmediate(() => (state.data = { ...state.data, [table]: rows }));
        return false;
      }
      return json((sent) => {
        if (flags.fail === "write" || (["media-row", "hide"].includes(flags.fail) && table === "media" && method === "PATCH")) return send(500, { code: "XX000", message: "SECRET-DATABASE-TEXT" });
        if (method === "POST") {
          if (!user?.admin) return send(403, DENIED);
          if (table === "posts" && rows.some((row) => row.slug === sent.slug)) return send(409, { code: "23505", message: "duplicate key" });
          const row = { id: randomUUID(), updated_at: new Date().toISOString(), created_at: new Date().toISOString(), storage_path: null, youtube_id: null, caption: null, ...(table === "media" && { is_cover: false }), ...(table === "posts" && { tags: [] }), ...sent };
          rows.push(row);
          return send(201, [pick(url)(row)]);
        }
        const hit = user?.admin ? rows.filter(matches(url)) : [];
        if (method === "PATCH") {
          if (table === "posts" && sent.slug && rows.some((row) => row.slug === sent.slug && !hit.includes(row))) return send(409, { code: "23505", message: "duplicate key" });
          // The unique index: one cover a post.
          if (table === "media" && sent.is_cover && hit.some((row) => rows.some((other) => other !== row && other.post_id === row.post_id && other.is_cover))) return send(409, { code: "23505", message: "duplicate key" });
          hit.forEach((row) => Object.assign(row, sent, { updated_at: new Date().toISOString() }));
        } else {
          state.data[table] = rows.filter((row) => !hit.includes(row));
          if (table === "posts") state.data.media = state.data.media.filter((item) => !hit.some((post) => post.id === item.post_id));
        }
        send(200, hit.map(pick(url)));
      });
    }

    if (!path.startsWith("/storage/v1/object/")) return false;
    const rest = path.slice(19);
    if (method === "GET") {
      const file = files.get(rest.replace("sign/media/", ""));
      if (!file) return reply(404, { message: "not found" });
      return response.writeHead(200, { "content-type": "image/webp" }).end(file), true;
    }
    if (rest === "sign/media") {
      return json((sent) => send(200, sent.paths.map((item) => ({ path: item, signedURL: files.has(item) ? `/object/sign/media/${item}?token=t` : null, error: null }))));
    }
    if (rest.startsWith("sign/media/")) return json(() => send(200, { signedURL: `/object/sign/media/${rest.slice(11)}?token=t` }));
    const refuse = () => send(400, { statusCode: "403", error: "Unauthorized", message: DENIED.message });
    if (rest === "copy") {
      return json((sent) => {
        if (!user?.admin) return refuse();
        if (["copy", "hide"].includes(flags.fail) || !files.has(sent.sourceKey)) return send(500, { message: "SECRET-DATABASE-TEXT" });
        files.set(sent.destinationKey, files.get(sent.sourceKey));
        send(200, { Key: `media/${sent.destinationKey}` });
      });
    }
    if (method === "DELETE") {
      return json((sent) => {
        if (flags.fail === "remove") {
          flags.fail = "";
          return send(500, { message: "SECRET-DATABASE-TEXT" });
        }
        send(200, sent.prefixes.filter((item) => user?.admin && files.delete(item)).map((name) => ({ name })));
      });
    }
    // Upload: supabase-js sends a Buffer as the body itself.
    return body((bytes) => {
      if (!user?.admin) return refuse();
      files.set(rest.slice(6), bytes);
      send(200, { Key: rest, Id: randomUUID() });
    });
  }

  const database = await standIn(handle, port);
  database.state.data = { ...database.state.data, posts: [], media: [] };
  return { ...database, files, flags, session };
}
