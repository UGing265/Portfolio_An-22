# Brief: loading screen for the landing

Owner's report: while the page loads, text lies all over the place for a few seconds, then disappears. Probably the still version (text and pictures for devices without 3D) shows until the scene is live. Confirm the cause first. Keep the fix small. No commit, no push, no `.env`.

## Wanted

- A full-screen cover in the night colour from the very first paint: "SHIRORU" in the display font and one thin line that fills with the real loading progress of the scene. White, black, blue only. No spinner, no other text on screen; `role="status"` with "Đang tải" for screen readers.
- It fades out in about 0.5 s once the first 3D frame is drawn and the text columns are placed. The engine start-up of shot 1 begins then, not behind the cover.
- Nothing jumps or flashes before, under or after it. Scrolling is held while it is up; a link with a hash still lands in the right place.

## Must not get stuck

- Decide before first paint (small inline script in the page), so there is no flash of the still version first.
- No cover at all without JavaScript, without WebGL, with reduced motion, or with data saver: those get the still version at once, as today.
- Phones that run the 3D scene get the same cover.
- If the scene fails, or is not live after 8 s, lift the cover and show the still version. If the scene arrives later, change over under a short fade, not with a jump.
- Only on the landing, not on `/projects` pages. On coming back with everything cached it should be gone almost at once.
- The text stays in the server-rendered HTML for search engines.

## Checking

- `npm run lint`, `npm run build`. On the production build with a slowed network: frames every 0.3 s from navigation to 1 s after the fade, at 1440x900 and 375 px; look at them. Then blocked model file, reduced motion and JavaScript off: the page is readable in each. Console clean.
- Temporary files removed.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT, files changed, the cause, and plainly what does not look right.