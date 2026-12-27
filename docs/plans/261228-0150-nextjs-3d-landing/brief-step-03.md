Use ck:cook to implement this task (invoke the `cook` skill; if you lack it: plan, implement, compile, test, no mocks).

# Task: step 3, the An-22 on the runway

Work context: D:/AShiroru/ProgramCode/Project/Personal/Portfolio_An-22/Portfolio_An-22 (git root)
App folder: `Portfolio_An-22/`. Branch: `feat/nextjs-3d-landing`. Stay on it.

## Read first
- `docs/SCENE-3D.md` (all; build only the rows marked step 3), `docs/DESIGN.md`, `docs/SDS.md` section 5.1. They are approved. Follow them.

## Files you own
Everything in `Portfolio_An-22/` except `README.md`, `ai-prompt.md` and the existing files in `public/`. You may add `public/models/` and `public/images/`. Do not touch `docs/` or the root files.

## Do
1. Add `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three`. Keep React inside fiber's peer range. No GSAP yet.
2. Model source: `C:/Users/HP/Downloads/antonov_an_22_antei.glb` (4.2 MB, 32 meshes, no animation, no compression). Copy it, never edit the original. Write a repeatable optimise script in `scripts/` and output `public/models/an-22.glb`. Drop cockpit instrument meshes that cannot be seen from outside, but keep the windows filled. If you use a decoder, serve it from this site, not a third-party CDN.
3. Propellers. The source is Z-up, nose towards negative X. The blades are mixed into meshes Object_16 to Object_20, around x -11.8 to -10.2. The An-22 has four engines, each with two contra-rotating four-blade propellers. Separate the blades and hubs by connected geometry and position, so each propeller is a named node with its pivot on its own axis. Check that no engine or wing part moves with them. If a clean split is impossible, hide the original blades and use a blurred disc, and say so in your report.
4. Components in `src/components/flight/`: `flight-canvas`, `an-22-model`, `runway` (with instanced lights), `sky-environment` (gradient sky, dawn, low light). Static camera for now; `camera-rig` arrives in step 4.
5. Place the canvas in the first section only. Desktop: text left, aircraft right, no overlap. Mobile: aircraft above, text below. The aircraft stands on its wheels on the runway, seen from a front three-quarter angle, and is the main thing on screen. Contact shadow under it. Lighting must show its shape and the cobalt stripe.
6. Dragging with mouse or finger rotates the aircraft horizontally, with light inertia. It must not zoom, and must not block vertical page scrolling on touch. Give keyboard users left and right arrows when the canvas area is focused, with a Vietnamese label.
7. Propellers turn slowly, driven by frame delta, counter-rotating in pairs.
8. `static-flight`: a real image of this scene (render it from the scene itself, WebP, under 200 KB, in `public/images/`). The server sends it, the canvas loads later without blocking text and replaces it once the model is ready. Keep the image, and do not load three.js at all, when reduced motion is on or WebGL is missing. Fall back to it if the model fails.
9. Stop rendering when the canvas is off screen or the tab is hidden. DPR at most 2 on desktop, 1.5 on mobile. Dispose resources on unmount.
10. Two small layout fixes: headings use balanced wrapping so no single word drops alone; the navbar logo and links line up with the content column.

## Constraints
- YAGNI, KISS, DRY. Files under 200 lines, kebab-case. No clouds, fog planes, scroll animation or Supabase.
- UI copy in Vietnamese, voice "mình", no em or en dashes. Text stays in `src/content/`.
- Keep the author credit in the footer.
- Port 3000 belongs to another program: leave it alone. Use 3200 for your own server and stop it when done.
- Do not commit or push. Do not read any `.env` file.

## Acceptance
- `npm run lint` and `npm run build` exit 0.
- `public/models/an-22.glb` is under 2 MB and looks the same as the source from outside.
- Screenshots at 1440x900 and 375x812 show the aircraft whole, upright, on its wheels, with text readable. Look at the screenshots yourself and fix what looks wrong.
- Two screenshots a moment apart show the propellers at different angles while the engines stay still.
- Fewer than 100 draw calls. No console errors. No horizontal scroll at 375px.
- With reduced motion emulated: static image shown and no request for the model or three.js.

End with the draw call count, model size, how the propellers were split, then `Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT` and a 1-2 line summary.
