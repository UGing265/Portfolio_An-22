# Brief step 3c: full-screen scene, night lighting, three looks

Use ck:cook to implement this task. Same rules as `brief-step-03.md` (no commit, no push, no `.env`, ports 3000 and 3200 are not yours, YAGNI/KISS/DRY). Read `docs/LIGHTING.md` and `docs/SCENE-3D.md` first.

## Why

The owner finds the first screen blurry, uncomfortable and boring. Causes seen in the screenshots:

- The canvas covers only the right part. Its left edge fades out through a mask, so the runway dissolves in the middle of the screen.
- The CSS sky and the 3D sky do not line up. The gradient bands look like an out-of-focus photo.
- A pale grey aircraft on a pale grey ground: almost no contrast. No scenery, no depth.

Reference sites (igloo.inc, bruno-simon.com, lusion.co): the canvas has no visible soft edge. It fills the whole screen, or sits in a frame with a hard edge. One clear subject, small text placed in calm areas of the scene, strong light contrast.

## Composition

1. The canvas fills the whole first section, edge to edge and up under the navbar. Remove `flight-fade`, `bg-dawn` and the matched CSS gradients. The navbar is transparent over this section and solid after it.
2. One picture: the runway runs through the full width, sky continuous. Shift the camera view so the aircraft sits right of centre and large; text stands on the calm, dark left area of the same scene. No box and no blur behind the text. If contrast needs help, darken the scene there with light and fog.
3. Mobile portrait: same full-screen scene, aircraft in the upper half, text in the dark lower part. Landscape phone: as desktop.
4. Sharp picture: aircraft and runway lines crisp at normal and high pixel density. Fog only far away, never over the aircraft.

## Scenery (built in code, low poly, instanced)

- Far terminal and control tower as dark shapes with small warm lit windows.
- Two layers of hills as silhouettes against the horizon glow. A few stars high up.
- Asphalt slightly wet: the runway lights leave soft streaks on it. Choose the cheapest method that looks right.
- Runway lights: small glowing points that recede to the horizon, not cubes. Emissive, instanced.

## Light: three looks of the same scene, "đêm sắp sáng"

Build A, B and C as written in `docs/LIGHTING.md`. All numbers in one file, one preset each. Choose with `?look=a|b|c` (default b). This switch is temporary: the owner picks one and the other two are deleted.

- The aircraft outline must stand out in all three. In B, a warm rim runs along the back, wings and tails.
- One shadow-casting light at most. Environment map made in code or self-hosted, no CDN.
- Tone mapping on. Bloom only on glowing things. Light grain, light vignette. On phones no grain or vignette.

## Keep working

Drag, arrow keys, propellers, reduced motion with a static image, failure fallback, no drawing off screen. Vertical swipe on the canvas must still scroll the page, and the button and links must be clickable above the canvas. Render the static image for look B now.

## Acceptance

- Screenshots of A, B and C at 1440x900, 375x812 and 844x390. Look at each one: no visible canvas edge, no seam, aircraft whole and clearly separated, text readable.
- Text contrast at least 4.5:1, measured on screenshot pixels behind the text, all looks.
- Under 100 draw calls including post-processing. Report the frame time in Chromium with GPU.
- Static image under 200 KB. No console errors, no horizontal scroll.
- `npm run lint` and `npm run build` exit 0. Remove temporary files.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT and a 1-2 line summary. Say plainly what is not met.
