# Step 4 part A: fixes before part B

Checked by the orchestrator on a production build, 1440x900 and 375x812, looks `a` and `d`. The flight itself is right: roll, lift, gear, fog, cruise, away. Speed while scrolling in look `d` is 144 fps, p95 7 ms at pixel ratio 1 and 2. Fix these, then stop and report. Part B is not approved yet. No commit, no push.

1. **Menu links do not scroll.** Real clicks in the page, at scroll 2600 on `/`:
   - "Hành trình" sets `#tu-so-0` but the page stays at 2600, also on a second click.
   - "Dự án" opens `/projects` at scroll 933 instead of the top.
   - Find the cause first (try the commit before this step, Next's scroll handling with fixed or sticky elements, ScrollTrigger changing `history.scrollRestoration`). Fix the cause, not each link. Then check: both links, back button returns to the old position, reload in the middle without a hash keeps the position.
2. **Menu bar over the scene.** In the first chapter the transparent bar has hero text running through the logo and links. After it, a white bar sits on a dark scene. On the live landing: transparent at the very top, solid `night` with light text as soon as text could pass under it. Other pages and the landing without 3D keep the light bar.
3. **Phone, first chapter.** At rest the hero text has a box it does not need, and while scrolling the box hides the whole aircraft during the start of the roll. Remove the boxes in chapters 1, 2, 3 and 5 on narrow screens. Instead fade each text column out as it rises towards the aircraft, tied to scroll, gone before it touches the aircraft, and back when scrolling up. A faded link must not be clickable or focusable. Then drop the aircraft ducking under the text if it is no longer needed. The long project list keeps its solid background.
4. **Look `d`, between chapters 2 and 3:** a hard horizontal line where sky meets haze, right below the aircraft, on both sizes. Blend it. Check halfway positions in all looks.

Text stays at least 4.5:1 wherever it is fully shown. `npm run lint`, `npm run build` and `scripts/check-flight-plan.mjs` pass. One browser at a time, closed when done, no new test suite, temporary files removed.

End with Status and a 1-2 line summary. Say what caused the menu problem.
