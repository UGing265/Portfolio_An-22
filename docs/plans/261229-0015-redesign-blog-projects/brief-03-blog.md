# Brief: step 3, Blog and reading pages

Use ck:cook to implement this task (if you lack it: plan, implement, compile, test, no mocks).

Repo root: `D:/AShiroru/ProgramCode/Project/Personal/Portfolio_An-22/Portfolio_An-22`, app in `Portfolio_An-22/`. Branch `feat/redesign-blog-projects`. Read `plan.md` next to this file (step 3), `docs/DESIGN.md`, `docs/REFERENCES.md` (section on Blog), and the Projects pages you just made: the blog is their sibling.

## Goal

The owner finds the journal ugly and plain. It becomes **Blog**: dark, creative, premium, clearly different at first glance. Structure from nexusforstartup.site/news (search, filters, one featured post, covers), feeling from maggieappleton.com/garden (big and small pieces mixed, short notes without pictures). Not a grid of equal cards.

## Database

`supabase/migrations/20261229020000_covers_tags_video.sql` is new and final: `posts.kind` also `video`, `posts.tags text[]`, `media.is_cover` (at most one a post, image only, description in `media.caption`). Use these columns. Do not edit migrations. The owner applies it by hand; the local stand-ins must know the new columns.

## Addresses

`/posts` becomes `/blog`, `/posts/[slug]` becomes `/blog/[slug]`. Old addresses redirect permanently, query kept. Update menu, footer, gallery, sitemap, canonical, structured data and every check script.

## `/blog`

1. Heading "Blog", a search field, filters for topic and kind (Bài viết, Nhật ký, Video), tag filter by clicking a tag. All state is in the address (`?q=&topic=&kind=&tag=`), works without JavaScript as a GET form and links, and combines. Unknown or repeated values: decide one simple rule, keep today's 404 for an unknown topic.
2. Search covers title, summary, tags, ignores case and Vietnamese marks (`đ` too): "du lich" finds "Du lịch". Do it in the server code over the fetched list, no database function. Say how many were found; an empty result offers a link to clear the filters.
3. Newest post is large, with its cover. Then a mixed layout: articles and videos as larger pieces with a cover, diary entries as small text-only notes. Order stays newest first for reading and keyboard, no gaps that look broken.
4. It must look deliberate with one post (the real site has one now), two, five and thirty. Design one post first. An empty blog too.
5. Cover: the post's cover picture; else the `ContourCover` from its slug. Covers are never cropped so that text in them is cut: pick a fixed ratio and say what the owner should upload. No picture is requested from YouTube.
6. Only covers of posts on the page are signed, in one request.

## `/blog/[slug]`

1. Cover at the top like the project pages, topic, kind, date, title, summary, tags (links to the filter). Reading measure about 68 characters, larger text than now, generous spacing.
2. Contents list when the body has at least three headings, with stable unique ids, beside the text on wide screens (sticky), above it on phones.
3. Share: one button that copies the link and says so; the device's share sheet where there is one. No third-party script or request.
4. Up to three related posts: same topic or shared tags, newest first.
5. The cover is not repeated in the body unless the owner placed it there. Kind `video`: its first video stands at the top instead of the cover. YouTube still loads only after a click.
6. A cover becomes the page's OpenGraph picture only if that works without exposing an expiring signed link; otherwise keep the site picture.

## Gallery and credits

`/gallery` and `/credits` go dark with the same frame. Gallery: mixed sizes, pictures whole, not cropped. `/login` and `/admin` stay light.

## Behaviour to keep

Row level security decides what a guest sees: no status or visibility filters in the code. The unavailable, empty, hidden and missing cases, one signing request, and the 5 s limit behave as now. Never invent posts for the real site; samples live only in the stand-ins.

## Files

Yours: `src/app/blog/**` (from `src/app/posts/**`), `src/app/gallery/**`, `src/app/credits/**`, `src/components/reading/**`, `src/lib/{posts,media,post-content}.ts`, the generated database types if there are any, `sitemap.ts`, `next.config.ts` (redirects), `site.ts` (address), check scripts and stand-ins, the Blog lines in `docs/DESIGN.md` and `docs/SDS.md`. In admin only what must change to compile (`kindLabel`); the editor is the next step.

## Constraints

YAGNI, KISS. No new packages. Files kebab-case, under 200 lines. Server components first. DESIGN.md colours and fonts, no yellow, no glass, no glow. Interface words: few, plain Vietnamese, no en or em dashes. Text contrast at least 4.5:1 on dark. Do not commit, push or switch branch; do not read any `.env*`; never write to or sign in to the real Supabase project. About 2 GB of memory is free: one build, one server, one browser at a time, nothing left running.

## Verify

Lint, build, all five checks, with new cases for: redirects, search without marks, each filter and a combination, tags, cover signed only for the page, cover of a hidden post never signed, contents list ids, video post, related posts. Then screenshots at 1440x900, 1280x720, 390x844 of the list with one, two, five and thirty posts, an empty search, a full post, a post without cover, a video post, gallery, credits. Critique them as a designer and improve at least once. Remove temporary files.

End with what you changed, what is not verified, then `Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT` and a one or two line summary.