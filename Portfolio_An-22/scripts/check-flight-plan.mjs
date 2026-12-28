// node scripts/check-flight-plan.mjs
import assert from "node:assert/strict";
import { CAMERA_POSITION, LAST_CHAPTER, progressAt, shotAt, textOpacity, VIEWS } from "../src/components/flight/framing.ts";
import { frameDue, STILLS_STEP, tooSlow } from "../src/components/flight/frame-rate.ts";

// At the top of the page the picture is the parked one.
const parked = shotAt(0);
assert.deepEqual(parked.camera, CAMERA_POSITION);
assert.deepEqual(parked.wideAnchor, VIEWS.wide.anchor);
assert.deepEqual(parked.portraitAnchor, VIEWS.portrait.anchor);
for (const key of ["travel", "pitch", "altitude", "gearUp", "cloud", "above", "high", "away"]) assert.equal(parked[key], 0, key);
assert.equal(parked.drag, 1);

for (let p = 0; p <= LAST_CHAPTER; p += 0.01) {
  const shot = shotAt(p);
  if (shot.travel > 0.001) assert.ok(shot.drag < 0.01, `still turned while rolling at ${p}`);
  if (shot.gearUp > 0) assert.ok(shot.altitude > 0, `gear folding on the ground at ${p}`);
  if (p < 0.55) assert.equal(shot.altitude, 0, `airborne too early at ${p}`);
}
assert.equal(shotAt(1).gearUp, 1);
assert.ok(shotAt(2).cloud > 0.99 && shotAt(3).cloud < 0.01);

// Out of sight beside the pictures, back and not yet leaving at the project without one.
assert.deepEqual([3, 3.25, 3.5, 4].map((p) => shotAt(p).lift), [0, 150, 0, 0]);
assert.equal(shotAt(3.5).away, 0);

// A tall chapter (2) holds its shot; scroll past either end clamps.
const points = [{ scroll: 0, progress: 0 }, { scroll: 800, progress: 1 }, { scroll: 2000, progress: 1 }, { scroll: 2800, progress: 2 }];
assert.deepEqual([-5, 0, 400, 800, 1500, 2400, 9000].map((y) => progressAt(y, points)), [0, 0, 0.5, 1, 1, 1.5, 2]);
// Narrow screens: whole at rest, gone under the aircraft, fading in between.
for (const [rest, aspect] of [[0.62, 375 / 812], [0.5, 360 / 640]]) {
  assert.equal(textOpacity(rest, rest, aspect), 1);
  assert.equal(textOpacity(0.39, rest, aspect), 0);
  const half = textOpacity(0.46, rest, aspect);
  assert.ok(half > 0 && half < 1);
}
// Frame pacing: about 60 draws a second whatever the display, and a hitch never steps a device down.
for (const hz of [60, 90, 144, 240]) {
  let due = 0;
  let drawn = 0;
  for (let tick = 0; tick < hz * 10; tick++) {
    const next = frameDue((tick * 1000) / hz, due);
    if (next !== null) [due, drawn] = [next, drawn + 1];
  }
  assert.ok(Math.abs(drawn / 10 - 60) < 2, `${drawn / 10} fps at ${hz} Hz`);
}
const gaps = (ms, hitches = 0) => Array.from({ length: 100 }, (_, i) => (i < hitches ? 300 : ms));
assert.ok(!tooSlow(gaps(16.7, 8), 0), "hitches alone");
assert.ok(tooSlow(gaps(30), 0) && tooSlow(gaps(30), 1), "33 fps leaves the first two steps");
assert.ok(!tooSlow(gaps(45), STILLS_STEP - 1) && tooSlow(gaps(60), STILLS_STEP - 1), "3D is given up under 20 fps");

console.log("flight plan: ok");
