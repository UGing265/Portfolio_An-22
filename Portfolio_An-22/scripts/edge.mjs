// Drives the installed Edge over the DevTools protocol, for the capture scripts.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const PORT = 9333;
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

export async function until({ send, run }, expression, what) {
  for (let tries = 0; tries < 300; tries++) {
    if (await run(expression)) return;
    // Edge may put a tab of its own in front at any moment, and a hidden page draws nothing.
    if (await run("document.hidden")) await send("Page.bringToFront");
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${what}`);
}

/** Runs `work` with a page of a throwaway headless Edge, then closes both. */
export async function withEdge(work) {
  if (!EDGE) throw new Error("Edge not found: set EDGE_PATH");
  const profile = mkdtempSync(join(tmpdir(), "capture-"));
  const edge = spawn(EDGE, ["--headless=new", "--use-angle=d3d11", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--no-default-browser-check", "--disable-extensions", "--disable-sync", "about:blank"], { stdio: "ignore" });
  let page;
  try {
    page = await connect();
    await work(page);
    await page.send("Browser.close").catch(() => {});
  } finally {
    page?.close();
    edge.kill();
    await sleep(500);
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
