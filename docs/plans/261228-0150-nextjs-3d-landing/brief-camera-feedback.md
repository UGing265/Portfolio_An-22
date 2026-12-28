# Owner feedback on the camera draft

Added to `brief-camera-draft.md`; where they differ, this file wins. Check every point against a screenshot before reporting.

## All desktop shots
- No dark blobs, boxes or patches behind text. Navy text on bright pictures, light text on dark ones, placed where the picture is calm. If more is needed, grade the whole picture evenly.
- Interface colours are white, black and blue (`docs/DESIGN.md`, already updated). No yellow: `--color-prop` goes. The main button is the inverse of its background, blue on hover. The selected item in `/xem-canh` is sky blue with night text.
- Phones stay basic.

## Speed: a very heavy aircraft
- Propellers stand still when the page opens; the engines start one after another and spool up over 6 to 8 seconds in all. Scrolling early makes them catch up smoothly. Reload in mid-page: already running.
- Shots 1 and 2 get more scroll length: standing with engines running, slow start of the roll, long acceleration, nose up, heavy lift-off.
- Apparent speed of the whole flight a third to a half lower. A flick of the wheel glides. The flypast stays fast.

## Camera path: calmer (owner: the view turns all over the place)
This wins over the angles in the script where they conflict.
- One continuous path that keeps circling the aircraft the same way round from shot 1 to shot 6. It never swings back and never crosses over to the other side and returns.
- One main movement per shot: pull back, or circle, or dolly zoom. Not several at once.
- Between two neighbouring shots the view turns at most about 40 degrees around the aircraft and 15 degrees up or down. If a shot needs more, spread it over more scroll length or change its angle. The liked angle of shot 3 stays.
- During the projects: a very slow drift, about 10 to 15 degrees per project, always the same way. The aircraft does not have to change sides when text and picture do.
- While text is being read the view is almost still: ease in, hold, ease out. The horizon stays level except for the slight bank in shot 3.
- No overshoot, no sudden change of speed or direction. The flypast in shot 7 is the only fast move.
- Print azimuth, height and distance along the whole scroll and check: direction never reverses, no spike in turning speed. Add that to `scripts/check-flight-plan.mjs`.
## Chapter text fades in place (owner: text sliding up looks odd)
- **Hold longer (owner: it fades too fast when scrolling down).** Fully visible for at least one whole screen height of scroll (about 8 to 10 notches of a mouse wheel), then a slow fade over about 40% of a screen height. Fading in is quicker, so the text is there as soon as the shot settles. If a chapter is too short for that, give it more scroll length instead of a shorter hold. On a fast flick the text still fades over at least 0.4 s, never a sudden cut.
- On desktop with the live scene, chapter text no longer travels up with the scroll. It holds its place on screen, fades in when its shot settles, stays while the shot rests, and fades out before the camera moves on. At most a few pixels of drift.
- One text at a time: the old one is gone before the next one appears. Faded text cannot be clicked, but Tab still reaches links and shows them. Links to chapters land where the text is fully visible.
- Reduced motion, no WebGL and phones: normal page scroll, no fading.
## Lights
- Steady red left wingtip, green right wingtip, white tail; red beacon above and below, about once a second; short white strobe on both wingtips. Sprites, no real lights.

## Shot 3, cloud (the angle is liked, keep it)
- Entering: a bank of cloud swallows the picture for a moment, then thins. Leaving works the same way. Soft, no hard flash.
- Inside: thin wisps in front of the aircraft and past the camera, near ones larger, blurrier, faster. Faint vapour off the wingtips.
- The scratch-like light streaks are softened into mist or removed.

## Wingtip vapour through the whole flight (the owner likes it)
- The faint, thin line off the wingtips in shot 3 stays as it looks now and runs through the whole flight, from shortly after lift-off to the start of the final pass, on both wingtips. Same softness and thinness; it bends with the aircraft's movement and always flows.
- It must stay just visible against every sky: slightly darker than bright cloud, slightly lighter than dark or blue sky. Never a hard white line.
- In shot 7 it fades out as the four engine trails take over, with no jump and never both at full strength.
## Shot 4, project intro: a flight route
**Later decision by the owner: no line.** Route line, rings and progress line and the row of four names are removed. Only the headline and its sentence stay.

It is a lone headline that leads nowhere. The owner wants a better layout, with a line.
- Headline and sentence together, left aligned, in the calm lower part of the picture. Aircraft above, centred, with clear space. The dolly zoom stays.
- Under them one thin route line over the full content width with four waypoints: RecipeHub, MA6_Debt, VChibi, QueenFlight. Each is a small ring with the name in the display font and `shortRole` under it. The last segment is dashed: QueenFlight is unfinished, and keeps its label.
- The line draws itself from left to right with the scroll. Each waypoint is a real link that scrolls to its project, with visible hover and focus.
- The line carries on through the project screens as a slim progress line with the four rings, the current one filled, never crossing picture or text.
- Phones: names along a vertical line, no progress line. No cards, boxes or glass.

## Shot 5, project layout (owner: the flex layout is broken)
Seen at about 1870 px wide, look `d`: the text sits in the narrow centre column (`max-w-5xl`) while the picture bleeds to the screen edge through a negative margin. So the left third is empty, RecipeHub's picture runs under the bar, MA6_Debt's picture is flush with the left edge with its phone picture cut off, the title lies on the aircraft, and two projects share the screen.
- One shared container for text and picture, about `min(88rem, 100vw - 2 * 4rem)`, same margins left and right for every project. No negative margins, no bleeding. The route line and progress line use the same container.
- Grid of 12: text about 4, picture about 8, a real gap. Mirrored for every second project, with text and picture swapping places exactly.
- Picture and text are centred on the same horizontal axis. The picture is always whole: limit it by height too (about 68svh, aspect ratio kept). It never touches the bar or a screen edge. The phone picture overlaps a corner of the desktop one, fully visible, inside the container, covering nothing important.
- One project at a time: when one is centred, no part of the next or previous one shows. Give each screen enough scroll length, and hold it for a moment (sticky) before it leaves.
- The aircraft never passes behind the text. It flies in the free sky above or beside, or further away and smaller, and may pass partly behind the picture.
- Text: title, one sentence, role, stack, buttons, with clear steps in size and even spacing.
- QueenFlight has no picture: same container and text column, the aircraft takes the picture's place.
- Check at 1366x768, 1440x900, 1920x1080 and 2560x1440, each project centred: compare left and right margins in numbers.
## Shot 5, camera
- The tail view stays further away: the flat blue rudders look plain up close.

## Shot 7: speed of the pass (owner, corrected; wins over the timing in the two sections below)
Wanted: at top speed from the very first moment, then slower and slower for ever without stopping, like a limit in mathematics. No ease-in, no rise to a peak.
- One curve for the whole pass: `d(t) = d0 + k * ln(1 + t / tau)`, speed `k / (tau + t)`. Highest at t = 0, always falling, never zero, no end time.
- At t = 0 the aircraft is just behind the camera, out of sight, already at full speed. It bursts into the picture over the camera within about 0.3 s, still close to top speed. Shadow, tremble, stretched wisps and the slight widening of the lens hit at once with it, no slow build-up, and die away with the speed.
- Pick `k` and `tau` so that after 3 s the aircraft is about as large as in the resting picture now (roughly 7% of the screen width), and still visibly smaller 20 s and 60 s later. It must never look parked.
- One function of elapsed time in `flight-motion.ts`, no clamp and no switch to a standing state at the end.
- Smoke, haze and camera follow the same speed: dense and quick at first, then thin. Behind the aircraft new smoke keeps coming, less and less.
- Heave, sway and lights go on. The headline fades in about 2 s after the start.
- `scripts/check-flight-plan.mjs`: speed is highest at the start, falls strictly, and is above zero at 10, 60 and 300 s.
## Shot 7: the pass must feel real (owner: looks fake, trails ugly; wins over the poster section where they differ)
- Drop the flat ribbon trails. Build the smoke from many soft, overlapping puffs (instanced sprites, a few noise textures, random size, turn and age): born small behind each engine, growing, slowly rolling and drifting apart, lit from the sun's side with a cooler shaded side, thinning to nothing. Real gaps and uneven density. No straight edges, no visible sprite outlines, no repeats. If after an honest try they still look fake, leave them out and keep only a faint haze behind the engines: no trail is better than a fake one.
- Weight, about 4 s in all: (a) build-up: the picture darkens slightly as its shadow comes over, a light tremble starts; (b) the pass: the huge belly fills the frame from the top edge, close enough to see panel lines and turning propellers, lights sweeping by; the camera shakes briefly and tilts up a little to follow, late, like a person holding it; (c) release: the wake pulls the nearby cloud wisps along and swirls them, the shake dies out, the aircraft shrinks fast at first, then slowly, into the sun.
- Motion blur made cheaply: propellers become blurred discs at speed (in every shot), close wisps stretch along the direction of flight during the pass. No full-screen effect that breaks the speed budget.
- With reduced motion: none of this, the still stays.

## Always alive: nothing freezes when the scroll stops (every shot)
- Camera: a very small handheld drift, slow layered noise, never a visible loop, a fraction of a degree. Weaker while text is being read.
- Aircraft in the air: slow heave, slight roll and pitch like a heavy machine in air, propellers always turning, lights flashing.
- Clouds, wisps and mist keep flowing past, so it always feels as if it is flying. On the runway: idling propellers, light tremble of the body, drifting haze.
- Closing picture: cloud sea rolls slowly, light shifts softly, smoke keeps dissolving, aircraft keeps moving away.
- All of it by elapsed time, separate from the scroll. Pauses when the tab is hidden. Text never moves.
## Shot 7: the resting picture is a film poster
Now the trails look like opaque paint, run through the headline, and the sky is flat.
- Symmetrical. Horizon a little above the middle, a wide sea of cloud with soft relief below it.
- Sun low on the horizon, dead centre, wide soft glow: warm white in `d`, orange in `b`, moonlight in `a`, pale in `c`. The aircraft flies into it, a small dark silhouette with its lights, still slowly shrinking.
- The pass comes over the camera along the centre line; the four trails run from the top edge and converge on the aircraft.
- Trails thin and crisp only near the aircraft, then wider, soft-edged, translucent (60% at most), broken up by noise, tinted by the sun, slowly dissolving.
- Headline, line and button centred on the cloud sea in the lower half. Trails and text never overlap at any desktop size.
- Sky with a real gradient and a few thin high clouds, less saturated.
- Order: pass, camera settles, trails spread, headline fades in. Links usable at once.

Finish these, then report. Further ideas go into the next round. The aircraft's paint is a later task (`brief-repaint.md`).
