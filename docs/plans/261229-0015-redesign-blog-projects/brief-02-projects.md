# Brief: step 2, Projects as a cargo bay ("Khoang hàng")

Use ck:cook to implement this task (if you lack it: plan, implement, compile, test, no mocks).

Repo root: `D:/AShiroru/ProgramCode/Project/Personal/Portfolio_An-22/Portfolio_An-22`, app in `Portfolio_An-22/`. Branch `feat/redesign-blog-projects`. Read `plan.md` next to this file (step 2 only), `docs/DESIGN.md`, `docs/REFERENCES.md` (section on Projects). For the page transition read `node_modules/next/dist/docs/app/guides/view-transitions.md`.

## Goal

The owner finds the Projects pages ugly and plain, and wants them creative and premium. It must look clearly different from the present list at first glance. The idea they like: killianherzer.com, a row of tall narrow image strips on a dark page. Ours is the cargo bay of the An-22: each project is one lot in the hold. Take the layout idea only. Do not copy their evidence theme, red or grey pictures.

## `/projects`, desktop

1. One dark screen below the wordmark and menu button. A short heading, then all projects as tall strips side by side, edge to edge across the window, filling the height that is left. The strips are the page: no cards, no rounded boxes floating in space, no rows.
2. Resting strip: lot number (`Lô 01`, JetBrains Mono), project name in large Saira, badge if any. The name must be fully readable at 1280 wide; choose how (vertical text is fine) and keep Vietnamese marks intact.
3. Hover or keyboard focus widens that strip and narrows the others smoothly (about 400 ms, no layout jump of the page), and shows summary, `shortRole` if there is one, stack. The first strip is open at rest, so that the page is never five closed doors.
4. The pictures are light, landscape screenshots of apps. Put raw into a narrow strip they glare and crop to nonsense. So: resting strips show the picture darkened and tinted into the night and cobalt palette, the open strip shows it in its own colours; each project gets its own hand-chosen crop (`object-position`, and scale if needed) for both states, in one small table by slug. Judge every one by eye.
5. A strip is one link to `/projects/[slug]`, with a sensible accessible name. GitHub and website links stay on the detail page.
6. More projects will come: from the sixth on, strips keep a minimum width and the row scrolls sideways natively. Do not turn vertical wheel into sideways scrolling, do not pin or hijack scroll.
7. Touch and phones (basic is enough): stacked full-width bands with the text always visible, one tap opens. Short windows: the row keeps a usable minimum height and the page scrolls.

## Cover for projects without a picture

New `src/components/ui/contour-cover.tsx`: server-rendered SVG of contour lines, as on a map, drawn from a string (the slug). Same string, same picture; different strings visibly different. DESIGN.md colours only, small in bytes, decorative (`aria-hidden`). QueenFlight uses it now, and the blog will in step 3, so give it a small neutral interface.

## `/projects/[slug]`

1. Opening the strip grows its picture into the top of the detail page, using the documented way of the installed Next.js version. Where unsupported, or with reduced motion, it is ordinary navigation. Back works. If it needs an experimental flag that disturbs anything else, or is not smooth, leave it out and say so.
2. The top is a large full-width picture (or contour cover) with lot number and name, then summary and role. The text must be readable over it. A screenshot whose content matters is still shown whole further down.
3. Tell it as a story: context, problems, solution, then features with pictures placed between the parts, not one grid of everything. Vary full-width and offset pictures, keep a comfortable reading measure. Phone screenshots stay phone-sized. Keep links, stack, and a large next-project link at the end that shows that project's cover.
4. Keep every word of the project copy as it is. New interface words: few, plain Vietnamese, no en or em dashes.

## Files

Yours: `src/app/projects/**`, `src/components/projects/**`, `src/components/ui/contour-cover.tsx`, one new CSS file if Tailwind is not enough, `next.config.ts` only if the transition needs it, the Projects lines in `docs/DESIGN.md`. `src/content/projects.ts` only to add fields without changing what the flight and hold read. Do not touch the 3D flight or hold.

## Constraints

- YAGNI, KISS. No new packages. Files kebab-case and under 200 lines. Mostly server components, CSS before JavaScript. DESIGN.md colours and fonts; no gradients as decoration, no glass, no glow.
- Pictures go through `next/image` with right `sizes`; only the first is preloaded.
- Do not commit, push or switch branch. Do not read any `.env*`. No database changes.
- The machine is short of memory (about 2 GB free): one build, one server and one headless browser at a time, no dev server left running, stop everything you start.

## Verify

Lint, build, `check:db`, `check:reading`, `check:admin`, `check:backup`, `check:launch`. Then look at your own screenshots, critique them as a designer would, and improve at least once: `/projects` at 1440x900, 1280x720 and 390x844, each strip open once, keyboard focus, one case with seven projects (do not leave test data behind), all five detail pages, reduced motion.

End with what you changed, what is not verified, then `Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT` and a one or two line summary.