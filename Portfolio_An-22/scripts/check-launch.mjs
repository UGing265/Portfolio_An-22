// Checks what search engines, share previews and the browser's security see, on the production build
// against a stand-in API. Run `npm run build` first.
import assert from "node:assert/strict";
import sharp from "sharp";
import { nextServer } from "./next-server.mjs";
import { sample, standIn } from "./reading-stand-in.mjs";

const SITE = "https://me.shiroru.studio";
const HOSTILE = 'MẪU </script><script>alert("x")</script> <!--';
const PAGES = ["/", "/tuyen-bay", "/projects", "/projects/recipehub", "/projects/queenflight", "/blog", "/blog/bai-day-du", "/gallery", "/credits"];

const data = sample();
Object.assign(data.posts[0], { title: HOSTILE, updated_at: "2026-02-01T03:00:00+00:00" });
const database = await standIn();
database.state.data = data;
let server;
let failed = false;

async function get(path) {
  // A share preview's crawler: Next puts every tag in <head> for it.
  const response = await fetch(server.origin + path, { headers: { "user-agent": "Twitterbot/1.0" }, redirect: "manual", signal: AbortSignal.timeout(20000) });
  return { status: response.status, headers: response.headers, text: await response.text() };
}

const decode = (value) => value.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** The head's meta and link tags by name, property or rel. */
function tags(html) {
  const head = html.slice(0, html.indexOf("</head>"));
  const found = new Map();
  for (const [tag] of head.matchAll(/<(meta|link)\b[^>]*>/g)) {
    const attribute = (name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
    const key = attribute("property") ?? attribute("name") ?? attribute("rel");
    const value = attribute("content") ?? attribute("href");
    if (key && value !== undefined) found.set(key, [...(found.get(key) ?? []), decode(value)]);
  }
  const title = decode(head.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  return { title, head, one: (key) => (assert.equal(found.get(key)?.length, 1, `one ${key}`), found.get(key)[0]) };
}

const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));

async function check(name, work) {
  try {
    await work();
    console.log(`ok    ${name}`);
  } catch (error) {
    failed = true;
    console.log(`FAIL  ${name}: ${error.message.split("\n").slice(0, 6).join(" ")}`);
  }
}

try {
  server = await nextServer(database.url, "test-key");

  await check("every public page: one canonical, title, description, OpenGraph and Twitter tags, no signed link", async () => {
    const seen = new Set();
    for (const path of PAGES) {
      const page = await get(path);
      assert.equal(page.status, 200, path);
      const { title, head, one } = tags(page.text);
      assert.equal(one("canonical"), path === "/" ? SITE : SITE + path, path);
      assert.equal(one("og:url"), one("canonical"), path);
      assert.equal(one("og:title"), title, path);
      assert.equal(one("twitter:title"), title, path);
      assert.equal(one("og:description"), one("description"), path);
      assert.equal(one("twitter:card"), "summary_large_image", path);
      assert.ok(one("og:image").startsWith(`${SITE}/images/`), `${path}: og:image`);
      assert.equal(one("twitter:image"), one("og:image"), path);
      assert.ok(path === "/" ? title === "Shiroru | Từ số 0" : title.endsWith(" - SHIRORU"), `${path}: title ${title}`);
      // React preloads the first picture of the page: the same link as in its img, and nothing keeps it.
      const kept = head.replace(/<link rel="preload" as="image"[^>]*>/g, "");
      assert.ok(!kept.includes("token=") && !kept.includes(database.url), `${path}: a signed or database link in the head`);
      assert.ok(!head.includes("noindex"), `${path}: noindex`);
      seen.add(title);
    }
    assert.equal(seen.size, PAGES.length, "titles repeat");
  });

  await check("a post is an article with dates; a project has its own text and cover", async () => {
    const post = tags((await get("/blog/bai-day-du")).text);
    assert.equal(post.title, `${HOSTILE} - SHIRORU`);
    assert.equal(post.one("og:type"), "article");
    assert.equal(post.one("description"), "Tóm tắt giả của bai-day-du.");
    assert.equal(post.one("article:published_time"), "2026-01-20T03:00:00+00:00");
    assert.equal(post.one("article:modified_time"), "2026-02-01T03:00:00+00:00");
    const project = tags((await get("/projects/recipehub")).text);
    assert.equal(project.one("og:image"), `${SITE}/images/projects/recipehub-recipe.webp`);
  });

  await check("share image: 1200x630 JPEG under 300 KB", async () => {
    const response = await fetch(`${server.origin}/images/share.jpg`);
    assert.equal(response.headers.get("content-type"), "image/jpeg");
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.ok(bytes.length < 300 * 1024, `${bytes.length} bytes`);
    const { width, height } = await sharp(bytes).metadata();
    assert.deepEqual([width, height], [1200, 630]);
  });

  await check("structured data: the person and the post; a hostile title stays inside its tag", async () => {
    const [person] = jsonLd((await get("/")).text);
    assert.deepEqual([person["@type"], person.name, person.url], ["Person", "Shiroru", SITE]);
    const page = (await get("/blog/bai-day-du")).text;
    assert.ok(!page.includes("<script>alert"), "the title opened a script tag");
    const [post] = jsonLd(page);
    assert.deepEqual([post["@type"], post.headline, post.datePublished], ["BlogPosting", HOSTILE, "2026-01-20T03:00:00+00:00"]);
  });

  const locations = async () => {
    const sitemap = await get("/sitemap.xml");
    assert.equal(sitemap.status, 200);
    assert.match(sitemap.headers.get("content-type"), /xml/);
    return [...sitemap.text.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1].replace(SITE, ""));
  };

  await check("sitemap: public pages, projects and readable posts; nothing private", async () => {
    const found = await locations();
    for (const path of ["", "/tuyen-bay", "/projects", "/projects/queenflight", "/blog", "/blog/bai-day-du", "/blog/nhat-ky-mau", "/gallery", "/credits"]) {
      assert.ok(found.includes(path), `missing ${path || "/"}`);
    }
    assert.ok(!found.some((path) => /^\/(login|admin|xem-canh)/.test(path)));
    assert.match((await get("/sitemap.xml")).text, /bai-day-du<\/loc>\s*<lastmod>2026-02-01T/);
  });

  await check("sitemap without the database: still valid, without the posts", async () => {
    database.state.mode = "error";
    const found = await locations();
    database.state.mode = "ok";
    assert.ok(found.includes("/projects") && !found.some((path) => path.startsWith("/blog/")));
  });

  await check("robots names the sitemap; login, admin and xem-canh stay out of search", async () => {
    const robots = await get("/robots.txt");
    assert.match(robots.text, new RegExp(`Sitemap: ${SITE}/sitemap\\.xml`));
    for (const path of ["/login", "/xem-canh"]) assert.match(tags((await get(path)).text).one("robots"), /noindex/, path);
    assert.equal((await get("/admin")).status, 307);
  });

  await check("security headers everywhere, no X-Powered-By", async () => {
    for (const path of ["/", "/blog", "/blog/bai-day-du", "/login", "/admin", "/khong-co", "/images/share.jpg", "/sitemap.xml"]) {
      const { headers } = await get(path);
      assert.equal(headers.get("x-powered-by"), null, path);
      assert.equal(headers.get("x-content-type-options"), "nosniff", path);
      assert.equal(headers.get("x-frame-options"), "DENY", path);
      assert.equal(headers.get("referrer-policy"), "strict-origin-when-cross-origin", path);
      assert.match(headers.get("permissions-policy") ?? "", /camera=\(\)/, path);
      // The policy names the database's address: never print it.
      const policy = headers.get("content-security-policy") ?? "";
      for (const part of ["default-src 'self'", "frame-src https://www.youtube-nocookie.com", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"]) {
        assert.ok(policy.includes(part), `${path}: policy lacks ${part}`);
      }
      assert.ok(!policy.includes("'unsafe-eval'") && !policy.includes("*"), `${path}: the policy is too open`);
    }
  });
} finally {
  server?.stop();
  database.close();
}
process.exitCode = failed ? 1 : 0;
