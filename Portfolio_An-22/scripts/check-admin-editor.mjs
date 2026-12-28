// Tags, the new marks, the cover, video posts and the list's filters. Run by check-admin.mjs.
import assert from "node:assert/strict";
import { TOPIC } from "./admin-stand-in.mjs";
import { call, check, database, doc, get, input, media, paragraph, posts, upload, WEBP } from "./admin-client.mjs";

export async function editing({ owner, other }) {
  const save = async (patch, cookie = owner) => (await call("savePost", [input(patch)], cookie)).result;
  const post = (id) => posts().find((row) => row.id === id);
  const row = (id) => media().find((item) => item.id === id);
  const picture = async (postId) => (await upload(postId, WEBP, owner)).result.id;
  const link = (path) => fetch(`${database.url}/storage/v1/object/sign/media/${path}?token=t`).then((answer) => answer.status);
  let id;

  await check("tags: trimmed, one of each whatever the case or marks; too many and too long refused", async () => {
    const saved = await save({ slug: "soan", tags: ["  Du   lịch ", "du lich", "DU LỊCH", "Ảnh", ""] });
    assert.equal(saved.ok, true, saved.error);
    id = saved.id;
    assert.deepEqual(post(id).tags, ["Du lịch", "Ảnh"]);
    for (const tags of [Array.from({ length: 11 }, (_, n) => `thẻ ${n}`), ["x".repeat(31)], "một", [1]]) {
      assert.equal((await save({ id, slug: "soan", tags })).ok, false, JSON.stringify(tags).slice(0, 60));
    }
    assert.deepEqual(post(id).tags, ["Du lịch", "Ảnh"]);
  });

  await check("new marks, heading 4 and alignment are stored and shown; anything else is refused or dropped", async () => {
    const marked = ["underline", "highlight", "subscript", "superscript"].map((type) => ({ type: "text", text: `${type} `, marks: [{ type, attrs: { color: "red" } }] }));
    const heading = (level, text, textAlign) => ({ type: "heading", attrs: { level, textAlign }, content: [{ type: "text", text }] });
    const content = doc({ type: "paragraph", attrs: { textAlign: "left" }, content: marked }, { ...paragraph("giữa"), attrs: { textAlign: "center" } }, heading(2, "MẪU một", "right"), heading(3, "MẪU hai"), heading(2, "MẪU ba"), heading(4, "MẪU bốn", null));
    const saved = await save({ id, slug: "soan", state: "public", content });
    assert.equal(saved.ok, true, saved.error);
    const [first, second, third, , , sixth] = post(id).content.content;
    assert.equal(first.attrs, undefined);
    assert.deepEqual(first.content.map((node) => node.marks), ["underline", "highlight", "subscript", "superscript"].map((type) => [{ type }]));
    assert.deepEqual([second.attrs, third.attrs, sixth.attrs], [{ textAlign: "center" }, { level: 2, textAlign: "right" }, { level: 4 }]);
    const { html } = await get("/blog/soan");
    for (const found of ["<u ", "<mark ", "<sub>", "<sup>", "<h4 ", "text-center", "text-right", "Mục lục"]) assert.ok(html.includes(found), `the page lacks ${found}`);
    assert.equal(html.split("MẪU bốn").length, 2, "heading 4 is in the contents");
    for (const bad of [{ ...paragraph("x"), attrs: { textAlign: "justify" } }, heading(5, "x"), paragraph("x", [{ type: "color" }])]) {
      assert.equal((await save({ id, slug: "soan", content: doc(bad) })).ok, false, JSON.stringify(bad));
    }
    await save({ id, slug: "soan" });
  });

  await check("cover: private with a draft, public with the post, hidden again with it", async () => {
    const cover = await picture(id);
    const patch = { id, slug: "soan", coverId: cover, coverAlt: "  MẪU mô tả bìa " };
    assert.equal((await save(patch)).warning, undefined);
    assert.deepEqual([row(cover).is_cover, row(cover).visibility, row(cover).caption], [true, "private", "MẪU mô tả bìa"]);
    assert.equal((await save({ ...patch, state: "public" })).warning, undefined);
    const path = row(cover).storage_path;
    assert.equal(row(cover).visibility, "public");
    const page = await get("/blog/soan");
    assert.ok(page.html.includes(path) && page.html.includes('alt="MẪU mô tả bìa"'), "the public page lacks the cover");
    assert.equal((await save({ ...patch, state: "private" })).warning, undefined);
    assert.equal(row(cover).visibility, "private");
    assert.equal(await link(path), 404, "the old link still works");
  });

  await check("cover replaced or removed on a public post: its file moves and only one mark is left", async () => {
    const old = media().find((item) => item.is_cover).id;
    await save({ id, slug: "soan", state: "public", coverId: old });
    const path = row(old).storage_path;
    const next = await picture(id);
    assert.equal((await save({ id, slug: "soan", state: "public", coverId: next })).warning, undefined);
    assert.deepEqual(media().filter((item) => item.is_cover).map((item) => item.id), [next]);
    assert.deepEqual([row(old).visibility, row(next).visibility], ["private", "public"]);
    assert.equal(await link(path), 404, "the replaced cover's link still works");
    const shown = row(next).storage_path;
    assert.equal((await save({ id, slug: "soan", state: "public" })).warning, undefined);
    assert.equal(media().filter((item) => item.is_cover).length, 0);
    assert.equal(row(next).visibility, "private");
    assert.equal(await link(shown), 404, "the removed cover's link still works");
  });

  await check("a save refused for its address leaves the live cover alone", async () => {
    const taken = (await save({ slug: "da-co" })).id;
    const live = await picture(id);
    await save({ id, slug: "soan", state: "public", coverId: live });
    const refusedSave = await save({ id, slug: "da-co", state: "public", coverId: await picture(id) });
    assert.equal(refusedSave.ok, false);
    assert.deepEqual([row(live).is_cover, row(live).visibility], [true, "public"]);
    await save({ id, slug: "soan", state: "public" });
    await call("deletePost", [taken], owner);
  });

  await check("a failed move or mark is told and finished by the next save", async () => {
    const cover = media().at(-1).id;
    await save({ id, slug: "soan", state: "public", coverId: cover });
    const path = row(cover).storage_path;
    for (const fail of ["hide", "media-row"]) {
      database.flags.fail = fail;
      assert.match((await save({ id, slug: "soan", state: "public" })).error ?? "", /Chưa đổi được ảnh bìa nên chưa lưu/, fail);
      assert.equal(row(cover).is_cover, true);
    }
    // The mark comes off but the file cannot move: no longer the cover, and the owner is told.
    database.flags.fail = "copy";
    assert.match((await save({ id, slug: "soan", state: "public" })).warning ?? "", /chưa đổi được đường dẫn/);
    assert.ok(!(await get("/blog/soan")).html.includes(path), "the dropped cover is still on the page");
    database.flags.fail = "";
    assert.equal((await save({ id, slug: "soan", state: "public", coverId: cover })).warning, undefined);
    database.flags.fail = "copy";
    assert.match((await save({ id, slug: "soan", state: "private", coverId: cover })).warning ?? "", /chưa đổi được đường dẫn/);
    assert.equal(post(id).visibility, "private");
    database.flags.fail = "";
    assert.equal((await save({ id, slug: "soan", state: "private", coverId: cover })).warning, undefined);
    assert.notEqual(row(cover).storage_path, path);
    const next = await picture(id);
    database.flags.fail = "media-row";
    assert.match((await save({ id, slug: "soan", coverId: next })).warning ?? "", /chưa đổi được ảnh bìa/);
    assert.ok(media().filter((item) => item.is_cover).length <= 1);
    database.flags.fail = "";
    assert.equal((await save({ id, slug: "soan", coverId: next })).warning, undefined);
    assert.deepEqual(media().filter((item) => item.is_cover).map((item) => item.id), [next]);
  });

  await check("a cover must be a picture of this post; a non-admin changes neither cover nor tags", async () => {
    const elsewhere = (await save({ slug: "bai-khac", title: "MẪU khác" })).id;
    const foreign = await picture(elsewhere);
    const video = (await call("addYoutube", [id, "https://youtu.be/abcdefghijk"], owner)).result.id;
    for (const coverId of [foreign, video, TOPIC, "x"]) assert.match((await save({ id, slug: "soan", coverId })).error ?? "", /chính bài này/, coverId);
    const before = JSON.stringify([posts(), media()]);
    assert.equal((await save({ id, slug: "soan", tags: ["x"], coverId: null }, other)).ok, false);
    assert.equal((await save({ id, slug: "soan", tags: ["x"], coverId: null }, "")).ok, false);
    assert.equal(JSON.stringify([posts(), media()]), before);
  });

  await check("a video post without a video in its text is saved hidden but not made public", async () => {
    const video = media().find((item) => item.kind === "youtube").id;
    for (const state of ["draft", "private"]) assert.equal((await save({ id, slug: "soan", kind: "video", state })).ok, true, state);
    assert.match((await save({ id, slug: "soan", kind: "video", state: "public" })).error ?? "", /chưa có video/);
    assert.equal(post(id).visibility, "private");
    const content = doc({ type: "youtube", attrs: { mediaId: video } });
    assert.equal((await save({ id, slug: "soan", kind: "video", state: "public", content })).ok, true);
  });

  await check("list: search without marks, filters, order and counts, all from the address", async () => {
    await save({ slug: "a", title: "Ảnh đầu tiên", kind: "diary" });
    const titles = async (query) => {
      const { html } = await get(`/admin${query}`, owner);
      return [...html.matchAll(/<a[^>]*href="\/admin\/posts\/[0-9a-f-]{36}"[^>]*>([^<]+)<\/a>/g)].map((match) => match[1]);
    };
    assert.deepEqual(await titles(""), ["Ảnh đầu tiên", "MẪU bài", "MẪU khác"]);
    assert.deepEqual(await titles("?q=anh+dau"), ["Ảnh đầu tiên"]);
    assert.deepEqual(await titles("?kind=video"), ["MẪU bài"]);
    assert.deepEqual(await titles("?state=public"), ["MẪU bài"]);
    assert.deepEqual(await titles("?state=draft&kind=diary"), ["Ảnh đầu tiên"]);
    assert.deepEqual(await titles(`?topic=${TOPIC}&sort=title`), ["Ảnh đầu tiên", "MẪU bài", "MẪU khác"]);
    assert.equal((await titles("?sort=published"))[0], "MẪU bài");
    assert.equal((await titles("?state=xyz&sort=xyz&kind=xyz")).length, 3);
    const { html } = await get("/admin?q=khong+co", owner);
    assert.ok(html.includes("Không có bài nào khớp") && /Tất cả[^<]*<span[^>]*>3</.test(html));
    for (const item of [...posts()]) assert.equal((await call("deletePost", [item.id], owner)).result?.ok, true);
    assert.equal(media().length + database.files.size, 0);
  });
}
