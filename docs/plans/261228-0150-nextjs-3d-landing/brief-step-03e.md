# Brief step 3e: light follows the time of day

Use ck:cook to implement this task, after step 3d is finished. Same rules as `brief-step-03c.md` (no commit, no push, ports 3000 and 3200 are not yours, YAGNI/KISS/DRY).

Decision by the owner: all looks stay. The landing picks one from the visitor's local clock. This replaces "the owner picks one and the other two are deleted". See "Theo giờ trong ngày" in `docs/LIGHTING.md` for the hours.

## Task

1. Add look `d`, "Ban ngày": clear blue sky, warm white sun from high at the front side, one clean shadow, crisp hills in daylight colours, terminal readable as a building, runway lights off, no stars, dry asphalt. It must not repeat the first version: no pale grey aircraft on pale grey ground. Use a deep sky blue behind the aircraft and darker asphalt, so the outline stands out.
2. Choose the look from the local hour when the page opens. `?look=a|b|c|d` overrides it. One pure function `lookForHour(hour)`, one table of hours. The look does not change while the page is open.
3. No flash of the wrong picture. The page is prerendered, so the server does not know the hour. The static image, the text colour and the navbar must match the look before the first paint. Reduced motion also gets the static image of the right look. Download only the image that is shown.
4. Text and navbar meet 4.5:1 in every look, at every size. Dark text is fine in `d`.
5. `/xem-canh`: add "Ban ngày" to the look buttons and "Theo giờ" (default), which shows the look for the current hour.
6. Runway lights on the left of the screen currently show as flat brown discs in looks a, b and c. Make them glow like the others, or leave them out. Same for any lamp that is dark on purpose.

## Acceptance

- A small check that runs `lookForHour` for all 24 hours against the table, including 4, 5, 6, 7, 16, 17, 18, 19 and 0.
- Browser test with a faked clock or time zone: at 06:00, 09:00, 18:00 and 23:00 the right look appears, both with 3D and with reduced motion, no hydration error, no flash (screenshot of the first paint).
- Screenshots of look `d` at 1440x900, 375x812 and 844x390, and of `a`, `b`, `c` at 1440x900. Look at each one yourself.
- Every static image under 200 KB. Under 100 draw calls. No console errors, no horizontal scroll.
- `npm run lint` and `npm run build` exit 0. Remove your temporary files.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT and a 1-2 line summary.
