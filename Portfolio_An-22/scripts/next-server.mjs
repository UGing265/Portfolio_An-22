// Starts the production build on a free port, pointed at the given database settings.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

const freePort = () =>
  new Promise((done) => {
    const probe = createServer().listen(0, () => {
      const { port } = probe.address();
      probe.close(() => done(port));
    });
  });

export async function nextServer(url, key) {
  if (!existsSync(`${root}/.next/BUILD_ID`)) throw new Error("No production build: run npm run build first.");
  const port = await freePort();
  // Set even when empty: variables that exist win over .env.local.
  const env = { ...process.env, NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key };
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { cwd: root, env, stdio: "ignore" });
  const stop = () => child.kill();
  const origin = `http://localhost:${port}`;
  for (let attempt = 0; attempt < 150 && child.exitCode === null; attempt++) {
    if (await fetch(`${origin}/projects`).then((r) => r.ok, () => false)) return { origin, stop };
    await new Promise((done) => setTimeout(done, 200));
  }
  stop();
  throw new Error("next start did not answer");
}
