// node scripts/check-look-hours.mjs
import assert from "node:assert/strict";
import { lookForHour } from "../src/components/flight/look-hours.ts";

// Hours 0 to 23, written out: a = night, c = early mist, d = day, b = evening.
const expected = "aaaaaccddddddddddbbaaaaa";
assert.equal(expected.length, 24);
assert.equal(Array.from({ length: 24 }, (_, hour) => lookForHour(hour)).join(""), expected);
console.log("lookForHour: 24 hours match the table");
