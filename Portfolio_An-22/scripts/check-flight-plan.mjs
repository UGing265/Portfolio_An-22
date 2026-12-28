// node scripts/check-flight-plan.mjs
import assert from "node:assert/strict";
import { CAMERA_POSITION, LAST_CHAPTER, progressAt, shotAt, textOpacity, VIEWS } from "../src/components/flight/framing.ts";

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
console.log("flight plan: ok");
