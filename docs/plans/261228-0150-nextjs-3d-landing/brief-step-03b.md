# Brief step 3b: landing gear down

Use ck:cook to implement this task. Same rules as `brief-step-03.md` (no commit, no push, no `.env`, port 3000 is not yours, YAGNI/KISS/DRY).

Step 3 passed every check except one: the aircraft does not stand on its wheels, it lies on its belly.

## Evidence (source GLB, scene space: Y up, nose at -X, Z across)

- The gear is modelled retracted. `Object_11` to `Object_15` hold the main wheels: Y -4.97 to -3.30, inside the side fairings (|Z| 2.5 to 4.2, X -6.7 to 0).
- By position, one wheel of the 3 x 2 layout is not in that list: X -1.7 to 0.0, Z +2.5 to +4.2. Find it, it is probably merged into another mesh.
- Lowest points of the hull: about -5.09 (fairings), -5.25 (`Object_5`, X -4.6 to 0.2, probably the closed gear doors), -4.81 (chin radome, X -26).
- There is no nose wheel to be seen. Check before building one.

## Task

1. Make the gear extended. Do it in the model script, so `an-22.glb` contains the result:
   - Main gear: six wheels, three per side, lowered until the tyres are clearly visible below the fairings. Add a simple strut for each, going up into the fairing. Deal with the closed doors so that nothing floats or cuts through a wheel.
   - Nose gear: twin wheels on one strut, behind the chin radome. Reuse the wheel geometry, scaled if needed. Look up the real An-22 for proportions and position.
   - Put the parts under named pivot nodes `gear-main-left`, `gear-main-right`, `gear-nose`, as with the propellers. Step 4 will raise them after takeoff. Do not animate them now.
   - The aircraft stands level: nose and main tyres touch the same ground plane.
2. Update `GROUND_Y` to the new lowest point of the tyres, check the framing and the contact shadow, and render `an-22-runway.webp` again.
3. Landscape phones (844x390): put the text and the aircraft side by side, as on desktop, so the title is readable without scrolling. Portrait and desktop stay as they are.

## Acceptance

- Close-up screenshots from the front three-quarter, side and front show tyres on the runway, struts joined to the hull, nothing floating, daylight between belly and ground. Look at them yourself.
- Script asserts six main wheels and two nose wheels, and fails loudly otherwise.
- Propellers still turn, engines still. Model under 2 MB, static image under 200 KB, under 100 draw calls.
- 1440x900, 375x812, 844x390: aircraft whole, text readable, no horizontal scroll, no console errors.
- `npm run lint` and `npm run build` exit 0. Remove your temporary screenshots.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT and a 1-2 line summary. If something in the acceptance list is not met, say so plainly.
