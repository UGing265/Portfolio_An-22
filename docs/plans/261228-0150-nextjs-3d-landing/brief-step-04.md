# Brief step 4: scrolling flies the aircraft

Use ck:cook to implement this task. Same rules as `brief-step-03c.md` (no commit, no push, no `.env`, ports 3000 and 3200 are not yours, YAGNI/KISS/DRY, files under 200 lines). Read `docs/DESIGN.md`, `docs/LIGHTING.md` and `docs/SCENE-3D.md` first. The project pages and `src/content/projects.ts` are not yours.

## Why

The landing tells "Từ số 0" as one flight. Today only the first section has the scene; the other four chapters are flat colours. After this step the visitor scrolls and the aircraft takes off, enters cloud, and comes out above it. The scroll position is the flight: forwards, backwards, fast or slow.

## Two parts. Stop and report after part A

The orchestrator checks part A with the owner before you start part B.

### Part A: the flight

One full-screen scene stays behind all five chapters (sticky or fixed), and the chapters scroll over it.

| Chapter id | Flight | Aircraft | Camera |
|---|---|---|---|
| `tu-so-0` | Parked on the runway | As now, drag to turn | As now, unchanged at scroll 0 |
| `nhung-buoc-dau` | Takeoff roll, nose lifts, climb, gear goes up after the wheels leave the ground | Pitches up a few degrees | Follows from the side, ground falls away |
| `khong-thay-duong` | Inside cloud | Half hidden | Close, calm |
| `du-an` | Cruise above the cloud | Smaller, off to one side, level | Wide |
| `chua-ha-canh` | Flies on, away from the viewer | Small, towards the horizon glow | Holds still |

1. Use GSAP ScrollTrigger (approved in the plan; add only `gsap`). It writes one progress number; the scene reads it each frame and eases towards it. No React state change per frame. Never take over scrolling: no snapping, no scroll lock, no smooth-scroll library.
2. Tie progress to where each chapter really is on the page, not to fixed percentages: the project chapter is much taller than the others.
3. Drag and arrow keys work only in the first chapter. When the visitor scrolls on, the yaw eases back to straight before the wheels move. Fake the forward speed by moving the ground, lamps and scenery, or move the aircraft: choose the simpler one that has no seam.
4. Propellers are slow when parked and speed up through the takeoff roll. The gear parts are separate in the GLB (see `scripts/extend-gear.mjs`); fold them plausibly, with nothing poking through the body.
5. The sky changes with height, starting from the look of the visitor's hour. Night stays night: darker above, more stars, a thin glow on the horizon. Blend numbers inside `looks.ts`. Do not remount the scene while scrolling.
6. In part A chapter 3 uses fog only: thicken it, then clear it.
7. Text readable everywhere, at least 4.5:1 on the real pixels behind it, in all looks, at chapter rest positions and halfway between them. Darken or calm the scene on the text side first. If a long text such as the project list cannot reach it, give that text column a plain solid background. No blur, no glass cards.
8. Until the scene is live, and when it cannot run (no WebGL, reduced motion, failure), every chapter keeps its present solid background. Still pictures for chapters 2 to 5 belong to step 6.
9. `/xem-canh` looks and behaves exactly as before.

### Part B: cloud and speed (only after the go-ahead)

- Layered soft cloud sprites, instanced, that the aircraft passes through, and a cloud floor below it in chapters 4 and 5.
- Light streaks passing by in chapter 3, a thin trail behind the wings in chapters 4 and 5.
- Clouds cover many pixels, which is what made step 3 slow. Few, large, cheap, and lower the count before lowering the resolution.

Approved by the owner after part A, together with its pace, aircraft size and the higher climb. Also from that review:

- Chapter 3 at rest: the aircraft is only slightly paler today. Cloud passes in front of it and hides about half, changing slowly; the nose or tail still shows, so it reads as an aircraft. On a wide screen its tail is cut by the right edge: bring it fully into frame.
- Chapters 4 and 5: the lower half of the screen is one empty dark colour. The cloud floor fills it, lit by the look of the hour.
- Look `d` above the cloud reads as night. Make it a clear daytime blue, with a light cloud floor. Keep the text at 4.5:1 by darkening behind the text, not the whole sky.
- Clouds move with scroll and drift slowly on their own. No visible square edges, no popping, no hard line where a cloud meets the aircraft.
- `docs/LIGHTING.md`, table "Sáng theo từng cảnh": rewrite it to match what the code does now, in plain Vietnamese.
- Checking stays small: one contrast run and one speed run, both on the final code. Each script finishes in about a minute. Report anything small you find outside this list instead of chasing it.

## Speed

Intel Iris Xe, production build, 1440x900, pixel ratio 1 and 2, measured while scrolling from top to bottom in about 10 seconds and while dragging: at least 50 fps, p95 under 25 ms. Under 100 draw calls. Stop drawing when the tab is hidden.

## Checking (the owner's laptop is easily overloaded)

- One browser at a time, closed when done. Do not add a test suite or test dependencies. Measure speed once at the end, not after each edit.
- Screenshots at each chapter's rest position and at the wheels-off moment, 1440x900 and 375x812, looks `a` and `d`; looks `b` and `c` at chapters 1, 3 and 4 only. Look at every one: aircraft whole, not covered by text, no seam, gear correct.
- Scroll down, up, jump with the menu links, reload in the middle of the page, resize: aircraft always where the scroll says.
- Keyboard focus order unchanged, no sideways scroll, no console errors.
- `npm run lint` and `npm run build` exit 0. Remove temporary files.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT, the measured numbers, the files changed, and plainly what is not met.
