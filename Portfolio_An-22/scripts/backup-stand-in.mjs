// A stand-in for the parts of Supabase the backup uses, on localhost, used by check-backup.mjs.
// Behind it is a real Postgres (pglite) with the real migration, so row level security and constraints are not
// imitated: each request runs as the signed-in user. Pages are capped at 1000 rows, as the API caps them.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { PGlite } from "@electric-sql/pglite";

export const OWNER = { email: "chu@example.com", password: "mat-khau-gia", id: "00000000-0000-4000-8000-0000000000a1" };
export const OTHER = { email: "khach@example.com", password: "mat-khau-gia", id: "00000000-0000-4000-8000-0000000000b2" };

const folder = new URL("../supabase/migrations/", import.meta.url);
const migrations = readdirSync(folder).sort().map((name) => readFileSync(new URL(name, folder), "utf8"));
const TABLES = ["topics", "posts", "media"];
const SUPABASE = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets, name text, unique (bucket_id, name));
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon, authenticated;
  grant all on storage.objects to anon, authenticated;
  set timezone = 'UTC';
`;

export async function backupStandIn() {
  const db = new PGlite();
  await db.exec(SUPABASE);
  for (const sql of migrations) await db.exec(sql);
  await db.exec(`insert into auth.users values ('${OWNER.id}'), ('${OTHER.id}'); insert into public.admins values ('${OWNER.id}');`);
  const seed = migrations.join("\n").match(/insert into public\.topics[^;]+;/)[0];

  /** Storage path to its bytes. */
  const files = new Map();
  const tokens = new Map();
  /**
   * `cut`: called before each request with (method, path); true drops the connection.
   * `wrote`: called after each request that changed something.
   */
  const hooks = { cut: null, wrote: null };

  /** Runs `work` under the rights of a user id, or of a guest when there is none. */
  const as = (user, work) =>
    db.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [user ?? ""]);
      await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
      return work(tx);
    });

  async function rest(method, table, url, user, body) {
    const id = url.searchParams.get("id");
    if (method === "GET") {
      const columns = url.searchParams.get("select");
      if (url.searchParams.get("order") !== "id.asc" || !/^(\*|id)$/.test(columns)) throw new Error("query the stand-in does not know");
      const limit = Math.min(Number(url.searchParams.get("limit") ?? 1000), 1000);
      const sql = `select coalesce(json_agg(t), '[]')::text as rows from (select ${columns} from public.${table} where $1::uuid is null or id > $1 order by id limit ${limit}) t`;
      const { rows } = await as(user, (tx) => tx.query(sql, [id?.slice(3) ?? null]));
      return [200, rows[0].rows];
    }
    if (method === "DELETE") {
      await as(user, (tx) => tx.query(`delete from public.${table} where id = $1`, [id.slice(3)]));
      return [204];
    }
    // As PostgREST does it: the columns named are the ones sent, the rest take their defaults.
    const sent = [JSON.parse(body)].flat();
    const columns = Object.keys(sent[0]).map((name) => `"${name.replace(/\W/g, "")}"`).join(", ");
    await as(user, (tx) => tx.query(`insert into public.${table} (${columns}) select ${columns} from json_populate_recordset(null::public.${table}, $1::text::json)`, [JSON.stringify(sent)]));
    return [201];
  }

  async function storage(method, path, request, user, body) {
    const missing = [400, JSON.stringify({ statusCode: "404", error: "not_found" })];
    if (method === "GET") {
      const { rows } = await as(user, (tx) => tx.query("select 1 from storage.objects where bucket_id = 'media' and name = $1", [path]));
      return rows.length && files.has(path) ? [200, files.get(path)] : missing;
    }
    const [bucket] = (await db.query("select file_size_limit::int as size, allowed_mime_types as types from storage.buckets where id = 'media'")).rows;
    if (!bucket.types.includes(request.headers["content-type"]) || body.length > bucket.size) return [400, JSON.stringify({ statusCode: "415" })];
    const conflict = request.headers["x-upsert"] === "true" ? "on conflict (bucket_id, name) do update set name = excluded.name" : "";
    await as(user, (tx) => tx.query(`insert into storage.objects (bucket_id, name) values ('media', $1) ${conflict}`, [path]));
    files.set(path, body);
    return [200, "{}"];
  }

  async function answer(request, body) {
    const url = new URL(request.url, "http://localhost");
    const { method } = request;
    if (url.pathname === "/auth/v1/token") {
      const sent = JSON.parse(body);
      const found = [OWNER, OTHER].find((item) => item.email === sent.email && item.password === sent.password);
      if (!found) return [400, JSON.stringify({ code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" })];
      const token = `token-${randomUUID()}`;
      tokens.set(token, found.id);
      return [200, JSON.stringify({ access_token: token, token_type: "bearer" })];
    }
    if (!request.headers.apikey) return [401, "{}"];
    const user = tokens.get(request.headers.authorization?.slice(7));
    const table = url.pathname.replace("/rest/v1/", "");
    if (TABLES.includes(table)) return rest(method, table, url, user, body);
    const object = url.pathname.match(/^\/storage\/v1\/object\/media\/(.+)$/)?.[1];
    return object ? storage(method, decodeURIComponent(object), request, user, body) : [404, "{}"];
  }

  const server = createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    if (hooks.cut?.(request.method, request.url)) return request.socket.destroy();
    let status, body;
    try {
      [status, body] = await answer(request, Buffer.concat(chunks));
      if (status < 300 && request.method !== "GET" && !request.url.startsWith("/auth/")) await hooks.wrote?.();
    } catch (error) {
      status = { 42501: 403, 23505: 409, 23503: 409 }[error.code] ?? (error.code ? 400 : 500);
      // PostgREST puts the failing row in `details`: a script that prints the body would leak post text.
      body = JSON.stringify({ code: error.code, message: error.message, details: "SECRET-POST-TEXT" });
    }
    response.writeHead(status).end(body);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));

  /** Back to a project that has just had the migration: its own topics with new ids, nothing else. */
  async function reset() {
    await db.exec(`delete from public.media; delete from public.posts; delete from public.topics; delete from storage.objects; ${seed}`);
    files.clear();
  }

  return {
    url: `http://127.0.0.1:${server.address().port}`,
    db,
    files,
    hooks,
    as,
    reset,
    close: async () => {
      server.closeAllConnections();
      server.close();
      await db.close();
    },
  };
}

/** Every state and visibility, with pictures (one in a sub folder), a video, and dates that are not now. */
export async function seedSamples(source) {
  const WHEN = "'2025-03-04T05:06:07.123456Z'";
  for (const [slug, status, visibility] of [["mo", "published", "public"], ["nhap", "draft", "public"], ["rieng", "published", "private"], ["kin", "draft", "private"]]) {
    await source.db.exec(`
      insert into public.posts (topic_id, slug, title, excerpt, content, kind, status, visibility, published_at, created_at, updated_at)
      select id, '${slug}', 'MẪU SECRET-POST-TEXT ${slug}', null, '{"type":"doc","content":[]}', 'article', '${status}', '${visibility}', ${WHEN}, ${WHEN}, ${WHEN} from public.topics where slug = 'se';`);
    for (const seen of ["public", "private"]) {
      const path = `${slug === "mo" ? "thu-muc/" : ""}${slug}-${seen}.webp`;
      await source.db.exec(`
        insert into public.media (post_id, kind, storage_path, visibility, created_at) select id, 'image', '${path}', '${seen}', ${WHEN} from public.posts where slug = '${slug}';
        insert into storage.objects (bucket_id, name) values ('media', '${path}');`);
      source.files.set(path, Buffer.from([0, 255, 13, 10, ...Buffer.from(path)]));
    }
  }
  await source.db.exec(`
    insert into public.media (kind, youtube_id, visibility) values ('youtube', 'abcdefghijk', 'public');
    update public.topics set name = 'Tên đã đổi' where slug = 'doi-song';
    insert into public.topics (slug, name) values ('them-sau', 'Thêm sau');`);
}
