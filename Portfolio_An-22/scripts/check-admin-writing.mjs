// Writing, publishing, media and deleting. Run by check-admin.mjs.
import assert from "node:assert/strict";
import { TOPIC } from "./admin-stand-in.mjs";
import { call, check, database, doc, get, input, media, paragraph, posts, upload, WEBP } from "./admin-client.mjs";

export async function writing({ owner, other }) {
  let id, imageId, videoId;

  await check("create: a private draft; a taken slug is named", async () => {
    const saved = await call("savePost", [input()], owner);
    assert.equal(saved.result?.ok, true, saved.text.slice(0, 300));
    id = saved.result.id;
    assert.deepEqual([posts()[0].status, posts()[0].visibility, posts()[0].published_at], ["draft", "private", null]);
    assert.match((await call("savePost", [input()], owner)).result.error, /Đường dẫn này đã có bài khác dùng/);
    assert.equal(posts().length, 1);
  });

  await check("bad input: body, link, size, title, slug, topic are all refused", async () => {
    const link = (href) => doc(paragraph("x", [{ type: "link", attrs: { href } }]));
    const bad = [
      { content: "không phải JSON" },
      { content: doc({ type: "heading", attrs: { level: 1 } }) },
      { content: doc({ type: "html", content: [] }) },
      { content: doc(paragraph("x", [{ type: "underline" }])) },
      { content: doc({ type: "image", attrs: { src: "https://evil.example/x.png" } }) },
      { content: link("javascript:alert(1)") },
      { content: link("//evil.example") },
      { content: doc(paragraph("x".repeat(200_001))) },
      { title: "  " },
      { slug: "Có Dấu" },
      { topicId: "1" },
      { state: "secret" },
    ];
    const answers = await Promise.all(bad.map((patch, index) => call("savePost", [input({ slug: `xau-${index}`, ...patch })], owner)));
    answers.forEach((answer, index) => assert.equal(answer.result?.ok, false, JSON.stringify(bad[index]).slice(0, 80)));
    assert.equal(posts().length, 1);
  });

  await check("stored content is rebuilt: extra attributes are dropped", async () => {
    const content = doc({ type: "paragraph", attrs: { style: "x" }, content: [{ type: "text", text: "a", marks: [{ type: "link", attrs: { href: "https://example.com/", onclick: "x" } }] }] });
    await call("savePost", [input({ id, content })], owner);
    assert.deepEqual(posts()[0].content, { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "a", marks: [{ type: "link", attrs: { href: "https://example.com/" } }] }] }] });
  });

  await check("uploads: by content, not name; too large refused; random name, private", async () => {
    assert.match((await upload(id, Buffer.from("<svg onload=alert(1)>"), owner)).result.error, /không phải ảnh/);
    assert.match((await upload(id, Buffer.concat([WEBP, Buffer.alloc(4 * 1024 * 1024)]), owner)).result.error, /quá lớn/);
    assert.match((await upload(id, WEBP, other)).result.error, /chưa được cấp quyền/);
    assert.equal(media().length + database.files.size, 0);
    const answer = await upload(id, WEBP, owner);
    assert.equal(answer.result?.ok, true, answer.text.slice(0, 300));
    imageId = answer.result.id;
    assert.match(media()[0].storage_path, /^[0-9a-f-]{36}\.webp$/);
    assert.equal(media()[0].visibility, "private");
    assert.ok(database.files.get(media()[0].storage_path).equals(WEBP), "the stored bytes differ");
    const video = await call("addYoutube", [id, "https://www.youtube.com/watch?v=abcdefghijk&t=3"], owner);
    videoId = video.result.id;
    assert.equal(media()[1].youtube_id, "abcdefghijk");
    assert.equal((await call("addYoutube", [id, "https://evil.example/watch?v=abcdefghijk"], owner)).result.ok, false);
  });

  const body = () => doc(paragraph("MẪU thân bài"), { type: "image", attrs: { mediaId: imageId } }, { type: "youtube", attrs: { mediaId: videoId } });
  const visibilities = () => media().map((row) => row.visibility);
  let publishedAt, publicPath;

  await check("publish: post and used media become public; a guest reads it", async () => {
    const unused = (await upload(id, WEBP, owner)).result.id;
    const answer = await call("savePost", [input({ id, state: "public", content: body() })], owner);
    assert.equal(answer.result?.ok, true, answer.text.slice(0, 300));
    assert.equal(answer.result.warning, undefined);
    publishedAt = posts()[0].published_at;
    assert.ok(publishedAt);
    assert.deepEqual(visibilities(), ["public", "public", "private"]);
    assert.equal(media()[2].id, unused);
    publicPath = media()[0].storage_path;
    const before = database.state.requests.length;
    const page = await get("/posts/mau-bai", owner);
    assert.ok(page.html.includes("MẪU thân bài") && page.html.includes(publicPath), "the public page lacks the post");
    assert.ok(database.state.requests.slice(before).every(({ auth }) => auth === "Bearer test-key"), "a public page used the owner's session");
  });

  await check("edit while public keeps published_at; a picture taken out goes private under a new path", async () => {
    const second = (await upload(id, WEBP, owner)).result.id;
    const two = JSON.parse(body());
    two.content.push({ type: "image", attrs: { mediaId: second } });
    await call("savePost", [input({ id, state: "public", title: "MẪU đổi tên", content: JSON.stringify(two) })], owner);
    const path = media()[3].storage_path;
    assert.equal(media()[3].visibility, "public");
    await call("savePost", [input({ id, state: "public", content: body() })], owner);
    assert.equal(posts()[0].published_at, publishedAt);
    assert.equal(media()[3].visibility, "private");
    assert.notEqual(media()[3].storage_path, path);
    assert.equal(media()[0].storage_path, publicPath);
  });

  await check("back to private: guest gets 404, every used file moves, old links stop working", async () => {
    const answer = await call("savePost", [input({ id, state: "private", content: body() })], owner);
    assert.equal(answer.result?.warning, undefined, answer.text.slice(0, 300));
    assert.equal(posts()[0].published_at, publishedAt);
    assert.equal((await get("/posts/mau-bai")).status, 404);
    assert.ok(visibilities().every((value) => value === "private"), `${visibilities()}`);
    assert.notEqual(media()[0].storage_path, publicPath);
    assert.equal((await fetch(`${database.url}/storage/v1/object/sign/media/${publicPath}?token=t`)).status, 404);
    for (const row of media()) if (row.storage_path) assert.ok(database.files.has(row.storage_path), "a row points at no file");
  });

  await check("failed move: the post is private, the owner is told, the next save finishes", async () => {
    for (const fail of ["copy", "media-row", "remove"]) {
      await call("savePost", [input({ id, state: "public", content: body() })], owner);
      const path = media()[0].storage_path;
      const files = database.files.size;
      database.flags.fail = fail;
      const answer = await call("savePost", [input({ id, state: "draft", content: body() })], owner);
      database.flags.fail = "";
      assert.match(answer.result?.warning ?? "", /chưa đổi được đường dẫn/, fail);
      assert.equal(posts()[0].status, "draft");
      assert.equal(media()[0].storage_path, path, "the row and the file disagree");
      assert.ok(database.files.has(path), `${fail}: the row names a missing file`);
      if (fail !== "remove") assert.equal(database.files.size, files, `${fail}: a copy was left behind`);
      assert.equal((await get("/posts/mau-bai")).status, 404);
      const again = await call("savePost", [input({ id, state: "draft", content: body() })], owner);
      assert.equal(again.result.warning, undefined, fail);
      assert.notEqual(media()[0].storage_path, path);
      assert.equal(media()[0].visibility, "private");
      assert.ok(database.files.has(media()[0].storage_path));
    }
  });

  await check("a form that has not seen the last save overwrites nothing", async () => {
    const stale = input({ id, state: "public", title: "MẪU bản cũ", content: body(), seenAt: "2000-01-01T00:00:00Z" });
    const before = JSON.stringify([posts(), media()]);
    const answer = await call("savePost", [stale], owner);
    assert.equal(answer.result?.ok, false, answer.text.slice(0, 300));
    assert.equal(answer.result.newer?.state, "draft");
    assert.equal(JSON.stringify([posts(), media()]), before);
  });

  await check("a body naming another post's picture is refused; publishing stops if a dropped picture cannot be hidden", async () => {
    const foreign = doc({ type: "image", attrs: { mediaId: TOPIC } });
    assert.match((await call("savePost", [input({ id, content: foreign })], owner)).result.error, /thuộc bài khác/);
    // A picture still marked public on a hidden post, then taken out of the body.
    media()[0].visibility = "public";
    database.flags.fail = "hide";
    const answer = await call("savePost", [input({ id, state: "public" })], owner);
    assert.match(answer.result?.error ?? "", /chưa ẩn được/, answer.text.slice(0, 300));
    assert.equal(posts()[0].status, "draft");
    database.flags.fail = "";
    media()[0].visibility = "private";
  });

  await check("failed save: said plainly, nothing changed, no database text", async () => {
    const before = JSON.stringify(posts());
    database.flags.fail = "write";
    const answer = await call("savePost", [input({ id, title: "MẪU không lưu" })], owner);
    assert.match(answer.result.error, /Chữ vẫn còn đây/);
    assert.ok(!answer.text.includes("SECRET"));
    assert.equal(JSON.stringify(posts()), before);
  });

  await check("list and editor show the post", async () => {
    const list = await get("/admin", owner);
    assert.ok(list.html.includes("Nháp") && list.html.includes("MẪU bài") && list.html.includes("Kỹ thuật phần mềm"));
    for (const path of [`/admin/posts/${id}`, `/admin/posts/new?id=${id}`]) {
      const page = await get(path, owner);
      assert.ok(page.html.includes('value="mau-bai"'), path);
    }
    assert.equal((await get("/admin/posts/khong-phai-id", owner)).status, 404);
  });

  await check("delete: a non-admin removes nothing; the owner removes post, rows and files", async () => {
    const files = database.files.size;
    assert.equal((await call("deletePost", [id], other)).result.ok, false);
    assert.deepEqual([posts().length, database.files.size], [1, files]);
    assert.equal((await call("deletePost", [id], owner)).result?.ok, true);
    assert.deepEqual([posts().length, media().length, database.files.size], [0, 0, 0]);
  });
}
