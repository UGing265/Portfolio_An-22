# Brief step 5: show the projects on the landing

Use ck:cook to implement this task. No commit, no push, no `.env`. Ports 3000 and 3200 are not yours. YAGNI/KISS/DRY, files under 200 lines. Read `docs/DESIGN.md` first, section "Khoe dự án (cảnh 4)".

## Why

Chapter 4 (`du-an`) is a black box with a text list. A visitor sees no picture of anything the owner built unless they click. The design asks for one project at a time, nearly a full screen each, with its real screenshot as a large frame in the sky.

## What to build

1. **Intro.** The chapter title and its line first, with the aircraft above the cloud floor as now, no black box.
2. **Four projects in `projects` order**, each about one screen tall. Wide screen: text left, screenshot right. Phone: screenshot on top, text below. Text: name, summary, own role shortened to one line, stack, badge if any, link to `/projects/<slug>`, GitHub button if there is one.
   - Pictures come from `project.images`. RecipeHub: `recipehub-recipe`. MA6_Debt: the desktop dashboard with the phone dashboard overlapping one corner; phone only on narrow screens. VChibi: `vchibi-app`.
   - Never invent text. The one-line role is a new field in `projects.ts`: RecipeHub "Dự án nhóm 4 người, mình làm fullstack phần lớn.", MA6_Debt and VChibi "Mình tự làm.", QueenFlight "Mình thiết kế và phát triển.". The rest of that file stays as it is.
3. **The frame** floats in the sky: a solid thin border, no glass, no glow. On a device with a mouse it tilts a few degrees towards the pointer and settles back; not on touch, not with reduced motion. CSS transform only, no React state per frame, no new dependency.
4. **The aircraft** must not fight the pictures. It moves up and away, out of sight, as the first project arrives. QueenFlight has no picture: there the aircraft comes back into the empty side of the screen, and that leads into the last chapter. Do it through `shotAt` in `framing.ts`, tied to where the projects really are on the page, both scroll directions. Extend `scripts/check-flight-plan.mjs` only if its present checks need it.
5. **Text** at least 4.5:1 everywhere. Use the existing darkening behind the text; add a solid background only where that cannot reach it.
6. **Last chapter:** one link, "GitHub của mình", to `https://github.com/UGing265`. No email, no other contact.
7. **Light streaks in the cloud** (`clouds.tsx`, `cloud-shaders.ts`) look like ruled lines. Make them thinner and fainter with soft ends, and fewer.
8. Without the live scene (no WebGL, reduced motion, before it loads) the same projects show on the chapter's plain background, readable, no gap where the aircraft would be.

`/projects`, `/projects/<slug>` and `/xem-canh` do not change.

## Checking (the owner's laptop is easily overloaded)

- Production build on your own port, stopped when done. No new test suite. One contrast run and one speed run, both on the final code, about a minute each. Report small things outside this list instead of chasing them.
- Look at every project at rest and halfway to the next, 1440x900 and 375x812, looks `b` and `d`; and once with reduced motion.
- Scroll speed as in step 4: at least 50 fps, p95 under 25 ms, look `d`, pixel ratio 1 and 2. Images lazy, with fixed sizes so that nothing jumps: the flight measures the chapters' positions.
- Tab order follows the page, focus visible, no sideways scroll, no console errors. "Hành trình" and "Dự án" still work.
- `npm run lint`, `npm run build`, `scripts/check-flight-plan.mjs` pass. Temporary files removed.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT, the measured numbers, files changed, and plainly what is not met.
