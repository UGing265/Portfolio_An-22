# Brief: repaint the An-22

Use ck:cook to implement this task. Start only after the camera draft is accepted. No commit, no push, no `.env`. Ports 3000 and 3200 are not yours. YAGNI/KISS/DRY.

## Livery (the owner's choices)

- White fuselage. Main stripe in cobalt (`--color-cobalt`) with one thin red stripe (`#d92b3a`) beside it.
- Rudders cobalt, with slight variation or panel lines so they do not look like flat plastic up close.
- Propeller spinners red. Blades and their yellow tips stay.
- "SHIRORU" on both sides of the fuselage, reading correctly on each side, in the site's display font.
- **Keep the Soviet flag on the tail**, where it is now. Redraw it sharper if the texture is touched: red field, gold hammer, sickle and star near the hoist, correct way round on both sides.
- No logo yet: leave clear room on the fins, so that one can be added later without repainting.
- The "AN-22" lettering on the fins may stay.

## Closer to the real aircraft (from a photo the owner sent; wins where it differs from the livery above)

- The body is not one flat white: white on top, light warm grey on the lower half and belly, with a clean dividing line. Wings and tailplane light grey above, darker grey below.
- The cobalt stripe is thin and runs the whole length from the nose at window height, rising slightly at the tail. The thin red stripe follows right beside it.
- "SHIRORU" stands where the real one carries its registration: on the rear fuselage behind the wing, just under the stripe, dark, modest in size, not a billboard.
- Fins white, only the rudders cobalt. Small dark windows, dark cockpit glazing, faint panel lines and slight wear so that the surface does not look like plastic.
- Spinners stay red as the owner's own touch. The flag on the tail stays the Soviet one. Do not copy the real registration.
## Side view, corrected (from two more photos; wins over the two sections above)

View only, copyrighted, kept in a git-ignored folder, never publish or commit:
- `docs/references/an-22/02-side-right-snow-rf-09328-pavel-bezrukov.png`
- `docs/references/an-22/03-side-right-landing-ra-09341-alexander-tarasenkov.png`

- The cobalt stripe is also the dividing line: white above it, light grey below. It starts under the cockpit windows, runs level just above the round cabin windows, passes under the wing, and ends in a sharp point behind it.
- There it makes the lightning-shaped step seen in the photos: a second line starts from that point and climbs along the rear fuselage to the tail, white above it, grey below. This step is the mark of the livery, get it right on both sides.
- The thin red line runs just beside the cobalt one and follows the step.
- Wheel fairing: grey, one straight cobalt line along its length, nothing painted at its front. Leave out the slanted bands asked for earlier.
- Engine nacelles white on top with a thin cobalt line. Nose cone and the bulge under it plain grey, dark glazing at the nose.
- "SHIRORU" directly under the stripe between the wing and the point of the step, so the point lies behind the name, towards the tail.
- Fins white with a grey leading edge, rudders cobalt over their full height.
## No painted intake (owner)

The dark hole with its white and cobalt ring on the front of the wheel fairing goes: the model has no opening there, so the paint stretches and looks like a crooked eye. Plain grey front instead. General rule: do not paint a part that the model does not have; where a line or a letter stretches over a curve, move it or leave it out.
## Shadows in the photos are not paint (owner's warning)

- The dark slanted bars on the fuselage and wheel fairing (photos 01 and 04) are shadows of the propeller blades. Do not paint them; remove them if already painted.
- The large dark patch behind the engines is the shadow of the wing. The darkening towards the belly and the very dark wing undersides are mostly shade.
- Paint only flat colours, lines and lettering. The lights of the scene make the shading; painted shade would be doubled and stay put when the aircraft turns.
- For the colours trust photo 02: overcast light, hardly any shadow. White above the stripe and grey below it are real paint there. What appears in one photo only and follows the light is shadow.
## Main reference photo (use this one first)

`docs/references/an-22/01-underside-left-ra-09342-airyura.png` (view only, copyrighted, kept in a git-ignored folder, never publish or commit)

- Shape of the step: the main stripe runs back and ends in a sharp point; the second line begins a little ahead of that point and just above it, and runs level to the tail. The two overlap for a short length.
- Under the wings: plain mid grey, only a little darker than the lower body, engine nacelles light. The real one carries its number large under one wing; put "SHIRORU" there in the same way, black, readable from below. It shows when the aircraft passes over the camera in the last shot.
- Belly the same light grey as the lower half, one even colour.
- Fairing line: thin, straight, starting a little behind the rounded front and ending before the rear of the fairing.
## How

- Repaint through a script in `scripts/` that builds the texture again from the original, so it can be rerun with other colours. No hand-edited binary without its source.
- The stripes are jagged up close now. Make them clean at the distances the shots use; total model size at most about 300 KB more than today.
- The model is CC Attribution 4.0 by helijah: keep the credit and add that it was modified.

## Checking

- `npm run lint`, `npm run build`. Screenshots of both sides, the tail and the nose, looks `d` and `b`; look at them. One speed run. Temporary files removed.
- Remake the stills with `scripts/capture-stills.mjs`.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT, files changed, model size before and after, and plainly what does not look right.
