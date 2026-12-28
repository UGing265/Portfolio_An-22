// Runs the built reading pages against a stand-in database. Run `npm run build` first.
import assert from "node:assert/strict";
import { nextServer } from "./next-server.mjs";
import { sample, standIn } from "./reading-stand-in.mjs";

const UNAVAILABLE = "Chưa tải được nội dung";
const database = await standIn();
const servers = [];
let failed = false;

/** The page as a reader sees it: without scripts and React's comment markers. */
async function get(path, server = servers[0]) {
  const started = Date.now();
  const response = await fetch(server.origin + path, { signal: AbortSignal.timeout(20000) });
  const raw = await response.text();
  const html = raw.replace(/<script\b[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, "");
  return { status: response.status, raw, html, main: html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "", ms: Date.now() - started };
}

const has = (html, ...parts) => parts.forEach((part) => assert.ok(html.includes(part), `missing ${part}`));
const lacks = (html, ...parts) => parts.forEach((part) => assert.ok(!html.includes(part), `should not contain ${part}`));
const slugs = (html) => [...html.matchAll(/href="\/posts\/([a-z0-9-]+)"/g)].map((match) => match[1]);

async function check(name, work) {
  database.state.mode = "ok";
  database.state.data = sample();
  database.state.requests = [];
  try {
    await work();
    console.log(`ok    ${name}`);
  } catch (error) {
    failed = true;
    console.log(`FAIL  ${name}: ${error.message.split("\n").slice(0, 4).join(" ")}`);
  }
}

try {
  servers.push(await nextServer(database.url, "test-key"));
  servers.push(await nextServer("", ""));
  await get("/posts");
  if (!database.state.requests.length) throw new Error("The build ignores the settings given at run time: it is reading another database.");

  await check("list: newest first, no content fetched", async () => {
    const page = await get("/posts");
    assert.equal(page.status, 200);
    assert.deepEqual(slugs(page.main), ["bai-day-du", "nhat-ky-mau", "bai-rong", "bai-hong"]);
    has(page.main, "Tóm tắt giả của bai-day-du.", "Kỹ thuật phần mềm", "Bài viết", "Nhật ký", "20 tháng 1, 2026");
    const asked = database.state.requests.filter(({ url }) => url.pathname === "/rest/v1/posts");
    assert.ok(asked.length, "the stand-in was not asked");
    for (const { url, key } of asked) {
      assert.ok(!url.searchParams.get("select").includes("content"));
      assert.equal(key, "test-key");
    }
  });

  await check("topic filters and unknown topic", async () => {
    for (const [topic, expected] of [["se", ["bai-day-du", "bai-rong", "bai-hong"]], ["doi-song", ["nhat-ky-mau"]], ["tieng-anh", []]]) {
      const page = await get(`/posts?topic=${topic}`);
      assert.deepEqual(slugs(page.main), expected, topic);
      assert.match(page.main, new RegExp(`aria-current="page"[^>]*href="/posts\\?topic=${topic}"`));
    }
    has((await get("/posts?topic=tieng-anh")).main, "Chủ đề này chưa có bài nào.");
    for (const query of ["khong-co", "", "se&topic=se"]) assert.equal((await get(`/posts?topic=${query}`)).status, 404, query);
  });

  await check("full post: every node and mark, safe links, unknown nodes", async () => {
    const page = await get("/posts/bai-day-du");
    assert.equal(page.status, 200);
    has(page.html, "<title>MẪU bai-day-du - SHIRORU</title>", 'content="Tóm tắt giả của bai-day-du."');
    has(page.main, "<h2", "<h3", "<strong>đậm</strong>", "<em>nghiêng</em>", "<s>gạch</s>", ">mã</code>", "<br/>", "<ul", "<ol", "<li", "<blockquote", "<pre", "const mau", "<hr", "chữ trong khối lạ", "MẪU chú thích ảnh", "MẪU chú thích video", "Phát video: ");
    assert.match(page.main, /href="https:\/\/example\.com\/a" rel="noopener noreferrer"/);
    has(page.main, 'href="mailto:a@example.com"', 'href="/projects"', "xau-js", "xau-data", "xau-hai-gach", "xau-tab");
    lacks(page.main, 'href="javascript', 'href="data:', "evil.example", "youtube.com", "youtube-nocookie", "ytimg", "<iframe");
    assert.equal(page.main.match(/<img /g).length, 1);
    assert.match(page.main, /<img src="[^"]*\/object\/sign\/media\/mau\/anh\.svg\?token=t" alt="MẪU chú thích ảnh" loading="lazy"/);
    lacks(page.html, 'rel="preload" as="image"');
  });

  await check("empty and broken content", async () => {
    for (const slug of ["bai-rong", "bai-hong"]) assert.equal((await get(`/posts/${slug}`)).status, 200, slug);
    has((await get("/posts/bai-hong")).main, "còn đọc được");
  });

  await check("hidden and missing posts are the same 404, gone on the next load", async () => {
    assert.equal((await get("/posts/nhat-ky-mau")).status, 200);
    // Row level security stops returning a post that turns private; to a guest it is then like any missing one.
    database.state.data.posts = database.state.data.posts.filter((post) => post.slug !== "nhat-ky-mau");
    const [hidden, missing] = [await get("/posts/nhat-ky-mau"), await get("/posts/khong-he-co")];
    assert.deepEqual([hidden.status, missing.status], [404, 404]);
    assert.equal(hidden.raw.replaceAll("nhat-ky-mau", "X"), missing.raw.replaceAll("khong-he-co", "X"));
    lacks(hidden.raw, "MẪU nhật ký");
  });

  await check("media rows missing, a picture unsigned, signing fails", async () => {
    database.state.data.media = [];
    let page = await get("/posts/bai-day-du");
    assert.equal(page.status, 200);
    has(page.main, "MẪU đoạn văn");
    lacks(page.main, "<img", "Phát video");
    database.state.data = sample();
    database.state.mode = "one-unsigned";
    page = await get("/gallery");
    assert.equal(page.main.match(/<img /g).length, 1);
    database.state.mode = "sign-fails";
    for (const path of ["/posts/bai-day-du", "/gallery"]) {
      page = await get(path);
      assert.equal(page.status, 200, path);
      has(page.main, "MẪU chú thích video");
      lacks(page.html, "<img", "SECRET");
    }
    database.state.data.media = sample().media.filter((item) => item.kind === "image");
    has((await get("/gallery")).main, UNAVAILABLE);
  });

  await check("gallery: newest first, links to posts, signed in one request", async () => {
    const page = await get("/gallery");
    const order = ["MẪU chú thích ảnh", "MẪU chú thích video", "MẪU ảnh không thuộc bài"].map((caption) => page.main.indexOf(`>${caption}`));
    assert.ok(order[0] > 0 && order[0] < order[1] && order[1] < order[2], `order ${order}`);
    assert.equal(page.main.match(/href="\/posts\/bai-day-du"/g).length, 2);
    const signing = database.state.requests.filter(({ method }) => method === "POST");
    assert.equal(signing.length, 1);
  });

  await check("empty database", async () => {
    database.state.data.posts = [];
    database.state.data.media = [];
    has((await get("/posts")).main, "Chưa có bài nào được công khai.");
    has((await get("/gallery")).main, "Chưa có ảnh hay video nào được công khai.");
  });

  const PAGES = ["/posts", "/posts/bai-day-du", "/posts?topic=se", "/gallery"];
  const unavailable = async (server) => {
    for (const path of PAGES) {
      const page = await get(path, server);
      assert.equal(page.status, 200, path);
      has(page.main, UNAVAILABLE);
      lacks(page.raw, "SECRET");
    }
  };

  await check("database returns an error", async () => {
    database.state.mode = "error";
    await unavailable(servers[0]);
  });

  await check("database hangs: a message after about 5 s, without retries", async () => {
    database.state.mode = "hang";
    const pages = await Promise.all(["/posts", "/posts/bai-day-du", "/gallery"].map((path) => get(path)));
    for (const page of pages) {
      has(page.main, UNAVAILABLE);
      assert.ok(page.ms >= 4500 && page.ms < 8000, `${page.ms} ms`);
    }
    database.state.mode = "media-hangs";
    const page = await get("/posts/bai-day-du");
    has(page.main, "MẪU đoạn văn");
    assert.ok(page.ms < 8000, `${page.ms} ms`);
  });

  await check("settings empty", async () => {
    await unavailable(servers[1]);
    assert.equal(database.state.requests.length, 0);
  });
} finally {
  servers.forEach((server) => server.stop());
  database.close();
}
process.exitCode = failed ? 1 : 0;
