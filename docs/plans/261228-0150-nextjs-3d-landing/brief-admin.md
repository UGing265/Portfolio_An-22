# Brief: step 9, sign-in and editor

Use ck:cook to implement this task. Read `docs/SDS.md` sections 3 to 6, `docs/DESIGN.md`, `Portfolio_An-22/supabase/migrations/20261228170000_journal.sql`, `src/lib/{post-content,supabase,read,media}.ts` and `src/components/reading/*` first.
Rules: no commit, no push. Never open, print or change `.env.local`; it points at the owner's real project, so never sign in to it, write to it or upload to it. No migration change. No secret key anywhere. Files under 200 lines. Vietnamese copy, plain, no em or en dashes. New packages only: `@supabase/ssr` and the Tiptap ones you need. Check current docs, not memory:
https://supabase.com/docs/guides/auth/server-side/creating-a-client and https://tiptap.dev/docs/editor/getting-started/install/nextjs

## Sign-in

- `/login`: email and password through a Server Action. One general message for a wrong email or password. No sign-up, no redirect address taken from the URL. After signing in: `/admin`. Sign-out button in the admin area.
- `src/proxy.ts` refreshes the session, matcher only `/login` and `/admin` paths, so public pages keep their speed and the landing stays static. Return the response that carries the refreshed cookies, and apply the cache headers that `setAll` passes as its second argument. New client per request.
- Every admin page and every Server Action checks the user itself with `getClaims()`, never `getSession()`; the proxy alone is not protection. Validate every input on the server.
- `admins` cannot be read by anyone, so the app cannot ask who is an admin. RLS is the guard: when it refuses a write, say plainly that this account has not been given writing rights yet.
- Admin and login: noindex, never cached. Public pages keep using `guestClient()`, also when the owner is signed in. Do not add an admin link to the public navbar.

## Pages

1. `/admin`: all posts, newest change first, with title, topic, kind, date and a clear label: Nháp, Riêng tư, Công khai. Button Viết bài. Finished empty state.
2. `/admin/posts/new` and `/admin/posts/[id]`: title, slug, excerpt, topic, kind, body. Slug is made from the title (Vietnamese accents and the letter đ handled), can be edited, and stops following the title once the post has been published. A taken slug gives a clear message.
3. Toolbar for exactly what `post-content.ts` allows: bold, italic, strike, code, link, headings 2 and 3, lists, quote, code block, rule, picture, YouTube. Icons with labels for screen readers, pressed state, keyboard friendly. Turn off anything in StarterKit the format lacks (check underline). Pasted content must end up inside the format. The body should look like the public page.

## Saving

- New posts are `draft` and `private`. Saving a draft is one click. Making a post public asks for confirmation; making it private or a draft does not. Set `published_at` at the first publication and keep it.
- The server validates the body against the format before storing: allowed nodes and marks, `safeHref` for links, a size limit. Share this with the reader's definition, do not write a second one.
- A failed save, including an expired session or no network, keeps every word on the page and says what happened. Warn before leaving with unsaved changes. No double submit.
- Deleting asks first, and removes the post's picture files as well as the rows.

## Pictures and videos

- In the browser: shrink to at most 2000 px, re-encode to WebP (this also drops the GPS position in phone photos), at most 4 MB, then send through a Server Action. Vercel refuses requests over 4.5 MB and Next has its own body limit: set it. The server checks type by content, not by name, and picks a random file name.
- A media row per picture or video, tied to the post, private at first. The first upload in a new post saves the post as a private draft. The body stores only `mediaId`. The editor previews through short signed links that are never saved.
- YouTube: accept the usual address forms, store only the 11-character id.
- Media follows its post: public only when the post is published and public and the body uses it, private otherwise. Order matters, so that no failure half way leaves something more public than the owner asked for.
- When a public post becomes private or a draft, move its picture files to new random paths and update the rows: signed links given out earlier must stop working. If a move fails, the post is still private and the owner is told to try again. Deal with a file moved but its row not updated.

## Checking

- `npm run check:admin`: the production build against a local stand-in for the API, in the style of `check:reading` (reuse its server and stand-in code, do not copy it). Cover: signed out on every admin page and every action, wrong password, forged or expired session, non-admin refused, create, edit, publish, back to private with new paths, taken slug, bad body, bad link, wrong file type, too large, delete with files, failed save, failed move. About a minute at most after the build; run independent parts together. Stop everything it starts, also on failure.
- `check:db`: add what is missing for the writes this step makes, against the real migration.
- Use the editor in a real headless browser against the stand-in: type Vietnamese text, use every toolbar button, paste from a web page, add a picture, save, reload, compare, and open the public page. Look at login, list and editor at 1600x900 and 390x844 and fix what looks poor. Describe what you saw.
- Lint, type check, build, `check:db`, `check:reading`, `check:admin` exit 0. `npm audit` for the new packages. Tiptap and Supabase code must not reach the public pages' JavaScript.
- The machine is short on memory: one build and one browser at a time. Stop what you start. Port 3200 belongs to the owner's dev server: leave it running.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT and a two-line summary, plus the exact steps the owner takes to sign in for the first time.