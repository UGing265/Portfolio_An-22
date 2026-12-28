# Brief step 6: phones, weak machines, reduced motion

Use ck:cook to implement this task. No commit, no push, no `.env`. Ports 3000 and 3200 are not yours. YAGNI/KISS/DRY, files under 200 lines. Read `docs/DESIGN.md` and `docs/LIGHTING.md` first.

## Why

The landing has a still picture only for the first chapter. A visitor whose device cannot run the scene, or who turned motion off, gets flat colours for the rest. A device that runs it badly has one step down (pixel ratio 1), and the scene draws as fast as the screen allows even when the visitor is only reading, which heats laptops and phones.

The owner will ask for changes to the 3D animation after this step. The stills must be cheap to remake then.

## What to build

1. **One command that makes the stills**, `scripts/capture-stills.mjs`, run against a running build: chapters 2 to 5 at rest, looks `a` to `d`, landscape and portrait, WebP, without text and page parts, in the same place and naming as `public/images/an-22-a-runway*.webp`. No new dependency: use what is installed (`sharp`) and the Edge on the machine over its debugging port, headless, `--use-angle=d3d11`. If it is simple, it remakes the first chapter too.
   - About 40 KB each at most. Look at every picture.
2. **Show them** behind chapters 2 to 5 whenever the live scene is not running: reduced motion, no WebGL, failure. Same way as the first one (CSS background, `data-look`), so that only the visitor's look is downloaded, and none of chapters 2 to 5 while the live scene is loading or running. Each project screen stays readable; one cruise picture for the whole project chapter is enough.
   - Text at least 4.5:1 on them. Reuse the existing darkening.
   - `role="img"` with a short Vietnamese description each, in `src/content/flight.ts`.
3. **Data saver:** when the browser reports `navigator.connection.saveData`, show the stills and do not download three.js or the model.
4. **Steps down on a slow device**, each only when the one before was not enough, never back up during a visit:
   1. pixel ratio 1
   2. pixel ratio 0.75, no shadows, fewer cloud puffs
   3. still under about 20 fps: stills instead of 3D, without a jump in scroll position
   A short hitch while loading must not trigger a step. Changing step must not remount the scene, except the last one.
5. **Less heat:** draw at most about 60 times a second, on every screen. On touch devices pixel ratio at most 1.5. The motion must have the same speed as now.
6. The first draw has hitches of 60 to 80 ms when scrolling into cloud for the first time (shader compilation). Compile everything before the scene is shown.

`/projects` and `/projects/<slug>` do not change. `/xem-canh` may take points 4 and 5 through shared code, otherwise no change; without 3D it keeps what it shows now.

## Checking (the owner's laptop is easily overloaded)

- Production build on your own port, one browser at a time, everything stopped when done. No new test suite. Scripts about a minute each. Report small things outside this list instead of chasing them.
- Reduced motion, no WebGL, and data saver: all chapters, 1440x900 and 375x812, looks `b` and `d`; confirm in the network list that three.js and the model are not downloaded with reduced motion or data saver.
- Slow device: software rendering (SwiftShader) or CPU throttling. Report which step it ended on and the fps at each step.
- Normal device: scroll run, look `d`, pixel ratio 1 and 2: near 60 fps, p95 under 25 ms, longest frame. Same picture quality as before.
- No sideways scroll, no console errors, menu links and "back" still work.
- `npm run lint`, `npm run build`, `scripts/check-flight-plan.mjs` pass. Temporary files removed. Update `docs/LIGHTING.md` or `docs/SCENE-3D.md` where they no longer match, plain Vietnamese, including how to remake the stills.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT, the measured numbers, files changed, and plainly what is not met.
