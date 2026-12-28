# Brief: the projects are cargo in the An-22's hold

Use ck:cook to implement this task. Start only after the camera draft of the other shots has been reported. No commit, no push, no `.env`. Ports 3000 and 3200 are not yours. YAGNI/KISS/DRY, files under 200 lines.

This replaces shot 5 and both "Shot 5" sections of `brief-camera-feedback.md`. Shot 4 shows only its headline and sentence, no route line and no project names.

## The idea (approved by the owner)

The An-22 is a cargo aircraft, and its cargo is what the owner has built. The camera flies in through the open tail ramp. Four crates stand in the hold: RecipeHub, MA6_Debt, VChibi, QueenFlight. The far end shows sky and moving clouds. The feeling is cinematic science fiction, not a game menu.

## Three levels

1. **Hover or focus: hologram.** The crate lifts slightly, its seams light up blue, the hold lights dim a little. A thin beam rises from the lid and a translucent hologram unfolds above the crate: the project's picture with fine scan lines, name, one sentence, role. Thin lead lines draw themselves to the labels. It opens in about 0.5 s and folds back when the pointer leaves.
2. **Click: overview.** The camera glides to the crate, the lid opens, light spills out, and the picture comes forward out of the hologram until it is large, sharp and fully opaque. The hold behind goes dark and soft. Beside it: title, summary, role, stack, "Xem chi tiết" as the main button, GitHub. Escape, a close button and a click outside go back; previous and next move to the neighbouring crate.
3. **Click again** (picture or "Xem chi tiết"): the picture grows into `/projects/[slug]`, with the plain link as the fallback.

Whoever only scrolls also sees everything: the camera moves slowly and straight along the hold, and the hologram of the nearest crate opens by itself. Pointer beats scroll. At the end the camera flies out into the sky and on into shot 6.

## Look

- Build the hold from simple geometry in code: ribs, panels, floor with rails and rollers, ceiling lamps, straps, a few cables. It should read as a real worn aircraft hold with believable scale. Only the inside matters; hide the join with the model by light or a wisp of cloud as the camera enters.
- Crates: metal transport cases with panel lines, latches, straps, stencilled name and "LÔ 01" to "LÔ 04". Staggered so all four are visible from the entrance. QueenFlight's is unfinished: open frame, partly wrapped, "Đang đóng hàng", and its hologram is a drawn wireframe, since it has no picture.
- White, black and blue only (`docs/DESIGN.md`). Glow is restrained: thin lines and one soft light, not neon. Colour comes from the project pictures.
- Always alive: light tremble of the hold, straps swaying a little, dust in the light, clouds passing at the far end, holograms flickering very faintly.
- Look `a` (night): darker hold, moonlit sky at the end. Match the other looks in the same way.

## Overview controls: icons (owner)

- "Dự án trước", "Dự án sau" and "Đóng" become icon buttons: arrow left, arrow right, cross. Inline SVG, one stroke style, 24 px icon in a 48 px round target, no icon library.
- Close sits in the top right corner. The arrows sit at the left and right screen edges, vertically centred, clear of picture and text; between them at the bottom a small counter such as "1 / 4".
- Thin light outline, fills white with a dark icon on hover, visible focus ring. `aria-label` keeps the Vietnamese words, and the name of the neighbouring project shows beside the arrow on hover and focus.
- Keys: left and right arrow, Escape.
## Clean hologram picture (owner; wins over every other line on the hologram)

The owner likes the hover, the lifted lid, the light, the text and the lead line: keep them. The picture's effect is too strong; they want it clean.

- The picture shows the real screenshot in its true colours, sharp and readable, nearly opaque (about 95%). No blue tint, no scan lines, no flicker, no faded or bitten edges.
- What still says hologram: it floats, turned slightly in perspective, with a thin light-blue edge line, a soft glow behind it and the faint cone of light below. It fades in with a slight rise, about 0.5 s.
- Larger, about 1.4 times the present width, whole picture visible, correct aspect ratio, sharp texture (mipmaps, anisotropy, right colour space, not dimmed by tone mapping or fog). Pure white areas may be toned down a little so they do not glare in the dark hold.
- Nothing crosses the picture: the straw, the lid and the dust stay below or behind it.
- QueenFlight has no picture: its clean line drawing floats there.
## Owner's review of the first hold (wins over everything below)

The shape is right. But it is too clean: evenly lit, flat, like a waiting room. Geometry stays low poly; the light must be cinematic.

**Light**
- High contrast. The hold is dim and cool by default; light comes in pools. Strong key: warm daylight (moonlight in `a`, orange in `b`) pouring in through the open ramp, long shadows of the cargo reaching towards the camera, bright rims on their edges.
- Ceiling strip lamps: cool, weaker, one after another with dark between them; one flickers now and then. They switch on in sequence towards the ramp as the camera enters.
- Slanted light shafts from the portholes and the ramp, with slow dust in them; they move a little as the aircraft banks.
- A thin haze that gives depth: the far end glows, near walls fall into shadow.
- Floor: dark, half glossy, with soft streaks of the lamps, the ramp and the holograms. Fake it cheaply (mirrored glow sprites or a low-resolution reflection), no expensive mirror.
- Each cargo piece has its own small light in the pallet edge; the one in use lights its surroundings blue.
- Soft contact shadows under everything. Bake or fake what does not move. Keep the speed budget.

**Hologram: not a dark card**
- No panel, no box, no dark background. The picture floats as light: translucent, blue-tinted, edges fading out, fine scan lines, slight flicker, in perspective above the cargo and turned a little towards the camera. A cone of light with dust rises to it from the cargo.
- Text beside it as crisp HTML in the site's fonts, straight on the scene, which is dark enough now. Thin lead lines run from the text to the cargo and draw themselves.
- Lettering in the 3D scene uses the display font of the site, not Arial.

**Cargo: one shape per project instead of four equal boxes** (sketch approved by the owner)
- All stand on the same dark pallet: cobalt line, name, lot number.
- RecipeHub: a giant takeaway cup with lid and straw. On hover the lid pops up and the hologram rises like steam.
- MA6_Debt: a safe. The wheel turns, the door opens a little, light falls out.
- VChibi: a toy capsule with cat ears and big eyes. It blinks, the eyes follow the pointer, then the top opens. Must not resemble a Poke Ball: no round centre button.
- QueenFlight: a globe on a stand, only half of it covered, the rest bare frame, since it is unfinished. It turns, a tiny aircraft follows a dashed route. Its label "Đang đóng hàng" stays.
- White, grey, graphite, cobalt, sky blue only. Low poly, facets welcome. About twice as tall as a pallet is wide at most, staggered, all four readable from the entrance.
## Low poly is enough (owner; wins over every detail listed above and below)

Simple, clean and easy to read beats detailed. Flat colours, plain shapes, good light, the same style as the runway and buildings. No generated textures, rivets, dimples, cables, seats or vents.

- Hold: white walls leaning in, a curved ceiling with a few ribs, one lamp strip, a few oval portholes, grey floor, blue edge rails, open ramp with sky.
- Crates: plain bevelled boxes in light grey, dark corners, one cobalt line, clear name.
- Put the saved effort into light, camera movement and the hologram.
## The real hold (reference photo from the owner; wins over "Look" where they differ)

The owner sent a photo of a real An-22 hold. It is copyrighted: look at it for shape and light only. Never copy it into the repo, trace a texture from it or show it on the site. What it shows, seen from the front towards the open ramp:

- Bright, not dark: white, slightly glossy panels on walls and shoulders, softly reflecting the lamps, with visible seams.
- Upright walls that lean in at shoulder height and end in a shallow curved ceiling of closely spaced ribs. Two dark slots run the full length between ceiling and shoulders, with spotlights in them.
- One line of narrow strip lamps down the middle of the ceiling.
- Small oval portholes with daylight in both walls, and a grey lower wall with rivets and folded side seats.
- Wide flat metal floor of dimpled panels, worn and faintly reflecting, with a blue edge rail on both sides.
- At the end the frame narrows (a ring with round holes), teal struts left and right, the ramp, and daylight outside.

Build that with simple geometry and a few small textures generated in code. The hold dims only when a hologram or an overview is open; that contrast makes the hologram work.

## Crates: other material (the owner does not like the present texture)

No noisy, dirty or wood-like texture. Clean, precise flight cases: smooth matt white or light grey faces, bevelled edges, dark graphite corner fittings and latches, one thin cobalt line that lights up on hover, crisp stencilled name. Detail comes from shape, bevels and light, not from a picture stuck on a box.
## Rules

- Text and buttons are real HTML, readable and crisp, content from `src/content` only. Crates are reachable by Tab, Enter opens, focus moves into the overview and back to the crate on closing.
- Pictures stay sharp and undistorted at level 2. No scan lines there.
- Scrolling is never locked for good: scrolling on closes the overview.
- Phones, reduced motion and no WebGL: the simple project list (picture, text, buttons). No hold.
- Speed budget as before (`docs/SCENE-3D.md`): build the hold only shortly before it is needed, drop the outside scene while inside, no per-frame shadow maps, no full-screen blur every frame.

## Order

1. Entry, hold, four crates, camera path, exit. Stop here and report with screenshots: the owner looks at it first.
2. After approval: levels 1 to 3.

## Checking

`npm run lint`, `npm run build`, `node scripts/check-flight-plan.mjs`. Desktop screenshots at 1440x900 and 1920x1080 in looks `d` and `a`; look at them. One speed run. Temporary files removed.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT, files changed, evidence, and plainly what does not look good yet.
