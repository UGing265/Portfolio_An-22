// node scripts/check-flight-plan.mjs
import assert from "node:assert/strict";
import { engineAt, flypast, glide, passX, progressAt, textOpacity } from "../src/components/flight/flight-motion.ts";
import { CAMERA_POSITION, FIRST_PROJECT, LAST_PROJECT, LAST_SHOT, MOTION, shotAt } from "../src/components/flight/framing.ts";
import { CRATES, HOLD, inHold } from "../src/components/flight/cargo.ts";
import { projects } from "../src/content/projects.ts";
import { frameDue, STILLS_STEP, tooSlow } from "../src/components/flight/frame-rate.ts";

// At the top: parked, nose close; the drag still works.
const parked = shotAt(0);
for (const key of ["travel", "pitch", "altitude", "gearUp", "cloud", "above", "high", "dim", "quiet"]) assert.equal(parked[key], 0, key);
assert.equal(parked.drag, 1);
// Pulled back to the whole aircraft, it is the parked camera.
shotAt(0.4).camera.forEach((value, axis) => assert.ok(Math.abs(value - CAMERA_POSITION[axis]) < 1.5, `parked camera ${axis}`));

const minus = (a, b) => a.map((value, i) => value - b[i]);
const length = (a) => Math.hypot(...a);
const unit = (a) => a.map((value) => value / length(a));
const angle = (a, b) => Math.acos(Math.min(1, unit(a).reduce((sum, value, i) => sum + value * unit(b)[i], 0)));
const view = (shot) => minus(shot.target, shot.camera);

for (const calm of [false, true]) {
  for (let i = 0; i <= LAST_SHOT * 1000; i++) {
    const p = i / 1000;
    const shot = shotAt(p, calm);
    if (shot.travel > 0.001) assert.ok(shot.drag < 0.01, `still turned while rolling at ${p}`);
    if (shot.gearUp > 0) assert.ok(shot.altitude > 0, `gear folding on the ground at ${p}`);
    if (p <= 0.55) assert.equal(shot.travel, 0, `rolling while it should stand at ${p}`);
    if (p < 0.55) assert.equal(shot.altitude, 0, `airborne too early at ${p}`);
    assert.ok(shot.camera[1] > -6.93 - shot.altitude + 0.5, `camera under the ground at ${p}`);
    if (shot.visible && p < LAST_PROJECT + 0.5) assert.ok(length(minus(shot.camera, shot.craft)) > 55, `camera in the aircraft at ${p}`);
    if (i === 0) continue;
    // A thousandth of a chapter is a few pixels of scroll: nothing may jump.
    const before = shotAt(p - 0.001, calm);
    assert.ok(length(minus(shot.camera, before.camera)) < 2, `camera jumps at ${p}`);
    assert.ok(angle(view(shot), view(before)) < 0.02, `view jumps at ${p}`);
    assert.ok(Math.abs(shot.lens - before.lens) < 0.01, `lens jumps at ${p}`);
    if (shot.visible && before.visible) assert.ok(length(minus(shot.craft, before.craft)) < 8, `aircraft jumps at ${p}`);
  }
}
assert.equal(shotAt(1).gearUp, 1);
assert.ok(shotAt(2).cloud > 0.99 && shotAt(3).cloud < 0.01);

// The dolly zoom: the camera closes in, the lens widens, nose to tail keeps its size on screen.
const onScreen = (shot, point) => {
  const forward = unit(view(shot));
  const right = unit([-forward[2], 0, forward[0]]);
  const to = minus(point, shot.camera);
  return to.reduce((sum, value, i) => sum + value * right[i], 0) / to.reduce((sum, value, i) => sum + value * forward[i], 0) / shot.lens;
};
const sizeAt = (p) => Math.abs(onScreen(shotAt(p), [28.7, 0, 0]) - onScreen(shotAt(p), [-28.9, 0, 0]));
for (let p = 3; p <= 3.6; p += 0.01) assert.ok(Math.abs(sizeAt(p) / sizeAt(3) - 1) < 0.05, `size changes at ${p}: ${sizeAt(p) / sizeAt(3)}`);
assert.ok(shotAt(3.6).lens > shotAt(3).lens * 2.5);

// The flypast comes from behind the camera on the centre line and ends far ahead of it, the view level.
const quiet = shotAt(MOTION.pass.at);
assert.equal(quiet.visible, false);
const { seconds } = MOTION.pass;
let before = quiet;
for (let s = 0.005; s <= seconds; s += 0.005) {
  const shot = flypast(quiet, s, 0);
  assert.ok(angle(view(shot), view(before)) < 0.03, `view jumps in the flypast at ${s}`);
  assert.ok(length(minus(shot.craft, shot.camera)) > 20, `aircraft hits the camera at ${s}`);
  assert.ok(shot.craft[0] > before.craft[0] || s < 0.01, `aircraft flies backwards at ${s}`);
  before = shot;
}
assert.ok(passX(0) < before.camera[0] - 10 && before.craft[0] > 600, "from behind to far ahead");
assert.ok(Math.abs(view(before)[1]) < 0.1 && Math.abs(view(before)[2]) < 1e-3, "ends level, on the centre line");
// At top speed from the first moment, then strictly slower for ever without stopping.
const speed = (s) => (passX(s + 1e-4) - passX(s)) / 1e-4;
for (let s = 0.01; s <= 300; s += 0.01) assert.ok(speed(s) < speed(s - 0.01), `speed rises at ${s}`);
for (const s of [10, 60, 300]) assert.ok(speed(s) > 0, `parked at ${s}`);
assert.ok(passX(0.3) > 100, "over the camera and in the picture within 0.3 s");
// The wingspan's share of the screen width, after 3 s and much later.
const width = (s) => 64 / (2 * quiet.lens * passX(s));
assert.ok(Math.abs(width(3) - 0.07) < 0.01, `size after 3 s: ${width(3)}`);
assert.ok(width(20) < width(3) * 0.6 && width(60) < width(20) * 0.85, "still shrinking");
assert.ok(passX(600) < 7000, "stays within the camera's reach");

// The camera path: round the aircraft one way only, no spike in turning speed, still while text is read.
const orbit = (p) => {
  const shot = shotAt(p);
  const [x, y, z] = minus(shot.camera, shot.target);
  return { azimuth: Math.atan2(z, -x) * 180 / Math.PI, height: Math.asin(y / length([x, y, z])) * 180 / Math.PI, distance: length([x, y, z]) };
};
console.log("    p  azimuth  height  distance");
for (let p = 0; p <= LAST_SHOT; p += 0.5) {
  const { azimuth, height, distance } = orbit(p);
  console.log(`${p.toFixed(1).padStart(5)} ${azimuth.toFixed(0).padStart(8)} ${height.toFixed(0).padStart(7)} ${distance.toFixed(0).padStart(9)}`);
}
const turn = (p) => ((orbit(p).azimuth - orbit(p - 0.001).azimuth + 540) % 360) - 180;
for (let p = 0.001; p <= LAST_SHOT; p += 0.001) {
  const step = turn(p);
  assert.ok(step > -1e-6, `turns back at ${p}: ${step}`);
  // Degrees per thousandth of a chapter. The take-off has the most to turn, and the most scroll.
  assert.ok(step < 0.37, `turns too fast at ${p}: ${step}`);
  assert.ok(Math.abs(step - turn(p - 0.001)) < 0.01 || p < 0.002, `speed jumps at ${p}`);
}
// From one shot to the next the view turns 40 degrees at most. The take-off and the turn into the cloud take
// about 58 each, spread over the longest scroll, so that the opening can stay on the nose.
const shots = [0, 1, 2, 3, FIRST_PROJECT, LAST_PROJECT, LAST_PROJECT + 0.5, LAST_PROJECT + 1.3];
shots.slice(1).forEach((p, i) => {
  const around = ((orbit(p).azimuth - orbit(shots[i]).azimuth + 540) % 360) - 180;
  // The projects are one shot: a drift of its own.
  assert.ok(around <= (p <= 2 ? 59 : p === LAST_PROJECT ? 46 : 40.01), `${around} degrees from ${shots[i]} to ${p}`);
  assert.ok(Math.abs(orbit(p).height - orbit(shots[i]).height) <= 15.01, `up or down too far from ${shots[i]} to ${p}`);
});
for (const p of [1, 2, 3, LAST_PROJECT + 1.3]) assert.ok(Math.abs(turn(p + 0.001)) < 0.002, `still turning at the resting point ${p}`);

// Engines: all still at first, one after another, all running within 8 s.
assert.deepEqual([0, 1, 2, 3].map((i) => engineAt(0, i)), [0, 0, 0, 0]);
assert.ok(engineAt(2, 0) > engineAt(2, 1) && engineAt(2, 2) === 0);
assert.ok([0, 1, 2, 3].every((i) => engineAt(8, i) === 1) && engineAt(6, 3) < 1);
// A flick of the wheel glides at the top speed, and still arrives soon.
assert.ok(glide(2, 3, 0.1) - 2 <= MOTION.top * 0.1 * MOTION.far + 1e-9);
for (const jump of [1, LAST_SHOT]) {
  let p = 0;
  let seconds = 0;
  while (Math.abs(jump - p) > 0.05) [p, seconds] = [glide(p, jump, 1 / 60), seconds + 1 / 60];
  assert.ok(seconds < 3.5, `${jump} chapters take ${seconds} s`);
}

// The cloud swallows the picture going in and coming out, and is gone at rest.
assert.ok(shotAt(1.54).veil > 0.99 && shotAt(2.59).veil > 0.99);
for (const rest of [0, 1, 2, 3, FIRST_PROJECT, LAST_SHOT]) assert.ok(shotAt(rest).veil < 0.01, `veiled at rest ${rest}`);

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

// The hold: each project rests inside it, every swap with the outside is fully covered, phones never enter.
const at = (p, narrow = false) => inHold(shotAt(p, narrow), p, 0, narrow);
assert.equal(CRATES.length, projects.length);
projects.forEach((_, i) => {
  const p = FIRST_PROJECT + i;
  assert.ok(at(p).inside && at(p).hatch < 0.01, `project at ${p} is not in the open hold`);
  assert.ok(Math.abs(at(p).camera[0] - CRATES[i].x - 20) < 0.1 && CRATES[i].x > HOLD.from + 20, `crate ${i} has no stop of its own`);
  if (i) assert.ok(CRATES[i - 1].x - CRATES[i].x > 5, `crates ${i - 1} and ${i} overlap`);
});
for (let p = 3; p < LAST_PROJECT + 0.8; p += 0.001) {
  if (at(p).inside !== at(p + 0.001).inside) assert.ok(at(p).hatch > 0.98, `bare cut at ${p}`);
  else assert.ok(Math.hypot(...at(p).camera.map((v, i) => v - at(p + 0.001).camera[i])) < 2 || at(p).hatch > 0.5, `hold camera jumps at ${p}`);
  assert.equal(at(p, true).inside, false);
}

console.log("flight plan: ok");
