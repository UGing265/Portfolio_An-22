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

## How

- Repaint through a script in `scripts/` that builds the texture again from the original, so it can be rerun with other colours. No hand-edited binary without its source.
- The stripes are jagged up close now. Make them clean at the distances the shots use; total model size at most about 300 KB more than today.
- The model is CC Attribution 4.0 by helijah: keep the credit and add that it was modified.

## Checking

- `npm run lint`, `npm run build`. Screenshots of both sides, the tail and the nose, looks `d` and `b`; look at them. One speed run. Temporary files removed.
- Remake the stills with `scripts/capture-stills.mjs`.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT, files changed, model size before and after, and plainly what does not look right.
