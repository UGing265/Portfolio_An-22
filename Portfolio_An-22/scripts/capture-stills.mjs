// node scripts/capture-stills.mjs [url] [looks]   (a running build; default http://localhost:3000 abcd)
// Renders every chapter's still picture from the live scene into public/images, with the installed Edge.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import sharp from "sharp";
import { LAST_SHOT } from "../src/components/flight/framing.ts";

const BASE = process.argv[2] ?? "http://localhost:3000";
const OUT = join(import.meta.dirname, "../public/images");
const MAX_BYTES = 40 * 1024;
const PORT = 9333;
// Name and shot (content/flight.ts) of each still. The flypast runs on time, so the last one is waited for.
const SCENES = [["runway", 0, 2000], ["takeoff", 1, 2000], ["cloud", 2, 2000], ["cruise", 3, 2000], ["away", LAST_SHOT, 10000]];
// The frames of flight/framing.ts VIEWS. CSS pixels times the scene's pixel ratio of 1.5 give the file's size.
const FRAMES = [
  { suffix: "", width: 1200, height: 900, file: [1800, 1350] },
  // On a narrow screen the aircraft is lost in the cloud at 2 and gone at the last shot, so those two are shot earlier.
  { suffix: "-portrait", width: 500, height: 1083, file: [750, 1624], shots: { cloud: 1.3, away: LAST_SHOT - 1 } },
];
const EDGE = [process.env.EDGE_PATH, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((path) => path && existsSync(path));

/** The page over its debugging socket: just enough of the DevTools protocol, no dependency. */
async function connect() {
  let target;
  for (let tries = 0; !target; tries++) {
    if (tries > 100) throw new Error("Edge did not open its debugging port");
    await sleep(100);
    const list = await fetch(`http://127.0.0.1:${PORT}/json/list`).then((r) => r.json(), () => []);
    target = list.find((item) => item.type === "page");
  }
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, fail) => ((socket.onopen = done), (socket.onerror = fail)));
  const waiting = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    waiting.get(message.id)?.(message);
    waiting.delete(message.id);
  };
  const send = (method, params = {}) =>
    new Promise((done, fail) => {
      waiting.set(++id, ({ result, error }) => (error ? fail(new Error(`${method}: ${error.message}`)) : done(result)));
      socket.send(JSON.stringify({ id, method, params }));
    });
  const run = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result.value;
  return { send, run, close: () => socket.close() };
}

async function until({ send, run }, expression, what) {
  for (let tries = 0; tries < 300; tries++) {
    if (await run(expression)) return;
    // Edge may put a tab of its own in front at any moment, and a hidden page draws nothing.
    if (await run("document.hidden")) await send("Page.bringToFront");
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${what}`);
}

/** The best quality that stays within the size limit. */
async function save(png, path, [width, height]) {
  for (let quality = 82; ; quality -= 6) {
    const webp = await sharp(png).resize(width, height).webp({ quality, effort: 6 }).toBuffer();
    if (webp.length > MAX_BYTES && quality > 30) continue;
    writeFileSync(path, webp);
    return `${(webp.length / 1024).toFixed(1)} KB at quality ${quality}`;
  }
}

if (!EDGE) throw new Error("Edge not found: set EDGE_PATH");
const profile = mkdtempSync(join(tmpdir(), "stills-"));
const edge = spawn(EDGE, ["--headless=new", "--use-angle=d3d11", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--no-default-browser-check", "--disable-extensions", "--disable-sync", "about:blank"], { stdio: "ignore" });
let page;
try {
  page = await connect();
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
  await send("Browser.close").catch(() => {});
} finally {
  page?.close();
  edge.kill();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
