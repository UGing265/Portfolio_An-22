# Brief: step 7, database and permissions

Use ck:cook to implement this task. Design: `docs/SDS.md` sections 3, 4 and 6 (approved). The owner has asked for this schema.
Rules: no commit, no push. Never open `.env` or `.env.local`. Do not connect to any real Supabase project: none exists yet, and the owner runs the SQL. Files under 200 lines. No pages, login or editor: those are steps 8 and 9.

## 1. Migration: `Portfolio_An-22/supabase/migrations/20261228170000_journal.sql`

One file the owner can paste into the Supabase SQL editor on an empty project. Short comments that say why.

- Tables `topics`, `posts`, `media`, `admins` as in the SDS, with checks on `kind`, `status`, `visibility`. Slugs: lower case, digits, single hyphens. Defaults `draft` and `private`, also `private` for media.
- `posts`: published requires `published_at`. `updated_at` kept by a trigger. `content` must be a JSON object.
- `media`: an image has `storage_path` only, a YouTube item has a valid 11-character `youtube_id` only. `storage_path` is unique.
- `media.post_id` is **on delete cascade**, never set null: a public picture of a private post must not become a stand-alone public picture when the post is deleted.
- `posts.topic_id`: required, a topic with posts cannot be deleted.
- `admins.user_id` references `auth.users`, on delete cascade.
- Indexes only for the foreign keys and the public list by date.
- Topics seeded: `se` Kỹ thuật phần mềm, `an-ninh-mang` An ninh mạng, `tieng-anh` Tiếng Anh, `doi-song` Đời sống.

Permissions:
- RLS on all four tables. New Supabase projects no longer grant `public` tables to the API on their own, older ones grant everything: so revoke all from `anon` and `authenticated` first, then grant exactly what is needed. `anon`: select on topics, posts, media. `authenticated`: select, insert, update, delete on those three. `admins`: nothing for either.
- `is_admin()` in a schema that the API does not expose, `security definer`, `set search_path = ''`, execute only for the roles that need it. Call it as `(select ...)` in policies.
- A signed-in user who is not an admin has exactly a guest's rights.
- Guests read posts that are published and public; media that are public and belong to no post, or to a post they may read.
- Private storage bucket `media`: images only (webp, avif, jpeg, png, no svg), 5 MB a file. Policies on `storage.objects`: the admin does everything in this bucket; a guest may select an object only when a `media` row that they may read has its path. So the server can sign links with the public key and no secret key is needed.

## 2. Permission test: `scripts/check-database.mjs`, `npm run check:db`

Dev dependency `@electric-sql/pglite` (real Postgres in node). Create minimal stand-ins for what Supabase provides (roles, `auth.users`, `auth.uid()`, `storage.buckets`, `storage.objects`), run the migration file itself, then test as guest, signed-in stranger and admin:

- guest and stranger: see only the published public post; not draft + public, published + private, or draft + private; not the media of any hidden post even when that media is public; not private media on a public post; not storage objects behind any of these; nothing from `admins`; cannot insert, update or delete in any table or in storage; cannot make themselves admin.
- admin: reads all, writes all three tables and storage; cannot write `admins`.
- deleting a private post deletes its media rows.
- every check constraint rejects a bad value.
- run it once with broad default grants in place before the migration, and once without: same result.

Print one line a group, exit 1 on any failure. Prove the test can fail: break one policy temporarily, see it fail, restore it. Report what you broke.

## 3. Connection

- `@supabase/supabase-js` only; `@supabase/ssr` comes with login in step 9.
- `src/lib/supabase.ts`: a server-side guest client from `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, no stored session. With either missing it returns null, and lint, build and the landing work exactly as now.
- `src/lib/database.types.ts`: types for the four tables, written by hand to match the migration.
- `.env.example` with the two names, empty values, and one comment: the secret key is not used and must never be put here.
- `scripts/check-supabase.mjs`, `npm run check:supabase`: for later, against the owner's project through `node --env-file=.env.local`. As a guest: topics readable, `admins` refused, insert into each table refused, bucket not listable for hidden files. It must leave no data behind and never print the key. Without the settings it says what is missing and exits 1. Do not run it against anything; only check the missing-settings case.

## Done when

- `npm run check:db`, lint, type check and build exit 0 without any env file.
- three.js and the landing bundle do not import the Supabase client.
- `npm audit` shows nothing new that is high or critical, or it is reported.
- End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT and a two-line summary.
