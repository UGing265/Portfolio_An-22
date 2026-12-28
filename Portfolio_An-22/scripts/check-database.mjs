// Runs the migration in a real Postgres (pglite, pinned to 17 as Supabase runs) and asks, as each kind of visitor, what it may see and do.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const folder = new URL("../supabase/migrations/", import.meta.url);
const migrations = readdirSync(folder).sort().map((name) => readFileSync(new URL(name, folder), "utf8"));
const ADMIN = "00000000-0000-4000-8000-000000000001";
const STRANGER = "00000000-0000-4000-8000-000000000002";

// Only what the migration and the policies lean on. Supabase grants storage.objects to the API and leaves RLS to guard it.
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
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets, name text);
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon, authenticated;
  grant all on storage.objects to anon, authenticated;
`;
const BROAD = `
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
`;

// Every post carries a public and a private picture, each with its file; "loose" ones belong to no post.
const POSTS = { open: ["published", "public"], "draft-public": ["draft", "public"], "published-private": ["published", "private"], "draft-private": ["draft", "private"] };
const PICTURES = [...Object.keys(POSTS), "loose"].flatMap((post) => ["public", "private"].map((visibility) => ({ path: `${post}/${visibility}.webp`, post, visibility })));
const SEEN = ["loose/public.webp", "open/public.webp"];

async function database(broad) {
  const db = new PGlite();
  await db.exec(SUPABASE + (broad ? BROAD : ""));
  for (const sql of migrations) await db.exec(sql);
  await db.exec(`insert into auth.users values ('${ADMIN}'), ('${STRANGER}'); insert into public.admins values ('${ADMIN}');`);
  for (const [slug, [status, visibility]] of Object.entries(POSTS))
    await db.query(
      `insert into public.posts (topic_id, slug, title, kind, status, visibility, published_at)
       select id, $1, $1, 'article', $2, $3, now() from public.topics where slug = 'se'`,
      [slug, status, visibility],
    );
  for (const { path, post, visibility } of PICTURES) {
    await db.query(`insert into public.media (post_id, kind, storage_path, visibility) values ((select id from public.posts where slug = $1), 'image', $2, $3)`, [post, path, visibility]);
    await db.query(`insert into storage.objects (bucket_id, name) values ('media', $1)`, [path]);
  }
  await db.exec(`insert into storage.objects (bucket_id, name) values ('media', 'orphan.webp')`);
  return db;
}

async function as(db, role, user, work) {
  await db.exec(`select set_config('request.jwt.claim.sub', '${user}', false); set role ${role};`);
  try {
    return await work();
  } finally {
    await db.exec("reset role");
  }
}

const column = async (db, sql) => (await db.query(sql)).rows.map((row) => Object.values(row)[0]).sort();
const everything = async (db) =>
  JSON.stringify(await Promise.all(["public.topics", "public.posts", "public.media", "public.admins", "storage.objects"].map(async (table) => (await db.query(`select * from ${table} order by 1`)).rows)));
const refused = (db, sql, code = "42501") => assert.rejects(db.query(sql), { code }, sql);

const WRITES = {
  topics: ["insert into public.topics (slug, name) values ('x', 'x')", "update public.topics set name = 'x'", "delete from public.topics", "truncate public.topics"],
  posts: [
    "insert into public.posts (topic_id, slug, title, kind) select id, 'x', 'x', 'article' from public.topics limit 1",
    "update public.posts set title = 'x'",
    "delete from public.posts",
    "truncate public.posts",
  ],
  media: ["insert into public.media (kind, youtube_id) values ('youtube', 'abcdefghijk')", "update public.media set visibility = 'public'", "delete from public.media", "truncate public.media"],
  storage: ["insert into storage.objects (bucket_id, name) values ('media', 'x.webp')", "update storage.objects set name = 'x' || name", "delete from storage.objects"],
  admins: [`insert into public.admins values ('${STRANGER}')`, `update public.admins set user_id = '${STRANGER}'`, "delete from public.admins", "truncate public.admins"],
};

async function reader(db, role, user) {
  await as(db, role, user, async () => {
    assert.equal((await column(db, "select slug from public.topics")).length, 4);
    assert.deepEqual(await column(db, "select slug from public.posts"), ["open"]);
    assert.deepEqual(await column(db, "select storage_path from public.media"), SEEN);
    assert.deepEqual(await column(db, "select name from storage.objects"), SEEN);
    await refused(db, "select * from public.admins");
  });
  const before = await everything(db);
  for (const sql of Object.values(WRITES).flat()) {
    // Refused outright, or row level security leaves the statement nothing to touch.
    await as(db, role, user, () =>
      db.query(sql).then(
        (result) => assert.equal(result.affectedRows, 0, sql),
        (error) => assert.equal(error.code, "42501", `${sql}: ${error.message}`),
      ),
    );
  }
  assert.equal(await everything(db), before, "something was written");
}

async function admin(db) {
  await as(db, "authenticated", ADMIN, async () => {
    assert.equal((await column(db, "select slug from public.posts")).length, 4);
    assert.equal((await column(db, "select id from public.media")).length, PICTURES.length);
    assert.equal((await column(db, "select name from storage.objects")).length, PICTURES.length + 1);
    for (const table of ["topics", "posts", "media", "storage"]) {
      const [insert] = WRITES[table];
      const target = table === "storage" ? "storage.objects" : `public.${table}`;
      const own = { topics: "slug = 'x'", posts: "slug = 'x'", media: "youtube_id = 'abcdefghijk'", storage: "name = 'x.webp'" }[table];
      const change = { topics: "name = 'y'", posts: "title = 'y'", media: "caption = 'y'", storage: "bucket_id = 'media'" }[table];
      for (const sql of [insert, `update ${target} set ${change} where ${own}`, `delete from ${target} where ${own}`])
        assert.equal((await db.query(sql)).affectedRows, 1, sql);
    }
    await refused(db, "select * from public.admins");
    for (const sql of WRITES.admins) await refused(db, sql);
  });
}

async function cascade(db) {
  const count = async () => (await db.query("select count(*)::int as n from public.media")).rows[0].n;
  const before = await count();
  await as(db, "authenticated", ADMIN, () => db.query("delete from public.posts where slug = 'published-private'"));
  assert.equal(await count(), before - 2);
  assert.equal((await db.query("select count(*)::int as n from public.media where storage_path like 'published-private/%'")).rows[0].n, 0);
}

async function constraints(db) {
  const post = (columns, values) => `insert into public.posts (topic_id, title, kind, ${columns}) select id, 't', ${values} from public.topics limit 1`;
  const media = (columns, values) => `insert into public.media (${columns}) values (${values})`;
  const checks = [
    ...["Upper", "a--b", "-a", "a-", "a b", "dấu"].map((slug) => `insert into public.topics (slug, name) values ('${slug}', 'x')`),
    post("slug", "'article', 'Bad Slug'"),
    post("slug", "'note', 'k'"),
    post("slug, status", "'article', 's', 'hidden'"),
    post("slug, visibility", "'article', 'v', 'friends'"),
    post("slug, status", "'article', 'p', 'published'"),
    post("slug, content", "'article', 'c', '[1]'"),
    post("slug, tags", "'article', 't1', array['']"),
    post("slug, tags", "'article', 't2', array[null]::text[]"),
    post("slug, tags", "'article', 't3', array['1','2','3','4','5','6','7','8','9','10','11']"),
    media("kind, storage_path, is_cover", "'image', 'c.webp', true"),
    `insert into public.media (post_id, kind, youtube_id, is_cover) select id, 'youtube', 'abcdefghijk', true from public.posts where slug = 'open'`,
    media("kind", "'audio'"),
    media("kind, youtube_id, visibility", "'youtube', 'abcdefghijk', 'friends'"),
    media("kind", "'image'"),
    media("kind, storage_path, youtube_id", "'image', 'a.webp', 'abcdefghijk'"),
    media("kind", "'youtube'"),
    media("kind, youtube_id", "'youtube', 'short'"),
    media("kind, youtube_id", "'youtube', 'abcdefghij!'"),
    media("kind, youtube_id, storage_path", "'youtube', 'abcdefghijk', 'b.webp'"),
  ];
  for (const sql of checks) await refused(db, sql, "23514");
  await refused(db, media("kind, storage_path", "'image', 'open/public.webp'"), "23505");
  // One cover a post, and a video post with tags.
  const cover = (path) => `update public.media set is_cover = true where storage_path = '${path}'`;
  assert.equal((await db.query(cover("open/public.webp"))).affectedRows, 1);
  await refused(db, cover("open/private.webp"), "23505");
  assert.equal((await db.query(cover("draft-private/private.webp"))).affectedRows, 1);
  assert.deepEqual((await db.query(`${post("slug, tags", "'video', 'phim', array['du lịch', 'An-22']")} returning kind, tags`)).rows, [{ kind: "video", tags: ["du lịch", "An-22"] }]);
  await refused(db, "delete from public.topics where slug = 'se'", "23503");
  await refused(db, "insert into public.posts (slug, title, kind) values ('n', 't', 'article')", "23502");
  const [stored] = (await db.query("insert into public.posts (topic_id, slug, title, kind, updated_at) select id, 'd', 't', 'article', '2000-01-01' from public.topics limit 1 returning status, visibility")).rows;
  assert.deepEqual(stored, { status: "draft", visibility: "private" });
  assert.equal((await db.query("insert into public.media (kind, youtube_id) values ('youtube', 'ABCdef_-123') returning visibility")).rows[0].visibility, "private");
  await db.query("update public.posts set title = 'u' where slug = 'd'");
  assert.equal((await db.query("select updated_at > '2001-01-01' as moved from public.posts where slug = 'd'")).rows[0].moved, true);
  const [bucket] = (await db.query("select public, file_size_limit::int as size, allowed_mime_types as types from storage.buckets where id = 'media'")).rows;
  assert.deepEqual(bucket, { public: false, size: 5242880, types: ["image/webp", "image/avif", "image/jpeg", "image/png"] });
}

// The statements the editor sends, in the order it sends them.
async function editor(db) {
  const insert = "insert into public.posts (topic_id, slug, title, kind, status, visibility) select id, 'moi', 't', 'article', 'draft', 'private' from public.topics limit 1 returning id";
  const rows = async (sql) => (await db.query(sql)).rows;
  await as(db, "authenticated", ADMIN, async () => {
    const [{ id }] = await rows(insert);
    await refused(db, insert, "23505");
    await refused(db, "update public.posts set slug = 'open' where slug = 'moi'", "23505");
    const [picture] = await rows(`insert into public.media (post_id, kind, storage_path, visibility) values ('${id}', 'image', 'moi.webp', 'private') returning id`);
    await db.query("insert into storage.objects (bucket_id, name) values ('media', 'moi.webp')");
    assert.equal((await rows("update public.posts set status = 'published', visibility = 'public', published_at = '2026-06-01' where slug = 'moi' returning id")).length, 1);
    assert.equal((await rows(`update public.media set visibility = 'public' where id = '${picture.id}' returning id`)).length, 1);
    // Back to a draft: the date of the first publication stays.
    assert.equal((await rows("update public.posts set status = 'draft', visibility = 'private' where slug = 'moi' returning published_at"))[0].published_at.getUTCFullYear(), 2026);
    // A move renames the object, then the row follows.
    assert.equal((await rows("update storage.objects set name = 'moi-2.webp' where name = 'moi.webp' returning id")).length, 1);
    assert.equal((await rows(`update public.media set storage_path = 'moi-2.webp', visibility = 'private' where id = '${picture.id}' returning id`)).length, 1);
  });
  await as(db, "authenticated", STRANGER, async () => {
    // The app tells a missing writing right by this code, and by an update that changes no row.
    await refused(db, insert);
    await refused(db, "insert into public.media (kind, youtube_id, visibility) values ('youtube', 'abcdefghijk', 'private')");
    await refused(db, "insert into storage.objects (bucket_id, name) values ('media', 'la.webp')");
    assert.equal((await rows("update public.posts set slug = slug where slug = 'open' returning id")).length, 0);
  });
}

let failed = false;
for (const broad of [false, true]) {
  const db = await database(broad);
  const groups = {
    guest: () => reader(db, "anon", ""),
    stranger: () => reader(db, "authenticated", STRANGER),
    admin: () => admin(db),
    cascade: () => cascade(db),
    constraints: () => constraints(db),
    editor: () => editor(db),
  };
  for (const [name, group] of Object.entries(groups)) {
    const label = `${broad ? "broad default grants" : "no default grants"}: ${name}`;
    try {
      await group();
      console.log(`ok    ${label}`);
    } catch (error) {
      failed = true;
      console.log(`FAIL  ${label}: ${error.message.split("\n").slice(0, 6).join(" ")}`);
    }
  }
  await db.close();
}
process.exit(failed ? 1 : 0);
