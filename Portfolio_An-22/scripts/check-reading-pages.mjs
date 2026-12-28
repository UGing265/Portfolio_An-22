// Runs the built reading pages against a stand-in database. Run `npm run build` first.
import assert from "node:assert/strict";
import { pointAt, stopShares } from "../src/components/routes/route-geometry.ts";
import { projects } from "../src/content/projects.ts";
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

const cover = (n, post, path) => ({ id: `c${n}`, post_id: `00000000-0000-4000-8000-${String(post).padStart(12, "0")}`, kind: "image", storage_path: path, youtube_id: null, caption: "MẪU bìa", is_cover: true, created_at: "2026-01-01T00:00:00+00:00" });
const has = (html, ...parts) => parts.forEach((part) => assert.ok(html.includes(part), `missing ${part}`));
const lacks = (html, ...parts) => parts.forEach((part) => assert.ok(!html.includes(part), `should not contain ${part}`));
const slugs = (html) => [...html.matchAll(/href="\/blog\/([a-z0-9-]+)"/g)].map((match) => match[1]);

async function check(name, work) {
  database.state.mode = "ok";
  database.state.data = sample();
  database.state.requests = [];
  database.state.signed = [];
  try {
    await work();
    console.log(`ok    ${name}`);
  } catch (error) {
    failed = true;
    console.log(`FAIL  ${name}: ${error.message.split("\n").slice(0, 4).join(" ")} ${error.cause?.code ?? error.cause?.message ?? ""}`);
  }
}

try {
  servers.push(await nextServer(database.url, "test-key"));
  servers.push(await nextServer("", ""));
  await get("/blog");
  if (!database.state.requests.length) throw new Error("The build ignores the settings given at run time: it is reading another database.");

  await check("list: newest first, no content fetched", async () => {
    const page = await get("/blog");
    assert.equal(page.status, 200);
    assert.deepEqual(slugs(page.main), ["bai-day-du", "nhat-ky-mau", "bai-rong", "bai-hong"]);
    has(page.main, "Tóm tắt giả của bai-day-du.", "Kỹ thuật phần mềm", "Kiến thức", "Nhật ký", "20 tháng 1, 2026");
    const asked = database.state.requests.filter(({ url }) => url.pathname === "/rest/v1/posts");
    assert.ok(asked.length, "the stand-in was not asked");
    for (const { url, key } of asked) {
      assert.ok(!url.searchParams.get("select").includes("content"));
      assert.equal(key, "test-key");
    }
  });

  await check("topic filters and unknown topic", async () => {
    for (const [topic, expected] of [["se", ["bai-day-du", "bai-rong", "bai-hong"]], ["doi-song", ["nhat-ky-mau"]], ["tieng-anh", []]]) {
      const page = await get(`/blog?topic=${topic}`);
      assert.deepEqual(slugs(page.main), expected, topic);
      const chip = [...page.main.matchAll(/<a [^>]*>/g)].find(([tag]) => tag.includes('aria-current="true"') && tag.includes(`href="/blog?topic=${topic}"`));
      assert.ok(chip, `no current chip for ${topic}`);
    }
    has((await get("/blog?topic=tieng-anh")).main, "Không tìm thấy bài nào.");
    assert.equal((await get("/blog?topic=&kind=&q=")).status, 200);
    for (const query of ["khong-co", "se&topic=se", "se&kind=khac", "se&q=a&q=b"]) assert.equal((await get(`/blog?topic=${query}`)).status, 404, query);
  });

  await check("full post: every node and mark, safe links, unknown nodes", async () => {
    const page = await get("/blog/bai-day-du");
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
    for (const slug of ["bai-rong", "bai-hong"]) assert.equal((await get(`/blog/${slug}`)).status, 200, slug);
    has((await get("/blog/bai-hong")).main, "còn đọc được");
  });

  await check("hidden and missing posts are the same 404, gone on the next load", async () => {
    assert.equal((await get("/blog/nhat-ky-mau")).status, 200);
    // Row level security stops returning a post that turns private; to a guest it is then like any missing one.
    database.state.data.posts = database.state.data.posts.filter((post) => post.slug !== "nhat-ky-mau");
    const [hidden, missing] = [await get("/blog/nhat-ky-mau"), await get("/blog/khong-he-co")];
    assert.deepEqual([hidden.status, missing.status], [404, 404]);
    assert.equal(hidden.raw.replaceAll("nhat-ky-mau", "X"), missing.raw.replaceAll("khong-he-co", "X"));
    lacks(hidden.raw, "MẪU nhật ký");
  });

  await check("media rows missing, a picture unsigned, signing fails", async () => {
    database.state.data.media = [];
    let page = await get("/blog/bai-day-du");
    assert.equal(page.status, 200);
    has(page.main, "MẪU đoạn văn");
    lacks(page.main, "<img", "Phát video");
    database.state.data = sample();
    database.state.mode = "one-unsigned";
    page = await get("/gallery");
    assert.equal(page.main.match(/<img /g).length, 1);
    database.state.mode = "sign-fails";
    for (const path of ["/blog/bai-day-du", "/gallery"]) {
      page = await get(path);
      assert.equal(page.status, 200, path);
      has(page.main, "MẪU chú thích video");
      lacks(page.html, "<img", "SECRET");
    }
    database.state.data.media = sample().media.filter((item) => item.kind === "image");
    has((await get("/gallery")).main, UNAVAILABLE);
    database.state.data.media = [cover(91, 11, "mau/bia.svg")];
    const list = await get("/blog");
    assert.equal(list.status, 200);
    lacks(list.html, "<img", "SECRET");
    has(list.main, "<svg");
  });

  await check("gallery: newest first, links to posts, signed in one request", async () => {
    const page = await get("/gallery");
    const order = ["MẪU chú thích ảnh", "MẪU chú thích video", "MẪU ảnh không thuộc bài"].map((caption) => page.main.indexOf(`>${caption}`));
    assert.ok(order[0] > 0 && order[0] < order[1] && order[1] < order[2], `order ${order}`);
    assert.equal(page.main.match(/href="\/blog\/bai-day-du"/g).length, 2);
    const signing = database.state.requests.filter(({ method }) => method === "POST");
    assert.equal(signing.length, 1);
  });

  await check("empty database", async () => {
    database.state.data.posts = [];
    database.state.data.media = [];
    has((await get("/blog")).main, "Chưa có bài nào được công khai.");
    has((await get("/gallery")).main, "Chưa có ảnh hay video nào được công khai.");
  });

  await check("old addresses redirect for good, query kept", async () => {
    for (const [from, to] of [["/posts", "/blog"], ["/posts?topic=se&q=du+lich", "/blog?topic=se&q=du+lich"], ["/posts/bai-day-du", "/blog/bai-day-du"]]) {
      const response = await fetch(servers[0].origin + from, { redirect: "manual" });
      assert.equal(response.status, 308, from);
      const target = new URL(response.headers.get("location"), servers[0].origin);
      const wanted = new URL(to, servers[0].origin);
      assert.deepEqual([target.pathname, [...target.searchParams]], [wanted.pathname, [...wanted.searchParams]], from);
    }
  });

  await check("search: title, summary and tags, without marks or case", async () => {
    Object.assign(database.state.data.posts[1], { title: "MẪU Đà Nẵng", excerpt: "Chuyện đi biển." });
    for (const [q, expected] of [["du lich", ["bai-day-du"]], ["DA NANG", ["nhat-ky-mau"]], ["bien", ["nhat-ky-mau"]], ["mau the", ["bai-day-du"]], ["đà nẵng", ["nhat-ky-mau"]]]) {
      const page = await get(`/blog?q=${encodeURIComponent(q)}`);
      assert.deepEqual(slugs(page.main), expected, q);
      has(page.main, "Tìm thấy 1 bài.");
    }
    const none = await get("/blog?q=khonghecogi");
    assert.deepEqual(slugs(none.main), []);
    has(none.main, "Không tìm thấy bài nào.", "Xóa bộ lọc", 'value="khonghecogi"');
    lacks(none.main, "Tìm thấy 0");
  });

  await check("each filter, tags, and a combination that keeps the others", async () => {
    database.state.data.posts[2].tags = ["du lịch"];
    assert.deepEqual(slugs((await get("/blog?kind=diary")).main), ["nhat-ky-mau"]);
    assert.deepEqual(slugs((await get("/blog?kind=article")).main), ["bai-day-du", "bai-rong", "bai-hong"]);
    const tagged = await get(`/blog?tag=${encodeURIComponent("Du lịch")}`);
    assert.deepEqual(slugs(tagged.main), ["bai-day-du", "bai-rong"]);
    has(tagged.main, "Bỏ lọc thẻ Du lịch", 'href="/blog?tag=Du+l');
    const all = await get("/blog?q=bai&topic=se&kind=article&tag=du+l%E1%BB%8Bch");
    assert.deepEqual(slugs(all.main), ["bai-day-du", "bai-rong"]);
    has(all.main, 'type="hidden" name="topic" value="se"', 'type="hidden" name="kind" value="article"', 'type="hidden" name="tag"');
    assert.match(all.main, /href="\/blog\?q=bai&amp;topic=se&amp;kind=diary&amp;tag=du\+l/);
  });

  await check("covers: one request, only for posts on the page, never a hidden post's", async () => {
    const data = database.state.data;
    data.media = [cover(91, 11, "mau/bia-11.svg"), cover(92, 12, "mau/bia-12.svg"), cover(93, 13, "mau/bia-13.svg"), cover(94, 40, "mau/bia-an.svg"), ...data.media];
    let page = await get("/blog");
    // The diary entry is a note without a picture; post 40 cannot be read.
    assert.deepEqual(database.state.signed.toSorted(), ["mau/bia-11.svg", "mau/bia-13.svg"]);
    assert.equal(database.state.requests.filter(({ method }) => method === "POST").length, 1);
    assert.equal(page.main.match(/<img /g).length, 2);
    database.state.signed = [];
    page = await get("/blog?q=bai-rong");
    assert.deepEqual(database.state.signed, ["mau/bia-13.svg"]);
    // No cover chosen: the first picture in the post stands in.
    database.state.signed = [];
    data.media = data.media.filter((item) => item.id !== "c91");
    await get("/blog?q=bai-day-du");
    assert.deepEqual(database.state.signed, ["mau/anh.svg"]);
    data.media = [cover(91, 11, "mau/bia-11.svg"), ...data.media];
    database.state.signed = [];
    await get("/blog?kind=diary");
    assert.deepEqual(database.state.signed, ["mau/bia-12.svg"]);
    page = await get("/blog/bai-day-du");
    assert.match(page.main, /<img src="[^"]*bia-11\.svg\?token=t" alt="MẪU bìa"/);
    assert.equal(page.main.match(/bia-11\.svg/g).length, 1);
    assert.match(page.html, /property="og:image" content="[^"]*\/images\/share\.jpg"/);
  });

  await check("contents list from three headings, with unique ids", async () => {
    const heading = (value) => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: value }] });
    database.state.data.posts[2].content = { type: "doc", content: [heading("Đường bay"), heading("Đường bay"), heading("!!!")] };
    const page = await get("/blog/bai-rong");
    has(page.main, "Mục lục", 'id="muc-duong-bay"', 'id="muc-duong-bay-2"', 'id="muc-muc"', 'href="#muc-duong-bay-2"');
    lacks((await get("/blog/bai-day-du")).main, "Mục lục");
  });

  await check("kinds: knowledge and diary are the only filters", async () => {
    const { main } = await get("/blog?kind=article");
    has(main, "Tất cả", "Kiến thức", "Nhật ký");
    lacks(main, "kind=video");
    assert.equal((await get("/blog?kind=video")).status, 404);
  });
  await check("related: same topic or a shared tag, newest first, three at most", async () => {
    const [full, diary] = database.state.data.posts;
    diary.tags = ["du lich"];
    for (const n of [1, 2]) database.state.data.posts.push({ ...full, id: `r${n}`, slug: `them-${n}`, tags: [], published_at: `2025-01-0${n}T00:00:00+00:00` });
    const { main } = await get("/blog/bai-day-du");
    assert.deepEqual(slugs(main.slice(main.indexOf("Đọc tiếp"))), ["nhat-ky-mau", "bai-rong", "bai-hong"]);
    lacks((await get("/blog/nhat-ky-mau")).main.split("Đọc tiếp")[1], "bai-rong");
  });

  await check("routes: all three listed, a chosen one has its stations in the page, unknown is 404", async () => {
    const all = await get("/tuyen-bay");
    assert.equal(all.status, 200);
    for (const slug of ["se", "cs", "en"]) has(all.main, `href="/tuyen-bay?tuyen=${slug}"`);
    const se = await get("/tuyen-bay?tuyen=se");
    for (const { slug, title, summary } of projects) has(se.main, title, summary.replaceAll("&", "&amp;"), `href="/projects/${slug}"`);
    assert.equal(se.main.match(/data-station/g).length, projects.length);
    lacks(se.main, "Chưa có trạm nào.");
    for (const slug of ["cs", "en"]) {
      const empty = await get(`/tuyen-bay?tuyen=${slug}`);
      has(empty.main, "Chưa có trạm nào.");
      lacks(empty.main, "data-station");
    }
    for (const query of ["khong-co", "se&tuyen=cs"]) assert.equal((await get(`/tuyen-bay?tuyen=${query}`)).status, 404, query);
  });

  await check("route map: 0, 1, 5 and 10 stops stay on the line, in order, inside the map", async () => {
    for (const count of [0, 1, 5, 10]) {
      const shares = stopShares(count);
      assert.equal(shares.length, count);
      assert.ok(shares.every((share, index) => share > 0 && share <= 1 && share > (shares[index - 1] ?? 0)), `${count}: ${shares}`);
      for (const slug of ["se", "cs", "en"]) {
        for (const { x, y } of shares.map((share) => pointAt(slug, share))) assert.ok(x >= 0 && x <= 700 && y >= 0 && y <= 720, `${slug} ${x} ${y}`);
      }
    }
    assert.deepEqual([pointAt("se", 0).x, pointAt("se", 0).y, pointAt("se", 1).x, pointAt("se", 1).y].map(Math.round), [70, 650, 470, 60]);
  });

  const PAGES = ["/blog", "/blog/bai-day-du", "/blog?topic=se", "/blog?q=a", "/gallery"];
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
    const pages = await Promise.all(["/blog", "/blog/bai-day-du", "/gallery"].map((path) => get(path)));
    for (const page of pages) {
      has(page.main, UNAVAILABLE);
      assert.ok(page.ms >= 4500 && page.ms < 8000, `${page.ms} ms`);
    }
    database.state.mode = "media-hangs";
    const page = await get("/blog/bai-day-du");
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
