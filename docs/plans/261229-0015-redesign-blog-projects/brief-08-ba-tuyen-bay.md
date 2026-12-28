# Brief 08: page "Ba tuyến bay" (/tuyen-bay)

Use ck:cook with --auto to implement this task. Do not stop to ask.
Repo: D:\AShiroru\ProgramCode\Project\Personal\Portfolio_An-22\Portfolio_An-22, app in `Portfolio_An-22/`, branch feat/redesign-blog-projects (stay on it).

## What and why
The blog mixes everything by date. This page tells three separate journeys, each from zero, station by station: SE (Kỹ thuật phần mềm), CS (An ninh mạng), EN (Tiếng Anh). A station is a milestone, a project, a stumble or an achievement. The owner picked this look from a clickable mockup:
`C:\Users\HP\AppData\Local\Temp\claude\s\656860217338\scratchpad\mock.html`, section `#one` only (ignore `#two`, `#three`). Running copy: http://localhost:3022/mau ; pictures of it: `mock.png`, `mock-phone.png` in the same folder. Match its look and behaviour; rewrite the code properly for this app.

## Behaviour
- Heading, one line of intro, then a sticky map on the left and a column on the right.
- Nothing chosen: three routes on the map, the column lists the three routes. Hovering or focusing one fades the other two on the map.
- Route chosen: the others fade, the aircraft appears, the column becomes the stations. Scrolling to a station flies the aircraft there along the curve (eased, turning with the path) and fills the passed stops. A bar on top switches route or returns to all three. Clicking a stop on the map scrolls to its station.
- Achievement stations stand on a light (`fuselage`) panel.
- The choice is in the address (`/tuyen-bay?tuyen=se`), so it can be shared, Back works, and the server renders the chosen stations: the text must be readable without scripts. An unknown value is notFound(), as in `src/app/blog/page.tsx`.
- `prefers-reduced-motion`: no flight, the aircraft is simply at the station. Animation frames stop when nothing moves and are cancelled on unmount.
- Keyboard and screen reader: real links and buttons, the map is decoration plus shortcuts, every station reachable without it.
- Phone: basic, map on top, no sideways overflow.
- Fix from the mockup: on a 1440x900 window the whole map, including "Số 0", must be visible on first sight, not cut at the bottom.

## Content: `src/content/routes.ts`
Typed: routes `{ slug: "se"|"cs"|"en", code, name, summary?, stations[] }`, station `{ kind: "start"|"project"|"milestone"|"stumble"|"award"|"now", title, text, when?, link?: { href, label }, image?: { src, alt, width, height } }`.
**Never invent anything about the owner.** Every sentence in the mockup is made up, including the route summaries: do not copy them. Use only facts already in `src/content/` (projects, person, chapters):
- SE: one station per project in `src/content/projects.ts`, linking to its page, reusing its existing text and picture by import (no second copy). No dates and no claimed order beyond what the content says.
- CS and EN: no stations yet. A route without stations says "Chưa có trạm nào." and shows a plain line on the map with no stops.
The map has to look right with 0, 1, 5 and about 10 stations: positions are computed along the path, not hand-placed.

## Also
- `src/content/site.ts`: menu entry "Ba tuyến bay" after "Hành trình", with an icon in the style of the others (see `site-menu.tsx`, `menu-entries.css` stagger). The menu must still fit a 1440x900 and a 390x844 window.
- `src/app/sitemap.ts`; metadata through `pageMetadata`; `scripts/check-launch.mjs` PAGES and sitemap list; a few checks in `scripts/check-reading-pages.mjs` (all three routes listed, `?tuyen=se` renders stations and links, unknown value 404, empty route text).
- `docs/DESIGN.md`: a short paragraph in Vietnamese, in the file's own style.

## Rules
- Read `docs/DESIGN.md` first. Reuse `ReadingPage`, `ContourCover`, tokens and times in `globals.css`, `motion.css`. No new package, no colours outside the palette except the EN blue from the mockup if contrast on `night` needs it. No em or en dashes in Vietnamese copy.
- Files under 200 lines, kebab-case, small client components, the rest on the server.
- **Do not touch**: `src/components/reading/blog-filters.tsx`, `topic-picker.tsx`, `post-*.tsx`, `src/app/blog/**` (someone else is editing them now), `.commandcode/`, `.env*`, database, migrations.
- Do not commit or push. Do not stop or restart anything on ports 3000, 3022, 3023, 8787. Do not run `npm run build` while the listener on 3023 is up: type-check with `npx tsc --noEmit` and `npm run lint`; look at the page with `next dev` on port 3055 and stop it when done. The orchestrator runs the build and the full checks.
- Look at your page in a real browser at 1440x900 and 390x844 before you finish.

End with `Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT` and a two line summary.