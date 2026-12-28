# Brief: steps 10 and 11, backup and launch polish

Use ck:cook to implement this task. Read `docs/SDS.md`, `docs/DESIGN.md`, the migration, `src/lib/`, `scripts/admin-stand-in.mjs`, `next.config.ts` and `src/app/layout.tsx` first.
Rules: no commit, no push, no GitHub changes, no Vercel changes. Never open, print or change `.env.local`. Never sign in to or write to the real Supabase project. No migration change. Files under 200 lines. Vietnamese copy for visitors and the owner, plain, no em or en dashes. No visual redesign: a new design is planned next. Check current Next.js docs in `node_modules/next/dist/docs`, not memory.

## Part A: weekly backup

The app repo is public, so the backup lives in a separate private GitHub repo that holds the script, the workflow and the data. The source of the script and workflow is `backup/` at the git root; it is copied to the root of the private repo by hand. It must work there alone, without the app.

- `backup/backup.mjs`: signs in as the owner with email and password through the publishable key (so row level security still applies, and no secret key or database password is needed). Exports all topics, posts and media rows as readable, stably ordered JSON, and all picture files the media rows name, into `data/`. Read every page of rows: the API stops at 1000.
- Keep only what exists now in `data/`; git history keeps the older versions. Write to a temporary folder first and swap at the end, so a failed run leaves the last good copy. A missing picture, a failed request or a failed sign-in ends with a non-zero exit and a clear message. Signed in but not an admin must fail too, not produce a small backup that looks fine: find a check that changes nothing. If there were posts before and none now, stop and ask for an explicit flag.
- Never print the password, tokens or post text. The log of a run shows counts only.
- `backup/restore.mjs`: puts a backup into an empty project that has the migration, signed in as an owner. Keeps ids, dates, states and file paths. Topics made by the migration have other ids there: handle that. Refuses when posts already exist. Private stays private at every moment. Can be run again after stopping half way.
- `backup/.github/workflows/backup.yml`: weekly and by hand, `permissions: contents: write` only, actions pinned to a commit, a concurrency group, a time limit, commit only when something changed. Secrets: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `OWNER_EMAIL`, `OWNER_PASSWORD`, passed only to the step that needs them. Use as few packages as possible, none if plain `fetch` is enough.
- `backup/README.md` in Vietnamese: what it is, the four secrets, how to run it by hand, how to restore step by step, and that the login account and the `admins` row are not in the backup.
- `npm run check:backup` in the app: backup from a stand-in, restore into an empty one, compare everything byte for byte; then sign-in fails, non-admin, more than 1000 rows, missing picture, broken connection half way, posts gone, restore into a project with posts, restore resumed. Also check the restore order against the real migration in PGlite if that is practical.
- Update `docs/SDS.md` 5.4 and 7 to this design. Not encrypted: the repo is private, and a lost key would make the backup useless. Say so there.

## Part B: launch

1. Address `https://me.shiroru.studio` in one place in `src/content/site.ts`. `metadataBase`, canonical addresses, title template, descriptions, OpenGraph and Twitter tags on every public page. Posts: title and excerpt, type article, dates. Projects: their own text and cover.
2. One share image, 1200x630, under 300 KB: a real frame of the site's An-22 scene with the name, made by a script like the existing stills. Never the reference photos. Never a signed picture link in a tag: it expires, and the picture may become private.
3. `sitemap.ts`: public pages, projects and the posts a guest can read, at request time. Database down: still a valid sitemap without the posts. `robots.ts` points to it. `/login`, `/admin` and `/xem-canh` stay out and noindex.
4. Structured data for the person and for posts, escaped so that a title cannot close the script tag. Only facts already on the site.
5. Security headers for all pages: Content-Security-Policy, nosniff, Referrer-Policy, Permissions-Policy, no framing. Keep the landing static, so no nonce. The policy must allow the 3D scene, signed pictures, YouTube nocookie and the editor, and nothing it does not need. The dev server must keep working. Remove `X-Powered-By`.
6. `vercel.json` with functions in Singapore (`sin1`), next to the database: pages with data now take 1.3 to 1.5 s from the default region in the United States.
7. Security review of the whole app: every way in, server actions, open redirects, headers, secrets in git history and bundles, `npm audit`. Fix what is real, list the rest.
8. Accessibility and speed pass on `/`, `/projects`, `/posts`, a post, `/gallery`, `/login`: headings, labels, focus, contrast, keyboard, layout shift. Fix defects only.

## Checking

- `npm run check:launch` against the production build and the stand-in: tags, canonical, share image, sitemap with and without the database, robots, headers, noindex, escaping. About a minute at most.
- A real headless browser on the landing (3D live, scroll to the end), a post with a picture and a video that plays, login and editor with an upload: zero policy violations in the console, in the build and in dev.
- Lint, type check, build and all `check:*` that need no real project exit 0. Independent checks may run together; one build and one browser at a time, the machine is short on memory. Stop what you start. Port 3200 belongs to the owner's dev server: leave it running.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT and a two-line summary, plus what was not verified.