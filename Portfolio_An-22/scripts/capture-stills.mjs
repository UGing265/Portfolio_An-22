// node scripts/capture-stills.mjs [url] [looks]   (a running build; default http://localhost:3000 abcd)
// Renders every chapter's still picture from the live scene into public/images, with the installed Edge.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import sharp from "sharp";
import { LAST_SHOT } from "../src/components/flight/framing.ts";
import { until, withEdge } from "./edge.mjs";

const BASE = process.argv[2] ?? "http://localhost:3000";
const OUT = join(import.meta.dirname, "../public/images");
const MAX_BYTES = 40 * 1024;
// Name and shot (content/flight.ts) of each still. The flypast runs on time, so the last one is waited for.
const SCENES = [["runway", 0, 2000], ["takeoff", 1, 2000], ["cloud", 2, 2000], ["cruise", 3, 2000], ["away", LAST_SHOT, 10000]];
// The frames of flight/framing.ts VIEWS. CSS pixels times the scene's pixel ratio of 1.5 give the file's size.
const FRAMES = [
  { suffix: "", width: 1200, height: 900, file: [1800, 1350] },
  // On a narrow screen the aircraft is lost in the cloud at 2 and gone at the last shot, so those two are shot earlier.
  { suffix: "-portrait", width: 500, height: 1083, file: [750, 1624], shots: { cloud: 1.3, away: LAST_SHOT - 1 } },
];

/** The best quality that stays within the size limit. */
async function save(png, path, [width, height]) {
  for (let quality = 82; ; quality -= 6) {
    const webp = await sharp(png).resize(width, height).webp({ quality, effort: 6 }).toBuffer();
    if (webp.length > MAX_BYTES && quality > 30) continue;
    writeFileSync(path, webp);
    return `${(webp.length / 1024).toFixed(1)} KB at quality ${quality}`;
  }
}

await withEdge(async (page) => {
  const { send, run } = page;
  for (const look of process.argv[3] ?? "abcd") {
    for (const { suffix, width, height, file, shots } of FRAMES) {
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1.5, mobile: false });
      await send("Page.navigate", { url: `${BASE}/?look=${look}` });
      await until(page, `location.search === "?look=${look}" && !!document.querySelector("[data-live]")`, `the live scene (look ${look})`);
      // Only the canvas: no text, bar, darkening or vignette. The stills get the last two from CSS.
      await run(`document.head.insertAdjacentHTML("beforeend", "<style>body * { visibility: hidden !important } canvas { visibility: visible !important }</style>")`);
      for (const [scene, shot, settle] of SCENES) {
        await run(`window.scrollTo({ top: document.querySelector('main [data-progress="${shots?.[scene] ?? shot}"]').getBoundingClientRect().top + scrollY - 64, behavior: "instant" })`);
        await sleep(settle); // the scene eases to the scroll position
        if (!(await run(`!!document.querySelector("[data-live]")`))) throw new Error("The scene gave way to stills: the machine is too busy");
        const { data } = await send("Page.captureScreenshot", { format: "png" });
        const name = `an-22-${look}-${scene}${suffix}.webp`;
        console.log(name, await save(Buffer.from(data, "base64"), join(OUT, name), file));
      }
    }
  }
});
