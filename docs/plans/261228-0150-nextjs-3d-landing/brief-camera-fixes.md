# Brief: fixes to the camera draft, then the cargo hold

Checked by the orchestrator on the production build, look `d`, 1440x900. The draft is much better. The 58 degree take-off turns are accepted. No commit, no push.

## A. Fix first

1. **Bug, missed in the last report:** the browser console shows `THREE.WebGLProgram: Shader Error ... MeshBasicMaterial ... 'normal' : undeclared identifier`. The rim-light patch in `an-22-model.tsx` (`onBeforeCompile`, about line 28) is also applied to the propeller blur discs, whose `MeshBasicMaterial` has no `normal`. So the discs never draw and the blades look frozen. Patch lit materials only. Then check that blurred propellers really show at speed, and that the console has no errors from top to bottom of the page. Look at the console in every later check too.
2. Pass, shot 7: the first frames must show the aircraft huge, filling the top of the picture right over the camera, for about a second before it pulls away. Prove it with frames every 0.2 s through the pass.
3. Smoke: four separate streams stay readable near the aircraft for longer, and the late plume is thinner and more transparent, so it reads as haze and not as one white fan.
4. Vignette: the grey oval corners are plain to see on the white cloud. Much weaker on bright pictures.
5. Look `d`, runway and take-off: the sky is nearly navy and the grass nearly black, so noon looks like dusk. Brighter, natural daylight there; the text must stay readable.

## B. Then `brief-cargo-hold.md`, order step 1 only

Entry through the tail ramp, hold, four crates, camera path, exit. Stop there and report with screenshots.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT, and evidence for each point.
