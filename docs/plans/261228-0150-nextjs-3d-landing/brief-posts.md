# Brief: step 8, reading pages

Use ck:cook to implement this task. Read `docs/SDS.md` sections 3 to 6 and `docs/DESIGN.md` first; look at the `/projects` pages for the existing style.
Rules: no commit, no push. Never open, print or change `.env.local`. It now points at the owner's real project: `next build` and `next dev` load it by themselves, and reading as a guest is fine, but write nothing there. No change to the migration, the landing scene, login or editor (step 9). Files under 200 lines. Vietnamese copy, plain, no em or en dashes.

## Pages

1. `/posts` "Nhật ký": public posts, newest first: title, excerpt, topic, date, and whether it is an article or a diary entry. Filter by topic with plain links (`/posts?topic=se`), current one marked with `aria-current`, works without JavaScript. An unknown topic is a 404. Do not fetch `content` for the list.
2. `/posts/[slug]`: title, topic, date, body, link back. Title and excerpt in the metadata. A comfortable reading column; this page is for reading, so no 3D and no scroll effects.
3. `/gallery` "Ảnh và video": public media, newest first, with captions, and a link to the post when it belongs to one. Pictures and videos in one grid.
4. Navbar and footer: links to Nhật ký and Ảnh và video, in the existing style. Check the navbar at 390 px too.

## Data

- `src/lib/posts.ts` and `src/lib/media.ts` (server only) hold the queries, through `guestClient()`. Let RLS decide what is visible.
- Always read at request time, no caching between requests: a post made private must be gone on the next load. One request may share a query between metadata and page.
- Three outcomes stay distinct: rows, nothing found, and database unavailable or not configured. Hidden and missing posts give the same 404, status included. Unavailable shows a short friendly message, never a 404, a stack trace or the database's error text. Give requests a time limit of about 5 seconds.
- Pictures: signed links made on the server, one hour, made in one batch. Use a plain `<img>`: the Next image optimiser would keep a public copy of a picture that may later become private. Lazy, with alt text from the caption. A picture that cannot be signed is left out without breaking the page.

## Post body

`content` is Tiptap JSON (`{ type: "doc", content: [...] }`), written by the editor in step 9. Write a small React renderer with an allow list, no `dangerouslySetInnerHTML`, no new package:

- Nodes: paragraph, heading (2 and 3), bulletList, orderedList, listItem, blockquote, codeBlock, horizontalRule, hardBreak, text. Marks: bold, italic, strike, code, link.
- Links: only `http`, `https`, `mailto` and paths on this site; anything else shows as plain text. External links get `noopener noreferrer`.
- `image` with `attrs.mediaId` and `youtube` with `attrs.mediaId`: looked up among the media rows the guest may read for this post. Never take a URL from the content. Missing row: show nothing.
- Unknown nodes: render their children, drop the rest. Broken or empty content must not crash the page.
- Put the format in one typed file, so the editor in step 9 can use the same definition.

YouTube: a button with the caption first; the `youtube-nocookie.com` frame loads only on click, with a title, keyboard friendly. Do not load a thumbnail from Google before the click.

## Empty state

The real database has no posts yet. The empty pages must look finished, with one honest sentence. Never write sample posts into the site and never invent stories for the owner.

## Checking

- `scripts/check-reading-pages.mjs`, `npm run check:reading`: a small local stand-in for the Supabase API on localhost, plus a production server pointed at it through environment variables (these win over `.env.local`). Clearly fake sample text, kept in the script only. Cover: list order, each topic filter, unknown topic, full post with every node and mark, `javascript:` and `data:` links, unknown nodes, empty and broken content, hidden slug and missing slug give identical 404s, media rows missing, signing fails, database returns an error, database hangs, settings empty. Under a minute after the build. Stop every process it starts, also on failure.
- Look at the three pages with sample data and empty, at 1600x900 and 390x844, and fix what looks poor. Describe what you saw.
- Lint, type check, `check:db`, `check:reading` and build exit 0. The landing page stays static and its JavaScript does not grow in any way that matters. Supabase code in the browser bundle: 0.
- Stop servers you start. Port 3200 belongs to the owner's dev server: leave it running.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT and a two-line summary.
