# Brief: draft of the new camera work on the landing

Use ck:cook to implement this task. No commit, no push, no `.env`. Ports 3000 and 3200 are not yours. YAGNI/KISS/DRY, files under 200 lines. Read `camera-and-projects.md` beside this file first: it is the owner's approved script (Vietnamese). This brief covers its part A as a **draft to scroll through**, and part B. Not part C, the project pages.

## Why

The owner finds the landing monotonous: text always left, aircraft always right, and the aircraft jumps up and down during the projects. They want it to feel filmed by a professional camera operator, with a memorable last shot. They will judge framing and motion on this draft and ask for changes, so camera moves must be easy to adjust: one readable table of shots in `framing.ts` (camera position, what it looks at, lens, roll, where the text sits), not numbers spread over files.

## The seven shots

Keep the five chapters and their text, order, ids and menu links. Shots 1 to 3 belong to the first three chapters, 4 leads into the projects, 5 is the projects, 6 and 7 are the last chapter. Give the last chapter the scroll length it needs.

1. **Opening.** Close on the nose and propellers, pulling back slowly until the whole aircraft is seen. At scroll 0 the title is readable and the aircraft recognisable. Text left.
2. **Take-off.** Camera low by the runway, the aircraft comes over it. Text right.
3. **In cloud.** Close behind the tail, cloud streaming past, the aircraft banks. Little text, centred.
4. **Out of the cloud.** Dolly zoom, once: the camera moves in while the lens widens, the aircraft keeps its size on screen and the background stretches. Aircraft centred, one large line low on the screen. It needs something behind the aircraft whose size visibly changes (cloud floor, cloud banks).
5. **Projects.** Remove `lift`. One continuous orbit, an angle per project: wing, cockpit, tail, from above. Picture and text swap sides from one project to the next; the aircraft is on the other side, smaller and dimmer than the picture. It never jumps, and never passes behind text that is being read.
6. **Quiet.** The aircraft leaves the frame. Sky and cloud floor, camera still. A dot appears far away and grows. Almost no text.
7. **Flypast.** It passes close overhead, nearly filling the screen for a moment; a light camera shake, and the camera turns to follow. It shrinks to the horizon, drawing four white trails, one per engine line, across the sky. The trails stay and spread slowly. Closing text and the links appear large and centred on that sky. No landing.
   - The pass itself runs on time, about 2 seconds, started when the scroll reaches it, so that a slow scroll does not take its force away. The page keeps scrolling freely: no scroll locking or hijacking. Scrolling back, scrolling fast past it, reloading at the bottom and the "contact" menu link all end in the right state. The links must never wait for the animation to be usable.
   - Trail colour follows the look.

Phones: **basic, by the owner's decision; the effort goes into desktop.** Reuse the same flight with text low and aircraft above. Where a shot does not work on a narrow screen (dolly zoom, orbit, close pass), use a simple calm view instead of tuning it. It only has to be readable, not broken, and light.

Motion rules: eased starts and stops, no sudden direction change between shots, speed continuous where one shot joins the next. Close shots aim at the nose, propellers and wings: painted stripes on the fuselage are jagged up close.

## Wings (part B)

By day the underside of the wings and tailplane is almost the colour of the sky, so they look cut off. Add light from below, or whatever is cheapest, so they stand out in all four looks. The model itself is not broken.

## Draft means

- Text from `src/content` as it is, placed roughly. Contrast at rest must be readable, but no full contrast run.
- Do not remake the still pictures, do not polish phone layout beyond "works", do not update docs yet.
- Keep step 6 behaviour (stills, quality steps, 60 fps limit, reduced motion). If the stills no longer match the shots, say so and leave them.

## Checking (the owner's laptop is easily overloaded)

- `npm run lint`, `npm run build`. Update `scripts/check-flight-plan.mjs` to the new plan, including: aircraft size on screen constant within 5% through shot 4, no jump in camera position or angle at the joins.
- Production build on your own port, one browser, stopped when done. One screenshot per shot, 1440x900 look `d` and `b`, 375x812 look `d` only to see that nothing is broken; look at every one and fix what looks wrong. For shot 7 take several during the pass.
- One speed run, look `d`: near 60 fps, longest frame reported.
- Temporary files removed. Leave the changes in the working tree: the owner views them on the running dev server.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT, where the shot table is, numbers, files changed, and plainly what does not look right yet.
