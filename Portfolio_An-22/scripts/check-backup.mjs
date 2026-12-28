// Backs up a stand-in, restores into an empty one and compares byte for byte, then the ways it can go wrong.
// The scripts run from a copy of backup/ alone in a temporary folder, as they will in the private repository.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { backupStandIn, OTHER, OWNER, seedSamples } from "./backup-stand-in.mjs";

const scripts = fileURLToPath(new URL("../../backup/", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "backup-check-"));
const [source, target] = [await backupStandIn(), await backupStandIn()];
const repo = (name) => join(work, name);
for (const name of ["a", "b"]) for (const file of ["api.mjs", "backup.mjs", "restore.mjs"]) cpSync(join(scripts, file), join(repo(name), file));

const output = [];
function node(folder, script, server, { user = OWNER, args = [] } = {}) {
  const env = { ...process.env, SUPABASE_URL: server.url, SUPABASE_PUBLISHABLE_KEY: "khoa-gia", OWNER_EMAIL: user.email, OWNER_PASSWORD: user.password };
  return new Promise((done) =>
    execFile(process.execPath, [join(repo(folder), script), ...args], { env, timeout: 60_000 }, (error, stdout, stderr) => {
      output.push(stdout, stderr);
      done({ code: error ? (error.code ?? 1) : 0, text: stdout + stderr });
    }),
  );
}
const passes = async (...run) => {
  const result = await node(...run);
  assert.equal(result.code, 0, result.text);
};
async function fails(message, ...run) {
  const result = await node(...run);
  assert.equal(result.code, 1, result.text);
  assert.match(result.text, message);
}
/** Every file under a folder's data/, by path, as bytes. */
function snapshot(folder) {
  const root = join(repo(folder), "data");
  const paths = readdirSync(root, { recursive: true }).map((path) => join(root, path)).filter((path) => statSync(path).isFile());
  return Object.fromEntries(paths.sort().map((path) => [relative(root, path).replaceAll("\\", "/"), readFileSync(path).toString("base64")]));
}
const everything = async (server) =>
  JSON.stringify([await Promise.all(["public.topics", "public.posts", "public.media", "storage.objects"].map(async (table) => (await server.db.query(`select * from ${table} order by 1`)).rows)), [...server.files.keys()].sort()]);

await seedSamples(source);

// What a guest may see of the original. The restore target may never show more than this, at any moment.
const guestView = (server) =>
  server.as(null, async (tx) => [
    ...(await tx.query("select id::text as v from public.posts")).rows,
    ...(await tx.query("select id::text as v from public.media")).rows,
    ...(await tx.query("select name as v from storage.objects")).rows,
  ].map((row) => row.v));
const allowed = new Set(await guestView(source));
let leaked = false;
target.hooks.wrote = async () => (leaked ||= (await guestView(target)).some((value) => !allowed.has(value)));

/** Drops the connection on the nth request that matches, and on every one after it. */
function cutAt(server, n, match) {
  let seen = 0;
  server.hooks.cut = (method, url) => match(method, url) && ++seen >= n;
}
const writes = (method, url) => method !== "GET" && !url.startsWith("/auth/");

async function roundTrip() {
  cpSync(join(repo("a"), "data"), join(repo("b"), "data"), { recursive: true });
  await passes("b", "restore.mjs", target);
}
async function sameAsSource() {
  await passes("b", "backup.mjs", target);
  assert.deepEqual(snapshot("b"), snapshot("a"));
  assert.equal(leaked, false, "something private was visible to a guest");
}

const cases = {
  async "backup, restore into an empty project, identical byte for byte"() {
    await passes("a", "backup.mjs", source);
    assert.equal(Object.keys(snapshot("a")).length, 3 + 8);
    const before = await everything(source);
    await roundTrip();
    await sameAsSource();
    assert.equal(await everything(source), before);
  },
  async "restore into a project that has posts is refused and writes nothing"() {
    const before = await everything(target);
    await fails(/đã có bài/, "b", "restore.mjs", target);
    await fails(/không còn gì để khôi phục/, "a", "restore.mjs", source);
    assert.equal(await everything(target), before);
  },
  async "restore stopped at every write, then run again"() {
    for (let n = 1; ; n += 1) {
      await target.reset();
      rmSync(join(repo("b"), "data"), { recursive: true, force: true });
      cpSync(join(repo("a"), "data"), join(repo("b"), "data"), { recursive: true });
      cutAt(target, n, writes);
      const first = await node("b", "restore.mjs", target);
      target.hooks.cut = null;
      if (first.code === 0) {
        assert.ok(n > 10, `only ${n - 1} writes were interrupted`);
        return;
      }
      await passes("b", "restore.mjs", target);
      await sameAsSource();
    }
  },
  async "a half done restore is not backed up, nor resumed with another backup or over a new post"() {
    await target.reset();
    cutAt(target, 1, (method, url) => writes(method, url) && url.startsWith("/storage/"));
    assert.equal((await node("b", "restore.mjs", target)).code, 1);
    target.hooks.cut = null;
    await fails(/khôi phục dở/, "b", "backup.mjs", target);
    await target.db.exec("insert into public.posts (topic_id, slug, title, kind) select id, 'moi', 't', 'article' from public.topics limit 1");
    await fails(/đã có bài/, "b", "restore.mjs", target);
  },
  async "wrong password and a signed-in non-admin fail, the last copy stays"() {
    const [copy, database] = [snapshot("a"), await everything(source)];
    await fails(/Đăng nhập thất bại.*invalid_credentials/, "a", "backup.mjs", source, { user: { ...OWNER, password: "sai-SECRET" } });
    await fails(/không phải chủ trang/, "a", "backup.mjs", source, { user: OTHER });
    await target.reset();
    const empty = await everything(target);
    await fails(/không phải chủ trang/, "b", "restore.mjs", target, { user: OTHER });
    assert.deepEqual(snapshot("a"), copy);
    assert.equal(await everything(source), database);
    assert.equal(await everything(target), empty);
  },
  async "missing picture, failed request and broken connection fail, the last copy stays"() {
    const copy = snapshot("a");
    const bytes = source.files.get("kin-private.webp");
    source.files.delete("kin-private.webp");
    await fails(/Yêu cầu thất bại.*kin-private\.webp/, "a", "backup.mjs", source);
    source.files.set("kin-private.webp", bytes);
    await source.db.exec("alter table public.media rename to media_gone");
    await fails(/Yêu cầu thất bại: GET \/rest\/v1\/media/, "a", "backup.mjs", source);
    await source.db.exec("alter table public.media_gone rename to media");
    cutAt(source, 3, (method, url) => url.startsWith("/storage/"));
    await fails(/Mất kết nối/, "a", "backup.mjs", source);
    source.hooks.cut = null;
    assert.deepEqual(snapshot("a"), copy);
    assert.equal(existsSync(join(repo("a"), "data.tmp")), false);
  },
  async "more than 1000 rows are all read and restored"() {
    await source.db.exec(`
      insert into public.posts (topic_id, slug, title, kind) select t.id, 'n-' || n, 't', 'diary' from generate_series(1, 2100) n, public.topics t where t.slug = 'se';
      insert into public.media (kind, youtube_id) select 'youtube', 'abcdefghijk' from generate_series(1, 1001);`);
    await passes("a", "backup.mjs", source);
    const rows = (name) => JSON.parse(readFileSync(join(repo("a"), "data", `${name}.json`), "utf8"));
    assert.equal(rows("posts").length, 2104);
    assert.equal(rows("media").length, 1010);
    await target.reset();
    rmSync(join(repo("b"), "data"), { recursive: true, force: true });
    await roundTrip();
    await sameAsSource();
  },
  async "a post hidden while the backup reads fails it, the last copy stays"() {
    const copy = snapshot("a");
    let hidden;
    source.hooks.cut = (method, url) => {
      if (url.startsWith("/rest/v1/media")) hidden ??= source.db.exec("update public.posts set visibility = 'private' where slug = 'mo'");
      return false;
    };
    await fails(/Dữ liệu đổi/, "a", "backup.mjs", source);
    await hidden;
    assert.deepEqual(snapshot("a"), copy);
    await source.db.exec("update public.posts set visibility = 'public' where slug = 'mo'");
  },
  async "all posts gone stops the backup until it is allowed"() {
    const copy = snapshot("a");
    await source.db.exec("delete from public.posts");
    await fails(/--allow-empty/, "a", "backup.mjs", source);
    assert.deepEqual(snapshot("a"), copy);
    await passes("a", "backup.mjs", source, { args: ["--allow-empty"] });
    assert.equal(snapshot("a")["posts.json"], Buffer.from("[]\n").toString("base64"));
  },
  async "no password, token or post text was printed"() {
    assert.doesNotMatch(output.join(""), /SECRET|mat-khau|token-[0-9a-f]|khoa-gia/);
  },
};

let failed = false;
for (const [name, check] of Object.entries(cases)) {
  try {
    await check();
    console.log(`ok    ${name}`);
  } catch (error) {
    failed = true;
    console.log(`FAIL  ${name}: ${error.message.split("\n").slice(0, 12).join("\n      ")}`);
  } finally {
    source.hooks.cut = target.hooks.cut = null;
  }
}
await source.close();
await target.close();
rmSync(work, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
