# Brief: step 1, icon menu

Use ck:cook to implement this task (if you lack it: plan, implement, compile, test, no mocks).

Repo root: `D:/AShiroru/ProgramCode/Project/Personal/Portfolio_An-22/Portfolio_An-22`, app in `Portfolio_An-22/`. Branch `feat/redesign-blog-projects`. Read `plan.md` next to this file (step 1 only), `docs/DESIGN.md`, `docs/REFERENCES.md`.

## Goal

The owner dislikes the bar with four text links. Replace it with the SHIRORU wordmark at the left and one icon button at the right, which opens a full-screen menu.

## Requirements

1. No bar behind the wordmark and button on `/`, at any scroll position: they float over the scene. On the other public pages they sit on the page's own colour. Nothing may slide unreadably under them while scrolling: solve it simply and say how.
2. Button: at least 44x44, icon only, Vietnamese accessible name, `aria-expanded`. It and the wordmark stay clearly readable over all four looks of `/` (`?look=a` to `?look=d`) at every chapter, bright clouds and the cargo hold included. A small solid night-coloured button is fine; no glass blur.
3. Menu: full-screen, night background, large Saira links each with a simple inline SVG icon: Hành trình, Dự án, Blog, Ảnh và video. "Nhật ký" becomes "Blog" in the menu and the footer only; its address stays `/posts` until step 3. The current page is marked with `aria-current`. Below: Email (`site.contact`) and GitHub (`site.author.github`).
4. Use a native modal `<dialog>`: closes with the X, Esc, or choosing a link; focus moves in and comes back to the button; the page behind does not scroll and does not jump on close. Works after client-side navigation and with browser Back.
5. Opening and closing 150 to 250 ms; none with reduced motion. Do not intercept scrolling.
6. Keep what works in `site-navbar.tsx`: the hash-link history fix, the hash jump on `/` (it must work from inside the open menu), wordmark to top on `/`, hidden on `/xem-canh`, the skip link. Remove code and CSS that only served the old bar; check `stills.css`, `hold.css`, `overview.css`, `loading.css`, `shots.css` and anything measuring the 4rem bar. In-page anchors must still land properly.
7. The overview and hologram of the cargo hold must not be covered by, or cover, the button. The loading cover stays above everything.
8. Fine at 390x844 and 1440x900, no horizontal overflow.

## Files

Yours: `src/components/ui/site-navbar.tsx`, new `src/components/ui/site-menu.tsx`, `src/components/ui/site-footer.tsx`, `src/content/site.ts`, the CSS files above, and only the lines about the menu in `docs/DESIGN.md`. Anything else: only if required, and say why.

## Constraints

- YAGNI, KISS. No new packages. Files kebab-case and under 200 lines. Colours from DESIGN.md only. Vietnamese copy, plain, no en or em dashes.
- Do not commit, push or switch branch. Do not read any `.env*`. Do not write to the real Supabase project. No database changes.
- A dev server runs on port 3200 for the owner: do not stop or restart it. One build and one headless browser at a time. Browser and check scripts should each finish in about a minute.

## Verify

Lint, build, `check:db`, `check:reading`, `check:admin`, `check:backup`, `check:launch`. Then a headless walk: open, Tab, Esc, link, Back, hash link, on `/` in looks a to d and on `/projects`, `/posts`, both sizes. Look at the screenshots yourself.

End with what you changed, what is not verified, then `Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT` and a one or two line summary.