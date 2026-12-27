# Brief step 3f: make the scene light enough for an ordinary laptop

Use ck:cook to implement this task, after step 3e is finished. Same rules as `brief-step-03c.md` (no commit, no push, ports 3000 and 3200 are not yours, YAGNI/KISS/DRY).

## Evidence

Measured on the owner's laptop (Intel Iris Xe, integrated graphics), Edge headless with GPU, 1440x900, dev server, other work running at the same time:

| Page | Pixel ratio 1 | Pixel ratio 2 |
|---|---|---|
| `/?look=b` | 40 fps, p95 42 ms | 13 fps, p95 118 ms |
| `/xem-canh` | 35 fps, p95 49 ms | 13 fps, p95 97 ms |

Time grows with the number of pixels, so the likely cost is per pixel: post-processing, multisampling, shadow, wet asphalt shader, resolution. This is a guess. Measure first.

## Task

1. On a production build with nothing else running, measure the baseline. Turn parts off one at a time and write down what each costs.
2. Fix the most expensive parts first, keeping the picture. Candidates: cap the pixel ratio, half-resolution bloom, less multisampling, shadow rendered once while the aircraft is still, cheaper asphalt shader, 30 fps when only the propellers move.
3. If a device is still slow, lower the quality by itself, once and without flicker: resolution first, then grain and vignette, then bloom. Never remove the aircraft or the lights.

## Acceptance (this laptop, production build, all four looks, both pages, 1440x900)

- At pixel ratio 1 and 2: at least 50 fps while dragging, p95 under 25 ms. If the scene rests at 30 fps by design, say so and measure while dragging.
- Table with before and after, and the cost of each part.
- Side-by-side screenshots before and after. Look at them: aircraft edges and runway lines still crisp.
- Everything from steps 3c to 3e still holds. `npm run lint` and `npm run build` exit 0. Remove your temporary files.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT and a 1-2 line summary. Give the measured numbers even if the target is missed.
