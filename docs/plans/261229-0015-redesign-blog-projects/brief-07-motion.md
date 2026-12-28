# Step 7: motion for the menu and the buttons

The owner wants buttons that feel alive and a menu that moves. Use ck:cook (plan approved: run to the end, do not stop to ask) and the `animate` or `emil-design-eng` skill. No commit, no push, no `.env*`, no new package (CSS first; gsap is already there but should not be needed).

Read: `src/app/globals.css`, `src/components/ui/site-menu.tsx`, `src/components/editor/field.ts`, `src/components/landing/chapter.tsx`, `src/components/projects/{project-links.tsx,projects.css}`, `src/app/hold.css`, `src/app/overview.css`, `docs/DESIGN.md`.

## Feel
A heavy aircraft with precise controls: quick to answer, smooth to settle. No bounce, glow, gradient or endless loop. One shared set of tokens in `globals.css` (one ease-out curve, one in-out curve, two or three durations), used everywhere below. Press under 160 ms, hover under 220 ms, menu open about 500 ms in total, menu close faster than open.

## 1. The menu (the showpiece)
- Opening: the night panel grows out of the icon button (a `clip-path` circle centred on the button, wherever it is at each width) until it fills the screen. Closing: it shrinks back into the button.
- The three lines turn into the X in the same place, and back. The open and close buttons must sit on exactly the same pixels, with and without a visible scrollbar.
- The four entries rise out of a mask one after another (about 50 ms apart), then the thin line draws from the left and the two small links fade in.
- Hover or focus on an entry: its label shifts slightly right, its icon draws its own line (`stroke-dashoffset`), the other entries dim. Give each icon a small move of its own if it stays simple: the flight path runs, the crate lifts, the page turns a corner, the picture frame shifts.
- The menu must take clicks and keys from its first frame. Esc, Back, choosing an entry, focus return and the held scroll must work as now, also when opened and closed quickly in the middle of the motion.
- Choosing an entry goes to the page at once: never wait for the closing motion.

## 2. Buttons
- `.primary-button`: on hover a fill in the hover colour wipes across from the left behind the text; on press it goes down (scale about 0.97). Text stays readable at every moment of the wipe.
- Outline buttons (`quietButton`, the outline in `project-links.tsx`, share, close preview, menu button): the same wipe or a colour change with the same timing, and the same press.
- Buttons and links that lead somewhere and already show an arrow: the arrow moves a little in its direction. Do not add new arrows.
- Icon buttons (toolbar, three dots, tag remove, overview and hold controls): colour change and press only. The editor toolbar is used hundreds of times a day, so nothing slower than 120 ms there.
- Chips and kind switches (blog filters, admin state tabs): colour change with the shared timing, and press.
- Text links: the underline draws in from the left on hover where it is not always shown.
- Put it in shared classes, not copied class lists. Disabled buttons do not move.

## 3. Panels
- The row menu, the confirm dialog, the link/video panel and the preview dialog: a short fade with a small rise or scale from where they come (150 to 200 ms in, faster out). Focus and keys work from the first frame.

## Rules
- Animate only `transform`, `opacity`, `clip-path`, colours and `stroke-dashoffset`. No layout properties, no `transition: all`.
- Hover motion only under `(hover: hover) and (pointer: fine)`; press works on touch too.
- `prefers-reduced-motion: reduce`: no movement at all, only instant or very short colour and opacity changes.
- Do not change the flight, the text fading over it, the strip widening or the picture transition between pages. The landing page must not get slower: nothing here runs while idle.
- Without support for `clip-path` transitions or `@starting-style`, everything opens at once and still works.
- Files under 200 lines; put the menu's motion in its own css file if needed.

## Check
- Lint, build, `check:reading`, `check:launch`, `check:admin`.
- In a headless browser: pictures of the menu at about 0, 120, 250 and 500 ms while opening and at 100 ms while closing, at 1440x900 and 390x844; the open and close button boxes are equal; open/close/open within 200 ms ends open and usable; reduced motion shows no transform; a primary button in the middle of its wipe is readable on dark and light pages.
- A server on port 3022 is the owner's: do not stop it.
- Add three or four lines about motion to `docs/DESIGN.md` in Vietnamese.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED and a short summary.