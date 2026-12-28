// node scripts/capture-share.mjs [url] [look]   (a running build; default http://localhost:3000 b)
// Takes the share picture, public/images/share.jpg, from the live scene with the name on it, with the installed Edge.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import sharp from "sharp";
import { until, withEdge } from "./edge.mjs";

const BASE = process.argv[2] ?? "http://localhost:3000";
const LOOK = process.argv[3] ?? "b";
const OUT = join(import.meta.dirname, "../public/images/share.jpg");
const MAX_BYTES = 300 * 1024;
// The shot of content/flight.ts the aircraft is cruising in.
const SHOT = 3;
const overlay = `
  <style>body * { visibility: hidden !important } canvas, #share, #share * { visibility: visible !important }
    #share { position: fixed; left: 64px; bottom: 56px; z-index: 99; color: #E9EDF1; text-shadow: 0 2px 24px rgba(11,17,28,.85) }
    #share b { display: block; font: 700 132px/1.05 var(--font-saira) }
    #share span { display: block; font: 600 34px/1.4 var(--font-be-vietnam) }</style>`;

await withEdge(async (page) => {
  const { send, run } = page;
  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${BASE}/?look=${LOOK}` });
  await until(page, `location.search === "?look=${LOOK}" && !!document.querySelector("[data-live]")`, "the live scene");
  await run(`document.head.insertAdjacentHTML("beforeend", ${JSON.stringify(overlay)});
    document.body.insertAdjacentHTML("beforeend", "<div id='share'><b>SHIRORU</b><span>Từ số 0</span></div>")`);
  await run(`window.scrollTo({ top: document.querySelector('main [data-progress="${SHOT}"]').getBoundingClientRect().top + scrollY - 64, behavior: "instant" })`);
  await sleep(3000);
  if (!(await run(`!!document.querySelector("[data-live]")`))) throw new Error("The scene gave way to stills: the machine is too busy");
  const png = Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64");
  for (let quality = 86; ; quality -= 8) {
    const jpg = await sharp(png).resize(1200, 630).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (jpg.length > MAX_BYTES && quality > 30) continue;
    writeFileSync(OUT, jpg);
    console.log(`share.jpg ${(jpg.length / 1024).toFixed(1)} KB at quality ${quality}`);
    break;
  }
});
